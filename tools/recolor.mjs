import { parseArgs, isDeepStrictEqual } from 'node:util'
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { core, json, pretty, registry, root, safeName } from './lib/files.mjs'
import { renderer } from './lib/liquid.mjs'
import { contrast } from './lib/color.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { brand: { type: 'string' }, palette: { type: 'string' }, all: { type: 'boolean' }, write: { type: 'boolean' } }
})
const library = json(join(registry, 'palettes.json'))
const schemaPalette = dir => json(join(dir, 'config/settings_schema.json'))
  .flatMap(g => g.settings ?? []).find(f => f.type === 'color_palette' && f.id === 'palette').default
const themes = join(root, 'themes')
const targets = values.all ? (existsSync(themes) ? readdirSync(themes) : []) : positionals
if (!targets.length || Boolean(values.brand) === Boolean(values.palette)) {
  throw Error('Supply theme names, pulled folders or --all, and one of --brand "#rrggbb" or --palette NAME. Add --write to save.')
}
if (values.brand && !/^#[a-f\d]{6}$/i.test(values.brand)) throw Error('Expected #rrggbb')
if (values.palette && !Object.hasOwn(library, values.palette)) throw Error('Unknown palette')
const patch = values.brand ? { brand: values.brand } : library[values.palette].colors
const liquid = renderer()
const plans = targets.map(target => {
  const pulled = !values.all && existsSync(join(target, 'config/settings_data.json'))
  const dir = pulled ? resolve(target) : join(themes, safeName(target))
  const file = join(dir, pulled ? 'config/settings_data.json' : 'theme.json')
  const doc = json(file)
  const base = schemaPalette(pulled ? dir : core)
  const owner = pulled ? doc.current : (doc.defaults ??= {})
  const saved = owner.palette ?? {}
  const next = { ...saved }
  const changes = {}
  const skipped = []
  for (const [key, value] of Object.entries(patch)) {
    const before = saved[key] ?? base[key]
    if (before === value) continue
    if (!/^#[\da-f]{6}$/i.test(before) || (pulled && saved[key] && before !== base[key] && !values.brand)) {
      skipped.push(key)
      continue
    }
    changes[key] = [before, value]
    next[key] = value
  }
  const effective = { ...base, ...next }
  const ratios = {}
  if (Object.values(effective).every(v => /^#[\da-f]{6}$/i.test(v))) {
    const css = liquid.tokens(effective)
    for (const [, tone, props] of css.matchAll(/\[data-tone="(\w+)"\]\s*\{([^}]+)}/g)) {
      const roles = Object.fromEntries([...props.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6});/gi)].map(m => [m[1], m[2]]))
      ratios[tone] = Number(contrast(roles.text, roles.surface).toFixed(2))
    }
  }
  if (!isDeepStrictEqual(next, saved)) owner.palette = pulled ? effective : next
  return { file, doc, changes, skipped, ratios }
})
for (const { file, doc, changes, skipped, ratios } of plans) {
  console.log({ file, dryRun: !values.write, changes, skipped, textContrast: ratios })
  if (values.write && Object.keys(changes).length) writeFileSync(file, pretty(doc))
}
