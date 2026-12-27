import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ serve }) => {
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  for (const fixture of ['one', 'store']) {
    test('Card controls follow the price and stay aligned with the media, ' + fixture, async t => {
      const site = await serve({ fixture })
      const page = await browser.newPage()
      t.after(async () => { await page.close(); await site.close() })
      await page.goto(site.url + '/collections/all')
      await page.evaluate(() => document.fonts.ready)
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 })
        const results = await page.locator('browse-results .card').evaluateAll(nodes => nodes.slice(0, 6).map(node => {
          const el = selector => node.querySelector(selector)
          const action = el('.quick-add button, .choose')
          if (!action) return null
          const rect = selector => el(selector).getBoundingClientRect()
          const { left, width } = rect('.picture, .no-photo')
          const button = action.getBoundingClientRect()
          return {
            label: action.textContent.trim(), height: button.height,
            below: button.top >= rect('.price').bottom - 1,
            middle: Math.abs(button.left + button.width / 2 - left - width / 2) < 1,
            copy: Math.abs(rect('.card-link').left - left) < 1
          }
        }).filter(Boolean))
        assert.ok(results.length, 'expected a purchasable fixture')
        for (const result of results) {
          assert.ok(result.below && result.middle && result.height >= 44 && result.copy, JSON.stringify({ width, result }))
          assert.ok(result.label.length > 1 && result.label !== '+')
        }
      }
    })
  }
})

versions(({ serve }) => {
  test('Portrait catalogues and solitary results use the full image column', async t => {
    const site = await serve({ fixture: 'store' })
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(async () => { await browser.close(); await site.close() })
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    await page.goto(site.url + '/collections/all')
    const grid = page.locator('browse-results .grid')
    await grid.evaluate(node => {
      for (const tile of node.querySelectorAll('.card .picture')) {
        tile.setAttribute('data-portrait', '')
        tile.style.setProperty('--ratio', '.75')
      }
    })
    const photo = grid.locator('.picture img:first-child').first()
    const coverage = () => photo.evaluate(el => el.clientWidth / el.closest('.card').clientWidth)
    assert.ok(await coverage() > .98)
    await grid.evaluate(node => node.replaceChildren(node.querySelector('.card:has(.picture)')))
    await page.setViewportSize({ width: 1440, height: 900 })
    assert.ok(await coverage() > .98)
    const result = await grid.locator('.card').evaluate(el => {
      const box = el.getBoundingClientRect()
      return [box.width, box.x + box.width / 2, innerWidth / 2]
    })
    assert.equal(result[0], 400)
    assert.ok(Math.abs(result[1] - result[2]) < 2)
  })
})
