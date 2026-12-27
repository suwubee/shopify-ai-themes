import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { renderer } from '../tools/lib/liquid.mjs'
import { read } from '../tools/lib/files.mjs'
import { serve, writeStatic } from '../tools/preview.mjs'

test('unsupported Liquid and misspelled Shopify properties fail closed', () => {
  const { engine } = renderer()
  for (const input of [
    '{{ shop.name | missing_filter }}', '{% imaginary %}', '{{ shop.wrong }}',
    '{{ collections.all.products.first.wrong }}', '{{ settings.fake }}',
    '{% if shop.fake %}yes{% endif %}', "{{ 'bad.key' | t }}", "{% content_for 'unknown' %}"
  ]) assert.throws(() => engine.parseAndRenderSync(input), undefined, input)
})

test('dynamic, nested and disabled theme blocks with translated fallbacks', () => {
  const { compose } = renderer({ locale: 'zh-CN' })
  const blocks = {
    a: { type: 'heading', settings: { title: 'A & B' } },
    b: { type: 'text', settings: { text: '<p>Body</p>' } },
    c: { type: 'button', settings: { label: 'Visit', link: '/go' } },
    d: { type: 'heading', disabled: true, settings: { title: 'Hidden' } },
    e: { type: 'image' }
  }
  const group = { type: 'group', blocks, block_order: Object.keys(blocks) }
  const section = { type: '_blocks', blocks: { group }, block_order: ['group'] }
  const html = compose({ order: ['main'], sections: { main: section } })
  assert.match(html, /A &amp; B[\s\S]*<p>Body<\/p>[\s\S]*href="\/go"/)
  assert.doesNotMatch(html, /Hidden|<img/)
  assert.match(renderer({ locale: 'zh-CN' }).home(), /精选商品/)
})

test('static export and loopback preview agree', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'theme-preview-'))
  t.after(() => rmSync(folder, { recursive: true }))
  writeStatic(folder)
  const site = await serve()
  t.after(site.close)
  for (const file of ['index.html', 'assets/base.css', 'images/desk.svg']) {
    const response = await fetch(site.url + '/' + file)
    assert.equal(await response.text(), read(join(folder, file)))
  }
  assert.equal((await fetch(site.url + '/config/settings_data.json')).status, 404)
})

test('preview returns section maps, suggestion formats and keyed cart updates', async t => {
  const site = await serve({ fixture: 'bag' })
  t.after(site.close)
  const get = path => fetch(site.url + path)
  const post = (path, data) => fetch(site.url + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  })
  const { bag, drawer, missing } = await (await get('/cart?sections=bag,drawer,missing')).json()
  assert.match(bag, /class="basket"/)
  assert.match(drawer, /<dialog/)
  assert.equal(missing, null)
  assert.match(await (await get('/search/suggest?q=mug&section_id=predictive-search')).text(), /\$24.00/)
  const suggestions = await (await get('/search/suggest.json?q=mug')).json()
  assert.equal(suggestions.resources.results.products[0].price, '24.00')
  const related = await (await get('/recommendations/products.json?product_id=1&limit=2')).json()
  assert.equal(related.products.length, 2)
  assert.ok(related.products.every(item => item.id !== 1))
  const cart = await (await get('/cart.js')).json()
  const key = cart.items[0].key
  const changed = await (await post('/cart/update.js', { updates: { [key]: 4 } })).json()
  assert.equal(changed.items[0].quantity, 4)
  assert.equal((await post('/cart/change.js', { id: key, quantity: 18 })).status, 422)
  assert.equal((await (await get('/cart.js')).json()).items[0].quantity, 4)
  assert.equal((await (await post('/cart/clear.js', {})).json()).item_count, 0)
})

