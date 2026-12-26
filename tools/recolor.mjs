import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { colorFilters, contrast, mix } from './lib/color.mjs'
import { isMain, json, pretty, read, registry, root, safeName } from './lib/files.mjs'
import { renderer } from './lib/liquid.mjs'
import { artifacts } from './map.mjs'

const tones = json(join(registry, 'tones.json'))
const keys = Object.values(tones)
const hex = colorFilters.color_to_hex

export function changes(args) {
  const folders = []
  const patch = {}
  let theme, all = false, write = false, mode
  const set = (key, color) => {
    if (!keys.includes(key) || Object.hasOwn(patch, key)) throw Error('Unknown or repeated palette key ' + key)
    patch[key] = hex(color)
  }
  const input = [...args]
  while (input.length) {
    const arg = input.shift()
    if (arg === '--write') write = true
    else if (arg === '--theme') theme = safeName(input.shift())
    else if (arg === '--all') all = true
    else if (['--brand', '--palette', '--set'].includes(arg)) {
      if (mode && !(mode === '--set' && arg === mode)) throw Error('Choose one colour operation')
      mode = arg
      if (arg === '--brand') set('brand', input.shift())
      if (arg === '--palette') {
        const name = input.shift()?.toLowerCase()
        const entry = Object.entries(json(join(registry, 'palettes.json'))).find(([slug, p]) =>
          [slug, p.name.en, p.name.zh].some(word => word.toLowerCase() === name))
        if (!entry) throw Error('Unknown palette ' + name)
        Object.assign(patch, entry[1].colors)
      }
      if (arg === '--set') {
        if (!input[0]?.includes('=')) throw Error('Expected key=hex')
        while (/^\w+=/.test(input[0])) {
          const [key, value] = input.shift().split(/=(.*)/)
          set(key, value)
        }
      }
    } else if (arg.startsWith('-')) throw Error('Unknown argument ' + arg)
    else folders.push(resolve(arg))
  }
  if (!Object.keys(patch).length || [all, theme, folders.length].filter(Boolean).length !== 1) {
    throw Error('Use --brand HEX | --palette NAME | --set key=HEX … with --theme NAME | --all | FOLDER … [--write]')
  }
  return { mode, patch, folders: [...new Set(folders)], all, theme, write }
}

// Retain the original token offsets, including whitespace, line endings, escaped
// strings and Shopify's generated comment. Never globally replace a colour.
function saved(file) {
  const text = read(file)
  const start = text.match(/^\s*(?:\/\*[\s\S]*?\*\/\s*)?/)[0].length
  const body = text.slice(start)
  const data = JSON.parse(body)
  const path = typeof data.current === 'string' ? ['presets', data.current] : ['current']
  const current = path.reduce((v, k) => v?.[k], data)
  const before = current?.palette
  if (!before || Object.keys(before).length !== keys.length || keys.some(key => !Object.hasOwn(before, key))) {
    throw Error('Missing or incompatible palette in active settings')
  }
  for (const key of keys) hex(before[key])
  // Consume punctuation separately so even minified nested arrays are unambiguous.
  const lexer = /"(?:[^"\\]|\\.)*"|[{}\[\],:]|[^\s{}\[\],:]+/g
  const next = () => lexer.exec(body)
  const spans = new Map()
  function visit(token, parts) {
    const kind = token[0]
    if (kind !== '{' && kind !== '[') {
      if (parts.length === path.length + 2 && parts.at(-2) === 'palette' && path.every((k, i) => k === parts[i])) {
        const key = parts.at(-1)
        if (spans.has(key)) throw Error('Duplicate palette field ' + key)
        spans.set(key, [token.index + start, lexer.lastIndex + start])
      }
      return
    }
    let child = next()
    let index = 0
    while (!['}', ']'].includes(child[0])) {
      if (kind === '{') {
        const name = JSON.parse(child[0])
        next()
        visit(next(), [...parts, name])
      } else visit(child, [...parts, index++])
      child = next()
      if (child[0] === ',') child = next()
    }
  }
  visit(next(), [])
  return {
    before, current,
    replace(patch) {
      let output = text
      for (const [key, [from, to]] of [...spans].reverse()) {
        if (Object.hasOwn(patch, key)) output = output.slice(0, from) + JSON.stringify(patch[key]) + output.slice(to)
      }
      return output
    }
  }
}

function conflicts(current, path = '') {
  const result = []
  for (const [key, value] of Object.entries(current ?? {})) {
    if (!path && key === 'palette') continue
    const name = path + key
    if (value && typeof value === 'object') result.push(...conflicts(value, name + '.'))
    if (typeof value !== 'string') continue
    const ref = value.match(/settings\.palette\.(\w+)/)?.[1]
    if (/^#[0-9a-f]{3,8}$/i.test(value) || (ref && (!keys.includes(ref) || (keys.includes(key) && key !== ref)))) {
      result.push(name + ' = ' + value)
    }
  }
  return result
}

