import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from './build.mjs'
import { files, isMain, json, pretty, read, root } from './lib/files.mjs'
import { renderer } from './lib/liquid.mjs'
import { zip } from './lib/zip.mjs'

// Deliberately unsafe Liquid probes belong only in a separate unpublished copy.
export function diagnostic(name = 'core', out = join(root, 'dist', 'diagnostics')) {
  const dist = mkdtempSync(join(tmpdir(), 'theme-probe-'))
  try {
    build(name, { dist })
    const dir = join(dist, name)
    const home = json(join(dir, 'templates/index.json'))
    if (home.sections.diagnostic || home.order.length >= 25) throw Error('No free diagnostic section slot')
    home.sections.diagnostic = { type: 'liquid-diagnostic', settings: {} }
    home.order.unshift('diagnostic')
    writeFileSync(join(dir, 'templates/index.json'), pretty(home))
    const probe = read(join(root, 'tools/liquid-diagnostic.liquid'))
    writeFileSync(join(dir, 'sections/liquid-diagnostic.liquid'), probe, { flag: 'wx' })
    const view = renderer({ dir, fixture: 'one-frontpage' })
    const sample = view.section('diagnostic').match(/<pre>([^]*?)<\/pre>/)[1].trim().replaceAll('&#34;', '"')
    const archive = join(out, name + '-diagnostic.zip')
    mkdirSync(out, { recursive: true })
    writeFileSync(archive, zip(files(dir).map(path => [path, readFileSync(join(dir, path))])))
    return { archive, sample }
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
}

if (isMain(import.meta.url)) {
  const { archive, sample } = diagnostic(process.argv[2])
  console.log(archive + '\nSimulator (one-frontpage)\n' + sample)
}
