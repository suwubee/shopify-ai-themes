import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

const type = 'shopify://apps/example/blocks/options/fixture'
const path = '/products/mug1'

versions(({ renderer, serve }) => {
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  async function open(t, block, width) {
    const site = await serve({ prefix: '/fr' })
    const page = await browser.newPage({ viewport: { width, height: 844 } })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.setDefaultTimeout(4400)
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    const appBlocks = { [type]: ({ section }) => '<div data-addon>' + block('Buy-' + section.id) + '</div>' }
    const view = renderer({ path, prefix: '/fr', appBlocks })
    const doc = view.document()
    const purchase = Object.values(doc.sections).find(s => s.type === 'product')
    purchase.blocks.addon = { type, settings: {} }
    purchase.block_order = [...(purchase.block_order ?? []), 'addon']
    view.document = () => doc
    await page.route(site.url + path, route => route.fulfill({ contentType: 'text/html', body: view.render() }))
    await page.goto(site.url + path)
    await page.evaluate(() => customElements.whenDefined('product-view'))
    return { page, site }
  }

  test('app controls keep their state and linked properties follow the chosen variant', async t => {
    const { page, site } = await open(t, id => `
      <form><button type="button" class="buy" data-choice="date">Choose date</button>
        <input name="quantity" value="9">
        <strong>Fee</strong><span data-amount>5</span>
        <span class="accelerated">Payment information</span></form>
      <input form="${id}" name="properties[Message]">
    `, 390)
    const app = page.locator('[data-addon]')
    const controls = page.locator('[data-product-controls]').first()
    await app.locator('[form]').fill('Happy birthday')
    await app.locator('button').click()
    await controls.locator('[name=quantity]').fill('2')
    await page.evaluate(() => {
      window.selection = []
      document.addEventListener('product:changed', ({ target }) => {
        const form = target.querySelector('form.purchase')
        window.selection.push([location.search, form.elements.quantity.value, form.elements.id.value])
      })
    })
    await controls.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.deepEqual(await page.evaluate(() => window.selection), [['?variant=102', '2', '102']])
    assert.equal(await app.locator('button').isEnabled(), true)
    assert.equal(await app.locator('[name=quantity]').inputValue(), '9')
    assert.equal(await app.locator('strong').textContent(), 'Fee')
    assert.equal(await app.locator('[data-amount]').textContent(), '5')
    assert.equal(await app.locator('.accelerated').evaluate(el => el.inert || el.hidden), false)
    assert.equal(await controls.locator('form .buy [data-amount]').textContent(), '$52.00')
    assert.equal(await controls.locator('shopify-payment-terms').getAttribute('data-variant'), '102')
    await controls.locator('form .buy').click()
    await page.locator('dialog.drawer[open]').waitFor()
    assert.equal(site.state.lines[0].id, 102)
    assert.equal(site.state.lines[0].quantity, 2)
    assert.equal(site.state.lines[0].properties.Message, 'Happy birthday')
  })

  test('an app-owned selling plan is not treated as a native select or priced as a one-time purchase', async t => {
    const { page } = await open(t, id =>
      '<input form="' + id + '" type="hidden" name="selling_plan" value="812">', 1440)
    const controls = page.locator('[data-product-controls]').first()
    await controls.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.equal(await controls.locator('form .buy').isEnabled(), true)
    assert.equal(await controls.locator('form .buy [data-amount]').isVisible(), false)
    assert.equal(await controls.locator('.accelerated').isVisible(), false)
    assert.deepEqual(await controls.locator('form.purchase').evaluate(form =>
      new FormData(form).getAll('selling_plan')), ['812'])
    await page.locator('[data-addon] input').evaluate(field => {
      field.disabled = true
      field.dispatchEvent(new Event('change', { bubbles: true }))
    })
    assert.equal(await controls.locator('.accelerated').isVisible(), true)
    assert.equal(await controls.locator('form .buy [data-amount]').textContent(), '$26.00')
  })

  test('an app form named purchase does not submit to the theme cart', async t => {
    const { page, site } = await open(t, () =>
      '<form class="purchase"><button type="submit">Check date</button></form>', 1440)
    const app = page.locator('[data-addon] form')
    const result = await app.evaluate(form => {
      const fired = form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }))
      return [fired, form.hasAttribute('aria-busy')]
    })
    assert.deepEqual(result, [true, false])
    assert.equal(site.state.lines.length, 0)
  })
})
