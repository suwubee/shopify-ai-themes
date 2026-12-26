import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'
import { build } from '../tools/build.mjs'
import { serve } from '../tools/preview.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { json, read } from '../tools/lib/files.mjs'

const dist = mkdtempSync(join(tmpdir(), 'visual-'))
let browser
before(async () => {
  for (const name of ['joy', 'market']) build(name, { dist })
  browser = await chromium.launch({ args: ['--no-sandbox'] })
})
after(async () => {
  await browser?.close()
  rmSync(dist, { recursive: true })
})

async function open(t, name, fixture = 'showroom') {
  const site = await serve({ fixture, dir: join(dist, name) })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  t.after(async () => { await page.close(); await site.close() })
  await page.goto(site.url)
  await page.evaluate(() => document.fonts.ready)
  return { page, site }
}

// D65 sRGB to CIELAB. Compare the mean subject colours in the unstyled
// reference and the painted Chromium screenshot at the same pixel scale.
function lab(rgb) {
  const [r, g, b] = rgb.map(channel => {
    const n = channel / 255
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
  })
  const f = n => n > (6 / 29) ** 3 ? Math.cbrt(n) : n * 841 / 108 + 4 / 29
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047)
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b)
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

test('Joy preserves product colour across six tints, white JPEGs, cutouts and opaque images', async t => {
  const { page } = await open(t, 'joy')
  const samples = ['mug1-studio.jpg', 'speaker1.svg', 'jug1.svg', 'lamp1.svg', 'speaker1-cutout.svg', 'jug1-cutout.svg', 'lamp1-cutout.svg']
  const size = 160
  const palette = json(join(dist, 'joy/config/settings_data.json')).current.palette
  // Build a contact sheet using the actual six tile styles. Exclude the
  // purchase overlay and leave an unstyled reference beside each row.
  const styles = await page.evaluate(async ({ samples, size }) => {
    const cards = Array.from(document.querySelector('.shelf .grid').children)
    const sheet = document.createElement('div')
    sheet.id = 'samples'
    sheet.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);width:' + size * 7 + 'px'
    for (const name of samples) {
      for (const card of cards) {
        const tile = card.cloneNode(true)
        const picture = tile.querySelector('.picture')
        const img = new Image()
        img.src = '/images/' + name
        picture.replaceChildren(img)
        tile.replaceChildren(picture)
        sheet.append(tile)
      }
      const reference = new Image(size, size)
      reference.src = '/images/' + name
      sheet.append(reference)
    }
    document.body.replaceChildren(sheet)
    await Promise.all([...document.images].map(image => image.decode()))
    // Each row starts on the next tint because the reference is a seventh child.
    return [...sheet.querySelectorAll('.picture')].map(el => getComputedStyle(el).backgroundColor)
  }, { samples, size })
  const tints = Array.from({ length: 6 }, (_, n) => {
    const channels = palette['tint_' + (n + 1)].slice(1).match(/../g)
    return 'rgb(' + channels.map(hex => parseInt(hex, 16)).join(', ') + ')'
  })
  for (let i = 0; i < samples.length; i++) assert.deepEqual(new Set(styles.slice(i * 6, i * 6 + 6)), new Set(tints))
  const png = await page.locator('#samples').screenshot()
  const rows = await page.evaluate(async ({ data, samples, size }) => {
    const pixels = image => {
      const c = document.createElement('canvas')
      c.width = image.width
      c.height = image.height
      const ctx = c.getContext('2d')
      ctx.drawImage(image, 0, 0, image.width, image.height)
      return ctx.getImageData(0, 0, image.width, image.height).data
    }
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const painted = pixels(image)
    return samples.map((name, row) => {
      const cutout = name.replace(/(-cutout)?\.svg$/, '-cutout.svg')
      const ground = name.endsWith('.jpg') ? null : pixels(document.querySelectorAll('#samples > img')[samples.indexOf(cutout)])
      const colors = Array.from({ length: 7 }, () => [0, 0, 0])
      let count = 0
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const offset = 4 * ((row * size + y) * image.width + x)
        const ref = offset + 6 * size * 4
        // Ignore antialiased edges, shadows and the white JPEG ground.
        if (ground ? ground[(y * size + x) * 4 + 3] < 254 : Math.min(...painted.slice(ref, ref + 3)) > 235) continue
        count++
        colors.forEach((rgb, i) => rgb.forEach((_, c) => { rgb[c] += painted[offset + 4 * i * size + c] }))
      }
      return { count, colors: colors.map(channels => channels.map(v => v / count)) }
    })
  }, { data: png.toString('base64'), samples, size })
  const scores = rows.map(({ count, colors }, row) => {
    assert.ok(count > size * size / 10 && count < size * size * 0.8, samples[row] + ' mask ' + count)
    const reference = lab(colors.pop())
    return colors.map(rgb => Math.hypot(...lab(rgb).map((n, i) => n - reference[i])))
  })
  const worst = Math.max(...scores.flat())
  t.diagnostic('Maximum mean-colour ΔE76 across ' + scores.flat().length + ' cases = ' + worst.toFixed(3))
  assert.ok(worst <= 3)
})

