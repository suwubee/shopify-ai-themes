import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { build } from '../tools/build.mjs'
import { check } from '../tools/check.mjs'
import { json, pretty, read, schema, themeNames } from '../tools/lib/files.mjs'
import { serve } from '../tools/preview.mjs'

const dist = mkdtempSync(join(tmpdir(), 'editing-'))
let browser
before(async () => {
  browser = await chromium.launch({ args: ['--no-sandbox'] })
})
after(async () => {
  await browser?.close()
  rmSync(dist, { recursive: true })
})

async function preview(t, options) {
  const site = await serve(options)
  const page = await browser.newPage()
  page.setDefaultTimeout(4000)
  t.after(async () => { await page.close(); await site.close() })
  return { site, page }
}

for (const name of themeNames()) test(name + ' sharp is a single saved edit on every shopping surface', async t => {
  build(name, { dist })
  const dir = join(dist, name)
  const path = join(dir, 'config/settings_data.json')
  const data = json(path)
  if (name === 'joy') {
    const { page, site } = await preview(t, { dir, fixture: 'marketing' })
    await page.goto(site.url + '/pages/campaign')
    const ticket = page.locator('.m-coupon .campaign')
    assert.match(await ticket.evaluate(el => getComputedStyle(el).maskImage), /radial-gradient/)
    assert.equal(await page.locator('main .button').first().evaluate(el => getComputedStyle(el).borderRadius), '100px')
  }
  data.current.corner_style = 'sharp'
  writeFileSync(path, pretty(data))
  const { site, page } = await preview(t, { dir, fixture: 'marketing' })
  site.state.lines.push({ id: 101, quantity: 1 })
  const issues = new Set()
  function rounded() {
    const problems = []
    for (const el of document.querySelectorAll('body *')) {
      if (!el.checkVisibility() || !el.getClientRects().length || el.matches('span.swatch[role=img]')) continue
      for (const pseudo of [null, '::before', '::after']) {
        const css = getComputedStyle(el, pseudo)
        if (pseudo && css.content === 'none') continue
        const radii = ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight'].map(c => css['border' + c + 'Radius'])
        if (radii.some(r => r !== '0px')) problems.push(el.localName + '.' + el.className + (pseudo ?? '') + ' ' + radii.join('/'))
      }
    }
    return problems
  }
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height })
    for (const route of ['/', '/collections/all', '/products/mug1', '/cart', '/pages/campaign']) {
      const response = await page.goto(site.url + route)
      assert.equal(response.status(), 200)
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.locator('main').isVisible())
      for (const problem of await page.evaluate(rounded)) issues.add(problem)
      if (route === '/cart') {
        await page.locator('[data-open-cart]').click()
        await page.locator('.drawer[open] .checkout').waitFor()
        for (const problem of await page.evaluate(rounded)) issues.add(problem)
        await page.keyboard.press('Escape')
      }
      if (route === '/pages/campaign') {
        assert.equal(await page.locator('.m-coupon .campaign').evaluate(el => getComputedStyle(el).maskImage), 'none')
      }
    }
  }
  assert.deepEqual([...issues], [])
})

test('cart page and aside accept optional app forms and re-render both after quantity changes', async t => {
  const dir = join(dist, 'apps', 'core')
  build('core', { dist: join(dist, 'apps') })
  const type = 'shopify://apps/example/blocks/wrap/fixture'
  const appBlocks = { [type]: ({ cart }) => '<form data-wrap><input name="gift" type="checkbox"><button type="button" data-remove>Wrap ' + cart.item_count + '</button></form>' }
  const { site, page } = await preview(t, { dir, fixture: 'bag', appBlocks })
  await page.goto(site.url + '/cart')
  assert.equal(await page.locator('.cart-apps').count(), 0)
  for (const [section, file, id] of [['cart', 'templates/cart', 'bag'], ['cart-drawer', 'sections/drawer-group', 'drawer']]) {
    const config = schema(read(join(dir, 'sections', section + '.liquid')))
    assert.ok(config.blocks.some(b => b.type === '@app'), section)
    const path = join(dir, file + '.json')
    const doc = json(path)
    const host = doc.sections[id]
    host.blocks.wrap = { type, settings: {} }
    host.block_order = ['wrap']
    writeFileSync(path, pretty(doc))
  }
  assert.deepEqual(check(dir).errors, [])
  await page.reload()
  async function verify(count) {
    assert.equal(await page.locator('.cart-apps').count(), 2)
    for (const view of await page.locator('cart-view').all()) {
      assert.equal(await view.locator('.cart-apps [data-wrap]').textContent(), 'Wrap ' + count)
      assert.ok(await view.evaluate(el => {
        const lines = el.querySelector('[name="updates[]"]')
        const app = el.querySelector('[data-wrap]')
        const checkout = el.querySelector('[name=checkout]')
        const payload = new FormData(checkout.form, checkout)
        return lines.form && checkout.form === lines.form && !lines.form.contains(app) &&
          payload.has('checkout') && payload.has('updates[]') && !payload.has('gift') &&
          Boolean(lines.compareDocumentPosition(app) & Node.DOCUMENT_POSITION_FOLLOWING) &&
          Boolean(app.compareDocumentPosition(checkout) & Node.DOCUMENT_POSITION_FOLLOWING)
      }))
    }
  }
  await page.locator('main [data-wrap] input').check()
  await page.locator('main [data-wrap] button').click()
  await verify(3)
  await page.locator('main [data-step="1"]').first().click()
  await page.locator('main [data-wrap]').filter({ hasText: 'Wrap 4' }).waitFor()
  await verify(4)
  await page.locator('[data-open-cart]').click()
  await page.locator('.drawer[open] [data-wrap]').waitFor()
  const native = await browser.newPage({ javaScriptEnabled: false })
  native.setDefaultTimeout(4000)
  t.after(() => native.close())
  await native.goto(site.url + '/cart')
  await native.locator('main [name=gift]').check()
  await native.locator('main .note summary').click()
  await native.locator('main [name=note]').fill('Keep the note')
  const [request] = await Promise.all([
    native.waitForRequest(req => req.method() === 'POST'),
    native.locator('main [name=checkout]').click()
  ])
  const body = new URLSearchParams(request.postData())
  assert.equal(request.url(), site.url + '/cart')
  assert.equal(body.get('note'), 'Keep the note')
  assert.ok(body.has('checkout'))
  assert.equal(body.getAll('updates[]').length, 2)
  assert.equal(body.has('gift'), false)
  site.state.lines.length = 0
  await page.reload()
  assert.equal(await page.locator('.cart-apps, [data-wrap]').count(), 0)
})
