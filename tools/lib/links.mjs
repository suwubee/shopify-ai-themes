import { existsSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { read, root } from './files.mjs'

// Check the Markdown conventions used by the guides and generated catalogues.
// External sites are reviewed separately, so CI needs no network for links.
export function checkLinks(base = root) {
  const documents = new Map()
  const errors = []
  function collect(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (!['dist', 'node_modules', 'coverage', 'test-results'].includes(entry.name) &&
          (!entry.name.startsWith('.') || entry.name === '.github')) collect(path)
      } else if (entry.isFile() && path.endsWith('.md')) {
        const body = read(path).replace(/^ *(```|~~~).*?^ *\1 *$/gms, '')
        const anchors = new Set()
        for (const [, id] of body.matchAll(/<a\s+(?:id|name)=["']([^"']+)["']/g)) anchors.add(id)
        for (const [, title] of body.matchAll(/^#{1,6} +(.+)$/gm)) {
          const slug = title.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-')
          let id = slug
          for (let i = 1; anchors.has(id); i++) id = slug + '-' + i
          anchors.add(id)
        }
        documents.set(path, { body: body.replace(/`[^`\n]*`/g, ''), anchors })
      }
    }
  }
  collect(resolve(base))
  for (const [file, { body }] of documents) {
    for (const [, href] of body.matchAll(/(?:\]\(\s*|^\[[^\]]+\]:\s+)([^)\s]+)/gm)) {
      if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue
      const [path, id] = href.split('#')
      try {
        const target = path ? resolve(dirname(file), decodeURIComponent(path.split('?')[0])) : file
        if (!relative(base, target).startsWith('..') && existsSync(target) &&
          (!id || documents.get(target)?.anchors.has(decodeURIComponent(id)))) continue
      } catch (e) {
        if (!(e instanceof URIError)) throw e
      }
      errors.push({ file: relative(base, file), rule: 'link', message: href })
    }
  }
  return errors
}
