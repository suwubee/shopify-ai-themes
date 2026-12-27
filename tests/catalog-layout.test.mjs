import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { renderer } from '../tools/lib/liquid.mjs'
import { versions } from './versions.mjs'

test('A single-item catalogue omits redundant controls and keeps filters removable', () => {
  const store = renderer({ path: '/collections/all', fixture: 'one' })
  const only = store.render()
  assert.match(only, /<browse-results [^>]*data-single-catalog/)
  assert.doesNotMatch(only, /class="facets"/)
  const filtered = renderer({ path: '/collections/all?filter.v.price.gte=1', fixture: 'one' })
  filtered.globals.collection.filters.find(s => s.type === 'price_range').min_value.value = 100
  assert.match(filtered.render(), /class="facets"/)
})

test('Catalog label applies to the all-products list only', () => {
  const store = renderer({ path: '/collections/all', fixture: 'store' })
  const doc = store.document()
  doc.sections.main.settings.catalog_label = 'Every collection & style'
  assert.match(store.compose(doc), /Every collection &amp; style/)
  store.globals.collection.handle = 'prints'
  assert.doesNotMatch(store.compose(doc), /Every collection &amp; style/)
})

versions(({ serve }) => {
  test('Large cards use the same layout width for the image and its source selection', async t => {
    const site = await serve({ fixture: 'store', settings: { large_cards: true } })
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(async () => { await browser.close(); await site.close() })
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(site.url + '/collections/all')
    const grid = page.locator('browse-results .grid')
    const columns = () => grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)
    assert.equal(await columns(), 4)
    assert.match(await grid.locator('.picture img').first().getAttribute('sizes'), /25vw/)
    assert.doesNotMatch(await grid.locator('.picture img').first().getAttribute('sizes'), /16vw/)
    await page.setViewportSize({ width: 390, height: 844 })
    assert.equal(await columns(), 2)
  })
})
