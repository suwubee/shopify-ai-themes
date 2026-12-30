import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { isDeepStrictEqual as same } from 'node:util'
import { files, isMain, pretty } from './lib/files.mjs'

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const keys = (...objects) => new Set(objects.flatMap(Object.keys))

// Keep the merchant's order of surviving IDs. Place new upstream entries
// after their closest surviving predecessor, including other new entries.
function order(base, shop, next) {
  if (![base, shop, next].every(ids => new Set(ids).size === ids.length && ids.every(id => typeof id === 'string'))) return
  const retained = base.filter(id => shop.includes(id) && next.includes(id))
  // Filtering to surviving IDs alone hides a move against a deletion, or
  // different placements for the same insertion. Ignore unrelated additions.
  const [original, edited, fresh] = [base, shop, next].map(ids => new Map(ids.map((id, i) => [id, i])))
  const moved = (id, left, right) => {
    for (const [peer, i] of left) {
      if (right.has(peer) && (i < left.get(id)) !== (right.get(peer) < right.get(id))) return true
    }
    return false
  }
  for (const id of shop) {
    if (!original.has(id) && fresh.has(id) && moved(id, edited, fresh)) return
  }
  for (const id of base) {
    if (edited.has(id) !== fresh.has(id) && moved(id, original, edited.has(id) ? edited : fresh)) return
  }
  const local = shop.filter(id => retained.includes(id))
  const upstream = next.filter(id => retained.includes(id))
  if (!same(local, upstream) && !same(local, retained) && !same(upstream, retained)) return
  const [first, second] = same(local, retained) ? [next, shop] : [shop, next]
  const result = first.filter(id => !base.includes(id) || second.includes(id))
  let index = 0
  for (const id of second) {
    if (result.includes(id)) index = result.indexOf(id) + 1
    else if (!base.includes(id)) result.splice(index++, 0, id)
  }
  return result
}

// Follow Shopify containers, not the spelling of an arbitrary app setting.
function child(scope, key, container) {
  if (scope === 'entries') return 'entry'
  if (scope === 'entry' && key === 'settings') return 'settings'
  if (scope === 'root' && key === 'current') return 'current'
  if (scope === 'root' && key === 'order' && record(container.sections)) return 'ids'
  if (scope === 'root' || scope === 'entry' || scope === 'current') {
    if (key === 'blocks' || key === 'sections') return 'entries'
    if (key === 'block_order' && record(container.blocks)) return 'ids'
  }
  return 'value'
}

function merge(base, shop, next, path, conflicts, scope) {
  if (same(shop, base)) return next
  if (same(next, base) || same(shop, next)) return shop
  // Shopify can omit empty maps and orders. Two unrelated additions can
  // share the container, but different blocks under one new ID still collide.
  if (base === undefined) {
    if (scope === 'entries' || scope === 'settings') base = {}
    if (scope === 'ids') base = []
  }
  if ([base, shop, next].every(record)) {
    if (scope === 'entry' && shop.type !== next.type) {
      conflicts.push(path + '.type')
      return shop
    }
    const result = Object.create(null)
    for (const key of keys(base, shop, next)) {
      const get = obj => Object.hasOwn(obj, key) ? obj[key] : undefined
      const value = merge(get(base), get(shop), get(next), path + '.' + key, conflicts, child(scope, key, shop))
      if (value !== undefined) result[key] = value
    }
    return result
  }
  if (scope === 'ids' && [base, shop, next].every(Array.isArray)) {
    const ids = order(base, shop, next)
    if (ids) return ids
  }
  conflicts.push(path)
  return shop
}

function document(bytes) {
  const text = bytes.toString()
  const header = text.match(/^\s*(?:\/\*(?:[^*]|\*(?!\/))*\*\/\s*)*/)[0]
  return { header, data: JSON.parse(text.slice(header.length)) }
}

// A generated export banner is not a merchant edit. Retain conflicts on
// custom header notes, malformed documents or any difference in the data.
function exportOnly(base, saved) {
  try {
    const before = document(base)
    const after = document(saved)
    const notes = doc => doc.header.trim()
      .replace(/^\/\*[\s*-]*IMPORTANT: The contents of this file are auto-generated\.[^]*?\*\//, '').trim()
    return notes(before) === notes(after) && same(before.data, after.data)
  } catch {
    return false
  }
}

export function upgrade(installed, merchant, incoming, output) {
  const roots = [installed, merchant, incoming].map(path => realpathSync(path))
  const target = resolve(output)
  if (existsSync(target)) throw Error('Output already exists')
  const dest = join(realpathSync(dirname(target)), basename(target))
  if (roots.some(path => dest === path || dest.startsWith(path + sep))) throw Error('Output must be outside all three inputs')
  const trees = roots.map(path => new Set(files(path)))
  const result = new Map()
  const report = { updated: [], preserved: [], removed: [], merged: [], conflicts: [], output: null }
  for (const path of new Set(trees.flatMap(set => [...set]))) {
    const bytes = trees.map((set, i) => set.has(path) ? readFileSync(join(roots[i], path)) : undefined)
    const [base, shop, next] = bytes
    let value = shop
    if (same(shop, next)) {
      // Both sides already agree.
    } else if (same(base, shop)) {
      value = next
      report[next ? 'updated' : 'removed'].push(path)
    } else if (same(base, next)) report.preserved.push(path)
    else if (path.endsWith('.json') && base && (!shop || !next) && exportOnly(base, shop ?? next)) {
      value = undefined
      report[shop ? 'removed' : 'preserved'].push(path)
    } else if (path.endsWith('.json') && bytes.every(Boolean)) {
      const [original, local, fresh] = bytes.map(document)
      const scope = /^(assets|locales)\//.test(path) ? 'value' : 'root'
      const data = merge(original.data, local.data, fresh.data, path, report.conflicts, scope)
      value = Buffer.from(local.header + pretty(data))
      report.merged.push(path)
    } else report.conflicts.push(path)
    if (value) result.set(path, value)
  }
  if (!report.conflicts.length) {
    mkdirSync(dest)
    for (const [path, bytes] of result) {
      mkdirSync(dirname(join(dest, path)), { recursive: true })
      writeFileSync(join(dest, path), bytes, { flag: 'wx' })
    }
    report.output = dest
  }
  return report
}

if (isMain(import.meta.url)) {
  try {
    const args = process.argv.slice(2)
    if (args.length !== 4) throw Error('Use upgrade.mjs INSTALLED SHOP NEW_BUILD EMPTY_OUTPUT_PATH')
    const report = upgrade(...args)
    console.log(pretty(report))
    if (report.conflicts.length) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
