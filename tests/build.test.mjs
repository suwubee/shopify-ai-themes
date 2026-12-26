import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, digest } from '../tools/build.mjs'
import { checkRepository } from '../tools/check.mjs'
import { core, files, json, pretty, read } from '../tools/lib/files.mjs'

function sandbox(t) {
  const path = mkdtempSync(join(tmpdir(), 'theme-build-'))
  t.after(() => rmSync(path, { recursive: true }))
  return { dist: join(path, 'dist'), themes: join(path, 'themes') }
}

test('deterministic clean tree and byte-identical ZIP', t => {
  const options = sandbox(t)
  const dir = join(options.dist, 'core')
  const a = build('core', options)
  const first = readFileSync(dir + '.zip')
  writeFileSync(join(dir, 'old'), '')
  const b = build('core', options)
  assert.deepEqual(a, b)
  assert.deepEqual(files(dir), ['AGENTS.md', 'DESIGN.md', ...files(core)].sort())
  for (const path of files(core)) assert.equal(read(join(dir, path)), read(join(core, path)))
  assert.deepEqual(first, readFileSync(dir + '.zip'))
  assert.equal(first.readUInt32LE(0), 0x04034b50)
  assert.equal(first.readUInt16LE(first.length - 12), files(core).length + 2)
})

test('overlay defaults, locales, compositions, hooks and pinned replacements', t => {
  const options = sandbox(t)
  const base = join(options.themes, 'demo')
  const out = join(options.dist, 'demo')
  const put = (file, text) => {
    mkdirSync(join(base, file, '..'), { recursive: true })
    writeFileSync(join(base, file), text)
  }
  const page = json(join(core, 'templates/index.json'))
  page.sections.lead.settings.heading = 'Welcome'
  const manifest = {
    defaults: { palette: { brand: '#124537' }, motion: false },
    locales: { 'en.default': { general: { menu: 'Browse' } } },
    compositions: { 'templates/index.json': page }
  }
  function run(changes = {}) {
    put('theme.json', pretty({ ...manifest, ...changes }))
    return build('demo', options)
  }
  put('skin.css', '@layer skin { body { line-height: 1.6 } }')
  put('files/snippets/mark.liquid', read(join(core, 'snippets/mark.liquid')) + '<i></i>')
  run()
  assert.ok(read(join(out, 'snippets/mark.liquid')).endsWith('<i></i>'))
  assert.match(read(join(out, 'assets/skin.css')), /1\.6/)
  assert.equal(json(join(out, 'locales/en.default.json')).general.menu, 'Browse')
  assert.equal(json(join(out, 'templates/index.json')).sections.lead.settings.heading, 'Welcome')
  assert.match(read(join(out, 'config/settings_schema.json')), /#124537/)
  assert.throws(() => run({ name: 'z'.repeat(51) }), /Theme name/)
  assert.throws(() => run({ defaults: { unknown: 1 } }), /Unknown setting/)
  assert.throws(() => run({ locales: { 'en.default': { unknown: 1 } } }), /Unknown target/)
  assert.throws(() => run({ compositions: { 'templates/missing.json': page } }), /Unknown composition/)
  const path = 'snippets/price.liquid'
  const before = read(join(core, path))
  const pin = { sha256: digest(before), reason: 'Price spacing' }
  assert.throws(() => run({ replacements: { [path]: pin } }), /Unused replacement/)
  put('files/' + path, before + '\n')
  assert.throws(() => run(), /Undeclared/)
  assert.throws(() => run({ replacements: { [path]: { ...pin, reason: ' ' } } }), /reason/)
  assert.throws(() => run({ replacements: { [path]: { ...pin, sha256: 'old' } } }), /Stale/)
  assert.match(checkRepository(options.themes).errors[0].message, /Stale/)
  assert.equal(read(join(out, path)), before)
  assert.equal(run({ replacements: { [path]: pin } }).replacements.length, 1)
  assert.deepEqual(checkRepository(options.themes).replacements, [{ name: 'demo', file: path, reason: pin.reason }])
  assert.equal(read(join(out, path)), before + '\n')
  assert.throws(() => build('../', options), /Invalid name/)
})
