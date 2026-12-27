import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ name, renderer, serve }) => {
  if (name !== 'market' && name !== 'trail') return

  test('catalogue defaults are independent of the merchandise', () => {
    for (const locale of ['en', 'de', 'fr', 'es', 'ja', 'zh-CN']) {
      const html = renderer({ locale }).home()
      assert.doesNotMatch(html, /Hike |Campen|camping|登山|徒步|露营/i)
    }
  })

  test('a solitary photo stays on its shelf while an independent banner keeps its own photo', async t => {
    const site = await serve({ fixture: 'one' })
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(async () => { await browser.close(); await site.close() })
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    const view = renderer({ fixture: 'one' })
    const product = view.globals.collections.all.products[0]
    const img = renderer({ fixture: 'store' }).globals.collections.all.products.find(p => p.featured_image).featured_image
    product.featured_image = { ...img, aspect_ratio: .75 }
    await page.route(site.url + '/', route => route.fulfill({ contentType: 'text/html', body: view.home() }))
    await page.goto(site.url)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [[390, 844], [1440, 900]]) {
      await page.setViewportSize({ width, height })
      assert.equal(await page.locator('main .shelf .card:visible').count(), 1)
      assert.equal(await page.locator('main .hero-item img:visible').count(), 0)
      assert.equal(await page.locator('main .shelf .card img:visible').count(), 1)
      const button = await page.locator('.shelf .quick-add button, .shelf .choose').first().boundingBox()
      assert.ok(button && button.y + button.height <= height, JSON.stringify(button))
    }
    await page.locator('main .shelf').evaluateAll(nodes => nodes.forEach(node => node.remove()))
    assert.equal(await page.locator('main .hero-item img:visible').count(), 1)
    for (const settings of [{ image: img }, { heading: 'Seasonal edit' }, { second_line: 'From the studio' }, { lead_style: 'range' }]) {
      const hero = view.compose({ order: ['lead'], sections: { lead: { type: 'hero', settings: { lead_style: 'catalog', ...settings } } } })
      assert.doesNotMatch(hero, /data-single-catalog/)
    }
  })
})
