import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { renderer } from '../tools/lib/liquid.mjs'
import { build } from '../tools/build.mjs'
import { json, pretty, read } from '../tools/lib/files.mjs'
import { upgrade } from '../tools/upgrade.mjs'

function scratch(t) {
  const dir = mkdtempSync(join(tmpdir(), 'theme-upgrade-'))
  t.after(() => rmSync(dir, { recursive: true }))
  return dir
}

function mergeOrders(t, installed, edited, release) {
  const dir = scratch(t)
  const inputs = [installed, edited, release].map((block_order, i) => {
    const tree = join(dir, String(i))
    mkdirSync(tree)
    const blocks = Object.fromEntries(block_order.map(id => [id, { type: 'text' }]))
    writeFileSync(join(tree, 'page.json'), pretty({ blocks, block_order }))
    return tree
  })
  const output = join(dir, 'draft')
  const report = upgrade(...inputs, output)
  assert.equal(existsSync(output), !report.conflicts.length)
  return report
}

test('conflicting positions for an identical new block require review', t => {
  const report = mergeOrders(t, ['a', 'b'], ['a', 'x', 'b'], ['a', 'b', 'x'])
  assert.deepEqual(report.conflicts, ['page.json.block_order'])
  assert.equal(report.output, null)
})

test('deleting a reordered block conflicts in either direction', t => {
  const base = ['a', 'b', 'c']
  const moved = ['b', 'a', 'c']
  const removed = ['a', 'c']
  for (const [left, right] of [[moved, removed], [removed, moved], [moved, ['c']]]) {
    assert.deepEqual(mergeOrders(t, base, left, right).conflicts, ['page.json.block_order'])
  }
})

test('deletion still combines with an unrelated reorder and insertion', t => {
  const report = mergeOrders(t, ['a', 'b', 'c'], ['b', 'a', 'c'], ['a', 'x', 'b'])
  assert.deepEqual(report.conflicts, [])
  assert.deepEqual(json(join(report.output, 'page.json')).block_order, ['b', 'a', 'x'])
})

test('building through a distribution alias cannot replace its overlay source', t => {
  const dir = scratch(t)
  const themes = join(dir, 'themes')
  const dist = join(dir, 'dist')
  mkdirSync(join(themes, 'demo'), { recursive: true })
  const source = join(themes, 'demo', 'theme.json')
  writeFileSync(source, '{}')
  symlinkSync(themes, dist, 'dir')
  assert.throws(() => build('demo', { themes, dist }), /outside/)
  assert.equal(read(source), '{}')
})

test('a failed ZIP replacement leaves the previous build intact', t => {
  const dist = scratch(t)
  const { filename } = build('core', { dist })
  const marker = join(dist, 'core', 'prior.txt')
  writeFileSync(marker, 'prior')
  rmSync(join(dist, filename))
  mkdirSync(join(dist, filename))
  assert.throws(() => build('core', { dist }))
  assert.equal(read(marker), 'prior')
})

const generated = '\ufeff/* IMPORTANT: The contents of this file are auto-generated. */\r\n'
const app = 'shopify://apps/example/blocks/size-guide/fixture'

function upgradeFile(t, path, ...versions) {
  const parent = scratch(t)
  const inputs = versions.map((text, i) => {
    const input = join(parent, String(i))
    mkdirSync(input)
    if (text !== undefined) {
      const file = join(input, path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, text)
    }
    return input
  })
  const output = join(parent, 'draft')
  const report = upgrade(...inputs, output)
  assert.equal(existsSync(output), !report.conflicts.length)
  for (const [i, text] of versions.entries()) {
    if (text !== undefined) assert.equal(read(join(inputs[i], path)), text)
  }
  return { report, file: join(output, path) }
}

