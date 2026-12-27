import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { renderer } from '../tools/lib/liquid.mjs'
import { core } from '../tools/lib/files.mjs'

function branded(t, path = '/') {
  const dir = mkdtempSync(join(tmpdir(), 'shop-identity-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  cpSync(core, dir, { recursive: true })
  writeFileSync(join(dir, 'snippets/brand-defaults.liquid'), `
    {% case part %}
      {% when 'wordmark' %}<img alt="{{ shop.name }}" src="/wordmark.png">
      {% when 'logo-url' %}//cdn.example.test/wordmark.png
      {% when 'home-title' %}Paper & Ink
      {% when 'home-description' %}Find paper for sketchbooks.
      {% when 'home-share' %}/social.jpg
      {% when 'favicon' %}icon.png
      {% when 'product-notice' %}Store pickup
    {% endcase %}`)
  writeFileSync(join(dir, 'snippets/brand-navigation.liquid'), `
    {% case part %}
      {% when 'header' %}<a href="/pages/studio">Studio</a>
      {% when 'footer' %}<nav><a href="/pages/journal">Journal</a></nav>
      {% when 'support' %}<a href="/pages/help">Help</a>
    {% endcase %}`)
  return renderer({ dir, fixture: 'navigation', path })
}

function header(view, menu = '', message = 'Store pickup') {
  return view.compose({ order: ['mast'], sections: { mast: {
    type: 'header', settings: { menu }, blocks: {
      notice: { type: '_announcement', static: true, settings: { message } }
    }
  } } })
}

test('bundled navigation is a fallback and retains native purchasing and account controls', t => {
  const view = branded(t)
  const fallback = header(view)
  assert.match(fallback, /data-brand-menu/)
  assert.equal(fallback.split('href="/pages/studio"').length, 3)
  assert.match(fallback, /"logo":"https:\/\/cdn.example.test\/wordmark.png"/)
  assert.match(fallback, /shopify-account/)
  assert.match(fallback, /data-open-cart/)
  assert.match(fallback, /Store pickup/)
  const primary = header(view, 'main-menu')
  assert.doesNotMatch(primary, /pages\/studio|data-brand-menu/)
  assert.match(primary, /data-open-cart/)
})

test('the footer keeps native policies, privacy choices and nonduplicate links', t => {
  const view = branded(t)
  view.globals.linklists.footer = { links: [
    { title: 'Help', url: '/pages/help' }, { title: 'Journal', url: '/pages/journal' },
    { title: 'Choices', url: '/pages/data-sharing-opt-out' }, { title: 'Press', url: '/pages/press' }
  ] }
  view.globals.shop.policies = [{ title: 'Terms', url: '/policies/terms-of-service' }]
  const footer = view.compose({ order: ['end'], sections: { end: {
    type: 'footer', settings: { footer_layout: 'columns' }
  } } })
  for (const name of ['help', 'journal', 'data-sharing-opt-out', 'press', 'terms-of-service']) {
    assert.equal(footer.split('/' + name + '"').length, 2, name)
  }
  assert.match(footer, /<strong><a [^>]+><img [^>]+wordmark.png/)
})

test('store metadata has priority over fallback values, which stay on the home page', t => {
  const view = branded(t)
  const head = source => source.engine.parseAndRenderSync("{% render 'head' %}")
  Object.assign(view.globals, { page_title: view.globals.shop.name, page_description: '', page_image: null })
  view.globals.shop.description = ''
  const fallback = head(view)
  assert.match(fallback, /<title>Paper &amp; Ink<\/title>/)
  assert.match(fallback, /Find paper for sketchbooks\./)
  assert.match(fallback, /og:image" content="https?:\/\/[^"]+\/social.jpg"/)
  assert.match(fallback, /href="[^"]*\/icon.png"/)
  Object.assign(view.globals, { page_title: 'Our studio', page_description: 'From the studio' })
  assert.doesNotMatch(head(view), /Paper &amp; Ink|Find paper/)
  const product = branded(t, '/products/mug1')
  assert.doesNotMatch(head(product), /Paper &amp; Ink|social.jpg/)
  assert.doesNotMatch(header(product), /Store pickup/)
  assert.match(header(product, '', 'New location'), /New location/)
})
