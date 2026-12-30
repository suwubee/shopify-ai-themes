import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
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