test('a saved app block and a new native block can populate an initially empty section', t => {
  const page = section => pretty({ sections: { main: { type: 'content', ...section } }, order: ['main'] })
  const guide = { type: app, settings: { label: 'Size // fit', url: 'shopify://pages/fit' } }
  const title = { type: 'heading', settings: { title: 'Size details' } }
  const local = page({ blocks: { guide }, block_order: ['guide'], settings: { alignment: 'center' } })
  const incoming = page({ blocks: { title }, block_order: ['title'], settings: { tone: 'page' } })
  const { report, file } = upgradeFile(t, 'templates/product.json', page({}), generated + local, incoming)
  assert.deepEqual(report.conflicts, [])
  assert.ok(read(file).startsWith(generated))
  const pageData = JSON.parse(read(file).slice(generated.length))
  const { main } = pageData.sections
  assert.deepEqual(main.blocks, { guide, title })
  assert.deepEqual(main.block_order, ['guide', 'title'])
  assert.deepEqual(main.settings, { alignment: 'center', tone: 'page' })
  const preview = renderer({ appBlocks: { [app]: ({ settings }) => '<p>' + settings.label + '</p>' } })
  assert.match(preview.compose(pageData), /Size \/\/ fit.*Size details/s)
})

test('app embeds retain their disabled state and settings when the release adds a separate embed', t => {
  const config = current => pretty({ current, presets: {} })
  const guide = { type: app, disabled: true, settings: { message: 'Keep /* this */' } }
  const extra = { type: 'shopify://apps/example/blocks/feedback/fixture', disabled: true, settings: {} }
  const header = generated + '/* Saved configuration */\r\n'
  const { report, file } = upgradeFile(t, 'config/settings_data.json', config({}),
    header + config({ blocks: { guide } }), config({ blocks: { extra }, density: 'compact' }))
  assert.deepEqual(report.conflicts, [])
  assert.ok(read(file).startsWith(header))
  assert.deepEqual(JSON.parse(read(file).slice(header.length)).current, { blocks: { guide, extra }, density: 'compact' })
})

test('an app replacement cannot inherit edits belonging to the previous app', t => {
  const config = (type, disabled) => pretty({ current: { blocks: { guide: { type, disabled, settings: {} } } } })
  const path = 'config/settings_data.json'
  const { report } = upgradeFile(t, path, config(app, true), config(app, false),
    config('shopify://apps/example/blocks/feedback/fixture', true))
  assert.deepEqual(report.conflicts, [path + '.current.blocks.guide.type'])
})

test('custom order settings are not structural Shopify ID lists', t => {
  const page = order => {
    const guide = { type: app, settings: { order } }
    const main = { type: 'content', blocks: { guide }, block_order: ['guide'] }
    return pretty({ sections: { main }, order: ['main'] })
  }
  const path = 'templates/product.json'
  const { report } = upgradeFile(t, path, page(['a']), page(['b']), page(['c']))
  assert.deepEqual(report.conflicts, [path + '.sections.main.blocks.guide.settings.order'])
})

test('export formatting alone does not block a retirement, but merchant edits do', t => {
  const path = 'templates/page.old.json'
  const base = pretty({ sections: { intro: { type: 'content' } }, order: ['intro'] })
  const unchanged = generated + JSON.stringify(JSON.parse(base))
  const { report, file } = upgradeFile(t, path, base, unchanged, undefined)
  assert.deepEqual(report.removed, [path])
  assert.equal(existsSync(file), false)
  const deleted = upgradeFile(t, path, base, undefined, unchanged)
  assert.deepEqual(deleted.report.preserved, [path])
  assert.equal(existsSync(deleted.file), false)
  for (const local of [unchanged.replace('"content"', '"story"'), '/* Local notes */' + base, generated + '/* Shop */' + base]) {
    assert.deepEqual(upgradeFile(t, path, base, local, undefined).report.conflicts, [path])
  }
})

test('same-ID additions with different settings stay in conflict', t => {
  const path = 'config/settings_data.json'
  const config = text => pretty({ current: { blocks: { support: { type: app, settings: { text } } } } })
  const { report } = upgradeFile(t, path, pretty({ current: {} }), config('Merchant'), config('Release'))
  assert.deepEqual(report.conflicts, [path + '.current.blocks.support'])
})

test('an app asset named order is not a theme section list', t => {
  const path = 'assets/widget.json'
  const data = id => pretty({ sections: { x: {}, y: {}, z: {} }, order: [id] })
  const { report } = upgradeFile(t, path, data('x'), data('y'), data('z'))
  assert.deepEqual(report.conflicts, [path + '.order'])
})
