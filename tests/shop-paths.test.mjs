import { test } from 'node:test'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'
import { versions } from './versions.mjs'
import { section, documentFor } from './arrangements.mjs'

const links = out => [...out.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m => m[1])
const row = (view, settings = {}) => view.compose(documentFor({ links: section('shortcuts', settings) }))
const main = html => html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''

test('use chosen destinations first, skipping duplicates, empty groups and self links', () => {
  const view = renderer({ path: '/collections/kitchen', prefix: '/fr' })
  const selection = ['missing', 'audio', 'audio', 'kitchen']
  assert.deepEqual(links(row(view, { selection, guide_page: 'sizing', journal: 'journal', show_directory: true })),
    ['/fr/collections/audio', '/fr/collections', '/fr/pages/sizing', '/fr/blogs/journal'])
  view.globals.linklists.shop.links = [{ title: 'Care', url: '/fr/pages/care' }, { title: 'Also care', url: '/fr/pages/care' }]
  assert.deepEqual(links(row(view, { selection, destinations: 'shop' })), ['/fr/pages/care'])
  assert.deepEqual(links(row(view, { selection: ['missing'] })), [])
})

test('keep real product memberships and avoid suggesting an unrelated range', () => {
  const view = renderer({ path: '/products/mug1' })
  assert.deepEqual(links(row(view)), ['/collections/kitchen'])
  view.globals.product.collections = []
  assert.deepEqual(links(row(view)), [])
  assert.deepEqual(links(row(view, { show_directory: true })), ['/collections'])
  assert.equal(row(renderer({ fixture: 'new' }), { show_directory: true, journal: 'journal' }).trim().replace(/<[^>]*>/g, '').trim(), '')
})

test('a guide leads with its own content and retains real products and a working jump target', () => {
  const view = renderer({ path: '/collections/kitchen?view=guide' })
  const output = main(view.render())
  assert.match(output, /name="view" value="guide"/)
  assert.doesNotMatch(main(renderer({ path: '/collections/kitchen?view=guide&page=2' }).render()), /href="#Products-|class="prose"/)
  assert.match(output, /href="#Products-[^"]+"/)
  assert.ok(output.includes('id="' + output.match(/href="#(Products-[^"]+)"/)[1] + '"'))
  assert.ok(output.indexOf('class="prose"') < output.indexOf('class="grid"'))
  assert.equal(output.split('class="prose"').length, 2)
  assert.match(output, /\/products\/mug1/)
  assert.doesNotMatch(row(view, { selection: ['kitchen'] }), /href=/)
})

test('the article shopping shelf needs an explicit collection, including in a translated shop', () => {
  const view = renderer({ path: '/blogs/journal/morning?view=shop', prefix: '/fr' })
  assert.doesNotMatch(main(view.render()), /data-shelf=/)
  const explicit = section('featured-products', { collection: 'kitchen', curated_only: true })
  view.globals.article.metafields = { custom: { featured_collection: { type: 'single_line_text_field', value: 'audio' } } }
  assert.match(view.compose(documentFor({ shelf: explicit })), /\/fr\/collections\/kitchen/)
  assert.doesNotMatch(main(view.render()), /data-shelf=/)
  view.globals.article.metafields = { custom: { featured_collection: { type: 'collection_reference', value: view.globals.collections.audio } } }
  const output = main(view.render())
  assert.match(output, /data-shelf=/)
  assert.ok(links(output).includes('/fr/collections/audio'))
  assert.doesNotMatch(output, /\/products\/mug1/)
})

versions(({ renderer, serve }) => {
  test('odd guide tiles stay centered and round frames do not become ovals on phones', async t => {
    const site = await serve()
    t.after(() => site.close())
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(() => browser.close())
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })
    await page.goto(site.url)
    const selection = ['stationery', 'audio', 'kitchen']
    await page.setContent(renderer().home(documentFor({ topics: section('collection-tiles', { selection }) })))
    const layout = await page.locator('.category-grid').evaluate(grid => {
      const tiles = [...grid.querySelectorAll('.tile')]
      const picture = tiles[0].querySelector('.picture')
      picture.style.setProperty('--ratio', '0.75')
      const photo = picture.querySelector('img')
      photo.style.aspectRatio = '3 / 4'
      const img = photo.getBoundingClientRect()
      const list = grid.getBoundingClientRect()
      const last = tiles.at(-1).getBoundingClientRect()
      return { count: tiles.length, round: grid.dataset.shape === 'round',
        centered: Math.abs(last.left + last.right - list.left - list.right) < 2,
        square: Math.abs(img.width - img.height) < 1 }
    })
    assert.ok(layout.count >= 3 && layout.count % 2)
    if (layout.round) assert.ok(layout.square)
    assert.ok(layout.centered)
  })

  test('guide pages, collection guides and shoppable articles preserve the original page and heading', () => {
    for (const path of ['/pages/about?view=guide', '/collections/kitchen?view=guide', '/blogs/journal/morning?view=shop']) {
      const output = main(renderer({ path }).render())
      assert.equal(output.match(/<h1[ >]/g)?.length, 1, path)
      assert.ok(links(output).includes('/collections'), path)
      assert.doesNotMatch(output, /Liquid (syntax )?error|translation missing/i)
    }
    assert.match(main(renderer({ path: '/products/mug1' }).render()), /href="\/collections\/kitchen"/)
    assert.doesNotMatch(main(renderer({ path: '/pages/about?view=..%2Fproduct' }).render()), /category-grid/)
  })
})
