import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderer } from '../tools/lib/liquid.mjs'
import { documentFor, section } from './arrangements.mjs'

const entry = year => section('_milestone', { year, title: 'Tools & materials', sentence: 'We opened the workshop.' })
const story = blocks => documentFor({ story: section('content', {}, { history: section('timeline', {}, blocks) }) })

test('timeline keeps entries with a title or sentence and keeps the first eight in order', () => {
  const view = renderer()
  const empty = story({ one: section('_milestone'), two: section('_milestone', { year: '2000' }) })
  assert.doesNotMatch(view.compose(empty), /timeline|class="region"|2000/)
  assert.match(renderer({ designMode: true }).compose(empty), /data-shopify-editor-block/)
  const partial = story({ a: section('_milestone', { year: '2019', title: '创立工作室' }), b: section('_milestone', { sentence: 'Opened the studio.' }) })
  partial.sections.story.blocks.history.settings.heading = 'Our story & craft'
  const result = view.compose(partial)
  assert.match(result, /Our story &amp; craft[^]*2019[^]*创立工作室[^]*Opened the studio/)
  assert.doesNotMatch(result, /<(strong|h3|p)>\s*<\/\1>/)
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
