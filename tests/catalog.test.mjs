import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'
import { pagePaths } from './paths.mjs'
import { versions } from './versions.mjs'

const errors = /Liquid (?:syntax )?error[^<\n]*/i
const handle = engine => engine.parseAndRenderSync("{% capture choice %}{% render 'catalog' %}{% endcapture %}{{ choice | strip }}")

test('left trim retains the first whitespace character unless the previous delimiter consumed it', () => {
  const { engine } = renderer()
  for (const [source, result] of [
    [' \n  {%- echo 1 %}', ' 1'], ['text \n  {%- echo 1 %}', 'text1'],
    ['{% echo 0 -%}\n  {%- echo 1 %}', '01'], ['{% echo 0 %}\n  {{- 1 }}', '0\n1']
  ]) assert.equal(engine.parseAndRenderSync(source), result)
})

test('collection products and search results slice as text even through aliases and pagination', () => {
  const { engine } = renderer({ path: '/collections/all', fixture: 'one-frontpage' })
  for (const source of ['collections.all.products', 'collection.products', 'search.results']) {
    const probe = `{% assign rows = ${source} %}{% assign cut = rows | slice: 0, 2 %}` +
      '{{ cut | size }}|{{ cut | first | json }}|{% for row in cut %}once{{ row.title }}{% endfor %}|' +
      '{% assign tail = rows | slice: 6, 2 %}{{ tail | size }}{% if tail == blank %}empty{% endif %}|' +
      '{% for row in rows limit: 2 %}{{ row.id }}{% endfor %}|{% for row in rows offset: 6 limit: 2 %}extra{% endfor %}' +
      "{{ rows | where: 'available', true | where: 'variants_count', 1 | slice: 0, 2 | size }}"
    assert.equal(engine.parseAndRenderSync(probe), '2|null|once|2|1|1')
    if (!source.startsWith('collections.')) {
      assert.equal(engine.parseAndRenderSync(`{% paginate ${source} by 12 %}${probe}{% endpaginate %}`), '2|null|once|2|1|1')
    }
  }
})

test('one product with an empty frontpage supplies the hero and just one shelf card', () => {
  const view = renderer({ fixture: 'one-frontpage' })
  for (const capture of ["{% capture choice %}{% render 'catalog' %}{% endcapture %}",
    "{% liquid\n capture choice\n render 'catalog'\n endcapture\n%}"]) {
    assert.equal(view.engine.parseAndRenderSync(capture +
      '{% assign clean = choice | strip %}{{ choice }}|{{ clean }}|{{ collections[choice].products_count }}|' +
      '{{ collections[clean].products_count }}|{{ collections.frontpage.products_count }}|{{ collections.size }}'), '\nall|all||1|0|1')
  }
  const html = view.home()
  assert.deepEqual([html.match(/<h1>(.*?)<\/h1>/)?.[1], (html.match(/class="card-link"/g) ?? []).length],
    [view.globals.collections.all.products[0].title, 1])
  assert.doesNotMatch(html, /coming soon|Liquid error/i)
})

test('an empty frontpage counts as a collection but leaves no empty footer column', () => {
  const section = { type: 'footer', settings: { footer_layout: 'columns' } }
  const footer = renderer({ fixture: 'one-frontpage' }).compose({ order: ['foot'], sections: { foot: section } })
  assert.doesNotMatch(footer, /<h2>Collections<\/h2>/)
  assert.match(footer, /href="\/collections\/all"/)
})

test('search cards match the current page in order', () => {
  for (const page of [1, 2]) {
    const view = renderer({ path: '/search?q=a&page=' + page })
    const links = [...view.section('main').matchAll(/class="card-link" href="([^"]+)"/g)]
    const expected = view.globals.search.results.slice((page - 1) * 12, page * 12)
    assert.ok(expected.length > 0)
    assert.deepEqual(links.map(link => link[1]), expected.map(product => product.url))
  }
})

test('stripped catalog returns only a handle and preserves the curated and substantial collection thresholds', () => {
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
