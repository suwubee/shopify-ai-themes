import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { documentFor, section } from './arrangements.mjs'
import { versions } from './versions.mjs'

versions(({ renderer, serve }) => {
  const path = '/products/mug1'
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  test('product policy follows purchase even without an estimate and stays with shippable variants', () => {
    const view = renderer({ fixture: 'store', path, settings: { delivery_time: '', returns: '' } })
    const main = () => view.render().split('data-product-controls')[1].split('</product-view>')[0]
    const shipping = 'href="' + view.globals.shop.shipping_policy.url + '"'
    view.globals.shop.refund_policy = { url: '/policies/refund-policy' }
    const html = main()
    assert.ok(html.indexOf('data-product-facts') > html.indexOf('class="purchase"'))
    assert.ok(html.indexOf(shipping) > html.indexOf('data-product-facts'))
    assert.equal(html.split(shipping).length - 1, 1)
    assert.equal(html.split('href="/policies/refund-policy"').length - 1, 1)
    view.globals.product.selected_or_first_available_variant.requires_shipping = false
    assert.ok(!main().includes(shipping))
  })

  test('a delivery block replaces shipping only for its own product', async t => {
    const site = await serve({ fixture: 'store' })
    const page = await browser.newPage()
    t.after(async () => { await page.close(); await site.close() })
    const view = renderer({ fixture: 'store', path, settings: { delivery_time: '', returns: '' } })
    const delivery = { delivery: section('delivery') }
    const featured = section('featured-product', { featured_item: 'lamp1' })
    for (const placement of ['product', 'content']) {
      const sections = placement === 'product'
        ? { main: section('product', {}, delivery), featured }
        : { main: section('product'), details: section('content', {}, delivery), featured }
      const body = view.home(documentFor(sections))
      await page.route('**/delivery-' + placement, route => route.fulfill({ contentType: 'text/html', body }))
      await page.goto(site.url + '/delivery-' + placement)
      const link = 'a[href*="shipping-policy"]:visible'
      assert.equal(await page.locator('.m-delivery ' + link).count(), 1, placement)
      assert.equal(await page.locator('.product-main [data-product-facts]:visible').count(), 0, placement)
      assert.equal(await page.locator('[data-featured-product] ' + link).count(), 1, placement)
    }
  })

  test('the product price and title share a leading edge above the options', async t => {
    const site = await serve({ fixture: 'store' })
    const page = await browser.newPage()
    page.setDefaultTimeout(4000)
    t.after(async () => { await page.close(); await site.close() })
    await page.goto(site.url + path)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [1920, 390, 320]) {
      await page.setViewportSize({ width, height: width > 900 ? 1080 : 844 })
      const [title, price, choices, buy, facts] = await Promise.all(
        ['.identity h1', '.identity .price:visible', '.choices', '.purchase .buy', '[data-product-facts] a'].map(s => page.locator(s).boundingBox()))
      assert.ok(Math.abs(title.x - price.x) < 1, 'price aligns with title at ' + width)
      assert.ok(price.y >= title.y + title.height && price.y <= title.y + title.height + 14)
      const font = await page.locator('.identity .price:visible').evaluate(el => parseFloat(getComputedStyle(el).fontSize))
      assert.ok(font >= (width >= 900 ? 28 : 22))
      assert.ok(choices.y >= price.y + price.height)
      assert.ok(facts.y >= buy.y + buy.height)
    }
  })
})
