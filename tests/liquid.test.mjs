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
