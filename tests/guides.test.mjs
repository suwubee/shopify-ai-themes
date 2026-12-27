import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { artifacts, catalog, guides } from '../tools/map.mjs'
import { build } from '../tools/build.mjs'
import { changes, recolor } from '../tools/recolor.mjs'
import { core, files, json, pretty, read, registry, root } from '../tools/lib/files.mjs'

const sandbox = t => {
  const dir = mkdtempSync(join(tmpdir(), 'palette-'))
  t.after(() => rmSync(dir, { recursive: true }))
  return dir
}

test('maps and marked source guides are current and cover the public contract', () => {
  const data = catalog()
  for (const [path, contents] of artifacts()) assert.equal(read(path), contents, path)
  const documented = new Set()
  for (const lang of ['en', 'zh']) {
    const text = read(join(root, 'docs/MARKETING' + (lang === 'en' ? '' : '.zh-CN') + '.md'))
    const rows = text.split('\n').filter(line => /^\| [A-H]\d\d /.test(line))
    assert.equal(rows.length, 80)
    for (const line of rows) {
      const [, id, name, slot, route, rule] = line.split('|').map(s => s.trim())
      documented.add(id)
      const entry = data.modules[id]
      assert.equal(entry.name[lang], name)
      assert.equal(entry.rule[lang], rule)
      if (lang === 'en') {
        assert.equal(entry.slot, slot)
        assert.equal(entry.route, route)
      }
    }
  }
  assert.deepEqual([...documented].sort(), Object.keys(data.modules).sort())
  const paths = files(core).filter(file => /^(blocks|sections|snippets)\/.*\.liquid$/.test(file))
  assert.deepEqual(data.components.map(c => c.file).sort(), paths)
  const built = guides(data)
  assert.ok(Buffer.byteLength(built['AGENTS.md']) < 30000)
  for (const token of data.tokens) assert.ok(built['DESIGN.md'].includes(token))
  for (const c of data.components) {
    assert.ok(built['AGENTS.md'].includes(c.file.replace('.liquid', '')))
    assert.ok(built['AGENTS.md'].includes(c.aliases.zh[0]))
  }
})

test('phrase and evaluation counts match the published lists in both languages', () => {
  const cases = json(join(root, 'evals/cases.json'))
  assert.ok(read(join(root, 'evals/README.md')).includes(cases.length + ' requests'))
  for (const suffix of ['', '.zh-CN']) {
    const table = read(join(root, 'prompts/sidekick-phrases' + suffix + '.md')).split('## ')[0]
    const requests = table.split('\n').filter(line => line.startsWith('| ')).slice(2).map(line => line.split('|')[1])
    assert.ok(read(join(root, 'README' + suffix + '.md')).includes('[' + requests.length + ' '))
    for (const name of ['Coupon', 'Free shipping progress bar', 'Featured product', 'Video demonstration']) {
      assert.ok(requests.some(line => /built-in|主题自带/.test(line) && line.includes(name)), name)
    }
  }
})

test('registry distinguishes stated shop terms from missing values and third-party services', () => {
  const { components, modules } = catalog()
  const component = id => components.find(c => c.id === id)
  for (const c of components) {
    for (const rule of c.ai.ask) assert.match(rule, /missing|conflict|contradict/i, c.id)
  }
  assert.match(component('_free-shipping').ai.may.join(' '), /free_shipping.*stated/)
  assert.match(component('commerce-facts').ai.may.join(' '), /stated.*returns/)
  assert.ok(modules.G05.components.includes('commerce-facts'))
  for (const id of ['G09', 'H06']) {
    assert.equal(modules[id].status, 'app')
    assert.match(modules[id].hook, /cart .*cart-drawer @app/)
  }
})

