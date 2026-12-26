import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../../', import.meta.url))
export const core = join(root, 'core/theme')
export const registry = join(root, 'core/registry')
export const read = path => readFileSync(path, 'utf8')
export const json = path => JSON.parse(read(path))
export const pretty = data => JSON.stringify(data, null, 2) + '\n'
export const isMain = url => process.argv[1] && resolve(process.argv[1]) === fileURLToPath(url)

export function themeNames(themes = join(root, 'themes')) {
  const overlays = readdirSync(themes, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
  return ['core', ...overlays]
}

export function files(dir, prefix = '') {
  return readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap(entry => {
    const path = prefix + entry.name
    if (entry.isDirectory()) return files(dir, path + '/')
    if (!entry.isFile()) throw Error('Expected a regular file: ' + path)
    return path
  }).sort()
}

export function schema(source) {
  const matches = [...source.matchAll(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/g)]
  if (matches.length !== 1) throw Error('Expected one schema')
  return JSON.parse(matches[0][1])
}

export function defaults(fields = []) {
  return Object.fromEntries(fields.filter(f => f.id).map(f => [f.id, f.default ?? null]))
}

export function safeName(value) {
  if (!/^[\w-]+$/.test(value) || typeof value !== 'string') throw Error('Invalid name: ' + value)
  return value
}
