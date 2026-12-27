import { test } from 'node:test'
import assert from 'node:assert/strict'
import { join, dirname } from 'node:path'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { checkLookups } from '../tools/lib/lookup-check.mjs'
import { check, packageLimits } from '../tools/check.mjs'
import { spawnSync } from 'node:child_process'
import { core, registry, read, json, pretty, schema } from '../tools/lib/files.mjs'

const index = 'templates/index.json'
const config = 'config/settings_schema.json'
const hero = 'sections/hero.liquid'
const host = 'sections/content.liquid'
const store = 'locales/en.default.json'
const label = 'locales/en.default.schema.json'
const fields = id => ({ id, type: 'link_list', label: 't:fields.menu' })
const instances = (n, create) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['id' + i, create(i)]))
const blocks = n => instances(n, () => ({ type: 'heading' }))
const parent = (children, type = 'content') => ({ type, blocks: children, block_order: Object.keys(children) })
const page = sections => ({ sections, order: Object.keys(sections) })
const cases = [
  ['drop-slice', f => f.append(hero, "{{ collection.products | slice: 1, 2 }}")],
  ['drop-slice', f => f.append(hero, "{% liquid\n assign items = shelf.products\n echo items | slice: start, limit\n%}")],
  ['drop-slice', f => f.append(hero, "{% assign rows = search.results | slice: 0, 12 %}")],
  ['capture-key', f => f.replace(hero, 'assign choice = choice | strip', '')],
  ['capture-key', f => f.append(hero, "{% capture raw_key %}{% render 'catalog' %}{% endcapture %}{{ collections[raw_key].title }}")],
  ['lookup-number', f => f.replace('snippets/catalog.liquid', ' | default: 0', '')],
  ['lookup-number', f => f.append(hero, "{% assign shelf = section.settings.collection | default: collections[key] %}{% if shelf.products_count > 0 %}{% endif %}")],
  ['lookup-number', f => f.append(hero, "{% if collections['gone'].products_count > 0 %}{% endif %}")],
  ['lookup-number', f => f.append(hero, "{% unless 1 <= collections[key].all_products_count %}{% endunless %}")],
  ['lookup-number', f => f.append(hero, "{% liquid\n assign chosen = blogs['gone']\n if chosen.comments_count >= 1\n endif\n%}")],
  ['lookup-number', f => f.append(hero, "{% if linklists.missing.links.size < 6 %}{% endif %}")],
  ['lookup-number', f => f.append(hero, "{% if section.settings.collection.products_count > offset %}{% endif %}")],
  ['lookup-number', f => f.append(hero, "{% if true %}{% elsif pages[handle].content.size > 100 %}{% endif %}")],
  ['corner-radius', f => f.append('assets/skin.css', '.buy {border-radius: 100px}')],
  ['corner-radius', f => f.append('assets/skin.css', ':root { --radius-pill: 100px; }')],
  ['corner-radius', f => f.append('assets/product.css', '.pill {border-start-end-radius: 999px}')],
  ['corner-radius', f => f.append(hero, '<style>.hero{ border-radius: 0 50% }</style>')],
  ['corner-radius', f => f.append('assets/base.css', '.swatch, .buy { border-radius: 50%; }')],
  ['theme-info', f => f.edit(config, doc => { delete doc[0].theme_support_url })],
  ['declined', f => f.record('declined', doc => { delete doc[0].alternative })],
  ['module-shape', f => f.record('modules', doc => { delete doc.H02.hook })],
  ['module-shape', f => f.record('modules', doc => { delete doc.D07.fill })],
  ['script-url', f => f.append('assets/theme.js', "\nform.set('sections_url', root + '/cart')")],
  ['script-url', f => f.append('assets/theme.js', "\nconst input = {sections_url: root + 'cart'}")],
  ['script-html', f => f.append('assets/theme.js', "\nObject.assign(el, { innerHTML: cached })")],
  ['script-html', f => f.append(hero, '<script type="module">panel.innerHTML = source</script>')],
  ['script-url', f => f.append('assets/theme.js', "\nlet endpoint = routes.root; endpoint += 'cart'; fetch(endpoint)")],
  ['script-url', f => f.append('assets/theme.js', "\nlink.href += fragment")],
  ['script-url', f => f.append('assets/theme.js', "\nconst path = root + 'cart/' + action; fetch(path)")],
  ['script-url', f => f.append('assets/theme.js', "\nfetch(`/search?q=${query}`)")],
  ['script-html', f => f.append('assets/theme.js', "\nelement.innerHTML = history.state.html")],
  ['script-html', f => f.append('assets/theme.js', "\nel['outerHTML'] = value")],
  ['file-size', f => f.put('AGENTS.md', 'a'.repeat(30000))],
  ['module-count', f => f.record('modules', doc => { delete doc.A01 })],
  ['module-id', f => f.record('faq', doc => { doc.modules.push('X11') })],
  ['module-component', f => f.record('modules', doc => { doc.F10.components = ['unknown'] })],
  ['module-shape', f => f.record('modules', doc => { delete doc.E03.needs })],
  ['doc', f => f.put('snippets/icon.liquid', '<svg></svg>')],
  ['missing-render', f => f.append(hero, "{% render 'nowhere' %}")],
  ['missing-section', f => f.append('layout/theme.liquid', "{% section 'absent' %}")],
  ['missing-sections', f => f.edit(index, doc => { doc.sections.lead.type = 'absent' })],
  ['missing-blocks', f => f.edit(index, doc => { doc.sections.shelf.blocks.card.type = 'absent' })],
  ['missing-blocks', f => f.append(hero, "{% content_for 'block', type: 'lost', id: 'lost' %}")],
  ['path', f => f.put('notes.txt', 'notes')],
  ['required', f => f.remove(index)],
  ['required', f => f.remove('locales/ja.json')],
  ['json', f => f.put(index, '{')],
  ['schema', f => f.put(hero, 'x')],
  ['copy', f => f.append(hero, '<h1>Buy a product</h1>')],
  ['color', f => f.append('assets/base.css', 'body { color: #ffeedd }')],
  ['color', f => f.append('assets/skin.css', 'body { color: rgb(2 3 4) }')],
  ['color', f => f.append('assets/skin.css', 'body { color: rebeccapurple }')],
  ['color', f => f.append(hero, '<svg fill="#fff"></svg>')],
  ['color-setting', f => f.schema(hero, doc => doc.settings.push({ ...fields('colour'), type: 'color' }))],
  ['palette', f => f.edit(config, doc => { delete doc.flatMap(g => g.settings ?? []).find(field => field.id === 'palette').default.brand })],
  ['palette', f => f.record('palettes', doc => { doc.marine.colors.accent = '#00000000' })],
  ['palette-count', f => f.record('palettes', doc => { delete doc.marine })],
  ['palette-name', f => f.record('palettes', doc => { delete doc.marine.name.zh })],
  ['palette-setting', f => f.edit(config, doc => { doc.flatMap(g => g.settings ?? []).find(field => field.id === 'palette').label = 'Brand' })],
  ['palette-setting', f => f.schema(host, doc => doc.settings.push({ type: 'color_palette', id: 'other' }))],
  ['tones', f => f.record('tones', doc => { doc.brand = 'surface' })],
  ['tone', f => f.schema(hero, doc => doc.settings[0].options.pop())],
  ['locale-missing', f => f.edit(store, doc => { delete doc.general.cart })],
  ['locale-unused', f => f.edit(label, doc => { doc.unused = 'Unused' })],
  ['locale-params', f => f.edit(store, doc => { doc.product.from = 'From' })],
  ['locale-count', f => f.put(store, pretty(instances(3401, () => 'a')))],
  ['locale-value', f => f.edit(store, doc => { doc.general.cart = 'a'.repeat(1001) })],
  ['name', f => f.edit(label, doc => { doc.components.hero = 'a'.repeat(26) })],
  ['label', f => f.schema(hero, doc => { doc.settings[0].label = 'Tone' })],
  ['setting-unused', f => f.schema(hero, doc => doc.settings.push(fields('unused')))],
  ['setting-undefined', f => f.append(hero, '{{ section.settings.ghost }}')],
  ['setting-undefined', f => f.append(hero, '{{ settings.ghost }}')],
  ['setting-undefined', f => f.append(hero, '{{ settings.palette.btn }}')],
  ['setting-scope', f => f.append(hero, '{{ block.settings.id }}')],
  ['range', f => f.edit(index, doc => { doc.sections.shelf.settings.product_limit = 60 })],
  ['checkbox', f => f.edit('config/settings_data.json', doc => { doc.current.motion = 1 })],
  ['select', f => f.edit(index, doc => { doc.sections.lead.settings.tone = 'red' })],
  ['id', f => f.schema(hero, doc => doc.settings.push(fields('Not valid!')))],
  ['id', f => f.schema(hero, doc => doc.settings.push(fields('heading')))],
  ['placement-reason', f => f.record('hero', doc => { delete doc.placementReason })],
  ['commerce-facts', f => f.append(hero, '{{ settings.delivery_time }}')],
  ['form-scope', f => f.append(hero, '{{ form.errors }}')],
  ['mixed-blocks', f => f.schema(host, doc => doc.blocks.push({ type: 'local', name: 'Local' }))],
  ['app-host', f => f.append('layout/theme.liquid', "{% section 'content' %}")],
  ['app-resource', f => f.schema(host, doc => doc.settings.push(fields('primary'), fields('secondary')))],
  ['app-limit', f => f.schema(host, doc => { doc.blocks[1].limit = 1 })],
  ['generated-host', f => f.schema('sections/_blocks.liquid', doc => { doc.presets = [] })],
  ['children', f => f.replace('sections/cart-drawer.liquid', "{% content_for 'blocks' %}", '')],
  ['children', f => f.replace(host, "{% content_for 'blocks' %}", '')],
  ['registry-path', f => f.record('hero', doc => { doc.id = 'other' })],
  ['registry-source', f => f.record('hero', doc => { doc.sources.other = 'section.settings.missing' })],
  ['registry-slot', f => f.record('hero', doc => { doc.slots = ['absent'] })],
  ['registry-parent', f => f.record('_announcement', doc => { doc.parents = ['content'] })],
  ['registry-pages', f => f.record('hero', doc => { doc.pages = ['product'] })],
  ['registry-shape', f => f.record('hero', doc => { delete doc.ai })],
  ['registry-children', f => f.record('hero', doc => { doc.children = ['text'] })],
  ['registry-missing', f => f.put('snippets/extra.liquid', read(join(core, 'snippets/mark.liquid')))],
  ['instance-name', f => f.edit(index, doc => { doc.sections.lead.name = 'a'.repeat(101) })],
  ['instance-id', f => f.put(index, pretty(page({ 'bad key': { type: 'hero' } })))],
  ['placement', f => f.put(index, pretty(page({ head: { type: 'header' } })))],
  ['order', f => f.edit(index, doc => { doc.sections.shelf.block_order = ['card'] })],
  ['depth', f => {
    let entry = { type: 'text' }
    for (let i = 0; i < 8; i++) entry = parent({ nested: entry }, 'group')
    f.put(index, pretty(page({ a: parent({ entry }) })))
  }],
  ['section-count', f => f.put(index, pretty(page(instances(26, () => ({ type: 'hero' })))))],
  ['max-blocks', f => f.schema(host, doc => { doc.max_blocks = 51 })],
  ['block-count', f => f.put(index, pretty(page({ a: parent({ ...blocks(50), app: { type: 'shopify://apps/test' } }) })))],
  ['total-blocks', f => f.put(index, pretty(page(instances(25, () => parent(blocks(51))))))],
  ['limit-blocks', f => { for (let i = 0; i < 294; i++) f.put('blocks/test' + i + '.liquid', '') }],
  ['limit-groups', f => { for (let i = 0; i < 19; i++) f.put('sections/test' + i + '.json', pretty(page({}))) }],
  ['limit-templates', f => { for (let i = 0; i < 1000; i++) f.put('templates/page.' + i + '.json', pretty(page({}))) }],
  ['liquid-size', f => f.schema(host, doc => doc.settings.push({ ...fields('custom'), type: 'liquid', default: 'x'.repeat(51201) }))],
  ['file-size', f => f.put('AGENTS.md', '页'.repeat(16667))],
  ['file-size', f => f.put('DESIGN.md', 'x'.repeat(50000))],
  ...[index, config, 'sections/footer-group.json', 'config/settings_data.json', store, hero].map(file =>
    ['file-size', f => f.append(file, ' '.repeat(1536 * 1024))])
]

