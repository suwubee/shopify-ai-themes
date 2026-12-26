import { checkLinks } from './lib/links.mjs'
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { build } from './build.mjs'
import { artifacts } from './map.mjs'
import { isMain, read, root } from './lib/files.mjs'
import { check } from './lib/validate.mjs'

export { check, packageLimits } from './lib/validate.mjs'

// Exercise exactly the same replacement pins and composed tree as build,
// without changing an existing distribution during a check.
export function checkRepository(themes = join(root, 'themes')) {
  const result = { ...check(), replacements: [] }
  result.errors.push(...checkLinks())
  if (!result.errors.length) {
    try {
      for (const [path, contents] of artifacts()) {
        if (!existsSync(path) || read(path) !== contents) result.errors.push({
          rule: 'map-stale', file: path.slice(root.length), message: 'Regenerate with npm run map'
        })
      }
    } catch (error) {
      result.errors.push({ rule: 'map', file: 'core/agents', message: error.message })
    }
  }
  if (result.errors.length || !existsSync(themes)) return result
  const dist = mkdtempSync(join(tmpdir(), 'theme-validation-'))
  try {
    for (const entry of readdirSync(themes, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const name = entry.name
      try {
        if (name === 'core') throw Error('The core name is reserved')
        const theme = build(name, { themes, dist })
        result.files += theme.files
        for (const item of theme.replacements) result.replacements.push({ name, ...item })
        for (const warning of theme.warnings) result.warnings.push({ name, ...warning })
      } catch (error) {
        result.errors.push({ rule: 'overlay', file: 'themes/' + name, message: error.message })
      }
    }
  } finally {
    rmSync(dist, { recursive: true })
  }
  return result
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2)
  const dir = args.find(arg => !arg.startsWith('--'))
  const result = dir ? check(resolve(dir)) : checkRepository()
  if (args.includes('--json')) console.log(JSON.stringify(result))
  else {
    for (const item of result.replacements ?? []) console.log(`${item.name} replaces ${item.file} — ${item.reason}`)
    for (const issue of [...result.errors, ...result.warnings]) console.log(`${issue.file} [${issue.rule}] ${issue.message}`)
    console.log(`${result.files} files, ${result.errors.length} errors, ${result.warnings.length} warnings`)
  }
  if (result.errors.length) process.exitCode = 1
}
