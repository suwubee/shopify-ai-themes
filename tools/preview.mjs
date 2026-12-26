import { createServer } from 'node:http'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { core, files, isMain, root } from './lib/files.mjs'
import { renderer } from './lib/liquid.mjs'

const media = { '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html' }

function resources({ dir = core, ...options }) {
  const entries = new Map([['index.html', Buffer.from(renderer({ dir, ...options }).home())]])
  for (const [folder, base] of [['assets', dir], ['images', join(root, 'fixtures')]]) {
    for (const file of files(join(base, folder))) {
      entries.set(folder + '/' + file, readFileSync(join(base, folder, file)))
    }
  }
  return entries
}

export function writeStatic(out, options = {}) {
  for (const [path, bytes] of resources(options)) {
    const file = join(out, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, bytes)
  }
}

export async function serve(options = {}) {
  const entries = resources(options)
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0].slice(1) || 'index.html'
    if (!entries.has(path)) return res.writeHead(404).end()
    res.setHeader('Content-Type', (media[extname(path)] ?? 'application/octet-stream') + '; charset=utf-8')
    res.end(entries.get(path))
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok))
  return { url: 'http://127.0.0.1:' + server.address().port, close: () => new Promise(done => server.close(done)) }
}

export const previewOptions = {
  fixture: { type: 'string', default: 'normal' }, locale: { type: 'string', default: 'en' },
  dir: { type: 'string' }, out: { type: 'string' }
}

if (isMain(import.meta.url)) {
  const { values } = parseArgs({ options: previewOptions })
  if (values.dir) values.dir = resolve(values.dir)
  if (values.out) writeStatic(values.out, values)
  else console.log((await serve(values)).url)
}
