import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ serve }) => {
  async function visit(t, mobile = false) {
    const site = await serve({ fixture: 'media' })
    t.after(() => site.close())
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(() => browser.close())
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: mobile, isMobile: mobile
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    t.after(() => assert.deepEqual(errors, []))
    page.setDefaultTimeout(4000)
    await page.goto(site.url + '/products/mug1?variant=102')
    await page.locator('media-gallery:defined .specimen img').evaluate(img => img.decode())
    return page
  }

  test('the lens follows the pointer without claiming page scroll, and wheel zoom keeps the inspected detail in place', async t => {
    const page = await visit(t)
    const photo = page.locator('.specimen img')
    const selected = await page.locator('.specimen').getAttribute('data-media')
    const box = await photo.boundingBox()
    assert.equal(await page.locator('.photo-lens').count(), 0)
    await page.mouse.move(box.x + box.width * .4, box.y + box.height / 2)
    const lens = page.locator('.photo-lens')
    await lens.waitFor()
    const start = await lens.boundingBox()
    await page.mouse.move(box.x + box.width * .6, box.y + box.height / 2)
    assert.ok((await lens.boundingBox()).x > start.x)
    await page.keyboard.press('Escape')
    await lens.waitFor({ state: 'hidden' })
    await page.mouse.wheel(0, 72)
    await page.waitForFunction(() => window.scrollY > 0)
    await photo.click()
    const img = page.locator('.zoom figure:not([inert]) img')
    await img.evaluate(image => image.decode())
    const fit = await img.boundingBox()
    const x = fit.x + fit.width * .55
    const y = fit.y + fit.height * .54
    await page.mouse.move(x, y)
    await page.mouse.wheel(0, -450)
    await page.locator('.zoom figure.enlarged').waitFor()
    const scaled = await img.boundingBox()
    assert.ok(scaled.width > fit.width * 1.5)
    assert.ok(Math.abs((x - scaled.x) / scaled.width - .55) < .002)
    assert.ok(Math.abs((y - scaled.y) / scaled.height - .54) < .002)
    await page.mouse.wheel(0, 60)
    await page.waitForFunction(width => document.querySelector('.zoom img').getBoundingClientRect().width < width, scaled.width)
    const smaller = await img.boundingBox()
    assert.ok(Math.abs((x - smaller.x) / smaller.width - .55) < .002)
    await page.getByRole('button', { name: 'Zoom out' }).click()
    assert.ok((await img.boundingBox()).width < smaller.width)
    await page.getByRole('button', { name: 'Reset zoom' }).click()
    assert.deepEqual(await img.boundingBox(), fit)
    await page.locator('[data-zoom-in]').click()
    await page.keyboard.press('+')
    const zoomed = await img.boundingBox()
    await page.keyboard.press('ArrowRight')
    assert.ok((await img.boundingBox()).x < zoomed.x)
    await page.keyboard.press('0')
    assert.deepEqual(await img.boundingBox(), fit)
    await page.keyboard.press('Escape')
    await page.locator('dialog.zoom').waitFor({ state: 'detached' })
    assert.equal(await page.locator('.specimen').getAttribute('data-media'), selected)
    assert.ok(await page.locator('.specimen a').evaluate(a => document.activeElement === a))
  })

  test('only requested detail loads and an unavailable CDN enlargement keeps the preview visible', async t => {
    const page = await visit(t)
    const requests = []
    assert.deepEqual(await page.evaluate(() => performance.getEntriesByType('resource').filter(r => /zoom\.(js|css)/.test(r.name))), [])
    await page.route('**/*?detail=*', route => {
      requests.push(route.request().url())
      return route.abort()
    })
    await page.locator('[data-zoom-image]').evaluateAll(links => {
      for (const [index, a] of links.entries()) a.search = '?detail=' + index
    })
    const photo = page.locator('.specimen a')
    const selected = await photo.evaluate(a => a.href)
    const failed = page.waitForEvent('requestfailed', request => request.url() === selected)
    await photo.press('Enter')
    await failed
    const image = page.locator('.zoom img')
    await image.evaluate(img => img.decode())
    assert.equal(await image.evaluate(img => img.currentSrc), await photo.locator('img').evaluate(img => img.currentSrc))
    assert.deepEqual(requests, [selected])
  })

  test('an unavailable viewer falls back to the direct full-size link', async t => {
    const page = await visit(t)
    await page.route('**/zoom.js*', route => route.abort())
    const photo = page.locator('.specimen a')
    const href = await photo.evaluate(a => a.href)
    await photo.press('Enter')
    await page.waitForURL(href)
  })

  test('pinch, drag and double tap change the photo scale without changing the selected slide', async t => {
    const page = await visit(t, true)
    const cdp = await page.context().newCDPSession(page)
    const touch = (type, ...xs) => cdp.send('Input.dispatchTouchEvent', {
      type: 'touch' + type, touchPoints: xs.map((x, id) => ({ x, y: 380, id }))
    })
    const initial = await page.locator('[data-position]').innerText()
    await page.locator('.specimen a').tap()
    const img = page.locator('.zoom figure:not([inert]) img')
    await img.evaluate(image => image.decode())
    const fit = await img.boundingBox()
    await touch('Start', 145, 245)
    await touch('Move', 110, 280)
    await touch('Move', 65, 325)
    await touch('End')
    const large = await img.boundingBox()
    assert.ok(large.width > fit.width * 2)
    await touch('Start', 230)
    await touch('Move', 140)
    await touch('Move', 95)
    await touch('End')
    assert.ok((await img.boundingBox()).x < large.x - 75)
    const twice = async () => {
      await page.touchscreen.tap(195, 380)
      await page.touchscreen.tap(195, 380)
    }
    await twice()
    assert.deepEqual(await img.boundingBox(), fit)
    await twice()
    assert.ok((await img.boundingBox()).width > fit.width)
    await page.getByRole('button', { name: 'Close', exact: true }).click()
    await page.locator('dialog.zoom').waitFor({ state: 'detached' })
    assert.equal(await page.locator('[data-position]').innerText(), initial)
  })
})