test('ten pulled themes, formatting, named preset, preserved references, conflicts and a dry run', t => {
  const dir = sandbox(t)
  const colors = json(join(registry, 'palettes.json')).marine.colors
  const targets = Array.from({ length: 10 }, (_, i) => join(dir, String(i)))
  const content = targets.map((folder, i) => {
    mkdirSync(join(folder, 'config'), { recursive: true })
    const active = {
      logo: 'literal "quote" and a brace }',
      sections: { example: { blocks: [{ accent: '{{ settings.palette.tint_1 }}', text: colors.brand }] } },
      palette: { ...colors, tint_2: '#abcdef' }, heading: '{{ settings.palette.brand }}'
    }
    const data = i % 2 ? { current: 'My preset', presets: { 'My preset': active } } : { current: active }
    const before = '/*\r\n  Shopify theme editor\r\n*/\r\n' + JSON.stringify(data, null, i % 3).replaceAll('\n', '\r\n') + '\r\n'
    writeFileSync(join(folder, 'config/settings_data.json'), before)
    cpSync(join(core, 'config/settings_schema.json'), join(folder, 'config/settings_schema.json'))
    writeFileSync(join(folder, 'DESIGN.md'), '# Design\n\n## Decision log\n\nPrevious decision\n')
    return before
  })
  const extra = join(dir, 'unrelated')
  mkdirSync(join(extra, 'config'), { recursive: true })
  writeFileSync(join(extra, 'config/settings_data.json'), '{"current":{}}')
  const logs = []
  const run = args => recolor(args, text => logs.push(text))
  const input = ['--set', 'brand=#ffffff', 'accent=#123456', ...targets, dir, extra]
  run(input)
  const output = logs.join('\n')
  assert.equal((output.match(/on-action\/action-hover /g) ?? []).length, 110)
  assert.match(output, /Nearest usable shade/)
  assert.match(output, /sections.example.blocks.0.accent/)
  assert.match(output, /Skipped .*incompatible palette/)
  assert.match(output, /Skipped .*Missing config/)
  for (const [i, folder] of targets.entries()) {
    assert.equal(read(join(folder, 'config/settings_data.json')), content[i])
    assert.doesNotMatch(read(join(folder, 'DESIGN.md')), /Palette change/)
  }
  run([...input, '--write'])
  for (const [i, folder] of targets.entries()) {
    const before = content[i]
    const start = before.indexOf('"palette"')
    const expected = before.slice(0, start) + before.slice(start).replace(colors.brand, '#ffffff').replace(colors.accent, '#123456')
    assert.equal(read(join(folder, 'config/settings_data.json')), expected)
    assert.match(read(join(folder, 'DESIGN.md')), /Previous decision[^]*brand #164ad5 → #ffffff/)
  }
  assert.equal(existsSync(join(extra, 'DESIGN.md')), false)
  run(['--palette', '茴香', targets[0], '--write'])
  const saved = read(join(targets[0], 'config/settings_data.json'))
  assert.ok(saved.includes('#abcdef') && saved.includes('#fbfaf4'))
  assert.match(logs.join('\n'), /palette.tint_2 #abcdef kept/)
  for (const args of [['--brand', 'red'], ['--palette', 'missing'], ['--set', 'other=#ffffff'],
    ['--all', '--theme', 'core', '--palette', 'marine']]) assert.throws(() => changes([...args, dir]))
})

test('repository theme recolor, inherited defaults, all themes and built guide log', t => {
  const dir = sandbox(t)
  const themes = join(dir, 'themes')
  const child = join(themes, 'studio')
  cpSync(join(core, 'config'), join(dir, 'core/theme/config'), { recursive: true })
  mkdirSync(join(dir, 'core/agents'))
  mkdirSync(child, { recursive: true })
  writeFileSync(join(child, 'theme.json'), pretty({ defaults: { motion: false } }))
  const run = args => recolor([...args, '--write'], () => {}, dir)
  run(['--theme', 'studio', '--brand', '#101010'])
  run(['--all', '--set', 'tint_1=#aaa'])
  assert.deepEqual(json(join(child, 'theme.json')).defaults, { motion: false, palette: { brand: '#101010', tint_1: '#aaaaaa' } })
  assert.match(read(join(dir, 'core/theme/config/settings_schema.json')), /#aaaaaa/)
  const dist = join(dir, 'dist')
  build('studio', { dist, themes })
  assert.match(read(join(dist, 'studio/DESIGN.md')), /brand #164ad5 → #101010/)
  assert.equal(read(join(dist, 'studio/AGENTS.md')), guides()['AGENTS.md'])
})

test('a recoloured overlay retains one decision log after rebuilding', () => {
  const theme = '## Example\nKeep the catalogue legible.\n## Decision log\n- 2026-01-01 | Request | brand | previous | checked\n'
  const text = guides(catalog(), theme)['DESIGN.md']
  assert.equal(text.match(/^## Decision log$/gm).length, 1)
  assert.ok(text.trim().endsWith('previous | checked'))
})