test('card measurements accept plain text and lists, with one product fact', () => {
  for (const [value, count, expected] of [
    ['12 W', 3, '12 W'], [[], 3, ''], [['320 ml', '210 g', '8 cm', 'Extra'], 1, '320 ml'],
    [['320 ml', '210 g', '8 cm', 'Extra'], 2, '320 ml · 210 g'],
    [['320 ml', '210 g', '<8 cm', 'Extra'], 3, '320 ml · 210 g · &lt;8 cm']
  ]) {
    const view = renderer({ path: '/products/mug1', settings: { card_layout: 'quiet', spec_count: count } })
    const product = view.globals.product
    product.metafields.custom.key_spec = { value, 'list?': Array.isArray(value) }
    const card = view.compose({ order: ['grid'], sections: { grid: { type: 'featured-products', settings: { product_limit: 2 } } } })
    assert.equal(card.match(/class="card-spec">([^<]*)</)?.[1] ?? '', expected)
    const facts = view.render().match(/class="evidence">([^]*?)<\/div>/)?.[1] ?? ''
    if (expected) assert.ok(facts.includes(expected.split(' · ')[0]))
    else assert.equal(facts, '')
    assert.doesNotMatch(facts, /210 g|Extra/)
  }
})

test('missing resource handles are blank, iterable and distinct from nil', () => {
  const { engine } = renderer()
  for (const path of ["collections['missing']", 'pages.missing', 'blogs.missing', 'linklists.missing',
    'all_products.missing', 'articles.missing', 'metaobjects.guide.missing', 'shop.metaobjects.guide.missing']) {
    const source = `{% assign missing = ${path} %}{% if missing == blank %}blank{% endif %}` +
      '{% if missing == nil %}nil{% endif %}{{ missing }}{{ missing.title }}{{ missing.products_count }}' +
      '{% for item in missing %}unexpected{% endfor %}{% for item in missing.links %}unexpected{% endfor %}' +
      '{{ missing.products_count | default: 0 }}'
    assert.equal(engine.parseAndRenderSync(source), 'blank0', path)
  }
  assert.equal(engine.parseAndRenderSync('{{ collections.all.products_count }}|{{ linklists.main-menu.title }}'), '24|Shop')
  assert.equal(engine.parseAndRenderSync('{{ pages.contact.title }}|{{ pages.about.title }}'), 'Contact|Our studio')
})

test('ordered comparisons print Shopify errors at the failing tag, even inside a capture', () => {
  const { engine } = renderer()
  for (const op of ['<', '>', '<=', '>=']) {
    const input = `{% capture message %}\n{% if collections.missing.products_count ${op} 6 %}wrong{% endif %}{% endcapture %}before{{ message }}after`
    assert.equal(engine.renderSync(engine.parse(input, 'sections/test')),
      'before\nLiquid error (sections/test line 2): comparison of String with 6 failedafter')
  }
  assert.equal(engine.parseAndRenderSync("{% if false and '' > 1 %}wrong{% else %}safe{% endif %}"), 'safe')
  assert.equal(engine.parseAndRenderSync("{% if true or '' > 1 %}safe{% endif %}"), 'safe')
  assert.equal(engine.parseAndRenderSync("{% if true or '' > 0 and true %}safe{% endif %}"), 'safe')
  assert.equal(engine.parseAndRenderSync("{% if false and '' >= 1 and true %}wrong{% else %}safe{% endif %}"), 'safe')
  assert.match(engine.parseAndRenderSync("{% if true and '' > 1 or true %}wrong{% endif %}"), /Liquid error/)
  const input = "{% liquid\n  unless '5' > 0\n    echo 'wrong'\n  endunless\n%}"
  assert.equal(engine.renderSync(engine.parse(input, 'snippets/test')), 'Liquid error (snippets/test line 2): comparison of String with 0 failed')
  assert.match(engine.parseAndRenderSync("{% if 0 < '' %}wrong{% endif %}"), /Liquid error .*comparison of Integer with "" failed/)
  assert.equal(engine.parseAndRenderSync("{% if '2026-01-01' <= '2026-01-02' %}yes{% endif %}"), 'yes')
})
