import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { checkLinks } from '../tools/lib/links.mjs'

test('documentation checks local files, images and anchors, including generated and Chinese links', t => {
  const root = mkdtempSync(join(tmpdir(), 'links-'))
  t.after(() => rmSync(root, { recursive: true }))
  mkdirSync(join(root, 'docs'))
  writeFileSync(join(root, 'docs/map.md'), '# 开始 使用\n## Read me!\n## Read me!\n<a id="section-_blocks"></a>')
  writeFileSync(join(root, 'README.md'), [
    '# About', '[local](#about) [generated](docs/map.md#section-_blocks) [duplicate](docs/map.md#read-me-1)',
    '[zh](docs/map.md#开始-使用) [web](https://example.org/x) `[inline](absent)`',
    '```md', '[example](absent)', '```', '![lost](nowhere.jpg) [unknown](docs/map.md#gone)',
    '[escape](../) [wrong](#other)'
  ].join('\n'))
  assert.deepEqual(checkLinks(root).map(issue => issue.message), ['nowhere.jpg', 'docs/map.md#gone', '../', '#other'])
})
