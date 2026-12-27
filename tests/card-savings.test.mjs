import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'

test('A card shows conservative savings only on a consistent, available offer', () => {
  const { engine } = renderer()
  const card = overrides => engine.parseAndRenderSync("{% render 'badge', product: sample %}", { sample: {
    available: true, price_varies: false, compare_at_price_varies: false, price: 1501, compare_at_price: 2000,
    variants: [{ inventory_management: null, inventory_policy: 'deny' }], has_only_default_variant: false, ...overrides
  } }).trim()
  assert.match(card({}), /Sale.*24%/)
  assert.doesNotMatch(card({ price: 1999 }), /%/)
  assert.doesNotMatch(card({ price: 2001 }), /Sale|%/)
  assert.doesNotMatch(card({ price_varies: true }), /Sale|%/)
  assert.doesNotMatch(card({ compare_at_price_varies: true }), /Sale|%/)
  assert.doesNotMatch(card({ available: false }), /Sale|%/)
})
