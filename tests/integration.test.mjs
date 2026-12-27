import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderer } from '../tools/lib/liquid.mjs'
import { documentFor, section } from './arrangements.mjs'

const entry = year => section('_milestone', { year, title: 'Tools & materials', sentence: 'We opened the workshop.' })
const story = blocks => documentFor({ story: section('content', {}, { history: section('timeline', {}, blocks) }) })

test('timeline requires complete merchant entries and keeps the first eight in order', () => {
  const view = renderer()
  const empty = story({ one: entry(''), two: section('_milestone', { year: '2000' }) })
  assert.doesNotMatch(view.compose(empty), /timeline|class="region"|2000/)
  assert.match(renderer({ designMode: true }).compose(empty), /data-shopify-editor-block/)
  const entries = Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['year' + i, entry(String(2000 + i))]))
  const html = view.compose(story(entries))
  assert.equal(html.match(/<li\b/g).length, 8)
  assert.match(html, /2000[^]*Tools &amp; materials[^]*2007/)
  assert.doesNotMatch(html, /2008/)
})

test('volume offer does not repeat beside quantity unless the cart changes the next tier', () => {
  const view = renderer({ path: '/products/mug1', fixture: 'full' })
  const variant = view.globals.product.selected_or_first_available_variant
  variant.quantity_price_breaks = [{ minimum_quantity: 3, price: 2100 }]
  const page = view.render()
  assert.match(page, /data-break="3"/)
  assert.match(page, /data-next-tier hidden/)
})
