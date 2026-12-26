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
