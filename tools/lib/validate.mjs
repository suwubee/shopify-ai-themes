import { checkLookups } from './lookup-check.mjs'
import { validDeclined, validEntry } from './status.mjs'
import { checkScript } from './scripts.mjs'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'
import { core, files, json, registry, schema } from './files.mjs'
import { zip } from './zip.mjs'
import { composition, checkHost, checkValues } from './composition.mjs'

const component = /^(blocks|sections|snippets)\/([\w-]+)\.liquid$/
const color = /#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(|:\s*(?:black|white|red|blue|green)\b/i
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
const paletteKeys = 'surface surface_2 on_surface brand accent tint_1 tint_2 tint_3 tint_4 tint_5 tint_6'.split(' ')

// Only the colour sample and draggable thumb have an intrinsically round shape.
// Require an exact selector, so grouping another control cannot exempt it.
const roundIndicators = new Set([
  'assets/base.css:.swatch',
  'assets/marketing.css:.pair input::-webkit-slider-thumb',
  'assets/marketing.css:.pair input::-moz-range-thumb'
])

function checkCorners(file, text, fail) {
  const source = text.replace(/\/\*[^]*?\*\//g, '')
  for (const match of source.matchAll(/(?:\bborder(?:-[\w-]+)?-radius|--[\w-]*radius[\w-]*)\s*:\s*([^;}"']+)/gi)) {
    const value = match[1].trim()
    if (!/(?:^|[^\d.])(?:(?:100|999)px\b|50%)/i.test(value)) continue
    const before = source.slice(0, match.index)
    const open = before.lastIndexOf('{')
    const rules = before.slice(0, open)
    const selector = rules.slice(Math.max(rules.lastIndexOf('}'), rules.lastIndexOf('{')) + 1).trim()
    if (match[0].startsWith('border-radius:') && value === '50%' && roundIndicators.has(file + ':' + selector)) continue
    fail('corner-radius', file, 'Use --radius, --radius-pill or --radius-round for ' + match[0])
  }
}

export function packageLimits({ count, codeBytes, zipBytes }, fail) {
  if (count > 100000) fail('limit-files', '.', 'More than 100,000 files')
  if (codeBytes > 250 * 1024 ** 2) fail('code-size', '.', 'Code exceeds 250 MB')
  if (zipBytes > 50 * 1024 ** 2) fail('zip-size', '.', 'Archive exceeds 50 MB')
}

// Ignore variables, theme-relative colours and CSS-wide keywords. A named
// paint in an SVG attribute or a standalone colour declaration is a literal.
function hasLiteral(source) {
  if (color.test(source)) return true
  const paints = /(?:\b(?:color|background|stroke|fill)|--[\w-]+)\s*(?::\s*|=["'])([a-z]+)(?=\s*[;}"'])/gi
  for (const [, word] of source.matchAll(paints)) {
    if (!/^(none|currentcolor|inherit|initial|revert|unset|transparent|auto)$/i.test(word)) return true
  }
  return false
}

function flatten(object, prefix = '', result = {}) {
  for (const [id, value] of Object.entries(object)) {
    const key = prefix + id
    if (value && typeof value === 'object') flatten(value, key + '.', result)
    else result[key] = value
  }
  return result
}

function inspect(dir, records, fail, warn, archiveSize) {
  const paths = files(dir)
  const configs = new Map()
  const sources = new Map()
  const docs = new Map()
  const staticSections = new Set()
  const used = { store: new Set(), schema: new Set() }
  const languages = { store: new Map(), schema: new Map() }
  const names = []
  const globalReads = new Set()
  const tones = json(join(records, 'tones.json'))
  const slots = json(join(records, 'slots.json'))
  const palettes = json(join(records, 'palettes.json'))
  const counts = [
    [/^templates\/.*\.json$/, 1000, 'templates'], [/^sections\/.*\.json$/, 20, 'groups'],
    [/^blocks\/.*\.liquid$/, 300, 'blocks']
  ]
  for (const [regex, max, label] of counts) {
    if (paths.filter(p => regex.test(p)).length > max) fail('limit-' + label, '.', 'More than ' + max + ' ' + label)
  }
  for (const file of ['layout/theme.liquid', 'templates/index.json', 'config/settings_schema.json',
    'config/settings_data.json', 'locales/en.default.json', 'locales/en.default.schema.json',
    'locales/de.json', 'locales/fr.json', 'locales/es.json', 'locales/ja.json',
    'locales/zh-CN.json', 'locales/zh-CN.schema.json', 'sections/_blocks.liquid']) {
    if (!paths.includes(file)) fail('required', file, 'Missing file')
  }
  const entries = paths.map(path => [path, readFileSync(join(dir, path))])
  const bytes = entries.reduce((n, [path, data]) => n + (path.startsWith('assets/') ? 0 : data.length), 0)
  packageLimits({ count: entries.length, codeBytes: bytes, zipBytes: archiveSize ?? zip(entries).length }, fail)
  for (const [file, buffer] of entries) {
    if (!/^(?:AGENTS\.md|DESIGN\.md|(?:assets|blocks|config|layout|locales|sections|snippets|templates)\/[\w.\/-]+)$/.test(file)) {
      fail('path', file, 'Unexpected theme path')
    }
    const limit = file === 'AGENTS.md' ? 29999 : file.endsWith('.md') ? 49999 : file.endsWith('.liquid') ? 256 * 1024 :
      file.startsWith('locales/') || file === 'config/settings_data.json' ? 1536 * 1024 :
        file.endsWith('.json') && !file.startsWith('assets/') ? 512 * 1024 : Infinity
    if (buffer.length > limit) {
      fail('file-size', file, 'Exceeds ' + limit + ' bytes')
      continue
    }
    const text = buffer.toString()
    if (file.endsWith('.js')) checkScript(file, text, fail)
    if (file.endsWith('.json')) {
      try { docs.set(file, JSON.parse(text)) } catch (error) { fail('json', file, error.message) }
    }
    if (file.endsWith('.liquid')) {
      if (/^(blocks|snippets)\//.test(file) && !/^{%\s*doc\s*%}\s*\S[\s\S]*?{%\s*enddoc\s*%}/.test(text)) fail('doc', file, 'Missing LiquidDoc')
      if (/^(sections|blocks)\//.test(file)) {
        try { configs.set(file, schema(text)) } catch (error) { fail('schema', file, error.message) }
      }
      const source = text.replace(/{%-?\s*(schema|doc|comment)\s*-?%}[\s\S]*?{%-?\s*end\1\s*-?%}/g, '')
      sources.set(file, source)
      checkLookups(file, source, configs.get(file)?.settings, fail)
      for (const [, script] of source.matchAll(/{%-?\s*javascript\s*-?%}([^]*?){%-?\s*endjavascript\s*-?%}/g)) {
        checkScript(file, script, fail)
      }
      for (const [, attrs, script] of source.matchAll(/<script\b([^>]*)>([^]*?)<\/script>/gi)) {
        if (!script.trim() || /\btype\s*=\s*["']application\/(ld\+)?json["']/i.test(attrs)) continue
        checkScript(file, script, fail)
      }
      if (/["']\/(cart|search|collections|policies|products)(?=\W)/.test(source)) fail('script-url', file, 'Use a Shopify route or resource URL')
      if (file !== 'snippets/commerce-facts.liquid' && /\bsettings\.(?:free_shipping|delivery_time|returns)\b/.test(source)) {
        fail('commerce-facts', file, 'Use the shared commerce-facts snippet')
      }
      for (const [, tag, id] of source.matchAll(/(?:{%[-\s]*|^\s*)(render|section|sections)\s+['"]([\w-]+)['"]/gm)) {
        const target = tag === 'render' ? 'snippets/' + id + '.liquid' : 'sections/' + id + (tag === 'section' ? '.liquid' : '.json')
        if (!paths.includes(target)) fail('missing-' + tag, file, target)
        if (tag === 'section') staticSections.add(target)
      }
      for (const [, id] of source.matchAll(/content_for\s+['"]block['"]\s*,\s*type:\s*['"]([\w-]+)['"]/g)) {
        if (!paths.includes('blocks/' + id + '.liquid')) fail('missing-blocks', file, id)
      }
      for (const [, id] of source.matchAll(/['"]([\w.-]+)['"]\s*\|\s*t\b/g)) used.store.add(id)
      for (const [, id] of source.matchAll(/\|\s*date:\s*format:\s*['"]([\w-]+)['"]/g)) used.store.add('date_formats.' + id)
      const outside = source.replace(/{%-?\s*form\s[\s\S]*?{%-?\s*endform\s*-?%}/g, '')
      if (/\bform\s*(?:\.|\[)/.test(outside)) fail('form-scope', file, 'Use form inside its form tag')
      const markup = source.replace(/{[{%][\s\S]*?[}%]}/g, '').replace(/<!--[^]*?-->/g, '')
      if (file !== 'snippets/theme-tokens.liquid' && (/>[^<>{}]*\p{L}[^<>]*</u.test(markup.replace(/&\w+;/g, '')) ||
        /(?:alt|aria-label|placeholder)="[\p{L}]/u.test(markup))) fail('copy', file, 'Translate shopper-facing text')
    }
    if (/\.(css|liquid|js|svg|json)$/.test(file) && file !== 'snippets/theme-tokens.liquid') {
      let source = text
      if (file === 'config/settings_schema.json' && docs.has(file)) {
        source = JSON.stringify(docs.get(file), (_, v) => v?.type === 'color_palette' ? null : v)
      }
      if (file === 'config/settings_data.json') source = JSON.stringify(docs.get(file), (k, v) => k === 'palette' ? null : v)
      checkCorners(file, source, fail)
      if (hasLiteral(source)) fail('color', file, 'Use palette tokens')
    }
  }

  function palette(file, colors) {
    if (!colors || !same(Object.keys(colors), paletteKeys) || Object.values(colors).some(v => !/^#[a-f\d]{6}$/i.test(v))) {
      fail('palette', file, 'Expected eleven named opaque colours')
    }
  }
  if (Object.keys(palettes).length !== 12) fail('palette-count', 'palettes.json', 'Expected 12 palettes')
  for (const [id, entry] of Object.entries(palettes)) {
    if (!entry.name?.en || !entry.name?.zh) fail('palette-name', 'palettes.json', id)
    palette(id, entry.colors)
  }
  const expected = Object.fromEntries(paletteKeys.map((k, i) => [['page', 'soft', 'ink'][i] ?? k, k]))
  if (!same(Object.entries(expected).map(String), Object.entries(tones).map(String))) fail('tones', 'tones.json', 'Unexpected tone mapping')
  const settingsPath = 'config/settings_schema.json'
  const groups = docs.get(settingsPath) ?? []
  const metadata = groups.filter(group => group.name === 'theme_info')
  const [info] = metadata
  if (metadata.length !== 1 || !info.theme_name?.trim() || !info.theme_author?.trim() ||
    !/^\d+\.\d+\.\d+$/.test(info.theme_version) || info.theme_support_email ||
    ![info.theme_documentation_url, info.theme_support_url].every(url => /^https:\/\/[^/\s]+/.test(url))) {
    fail('theme-info', settingsPath, 'Provide theme name, author, version (x.y.z), documentation and support URLs')
  }
  const globalFields = groups.flatMap(g => g.settings ?? [])
  const grids = globalFields.filter(f => f.type === 'color_palette')
  if (grids.length !== 1 || grids[0].id !== 'palette' || Object.keys(grids[0]).some(k => !['type', 'id', 'default'].includes(k))) {
    fail('palette-setting', settingsPath, 'One unlabelled palette required')
  }
  palette(settingsPath, grids[0]?.default)
  const current = docs.get('config/settings_data.json')?.current
  for (const [name, preset] of Object.entries(docs.get('config/settings_data.json')?.presets ?? {})) {
    if (preset.palette) palette('preset ' + name, preset.palette)
    checkValues('config/settings_data.json', preset, globalFields, fail)
  }
  if (current?.palette) palette('config/settings_data.json', current.palette)
  if (current && typeof current === 'object') {
    const { sections, blocks, content_for_index, ...values } = current
    checkValues('config/settings_data.json', values, globalFields, fail)
  }

  function references(config) {
    for (const value of Object.values(flatten(config))) {
      if (typeof value === 'string' && value.startsWith('t:')) used.schema.add(value.slice(2))
    }
  }
  function translated(file, value) {
    if (typeof value !== 'string' || !/^t:[\w.-]+$/.test(value)) fail('label', file, 'Use a translated name or label: ' + value)
  }
  function fields(file, list, reads) {
    const ids = new Set()
    for (const field of list) {
      if (['header', 'paragraph'].includes(field.type)) { translated(file, field.content); continue }
      if (!/^[a-z][a-z0-9_]*$/.test(field.id ?? '') || ids.has(field.id)) fail('id', file, 'Invalid or duplicate ID: ' + field.id)
      ids.add(field.id)
      if (field.type === 'color_palette') {
        if (file !== settingsPath) fail('palette-setting', file, 'Only global palettes allowed')
      } else translated(file, field.label)
      if (['color', 'color_background', 'color_scheme_group'].includes(field.type)) fail('color-setting', file, field.id)
      if (field.info != null) translated(file, field.info)
      for (const option of field.options ?? []) translated(file, option.label)
      if (field.default !== undefined) checkValues(file, { [field.id]: field.default }, [field], fail)
      if (!reads.has(field.id)) fail('setting-unused', file, field.id)
    }
    if (ids.size > 20 && file !== settingsPath) warn('setting-budget', file, ids.size + ' settings, target 20')
    for (const id of reads) if (!ids.has(id)) fail('setting-undefined', file, id)
  }
  for (const [file, source] of sources) {
    for (const [, key] of source.matchAll(/\bsettings\.palette\.(\w+)/g)) {
      if (!paletteKeys.includes(key)) fail('setting-undefined', file, 'palette.' + key)
    }
    const local = new Set()
    for (const [, owner, id] of source.matchAll(/(?<![\w.])(?:(section|block)\.)?settings(?:\.|\[['"])(\w+)/g)) {
      if (!owner) globalReads.add(id)
      else if (file.startsWith(owner + 's/')) local.add(id)
      else fail('setting-scope', file, owner + '.settings.' + id)
    }
    const config = configs.get(file)
    if (!config) continue
    references(config)
    translated(file, config.name)
    names.push([file, config.name])
    for (const preset of config.presets ?? []) {
      translated(file, preset.name)
      names.push([file, preset.name])
    }
    fields(file, config.settings ?? [], local)
    checkHost(file, config, staticSections, fail)
    if (config.max_blocks != null && (!Number.isInteger(config.max_blocks) || config.max_blocks < 1 || config.max_blocks > 50)) {
      fail('max-blocks', file, 'max_blocks must be between 1 and 50')
    }
    for (const child of config.blocks ?? []) {
      if (!child.type.startsWith('@') && !child.name && !configs.has('blocks/' + child.type + '.liquid')) {
        fail('missing-blocks', file, child.type)
      }
    }
    const tone = config.settings?.find(f => f.id === 'tone')
    if (file.startsWith('sections/') || tone) {
      if (tone?.type !== 'select' || !same(tone.options.map(o => o.value), Object.keys(tones)) ||
        !Object.hasOwn(tones, tone.default) || !/data-tone=["']{{\s*(section|block)\.settings\.tone\s*}}/.test(source)) {
        fail('tone', file, 'Select and apply a registered tone')
      }
    }
    if (config.blocks?.some(b => ['@theme', '@app'].includes(b.type)) && !/content_for\s+['"]blocks['"]/.test(source)) fail('children', file, 'Render dynamic theme and app blocks')
  }
  references(groups)
  for (const g of groups) if (g.name !== 'theme_info') translated(settingsPath, g.name)
  fields(settingsPath, globalFields, globalReads)

  for (const [file, doc] of docs) {
    if (/^(templates|sections)\//.test(file)) composition(file, doc, configs, fail)
    if (!file.startsWith('locales/')) continue
    const values = flatten(doc)
    const kind = file.endsWith('.schema.json') ? 'schema' : 'store'
    languages[kind].set(file, values)
    if (Object.keys(values).length > 3400) fail('locale-count', file, 'More than 3,400 translations')
    for (const [id, value] of Object.entries(values)) {
      if (typeof value !== 'string' || !value.trim() || [...value].length > 1000) fail('locale-value', file, id)
      if (!used[kind].has(id)) fail('locale-unused', file, id)
    }
    for (const id of used[kind]) if (!Object.hasOwn(values, id)) fail('locale-missing', file, id)
    if (kind === 'schema') {
      for (const [path, name] of names) if (values[name?.slice(2)]?.length > 25) fail('name', path, 'Name exceeds 25 characters in ' + file)
    }
  }
  for (const [file, messages] of languages.store) {
    for (const [key, value] of Object.entries(messages)) {
      const params = text => String(text).match(/{{\s*\w+\s*}}/g) ?? []
      if (!same(params(value), params(languages.store.get('locales/en.default.json')?.[key]))) fail('locale-params', file, key)
    }
  }

  const modules = json(join(records, 'modules.json'))
  const components = []
  const covered = new Set()
  for (const file of files(records)) {
    if (['slots.json', 'tones.json', 'palettes.json', 'modules.json', 'declined.json'].includes(file)) continue
    const entry = json(join(records, file))
    const path = entry.kind + 's/' + entry.id + '.liquid'
    components.push(entry)
    for (const id of entry.modules ?? []) {
      if (!Object.hasOwn(modules, id)) fail('module-id', file, id)
    }
    covered.add(path)
    if (![entry.id, entry.kind + '.' + entry.id].includes(file.slice(0, -5)) || !sources.has(path)) fail('registry-path', file, path)
    if (!entry.purpose || !entry.aliases?.zh?.length || !entry.aliases?.en?.length || !entry.ai?.may?.length ||
      !entry.ai.ask?.length || !entry.ai.never?.length || !entry.requires?.all || !entry.heightPx ||
      !entry.empty || !entry.pages?.length || !entry.parents?.length || !entry.sources ||
      ![entry.children, entry.priority, entry.conflicts, entry.modules].every(Array.isArray)) fail('registry-shape', file, entry.id)
    if (!entry.slots?.length || entry.slots.some(s => !Object.hasOwn(slots, s))) fail('registry-slot', file, entry.id)
    const config = configs.get(path)
    if (config?.enabled_on && !config.enabled_on.templates?.includes('*') && !entry.placementReason?.trim()) {
      fail('placement-reason', file, 'Explain why the section requires this context')
    }
    if (entry.kind === 'section' && config?.enabled_on?.templates && !same(entry.pages, config.enabled_on.templates)) {
      fail('registry-pages', file, 'Section templates differ from the registry')
    }
    for (const parent of entry.parents ?? []) {
      if (entry.kind === 'block') {
        const host = configs.get('sections/' + parent + '.liquid') ?? configs.get('blocks/' + parent + '.liquid')
        if (!host?.blocks?.some(b => b.type === entry.id || (b.type === '@theme' && !entry.id.startsWith('_')))) {
          fail('registry-parent', file, parent + ' cannot host ' + entry.id)
        }
      }
      if (entry.kind === 'snippet' && !['sections', 'blocks', 'snippets', 'layout'].some(folder =>
        sources.has(folder + '/' + parent + '.liquid'))) fail('registry-parent', file, parent)
    }
    if (!same(entry.children ?? [], (config?.blocks ?? []).map(b => b.type))) fail('registry-children', file, path)
    for (const source of Object.values(entry.sources ?? {})) {
      const match = source.match(/^(?:(section|block)\.)?settings\.(\w+)/)
      if (!match) continue
      const [, owner, key] = match
      const fields = owner ? config?.settings : globalFields
      if ((owner && owner !== entry.kind) || !fields?.some(f => f.id === key)) fail('registry-source', file, source)
    }
  }
  if (!validDeclined(json(join(records, 'declined.json')))) fail('declined', 'declined.json', 'Incomplete design decision')
  if (Object.keys(modules).length !== 80) fail('module-count', 'modules.json', 'Expected all 80 IDs')
  for (const [id, item] of Object.entries(modules)) {
    if (!/^[A-H](0[1-9]|10)$/.test(id) || !item.name?.en || !item.name.zh || !item.slot ||
      !item.rule?.en || !item.rule.zh || !['built', 'shared', 'app', 'outside', 'later'].includes(item.status) ||
      !validEntry(item)) {
      fail('module-shape', 'modules.json', id)
    }
    for (const name of item.components ?? []) {
      if (!components.some(entry => entry.id === name && entry.modules?.includes(id))) {
        fail('module-component', 'modules.json', id + ' ' + name)
      }
    }
  }
  for (const path of sources.keys()) if (component.test(path) && !covered.has(path)) fail('registry-missing', path, 'Missing registry entry')
  return paths.length
}

export function check(dir = core, records = registry, archiveSize) {
  const result = { files: 0, errors: [], warnings: [] }
  const report = list => (rule, file, message) => list.push({ rule, file, message })
  try {
    result.files = inspect(dir, records, report(result.errors), report(result.warnings), archiveSize)
  } catch (error) {
    report(result.errors)('invalid', '.', error.message)
  }
  return result
}
