import { test } from 'node:test'
import assert from 'node:assert/strict'
import { section, documentFor } from './arrangements.mjs'
import { renderer } from '../tools/lib/liquid.mjs'

test('theme font stacks accept both quoted Shopify font names and bare fixture family names', () => {
  for (const family of ['Instrument Sans', '"Instrument Sans"']) {
    const view = renderer()
    for (const key of ['body_font', 'heading_font']) {
      const face = view.globals.settings[key]
      view.globals.settings[key] = { ...face, family, fallback_families: 'sans-serif' }
    }
    const css = view.tokens()
    for (const key of ['body', 'heading']) {
      assert.equal(css.match(new RegExp('--font-' + key + ': ([^;]+);'))?.[1], '"Instrument Sans", sans-serif')
    }
  }
})

test('the catalog hero fits a portrait collection photo but respects a chosen banner', () => {
  const view = renderer()
  const group = view.globals.collections.kitchen
  const hero = image => view.compose(documentFor({ lead: section('hero', { collection: 'kitchen', lead_style: 'catalog', image }) }))
  group.image = { ...group.featured_image, aspect_ratio: 0.75 }
  assert.match(hero(null), /class="hero-item"/)
  assert.doesNotMatch(hero('mug1'), /class="hero-item"/)
  group.image.aspect_ratio = 1.8
  assert.doesNotMatch(hero(null), /class="hero-item"/)
})