export function report(palette, liquid = renderer()) {
  const lines = []
  for (const [, name, rules] of liquid.tokens(palette).matchAll(/\[data-tone="(\w+)"\]\s*\{(\s*--color-[^}]+)}/g)) {
    const colors = Object.fromEntries([...rules.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6});/gi)].map(m => [m[1], m[2]]))
    const pairs = []
    function pair(a, b, min = 4.5) {
      const score = contrast(colors[a], colors[b])
      if (score < min) throw Error('Unsafe contrast ' + name + ' ' + a + '/' + b)
      pairs.push(a + '/' + b + ' ' + score.toFixed(2))
    }
    for (const role of ['text', 'text-muted', 'link', 'highlight-text', 'focus']) pair(role, 'surface')
    for (const role of ['action', 'action-hover', 'control-border']) pair(role, 'surface', 3)
    for (const role of ['action', 'raised', 'highlight']) pair('on-' + role, role)
    pair('on-action', 'action-hover')
    lines.push(name + '  ' + pairs.join(' · '))
  }
  if (lines.length !== keys.length) throw Error('Incomplete tone output')
  const { brand, surface } = palette
  if (contrast(brand, surface) < 3.1) {
    // Walk both shade and tint paths in order of distance from the original.
    let suggestion
    for (let n = 1; n <= 1000 && !suggestion; n++) {
      suggestion = ['#000', '#fff'].map(end => mix(end, brand, n / 10)).find(color => contrast(color, surface) >= 3.1)
    }
    lines.unshift('Warning — brand is too close to surface. Nearest usable shade along the tint or shade ramp: ' + suggestion)
  }
  return lines
}

function pulled(dir) {
  const file = join(dir, 'config/settings_data.json')
  if (!existsSync(file)) throw Error('Missing config/settings_data.json')
  const { before, current, replace } = saved(file)
  const schema = join(dir, 'config/settings_schema.json')
  let defaults
  if (existsSync(schema)) {
    const groups = JSON.parse(read(schema).replace(/^\s*\/\*[\s\S]*?\*\//, ''))
    defaults = groups.flatMap(group => group.settings ?? []).find(f => f.type === 'color_palette' && f.id === 'palette')?.default
  }
  return { before, defaults, current, file, replace, design: join(dir, 'DESIGN.md') }
}

function repository(base, name) {
  const core = join(base, 'core/theme/config')
  const file = join(core, 'settings_schema.json')
  const groups = json(file)
  const field = groups.flatMap(g => g.settings ?? []).find(f => f.id === 'palette')
  const current = json(join(core, 'settings_data.json')).current
  if (name === 'core') {
    const design = join(base, 'core/agents/DESIGN.md')
    if (typeof current === 'string' || current.palette) return { ...pulled(join(base, 'core/theme')), design }
    return {
      file, current, design, before: field.default,
      replace(patch) {
        Object.assign(field.default, patch)
        return pretty(groups)
      }
    }
  }
  const dir = join(base, 'themes', name)
  const manifest = join(dir, 'theme.json')
  const overlay = json(manifest)
  const before = { ...field.default, ...overlay.defaults?.palette }
  return {
    file: manifest, before, current: overlay.defaults, design: join(dir, 'design.md'),
    replace(patch) {
      overlay.defaults ??= {}
      overlay.defaults.palette = { ...overlay.defaults.palette, ...patch }
      return pretty(overlay)
    }
  }
}

export function recolor(args, log = console.log, base = root) {
  const { mode, patch, folders, theme, all, write } = changes(args)
  const themes = join(base, 'themes')
  const names = all ? ['core', ...(existsSync(themes) ? readdirSync(themes, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => safeName(entry.name)).sort() : [])] : theme ? [theme] : folders
  const liquid = renderer()
  const operations = []
  for (const target of names) {
    let entry
    try {
      entry = folders.length ? pulled(target) : repository(base, target)
    } catch (error) {
      if (!folders.length) throw error
      log('Skipped ' + target + ' — ' + error.message)
      continue
    }
    const { before, design, current } = entry
    const edits = { ...patch }
    const overrides = conflicts(current)
    // A library swap keeps individual merchant customisations. An explicit
    // --brand or --set requests precisely those keys, even if customised.
    for (const [key, value] of Object.entries(patch)) {
      const original = entry.defaults?.[key]
      if (original && before[key] !== value && hex(original) !== hex(before[key])) {
        if (mode === '--palette') delete edits[key]
        overrides.push('palette.' + key + ' ' + before[key] + (mode === '--palette' ? ' kept' : ' explicitly targeted'))
      }
    }
    const after = { ...before, ...edits }
    const diff = keys.filter(k => before[k] !== after[k]).map(k => k + ' ' + before[k] + ' → ' + after[k])
    log((write ? 'Write ' : 'Dry run ') + target + '\n' + (diff.join('\n') || 'No change'))
    log('Conflicts — ' + (overrides.join(', ') || 'none'))
    log(report(after, liquid).join('\n'))
    if (!write || !diff.length) continue
    const previous = existsSync(design) ? read(design) : ''
    const newline = previous.includes('\r\n') ? '\r\n' : '\n'
    const heading = /^## Decision log\s*$/m.test(previous) ? '' : newline + '## Decision log' + newline
    const notes = previous + heading + newline + '- ' + new Date().toISOString().slice(0, 10) +
      ' | Palette change | ' + entry.file.split(/[\\/]/).at(-1) + ' palette | ' + diff.join(', ') + ' | Contrast report generated' + newline
    if (Buffer.byteLength(notes) >= 50000) throw Error('Decision log would exceed the DESIGN.md limit')
    operations.push([entry.file, entry.replace(edits)], [design, notes])
  }
  for (const [file, text] of operations) writeFileSync(file, text)
  if (base === root && operations.length && !folders.length && names.includes('core')) {
    for (const [file, text] of artifacts()) if (read(file) !== text) writeFileSync(file, text)
  }
}

if (isMain(import.meta.url)) {
  try { recolor(process.argv.slice(2)) }
  catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
