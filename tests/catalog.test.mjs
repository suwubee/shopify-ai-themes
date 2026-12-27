import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'
import { pagePaths } from './paths.mjs'
import { versions } from './versions.mjs'

const errors = /Liquid (?:syntax )?error[^<\n]*/i
const handle = engine => engine.parseAndRenderSync("{% capture choice %}{% render 'catalog' %}{% endcapture %}{{ choice }}")

test('catalog returns only a handle and preserves the curated and substantial collection thresholds', () => {
  const { engine, globals: { collections } } = renderer()
  assert.equal(handle(engine), 'all')
  collections.frontpage = { handle: 'frontpage', products_count: 3 }
  collections[0].products_count = 7
  assert.equal(handle(engine), 'all')
  collections[0].products_count = 8
  assert.equal(handle(engine), collections[0].handle)
  collections[1].products_count = 9
  assert.equal(handle(engine), collections[1].handle)
  collections.frontpage.products_count = 4
  assert.equal(handle(engine), 'frontpage')
})

test('a captured diagnostic cannot become a collection key for the hero or shelves', () => {
  const view = renderer({ fixture: 'one' })
  // Force a future snippet failure independently of the missing-handle case.
  view.globals.collections.frontpage = { products_count: 'invalid' }
  assert.match(handle(view.engine), errors)
  const html = view.home()
  assert.doesNotMatch(html, errors)
  assert.match(html, /<h1>Coast Striped Mug<\/h1>/)
  assert.match(html, /class="card-link"/)
})

test('deleted collection, product and menu selections leave working fallbacks', () => {
  const { compose } = renderer({ fixture: 'one' })
  const sections = {
    header: { type: 'header', settings: { menu: 'removed' } },
    hero: { type: 'hero', settings: { collection: 'removed', lead_product: 'removed', lead_style: 'product' } },
    shelf: { type: 'featured-products', settings: { collection: 'removed', start_after: '' } },
    finder: { type: 'gift-finder', settings: { question: 'Pick a size' }, block_order: ['a'],
      blocks: { a: { type: '_answer', settings: { collection: 'removed', label: 'Missing' } } } },
    footer: { type: 'footer', blocks: { primary: { type: '_footer-menu', settings: { menu: 'removed' } } } }
  }
  const html = compose({ sections, order: Object.keys(sections) })
  assert.doesNotMatch(html, errors)
  assert.match(html, /<h1>Coast Striped Mug<\/h1>/)
  assert.match(html, /class="card-link"/)
  assert.doesNotMatch(html, /Pick a size/)
})

versions(({ renderer }) => {
  // No browser needed. Keep the full output, including head, drawers and hidden sections.
  for (const fixture of ['normal', 'one', 'no-collections', 'new']) {
    test('all page types without frontpage, ' + fixture, () => {
      for (const path of [...pagePaths, '/recommendations/products?product_id=1', '/search/suggest?q=mug']) {
        const view = renderer({ fixture, path })
        // Also exercise a missing all handle, even when the collection URL resolves.
        if (fixture === 'new') delete view.globals.collections.all
        const html = path.startsWith('/search/suggest') ? view.section('predictive-search') : view.render()
        const failure = html.match(errors)
        assert.ok(!failure, path + ' ' + failure?.[0])
        if (fixture === 'one' && ['/cart', '/404', '/search', '/search?q=nothingfound'].includes(path)) {
          assert.match(html, /class="card-link"/, path)
        }
        if (path === '/') {
          assert.equal(handle(view.engine), 'all')
          const cards = html.match(/class="card-link"/g) ?? []
          if (fixture === 'new') assert.equal(cards.length, 0)
          else assert.ok(cards.length > 0)
          if (fixture === 'one') {
            assert.equal(cards.length, 1)
            assert.match(html, /<h1>Coast Striped Mug<\/h1>/)
          }
        }
      }
    })
  }
})

test('blank facts and numeric settings do not produce claims or comparison errors', () => {
  const view = renderer({ fixture: 'marketing', path: '/products/mug1', settings: { free_shipping: '', low_stock_threshold: '' } })
  const { product } = view.globals
  const { reviews, custom } = product.metafields
  custom.live_viewers.value = ''
  const blocks = { stock: { type: 'stock' }, viewers: { type: 'viewers' } }
  const facts = view.compose({ order: ['facts'], sections: { facts: { type: 'content', blocks, block_order: Object.keys(blocks) } } })
  assert.doesNotMatch(facts, /Liquid (?:syntax )?error|m-stock|m-viewers/)
  for (const [count, rating, scale_max] of [['', 4, 5], [1, '', 5], [1, 4, '']]) {
    reviews.rating_count.value = count
    reviews.rating.value = { rating, scale_max }
    assert.equal(view.engine.parseAndRenderSync("{% render 'rating', product: product %}").trim(), '')
  }
  const shipping = view.engine.parseAndRenderSync("{% render 'commerce-facts', mode: 'shipping' %}")
  assert.equal(shipping.trim(), '')
  const badge = view.engine.parseAndRenderSync("{% render 'badge', product: collections.all.products.last %}")
  assert.equal(badge.trim(), '')
})