test('lookup checks allow real page objects, iteration, literals and numeric defaults', () => {
  checkLookups(hero, `
    {% capture key %}{% render 'catalog' %}{% endcapture %}
    {% assign clean = key | strip %}{{ collections[clean].products | where: 'available' | slice: 0, 1 }}
    {% assign label = 'collections[key]' %}{{ label | slice: 1 }}
    {% capture literal %}all{% endcapture %}{{ collections[literal].title }}
    {% raw %}{{ collections[key].products | slice: 0, 2 }}{% endraw %}
    {% assign count = collections[handle].products_count | default: 0 %}
    {% if count > 0 and collection.products_count > 0 %}{% endif %}
    {% if collections.size > 0 and 'linklists.foo.links.size > 0' != blank %}{% endif %}
    {% for group in collections %}{% if group.products_count > 0 %}{% endif %}{% endfor %}
    {% if cart.item_count > 0 and shop.policies.size > 0 %}{% endif %}
    {% raw %}{% if pages.gone.content.size > 0 %}{% endif %}{% endraw %}
  `, [], assert.fail)
})

test('aggregate upload limits including inclusive boundaries', () => {
  const valid = { count: 100000, codeBytes: 250 * 1024 ** 2, zipBytes: 50 * 1024 ** 2 }
  packageLimits(valid, assert.fail)
  for (const [field, rule] of [['count', 'limit-files'], ['codeBytes', 'code-size'], ['zipBytes', 'zip-size']]) {
    const errors = []
    packageLimits({ ...valid, [field]: valid[field] + 1 }, id => errors.push(id))
    assert.deepEqual(errors, [rule])
  }
})

