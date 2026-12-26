import { join } from 'node:path'
import { core, files, json, read, registry, schema } from './lib/files.mjs'

const rows = files(registry).filter(path => !['slots.json', 'tones.json', 'palettes.json'].includes(path)).map(file => {
  const entry = json(join(registry, file))
  const path = entry.kind + 's/' + entry.id + '.liquid'
  const config = entry.kind === 'snippet' ? {} : schema(read(join(core, path)))
  return {
    ...entry, path, settings: (config.settings ?? []).filter(f => f.id).map(f => f.id)
  }
})
if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 2))
else {
  for (const row of rows) {
    console.log([row.path, row.slots.join(', '), ...row.aliases.en, ...row.aliases.zh, row.settings.join(', ')].join('\t'))
  }
}
