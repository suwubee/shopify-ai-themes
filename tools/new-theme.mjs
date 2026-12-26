import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { core, defaults, files, isMain, json, pretty, registry, root, safeName, themeNames } from './lib/files.mjs'

export function scaffold(name, from = 'core', themes = join(root, 'themes')) {
  safeName(name)
  if (name.toLowerCase() === 'core' || name.length > 50) throw Error('Choose a unique name up to 50 characters other than core')
  if (!themeNames().includes(from)) throw Error('Unknown source theme: ' + from)
  const dir = join(themes, name)
  if (existsSync(dir)) throw Error('Already exists: ' + dir)
  const source = join(root, 'themes', from)
  const palettes = json(join(registry, 'palettes.json'))
  const manifest = from === 'core' ? {
    version: json(join(root, 'package.json')).version, defaults: { palette: defaults(json(join(core, 'config/settings_schema.json')).flatMap(g => g.settings ?? [])).palette },
    presets: { Original: 'default', Fennel: palettes.fennel.colors, Kiln: palettes.kiln.colors },
    tintUse: 'Optional section tones', sampleKeys: [], compositions: {}, replacements: {}
  } : json(join(source, 'theme.json'))
  manifest.name = name
  mkdirSync(themes, { recursive: true })
  mkdirSync(dir)
  if (from === 'core') {
    writeFileSync(join(dir, 'skin.css'), readFileSync(join(core, 'assets/skin.css')))
    writeFileSync(join(dir, 'design.md'), '## ' + name + '\n\nKeep a compact, readable catalogue with clear prices and one primary action. Use the page grid and semantic colours. Avoid competing offers.\n')
  } else {
    for (const path of files(source)) {
      if (path === 'theme.json') continue
      if (path === 'design.md') {
        const body = readFileSync(join(source, path), 'utf8').split(/^## Decision log/m)[0]
        writeFileSync(join(dir, path), body.replace(/^## .+/, '## ' + name))
      } else cpSync(join(source, path), join(dir, path))
    }
  }
  writeFileSync(join(dir, 'theme.json'), pretty(manifest))
  return dir
}

if (isMain(import.meta.url)) {
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: { from: { type: 'string' } } })
    if (positionals.length !== 1) throw Error('Use new-theme.mjs NAME [--from SOURCE]')
    console.log(scaffold(positionals[0], values.from))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
