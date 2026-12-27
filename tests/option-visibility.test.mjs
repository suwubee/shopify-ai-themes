import assert from 'node:assert/strict'
import { test } from 'node:test'
import { versions } from './versions.mjs'

versions(({ renderer }) => {
  test('a named single value remains visible on the product and feature with the native variant', () => {
    const view = renderer({ path: '/products/lamp1?variant=201' })
    const item = view.globals.product
    const variant = item.selected_variant
    assert.equal(item.has_only_default_variant, true)
    assert.doesNotMatch(view.render(), /class="choices"|data-choice=/)
    Object.assign(variant, { title: 'one-size', options: ['one-size'] })
    item.has_only_default_variant = false
    item.options_with_values = [{
      name: 'Size', position: 1, selected_value: 'one-size',
      values: [{ id: 11, name: 'one-size', selected: true, variant, swatch: null, product_url: null }]
    }]
    const quick = () => view.engine.parseAndRenderSync("{% render 'quick-action', item: product, host: 'test', banner: false %}")
    for (const html of [view.render(), view.section('featured-product')]) {
      const controls = html.split('data-product-controls')[1].split('</product-view>')[0]
      assert.match(controls, /class="choices" role="group" aria-label="Size"/)
      assert.match(controls, /data-choice="11" href="[^"]*variant=201" aria-current="true"/)
      assert.match(controls, /<span>one-size<\/span>/)
      assert.match(controls, /data-selected="201"/)
      assert.match(controls, /name="id" value="201"/)
    }
    assert.match(quick(), /name="id" value="201"/)
    variant.inventory_quantity = 0
    assert.doesNotMatch(quick(), /class="quick-add"/)
    assert.match(view.render(), /class="button buy"[^>]* disabled/)
  })

  test('fixed dimensions stay in combination links while sold-out options remain selectable', () => {
    const view = renderer({ path: '/products/mug1?variant=102' })
    const item = view.globals.product
    const colour = item.options_with_values[0]
    const fixed = {
      name: 'Size', selected_value: 'M',
      values: [{ id: 11, name: 'M', selected: true, swatch: null, variant: item.selected_variant, product_url: null }]
    }
    const picker = () => view.engine.parseAndRenderSync("{% render 'choices', product: product %}")
    for (const first of [true, false]) {
      item.options_with_values = first ? [fixed, colour] : [colour, fixed]
      item.options_with_values.forEach((option, index) => { option.position = index + 1 })
      const html = picker()
      assert.match(html, /aria-label="Size"/)
      assert.match(html, /data-choice="11" href="[^"]*variant=102" aria-current="true"/)
      assert.match(html, /data-choice="2" href="[^"]*variant=102" aria-current="true"/)
      assert.match(html, /data-choice="3" href="[^"]*variant=103"[^>]*>.*?Sold out/s)
      const choice = colour.values[0]
      const original = choice.variant
      choice.variant = null
      assert.ok(picker().includes('?option_values=' + (first ? '11,1' : '1,11')))
      choice.variant = original
    }
    colour.values.shift()
    assert.equal(picker().match(/data-choice=/g)?.length, 3)
  })
})