test('CLI JSON failures are machine readable and exit with 1', t => {
  const dir = mkdtempSync(join(tmpdir(), 'theme-cli-'))
  t.after(() => rmSync(dir, { recursive: true }))
  cpSync(core, dir, { recursive: true })
  unlinkSync(join(dir, 'snippets/icon.liquid'))
  const cli = spawnSync(process.execPath, ['tools/check.mjs', '--json', dir], { encoding: 'utf8' })
  assert.equal(cli.status, 1)
  assert.ok(JSON.parse(cli.stdout).errors.some(error => error.rule === 'missing-render'))
})

test('each broken fixture reports its own rule', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'theme-check-'))
  t.after(() => rmSync(temp, { recursive: true }))
  const dir = join(temp, 'theme')
  const records = join(temp, 'registry')
  cpSync(core, dir, { recursive: true })
  cpSync(registry, records, { recursive: true })
  assert.deepEqual(check(dir, records).errors, [])
  for (const [i, [rule, change]] of cases.entries()) {
    await t.test(rule + ' #' + i, sub => {
      const touched = new Map()
      function put(file, value, base = dir) {
        const target = join(base, file)
        touched.set(target, join(base === dir ? core : registry, file))
        mkdirSync(dirname(target), { recursive: true })
        if (value === null) unlinkSync(target)
        else writeFileSync(target, value)
      }
      function edit(file, mutate, base = dir) {
        const obj = json(join(base, file))
        mutate(obj)
        put(file, pretty(obj), base)
      }
      sub.after(() => {
        for (const [file, original] of touched) {
          try { cpSync(original, file) } catch (e) {
            if (e.code !== 'ENOENT') throw e
            unlinkSync(file)
          }
        }
      })
      change({
        put, edit, remove: file => put(file, null),
        append: (file, value) => put(file, read(join(dir, file)) + value),
        replace: (file, from, to) => put(file, read(join(dir, file)).replace(from, to)),
        record: (key, mutate) => edit(key + '.json', mutate, records),
        schema(file, mutate) {
          const source = read(join(dir, file))
          const config = schema(source)
          mutate(config)
          put(file, source.split('{% schema %}')[0] + '{% schema %}' + pretty(config) + '{% endschema %}')
        }
      })
      const { errors } = check(dir, records)
      assert.ok(errors.some(item => item.rule === rule), JSON.stringify(errors.slice(0, 4)))
    })
  }
})