for (const theme of ['market', 'joy']) test(theme + ' header optics and campaign grid', async t => {
  const { page, site } = await open(t, theme, 'marketing')
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(site.url + '/pages/campaign')
    await page.evaluate(() => document.fonts.ready)
    const result = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect()
      const grid = rect('.lead')
      const bagEdge = () => {
        const glyph = rect('[data-open-cart] svg')
        return grid.right - (glyph.right - glyph.width * 2.15 / 24)
      }
      const empty = bagEdge()
      document.querySelector('[data-cart-count]').textContent = '12'
      return {
        empty, filled: bagEdge(),
        quote: rect('blockquote').left - grid.left,
        top: rect('.header-search form').top - rect('.mast').top,
        height: rect('.mast').height,
        offsets: [...document.querySelectorAll('main .stage')].map(el => el.getBoundingClientRect().x - el.closest('.wrap').getBoundingClientRect().x)
      }
    })
    assert.ok(Math.abs(result.empty) < 1 && Math.abs(result.filled) < 1, JSON.stringify(result))
    assert.ok(Math.abs(result.quote) < 1, JSON.stringify(result))
    if (width === 1440 && theme === 'market') assert.ok(result.top >= 10 && result.height <= 84, JSON.stringify(result))
    assert.ok(result.offsets.filter(x => Math.abs(x) < 1).length >= 6, JSON.stringify(result))
  }
})

test('Market keeps the full still life and uses internal separators on both shelves', async t => {
  const { page } = await open(t, 'market')
  const result = await page.evaluate(() => {
    const hero = document.querySelector('.hero img')
    const style = getComputedStyle(hero)
    const scale = Math.max(hero.clientWidth / 1140, hero.clientHeight / 400)
    const crop = (400 * scale - hero.clientHeight) / scale
    return {
      focal: style.objectPosition, src: hero.src, crop,
      covered: [...document.querySelectorAll('.wordmark, .header-search input, .links > a, .links > .branch > summary')]
        .filter(el => {
          const r = el.getBoundingClientRect()
          return [r.top + 1, r.bottom - 1].some(y => !el.contains(document.elementFromPoint(r.left + r.width / 2, y)))
        }).map(el => el.textContent.trim()),
      rows: [...document.querySelectorAll('.shelf .grid')].map(grid => {
        const last = grid.lastElementChild
        const line = getComputedStyle(last, '::before')
        return { edge: getComputedStyle(last).borderInlineEndWidth, start: parseFloat(line.insetInlineStart),
          line: line.borderInlineStartWidth, clip: getComputedStyle(grid).overflow }
      })
    }
  })
  assert.match(result.src, /desk-wide.svg/)
  assert.equal(result.focal, '50% 48%')
  assert.deepEqual(result.covered, [])
  // Artwork occupies y=35..371 in a 400-unit viewBox.
  assert.ok(result.crop * 0.48 < 35 && result.crop * 0.52 < 29)
  assert.equal(result.rows.length, 2)
  for (const row of result.rows) {
    assert.deepEqual(row, { edge: '0px', start: -11, line: '1px', clip: 'clip' })
  }
})

for (const fixture of ['normal', 'showroom']) test('Market product facts and compact offers stay below 26 KB, ' + fixture, () => {
  const dir = join(dist, 'market')
  const html = renderer({ dir, fixture, path: '/products/mug1' }).render()
  assert.equal(html.includes('campaign.js'), fixture === 'showroom')
  assert.doesNotMatch(html, /marketing\.(css|js)/)
  assert.match(html, /disclosures\.css/)
  const gzip = data => gzipSync(data, { level: 9 }).length
  const assets = [...html.matchAll(/(?:href|src)="\/assets\/([\w.-]+\.(?:css|js))"/g)]
  const bytes = assets.reduce((sum, [, asset]) => sum + gzip(read(join(dir, 'assets', asset))), 0)
  assert.ok(bytes + gzip([...html.matchAll(/<style>([^]*?)<\/style>/g)].map(m => m[1]).join('\n')) < 26000)
})
