import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { json, registry } from '../tools/lib/files.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { colorFilters } from '../tools/lib/color.mjs'

const tones = json(join(registry, 'tones.json'))
const curated = json(join(registry, 'palettes.json'))

// Compute WCAG ratios without the renderer's rounding or colour helpers.
function luminance(hex) {
  const n = Number.parseInt(hex.slice(1), 16)
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
    const v = ((n >> (16 - index * 8)) & 255) / 255
    return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  }, 0)
}
function ratio(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

// Reference the specified stops, independently of Liquid's loop and filters.
function blend(fg, bg, percent) {
  const channels = [1, 3, 5].map(offset => {
    const read = value => Number.parseInt(value.slice(offset, offset + 2), 16)
    const start = read(bg)
    return Math.round(start + (read(fg) - start) * percent / 100)
  })
  return '#' + channels.map(c => c.toString(16).padStart(2, '0')).join('')
}

function verifyStops(v, palette, label) {
  const score = (a, b) => Number(ratio(a, b).toFixed(1))
  function foreground(fill) {
    if (score(fill, palette.on_surface) >= 4.6) return palette.on_surface
    return score(fill, '#ffffff') > score(fill, '#000000') ? '#ffffff' : '#000000'
  }
  const bg = v.surface
  const fg = foreground(bg)
  function ramp(start, threshold) {
    for (let percent = 0; percent < 100; percent += 10) {
      const stop = blend(fg, start, percent)
      if (score(stop, bg) >= threshold) return stop
    }
    return fg
  }
  assert.equal(v.text, fg, label)
  assert.equal(v.border, blend(fg, bg, 16), label)
  assert.equal(v['text-muted'], ramp(blend(fg, bg, 65), 4.6), label)
  assert.equal(v['control-border'], ramp(bg, 3.1), label)
  assert.equal(v.link, ramp(palette.brand, 4.6), label)
  assert.equal(v['highlight-text'], ramp(palette.accent, 4.6), label)
  assert.equal(v.action, ramp(palette.brand, 3.1), label)
  for (const fill of ['highlight', 'raised', 'action']) assert.equal(v['on-' + fill], foreground(v[fill]), label)
  const hover = blend(v['on-action'], v.action, 12)
  const safe = score(hover, bg) >= 3.1 && score(hover, v['on-action']) >= 4.6
  assert.equal(v['action-hover'], safe ? hover : v.action, label)
}

function* palettes() {
  for (const [name, { colors }] of Object.entries(curated)) yield [name, colors]
  const keys = Object.values(tones)
  for (const grey of [0, 1, 88, 89, 90, 114, 115, 116, 117, 118, 119, 120, 147, 148, 149, 150, 254, 255]) {
    const value = '#' + grey.toString(16).padStart(2, '0').repeat(3)
    yield [value, Object.fromEntries(keys.map(key => [key, value]))]
  }
  let seed = 0xbad5eed
  function next() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return '#' + (seed >>> 8).toString(16).padStart(6, '0')
  }
  for (let i = 0; i < 320; i++) yield [seed, Object.fromEntries(keys.map(key => [key, next()]))]
}

test('Shopify filter examples and half-channel rounding', () => {
  assert.equal(colorFilters.color_mix('#E800B0', '#00936F', 50), '#744a90')
  assert.equal(colorFilters.color_mix('#fff', '#000', 10), '#1a1a1a')
  assert.equal(colorFilters.color_contrast('#000', '#fff'), 21)
  assert.equal(colorFilters.color_contrast('#E800B0', '#D9D8FF'), 3.0)
})

test('real Liquid tokens, 350 palettes × 11 complete tones', () => {
  const liquid = renderer()
  for (const [seed, palette] of palettes()) {
    const css = liquid.tokens(palette)
    const results = [...css.matchAll(/\[data-tone="(\w+)"\]\s*\{(\s*--color-[^}]+)}/g)]
    assert.deepEqual(results.map(m => m[1]), Object.keys(tones))
    for (const [, tone, rules] of results) {
      const v = Object.fromEntries([...rules.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6});/gi)].map(m => [m[1], m[2]]))
      const label = seed + ' ' + tone
      assert.equal(v.surface, palette[tones[tone]], label)
      assert.equal(v.highlight, palette.accent, label)
      assert.equal(v.raised, palette.surface_2, label)
      assert.equal(v.focus, v.text, label)
      verifyStops(v, palette, label)
      function pair(a, b, threshold) {
        assert.ok(v[a] && v[b], label + ' missing ' + a + '/' + b)
        const actual = ratio(v[a], v[b])
        assert.ok(actual >= threshold, `${label} ${a} ${v[a]} / ${b} ${v[b]} = ${actual}`)
      }
      for (const role of ['text', 'text-muted', 'link', 'highlight-text', 'focus']) pair(role, 'surface', 4.5)
      for (const role of ['action', 'action-hover', 'control-border']) pair(role, 'surface', 3)
      for (const fill of ['action', 'raised', 'highlight']) pair('on-' + fill, fill, 4.5)
      pair('on-action', 'action-hover', 4.5)
    }
  }
})
