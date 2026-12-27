import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { core } from '../tools/lib/files.mjs'
import { renderer } from '../tools/lib/liquid.mjs'

function art(t, options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'theme-media-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  cpSync(core, dir, { recursive: true })
  writeFileSync(join(dir, 'snippets/theme-media.liquid'), `
    {% case placement %}
      {% when 'banner' %}<img src="banner.webp" loading="{{ loading }}" fetchpriority="{{ priority }}">
      {% when 'eyebrow' %}<small>Studio</small>
      {% when 'caption' %}<p>Our edit</p>
      {% when 'story' %}{% if link == '/pages/guide' %}<img src="guide.webp">{% endif %}
    {% endcase %}`)
  return renderer({ dir, fixture: 'one-frontpage', ...options })
}

const lead = settings => ({ type: 'hero', settings: { image: null, heading: 'Spring', lead_style: 'range', ...settings } })
const guide = settings => ({ type: 'picture-text', settings: { title: 'Our guide', link: '/pages/guide', ...settings } })
const page = (...rows) => ({ order: Object.keys(rows), sections: { ...rows } })

test('optional artwork keeps the heading and a real collection action for a solitary product', t => {
  const theme = art(t)
  const html = theme.compose(page(lead(), guide()))
  assert.match(html, /data-theme-media/)
  assert.match(html, /<small>Studio<\/small>\s*<h1>Spring<\/h1>\s*<p>Our edit<\/p>/)
  assert.match(html, /href="\/collections\/all"/)
  assert.match(html, /src="banner.webp" loading="eager" fetchpriority="high"/)
  assert.match(html, /src="guide.webp"/)
  assert.match(theme.compose(page(guide(), lead())), /src="banner.webp" loading="lazy" fetchpriority="auto"/)
})

test('merchant photos, product leads and unrelated pages retain their native content', t => {
  const theme = art(t, { fixture: 'store' })
  const image = theme.globals.collections.all.products.find(p => p.featured_image).featured_image
  const html = theme.compose(page(lead({ image }), guide({ image }), guide({ link: '/pages/about' }), lead({ lead_style: 'product' })))
  assert.doesNotMatch(html, /banner\.webp|guide\.webp|data-theme-media|Our edit|<small>Studio/)
  assert.ok(html.includes(image.src))
  const landing = art(t, { path: '/pages/about' })
  assert.doesNotMatch(landing.compose(page(lead(), guide())), /banner\.webp|guide\.webp|data-theme-media/)
})

test('stock themes retain the native fallback and a custom banner cannot link to an empty shelf', t => {
  const normal = renderer({ fixture: 'one-frontpage' }).compose(page(lead()))
  assert.doesNotMatch(normal, /data-theme-media/)
  assert.match(normal, /href="\/products\//)
  const empty = art(t, { fixture: 'new' }).compose(page(lead()))
  assert.match(empty, /src="banner.webp"/)
  assert.doesNotMatch(empty, /href="\/collections\/all"/)
})
