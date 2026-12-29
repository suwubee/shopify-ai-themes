import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { build } from '../tools/build.mjs'
import { serve } from '../tools/preview.mjs'

const dist = mkdtempSync(join(tmpdir(), 'market-details-'))
let browser, site
before(async () => {
  build('market', { dist })
  site = await serve({ dir: join(dist, 'market'), fixture: 'bag' })
  browser = await chromium.launch({ args: ['--no-sandbox'] })
})
after(async () => {
  await browser?.close()
  await site?.close()
  rmSync(dist, { recursive: true })
})

async function open(t, path) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  t.after(() => page.close())
  await page.goto(site.url + path)
  await page.evaluate(() => document.fonts.ready)
  return page
}

test('Market centres short product searches without stretching the main catalogue', async t => {
  const page = await open(t, '/search?q=mug')
  const grid = page.locator('browse-results .grid')
  assert.equal(await grid.locator('.card').count(), 2)
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const count of [2, 3]) {
      await grid.evaluate((el, count) => {
        if (count === 3) el.append(el.firstElementChild.cloneNode(true))
        else if (el.children.length > 2) el.lastElementChild.remove()
      }, count)
      const row = await grid.locator('.card').evaluateAll(cards => cards.map(el => el.getBoundingClientRect().toJSON()))
      const end = width < 680 ? row[1] : row.at(-1)
      assert.ok(Math.abs(row[0].left + end.right - width) < 2)
      assert.equal(row[0].top, end.top)
      if (width === 1440) assert.ok(row[0].width >= 260 && row[0].width <= 340)
    }
  }
  // A mixed search retains the standard results grid for pages and articles.
  await grid.evaluate(el => el.lastElementChild.replaceWith(document.createElement('a')))
  const mixed = await grid.locator('.card').first().boundingBox()
  await page.goto(site.url + '/collections/all')
  const product = await grid.locator('.card').first().boundingBox()
  assert.equal(mixed.x, product.x)
  assert.equal(mixed.width, product.width)
  const first = await grid.locator('.card').evaluateAll(cards => cards.map(el => el.offsetTop))
  assert.equal(first.filter(top => top === first[0]).length, 6)
})

test('Market distinguishes keyboard focus on a product from its separate quick action', async t => {
  const page = await open(t, '/')
  const card = page.locator('.grid .card').first()
  const link = card.locator('.card-link')
  await link.focus()
  assert.equal(await link.evaluate(el => getComputedStyle(el).textDecorationLine), 'underline')
  assert.equal(await link.evaluate(el => getComputedStyle(el, '::after').outlineStyle), 'solid')
  const button = card.locator('.choose, .quick-add button')
  const background = () => button.evaluate(el => getComputedStyle(el).backgroundColor)
  const idle = await background()
  await page.keyboard.press('Tab')
  assert.ok(await button.evaluate(el => el.matches(':focus-visible')))
  assert.notEqual(await background(), idle)
})

test('Market separates specification labels from values and aligns changing cart totals', async t => {
  const page = await open(t, '/products/mug1')
  const row = page.locator('.product-details .prose tr').first()
  const [key, value] = await row.locator('th, td').evaluateAll(cells => cells.map(el => {
    const { textAlign, backgroundColor } = getComputedStyle(el)
    return { textAlign, backgroundColor }
  }))
  assert.equal(key.textAlign, 'start')
  assert.notEqual(key.backgroundColor, value.backgroundColor)
  await page.goto(site.url + '/cart')
  const figures = await page.locator('main .checkout strong, main .line-actions strong').evaluateAll(els =>
    els.map(el => getComputedStyle(el).fontVariantNumeric))
  assert.ok(figures.length > 1 && figures.every(style => style.includes('tabular-nums')), figures.join(','))
})
