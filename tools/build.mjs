import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, sep } from 'node:path'
import { core, files, isMain, json, pretty, root, safeName } from './lib/files.mjs'
import { guides } from './map.mjs'
import { zip } from './lib/zip.mjs'
import { check } from './lib/validate.mjs'

const hooks = new Set([
  'snippets/mark.liquid', 'snippets/divider.liquid', 'snippets/brand-navigation.liquid',
  'snippets/brand-defaults.liquid', 'snippets/theme-media.liquid'
])
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')

function patch(target, changes, path) {
  for (const [id, value] of Object.entries(changes)) {
    if (!Object.hasOwn(target, id)) throw Error('Unknown target ' + path + '.' + id)
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      patch(target[id], value, path + '.' + id)
    } else {
      target[id] = value
    }
  }
}

function overlay(out, dir) {
  const manifest = json(join(dir, 'theme.json'))
  const { defaults = {}, locales = {}, compositions = {}, replacements = {} } = manifest
  for (const key of Object.keys(manifest)) {
    if (!['name', 'version', 'tintUse', 'sampleKeys', 'presets', 'defaults', 'locales', 'compositions', 'replacements'].includes(key)) {
      throw Error('Unknown manifest key ' + key)
    }
  }
  if (manifest.name?.length > 50) throw Error('Theme name exceeds 50 characters')
  const paths = files(dir)
  const replaced = []
  for (const path of paths) {
    if (['theme.json', 'design.md', 'skin.css'].includes(path)) continue
    if (!path.startsWith('files/')) throw Error('Unexpected overlay file ' + path)
    const file = path.slice(6)
    if (out.has(file) && !hooks.has(file)) {
      const pin = replacements[file]
      if (typeof pin?.reason !== 'string' || !pin.reason.trim()) throw Error('Undeclared replacement or missing reason: ' + file)
      if (pin.sha256 !== digest(out.get(file))) throw Error('Stale replacement: ' + file)
      replaced.push(file)
    }
    out.set(file, readFileSync(join(dir, path)))
  }
  for (const file of Object.keys(replacements)) {
    if (!replaced.includes(file)) throw Error('Unused replacement: ' + file)
  }
  const write = (file, doc) => {
    if (replaced.includes(file)) throw Error('Conflicting patches: ' + file)
    out.set(file, Buffer.from(pretty(doc)))
  }
  {
    const path = 'config/settings_schema.json'
    const groups = JSON.parse(out.get(path))
    const info = groups.find(g => g.name === 'theme_info')
    info.theme_name = manifest.name ?? basename(dir)
    info.theme_version = manifest.version ?? info.theme_version
    for (const [key, value] of Object.entries(defaults)) {
      const field = groups.flatMap(g => g.settings ?? []).find(f => f.id === key)
      if (!field) throw Error('Unknown setting ' + key)
      if (field.type === 'color_palette') patch(field.default, value, key)
      else field.default = value
    }
    write(path, groups)
  }
  if (manifest.presets) {
    const data = 'config/settings_data.json'
    const { palette } = defaults
    const presets = Object.fromEntries(Object.entries(manifest.presets).map(([name, colors]) =>
      [name, { palette: colors === 'default' ? palette : colors }]))
    write(data, { ...JSON.parse(out.get(data)), current: { ...JSON.parse(out.get(data)).current, ...defaults }, presets })
  }
  for (const [key, changes] of Object.entries(locales)) {
    const file = 'locales/' + key + '.json'
    if (!out.has(file)) throw Error('Unknown locale ' + key)
    const doc = JSON.parse(out.get(file))
    patch(doc, changes, key)
    write(file, doc)
  }
  for (const [file, composition] of Object.entries(compositions)) {
    if (!/^(templates|sections)\/[\w.-]+\.json$/.test(file) || !out.has(file)) throw Error('Unknown composition ' + file)
    write(file, composition)
  }
  if (paths.includes('skin.css')) {
    if (replaced.includes('assets/skin.css')) throw Error('Conflicting skins')
    out.set('assets/skin.css', readFileSync(join(dir, 'skin.css')))
  }
  return replaced.map(file => ({ file, reason: replacements[file].reason }))
}

export function build(name = 'core', { themes = join(root, 'themes'), dist = join(root, 'dist') } = {}) {
  safeName(name)
  const out = new Map(files(core).map(path => [path, readFileSync(join(core, path))]))
  const replacements = name === 'core' ? [] : overlay(out, join(themes, name))
  const design = join(themes, name, 'design.md')
  const notes = name !== 'core' && existsSync(design) ? readFileSync(design, 'utf8') : ''
  for (const [path, text] of Object.entries(guides(undefined, notes))) {
    if (out.has(path)) throw Error('Theme root guides are generated: ' + path)
    out.set(path, Buffer.from(text))
  }
  const entries = [...out.keys()].sort().map(path => [path, out.get(path)])
  mkdirSync(dist, { recursive: true })
  const dir = join(realpathSync(dist), name)
  const sources = name === 'core' ? [core] : [core, join(themes, name)]
  for (const source of sources.map(path => realpathSync(path))) {
    if (dir === source || dir.startsWith(source + sep) || source.startsWith(dir + sep)) {
      throw Error('Build output must be outside the source trees')
    }
  }
  const work = mkdtempSync(join(dist, '.stage-'))
  const stage = join(work, 'theme')
  const previous = join(work, 'previous')
  let published = false
  try {
    for (const [path, bytes] of entries) {
      mkdirSync(dirname(join(stage, path)), { recursive: true })
      writeFileSync(join(stage, path), bytes)
    }
    const archive = zip(entries)
    const result = check(stage, undefined, archive.length)
    if (result.errors.length) throw Error(result.errors.map(e => e.file + ': ' + e.message).join('\n'))
    const info = JSON.parse(out.get('config/settings_schema.json')).find(g => g.name === 'theme_info')
    const filename = name + '-' + info.theme_version + '.zip'
    const packaged = join(work, filename)
    writeFileSync(packaged, archive)
    // Stage both outputs before moving the previous build. A blocked ZIP
    // destination must not leave a new tree paired with an old archive.
    if (existsSync(dir)) renameSync(dir, previous)
    try {
      renameSync(stage, dir)
      renameSync(packaged, join(dist, filename))
      published = true
    } catch (error) {
      if (!existsSync(stage)) renameSync(dir, stage)
      if (existsSync(previous)) renameSync(previous, dir)
      throw error
    }
    return { name, filename, files: entries.length, sha256: digest(archive), replacements, warnings: result.warnings }
  } finally {
    // Retain a backup for manual recovery if a rollback itself fails.
    if (published || !existsSync(previous)) rmSync(work, { recursive: true })
  }
}

if (isMain(import.meta.url)) {
  try {
    console.log(build(process.argv[2]))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
