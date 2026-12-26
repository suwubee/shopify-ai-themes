import { after, describe } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { build } from '../tools/build.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { serve } from '../tools/preview.mjs'

export function versions(suite) {
  const dist = mkdtempSync(join(tmpdir(), 'storefronts-'))
  after(() => rmSync(dist, { recursive: true, force: true }))
  for (const name of ['core', 'joy', 'market']) {
    build(name, { dist })
    const dir = join(dist, name)
    describe(name, () => suite({
      dir, name,
      serve: options => serve({ dir, ...options }),
      renderer: options => renderer({ dir, ...options })
    }))
  }
}
