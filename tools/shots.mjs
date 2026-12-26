import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { serve, previewOptions } from './preview.mjs'

const { values, positionals } = parseArgs({ options: { ...previewOptions, path: { type: 'string', default: '/' } }, allowPositionals: true })
const sizes = positionals.length ? positionals : ['390x844', '768x1024', '1440x900']
const out = values.out ?? 'dist/shots'
mkdirSync(out, { recursive: true })
const site = await serve(values)
let browser
try {
  browser = await chromium.launch({ args: ["--no-sandbox"] })
  for (const size of sizes) {
    if (!/^\d{2,4}x\d{2,4}$/.test(size)) throw Error('Expected WIDTHxHEIGHT')
    const [width, height] = size.split('x').map(Number)
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto(site.url + values.path)
    await page.evaluate(() => document.fonts.ready)
    const path = join(out, [values.fixture, values.locale, values.path.replace(/[^a-z0-9]/gi, ''), size].filter(Boolean).join('-') + '.png')
    await page.screenshot({ path, animations: 'disabled' })
    console.log(path)
    await page.close()
  }
} finally {
  await browser?.close()
  await site.close()
}
