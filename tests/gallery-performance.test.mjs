import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { documentFor, section } from './arrangements.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { versions } from './versions.mjs'

test('only the selected photo in the lead gallery gets high priority', () => {
  const view = renderer({ fixture: 'media', path: '/products/mug1?variant=102' })
  const selected = view.globals.product.selected_or_first_available_variant.featured_media
  selected.preview_image.aspect_ratio = 0.75
  const [track] = view.render().split('class="thumbs"')
  const images = [...track.matchAll(/<a class="picture"[^>]*data-zoom-image[^>]*>\s*(<img[^>]+>)/g)].map(m => m[1])
  const lead = images.filter(i => i.includes('fetchpriority="high"'))
  assert.equal(lead.length, 1)
  assert.ok(lead[0].includes('src="' + selected.src + '"'))
  assert.match(lead[0], /loading="eager"/)
  assert.match(lead[0], /sizes="[^"]*0\.75/)
  assert.match(lead[0], / 540w/)
  assert.ok(images.length > 2)
  const hints = [...track.matchAll(/data-zoom-image[^>]*>\s*<img[^>]+>\s*<svg aria-hidden="true"/g)]
  assert.equal(hints.length, images.length, 'Every photo link has a visible zoom cue, including without JavaScript')
  for (const img of images.filter(i => i !== lead[0])) {
    assert.match(img, /loading="lazy"/)
    assert.match(img, /fetchpriority="low"/)
  }
  const feature = section('featured-product', { featured_item: 'mug1' })
  const pair = renderer().compose(documentFor({ first: feature, second: feature })).split('<media-gallery')
  assert.equal(pair.length, 3)
  assert.doesNotMatch(pair[1], /fetchpriority="high"/)
  assert.doesNotMatch(pair[2].split('</media-gallery>')[0], /loading="eager"|fetchpriority="high"/)
})

versions(({ renderer, serve }) => {
  test('hidden mobile thumbnails use no requests and become usable at desktop width', async t => {
    const view = renderer({ fixture: 'media', path: '/products/mug1' })
    // Give the thumbnail URLs distinct identities just like the Shopify CDN.
    for (const item of view.globals.product.media.filter(m => m.media_type === 'image')) {
      item.preview_image = { ...item.preview_image, src: item.preview_image.src + '?thumb=' + item.id }
    }
    const site = await serve({ fixture: 'media' })
    t.after(() => site.close())
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(() => browser.close())
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    page.setDefaultTimeout(4000)
    const requests = []
    page.on('request', req => { if (req.url().includes('?thumb=')) requests.push(req.url()) })
    await page.route('**/gallery-test', route => route.fulfill({ contentType: 'text/html', body: view.render() }))
    await page.goto(site.url + '/gallery-test')
    await page.waitForSelector('media-gallery:defined .specimen img')
    await page.waitForLoadState('networkidle')
    assert.ok(await page.locator('.thumbs').isHidden())
    assert.deepEqual(requests, [])
    await page.setViewportSize({ width: 1440, height: 900 })
    const thumb = page.locator('.thumbs img').first()
    await thumb.waitFor()
    await thumb.evaluate(img => img.decode())
    assert.ok(requests.length > 0)
    await page.locator('[data-photo]').nth(4).click()
    assert.equal(await page.locator('[data-position]').textContent(), '5')

    for (const scripts of [false, true]) {
      const fallback = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: scripts })
      fallback.setDefaultTimeout(4000)
      if (scripts) await fallback.route('**/product.js*', route => route.abort())
      await fallback.goto(site.url + '/products/mug1')
      assert.equal(await fallback.locator('media-gallery:defined').count(), 0)
      const links = fallback.locator('.thumbs [data-photo][href][aria-label]')
      assert.equal(await links.count(), 15)
      await links.first().waitFor()
      const image = links.first().locator('img')
      if (scripts) {
        assert.ok(await image.isHidden())
        assert.match(await links.first().evaluate(a => getComputedStyle(a, '::before').content), /counter/)
      } else {
        await image.waitFor()
        await image.evaluate(img => img.decode())
      }
      await fallback.close()
    }
  })
})
