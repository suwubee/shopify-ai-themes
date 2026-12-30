import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ serve }) => {
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  async function open(t, width) {
    const site = await serve({ fixture: 'full', prefix: '/fr' })
    const page = await browser.newPage({ viewport: { width, height: 840 } })
    const errors = []
    const requests = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => requests.push(request.url()))
    page.setDefaultTimeout(4500)
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    await page.goto(site.url + '/products/mug1')
    return { page, requests }
  }

  test('the first option loads its module and localized section in parallel, last selection wins', async t => {
    const { page, requests } = await open(t, 390)
    const loads = () => requests.filter(url => url.includes('/assets/variant-select.js'))
    const view = page.locator('product-view').first()
    assert.match(await view.getAttribute('data-variants') ?? '', /\/assets\/variant-select\.js/)
    assert.equal(loads().length, 0)
    const release = Promise.withResolvers()
    await page.route('**/variant-select.js*', async route => {
      await release.promise
      await route.continue()
    })
    const section = page.waitForRequest(/\/fr\/products\/mug1\?variant=102&section_id=/)
    try {
      await view.locator('[data-choice="2"]').click()
      await section
      assert.equal(loads().length, 1)
      assert.ok(await view.locator('.purchase .buy').isDisabled())
      await view.locator('[data-choice="3"]').click()
    } finally {
      release.resolve()
    }
    await page.waitForURL(/variant=103/)
    assert.equal(await view.locator('[name=id]').inputValue(), '103')
    assert.ok(await view.locator('.purchase .buy').isDisabled())
    await view.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.equal(loads().length, 1)
    assert.ok(await view.locator('.purchase .buy').isEnabled())
  })

  test('a missing variant module disables stale actions and leaves native links for retry', async t => {
    const { page } = await open(t, 1440)
    const view = page.locator('product-view').first()
    await page.route('**/variant-select.js*', route => route.abort())
    const choice = view.locator('[data-choice="2"]')
    await choice.click()
    await page.locator('product-view[data-stale] [data-buy-error]').waitFor()
    assert.ok(await view.locator('.purchase .buy').isDisabled())
    await choice.click()
    await page.waitForURL(/\/fr\/products\/mug1\?variant=102/)
    assert.equal(await view.locator('[name=id]').inputValue(), '102')
    assert.ok(await view.locator('.purchase .buy').isEnabled())
  })

  test('quantity and variant totals follow the shop money sample', async t => {
    const { page } = await open(t, 390)
    const url = page.url()
    const samples = [
      ['$1,234,567.89', '$48.00', '$52.00', '$1,234.56'],
      ['1.234.567,89 €', '48,00 €', '52,00 €', '1.234,56 €'],
      ['1\u00a0234\u00a0567,89 kr', '48,00 kr', '52,00 kr', '1\u00a0234,56 kr'],
      ['¥1,234,568', '¥48', '¥52', '¥1,235'],
      ['CHF 1’234’567.89', 'CHF 48.00', 'CHF 52.00', 'CHF 1’234.56']
    ]
    let sample
    await page.route(url, async route => {
      const response = await route.fetch()
      const body = (await response.text()).replace(/data-money="[^"]+"/, () => 'data-money="' + sample + '"')
      await route.fulfill({ response, body })
    })
    for (const [format, before, after, grouped] of samples) {
      sample = format
      await page.goto(url)
      assert.equal(await page.evaluate(() => window.storeMoney(123456)), grouped)
      const controls = page.locator('[data-product-controls]').first()
      await controls.locator('[name=quantity]').fill('2')
      const total = controls.locator('form.purchase .buy [data-amount]')
      assert.equal(await total.textContent(), before)
      await controls.locator('[data-choice="2"]').click()
      await page.waitForURL(/variant=102/)
      assert.equal(await total.textContent(), after)
    }
  })
})
