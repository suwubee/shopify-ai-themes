import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { renderer } from '../tools/lib/liquid.mjs'
import { section, documentFor } from './arrangements.mjs'
import { versions } from './versions.mjs'

const body = html => html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''

test('directory sorting uses the full catalog before pagination and keeps English and translated links', () => {
  const read = (order, page = 1) => {
    const view = renderer({ path: '/collections?page=' + page, prefix: '/fr' })
    const groups = view.globals.collections
    const sample = groups[0]
    groups.splice(0, groups.length, ...Array.from({ length: 27 }, (_, i) => ({
      ...sample, title: 'Group ' + String(27 - i).padStart(2, '0'), url: '/fr/collections/g' + i,
      all_products_count: i + 1, products_count: i + 1, published_at: new Date(2025, 0, (i + 2) % 27 + 1).toISOString()
    })))
    const doc = documentFor({ main: section('list-collections', { directory_order: order }) })
    return [...view.compose(doc).matchAll(/href="\/fr\/collections\/g(\d+)"/g)].map(m => +m[1])
  }
  for (const [mode, first] of Object.entries({ store: 0, az: 26, za: 0, most: 26, least: 0, newest: 24, oldest: 25 })) {
    const all = [...read(mode), ...read(mode, 2)]
    assert.equal(all[0], first, mode)
    assert.equal(new Set(all).size, 27, mode)
  }
})

test('search distinguishes articles and pages without trusting HTML or inventing a price', () => {
  const view = renderer({ path: '/search?q=about' })
  const results = [{ ...view.globals.article, object_type: 'article', excerpt_or_content: '<em>First story</em>' },
    { object_type: 'page', title: 'Care & size', url: '/pages/care', content: '<b>Measure</b> twice.' }]
  Object.assign(view.globals.search, { results, results_count: 2 })
  const main = body(view.render())
  assert.match(main, /First story/)
  assert.match(main, /Measure twice/)
  assert.match(main, /Care &amp; size/)
  assert.doesNotMatch(main, /<em>First|<b>Measure|quick-add|class="price"/)
})

versions(({ renderer, serve, name }) => {
  test('support and brand pages retain the merchant page, with no fabricated answers or history', () => {
    const help = renderer({ path: '/pages/about?view=faq' })
    const doc = help.document()
    assert.ok(doc.sections.answers)
    const output = body(help.render())
    assert.equal(output.match(/<h1[ >]/g)?.length, 1)
    assert.match(output, /name="contact\[email\]"/)
    assert.doesNotMatch(output, /<details class="fold"/)
    const entry = doc.sections.answers.blocks.faq.blocks.first
    entry.settings = { question: 'Custom question?', answer: '<p>Verified answer</p>' }
    assert.match(help.compose(doc), /Custom question\?[^]*Verified answer/)
    const about = renderer({ path: '/pages/about?view=about' })
    assert.ok(about.document().sections.history)
    assert.doesNotMatch(body(about.render()), /class="timeline"/)
    assert.match(body(about.render()), /Our studio/)
  })

  test('404 has a genuine search form, a catalog escape and unique IDs', () => {
    const html = renderer({ path: '/404', prefix: '/fr' }).render()
    assert.doesNotMatch(html, /\/assets\/browse\.(?:css|js)/)
    for (const path of ['/search', '/collections/all']) {
      assert.match(renderer({ path }).render(), /\/assets\/browse\.css/)
    }
    const page = body(html)
    assert.match(page, /action="\/fr\/search"/)
    assert.match(page, /href="\/fr\/collections\/all"/)
    assert.match(page, /href="\/fr"/)
    const ids = [...html.matchAll(/ id="(Search-[^"]+)"/g)].map(m => m[1])
    assert.equal(new Set(ids).size, ids.length)
  })

  if (name === 'joy') test('Joy product prices and selectable thumbnails remain legible at phone and desktop sizes', async t => {
    const site = await serve({fixture: 'full'})
    const browser = await chromium.launch({args:['--no-sandbox']})
    t.after(async () => {await browser.close(); await site.close()})
    const page = await browser.newPage()
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({width, height: 900})
      await page.goto(site.url + '/products/mug1')
      const price = await page.locator('main .identity .price').first().evaluate(el => getComputedStyle(el).fontVariantNumeric)
      assert.match(price, /tabular-nums/)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
      await page.goto(site.url + '/collections/all')
      const card = await page.locator('.grid .card h3').first().evaluate(el => getComputedStyle(el).textWrapStyle)
      assert.equal(card, 'pretty')
    }
  })
})
