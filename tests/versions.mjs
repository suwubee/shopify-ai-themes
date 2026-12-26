import { after, describe } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { build } from '../tools/build.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { defaults, json, read, schema, themeNames } from '../tools/lib/files.mjs'
import { serve } from '../tools/preview.mjs'

// Derive expectations from the saved compositions and schema defaults, independent
// of the section HTML. Geometry and byte limits stay in the shared tests.
export function layout(dir) {
  function sections(file) {
    const doc = json(join(dir, file + '.json'))
    return doc.order.map(id => doc.sections[id]).filter(section => !section.disabled).map(section => {
      const fields = schema(read(join(dir, 'sections', section.type + '.liquid'))).settings
      return { type: section.type, ...defaults(fields), ...section.settings }
    })
  }
  const home = sections('templates/index')
  const shelves = home.filter(s => s.type === 'featured-products')
  const hero = home.find(s => s.type === 'hero')
  const shortcuts = home.find(s => s.type === 'shortcuts')
  const header = sections('sections/header-group').find(s => s.type === 'header')
  const { settings } = renderer({ dir }).globals
  return { settings, header, shelves, hero, shortcuts, home }
}

export function shelfSize(shelf, available) {
  const limit = shelf.shelf_layout === 'pair' ? 2 : shelf.product_limit
  return Math.min(limit, Math.max(0, available - shelf.start_after))
}

export function versions(suite) {
  const dist = mkdtempSync(join(tmpdir(), 'storefronts-'))
  after(() => rmSync(dist, { recursive: true, force: true }))
  for (const name of themeNames()) {
    build(name, { dist })
    const dir = join(dist, name)
    describe(name, () => suite({
      dir, name, ...layout(dir),
      serve: options => serve({ dir, ...options }),
      renderer: options => renderer({ dir, ...options })
    }))
  }
}
