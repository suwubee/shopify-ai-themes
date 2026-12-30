import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'
import { layout } from './versions.mjs'
import { build } from '../tools/build.mjs'
import { serve } from '../tools/preview.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { json, read, registry, themeNames } from '../tools/lib/files.mjs'

const dist = mkdtempSync(join(tmpdir(), 'visual-'))
let browser
before(async () => {
  for (const name of themeNames()) build(name, { dist })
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
    return [...sheet.querySelectorAll('.picture img')].map(el => getComputedStyle(el).backgroundColor)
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

for (const theme of themeNames()) test(theme + ' header optics and campaign grid', async t => {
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
      const heading = document.querySelector('.intro h1')
      const height = heading.getBoundingClientRect().height
      heading.style.webkitLineClamp = 'unset'
      const clipped = heading.getBoundingClientRect().height > height + 1
      heading.style.removeProperty('-webkit-line-clamp')
      const empty = bagEdge()
      document.querySelector('[data-cart-count]').textContent = '12'
      return {
        empty, filled: bagEdge(),
        clipped,
        quote: rect('blockquote').left - grid.left,
        top: rect('.header-search form').top - rect('.mast').top,
        height: rect('.mast').height,
        offsets: [...document.querySelectorAll('main .stage')].map(el => el.getBoundingClientRect().x - el.closest('.wrap').getBoundingClientRect().x)
      }
    })
    assert.ok(Math.abs(result.empty) < 1 && Math.abs(result.filled) < 1, JSON.stringify(result))
    assert.equal(result.clipped, false, JSON.stringify(result))
    assert.ok(Math.abs(result.quote) < 1, JSON.stringify(result))
    if (width === 1440 && layout(join(dist, theme)).header.arrangement === 'stacked') assert.ok(result.top >= 10 && result.height <= 84, JSON.stringify(result))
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

for (const theme of themeNames()) for (const fixture of ['normal', 'showroom']) test(theme + ' product facts and compact offers stay below 25 KB, ' + fixture, () => {
  const dir = join(dist, theme)
  const html = renderer({ dir, fixture, path: '/products/mug1' }).render()
  assert.equal(html.includes('campaign.js'), fixture === 'showroom')
  assert.doesNotMatch(html, /marketing\.(css|js)/)
  if (html.includes('data-fact') || fixture === 'showroom') assert.match(html, /disclosures\.css/)
  const gzip = data => gzipSync(data, { level: 9 }).length
  const assets = [...html.matchAll(/(?:href|src)="\/assets\/([\w.-]+\.(?:css|js))"/g)]
  const bytes = assets.reduce((sum, [, asset]) => sum + gzip(read(join(dir, 'assets', asset))), 0)
  assert.ok(bytes + gzip([...html.matchAll(/<style>([^]*?)<\/style>/g)].map(m => m[1]).join('\n')) < 25000)
})

for (const theme of themeNames()) test(theme + ' purchase coupon and campaign spacing', async t => {
  const campaign = await open(t, theme, 'marketing')
  const product = await open(t, theme)
  const issues = []
  for (const width of [390, 1440]) {
    for (const [shop, path] of [[campaign, '/pages/campaign'], [product, '/products/mug1']]) {
      await shop.page.setViewportSize({ width, height: 900 })
      await shop.page.goto(shop.site.url + path)
      await shop.page.evaluate(() => document.fonts.ready)
    }
    const gaps = await campaign.page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect()
      return {
        footer: rect('footer').top - rect('main .region:has(.m-newsletter)').bottom,
        consent: rect('main .newsletter > div').width - rect('main .newsletter small').width,
        source: rect('.m-testimonial a').left - rect('.m-testimonial strong').right - 12
      }
    })
    gaps.coupon = await product.page.evaluate(() => {
      const row = document.querySelector('[data-product-controls] .campaign')
      const surface = getComputedStyle(row).backgroundColor
      const plain = surface === 'rgba(0, 0, 0, 0)' || surface === getComputedStyle(row.closest('.region')).backgroundColor
      const edge = plain ? row.querySelector('strong') : row
      return edge.getBoundingClientRect().left - document.querySelector('.identity h1').getBoundingClientRect().left
    })
    for (const [item, gap] of Object.entries(gaps)) if (Math.abs(gap) > 1) issues.push({ width, item, gap })
  }
  assert.deepEqual(issues, [])
})

test('Joy ticket has a closed outline with matching notches across tones and directions', async t => {
  const { page, site } = await open(t, 'joy', 'marketing')
  const tones = Object.keys(json(join(registry, 'tones.json')))
  const failures = []
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(site.url + '/pages/campaign')
    const samples = await page.evaluate(async tones => {
      await document.fonts.ready
      const source = document.querySelector('.coupon-region .module')
      document.body.replaceChildren()
      const samples = []
      for (const display of ['compact', 'showcase']) {
        for (const dir of ['ltr', 'rtl']) for (const tone of tones) {
          const panel = source.cloneNode(true)
          panel.dataset.display = display
          panel.dataset.tone = tone
          panel.dir = dir
          const wrap = document.createElement('div')
          wrap.className = 'wrap'
          wrap.append(panel)
          document.body.append(wrap)
          const ticket = panel.querySelector('.campaign')
          const box = ticket.getBoundingClientRect()
          samples.push({ display, dir, tone, x: Math.round(box.left), y: Math.round(box.top),
            w: Math.round(box.right) - Math.round(box.left), h: Math.round(box.bottom) - Math.round(box.top) })
        }
      }
      return samples
    }, tones)
    assert.equal(samples.length, 44)
    const png = await page.screenshot({ fullPage: true })
    const issues = await page.evaluate(async ({ data, samples }) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + data
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(image, 0, 0)
      return samples.filter(({ x, y, w, h }) => {
        // Flood the surrounding surface. A single break lets it reach the inside.
        const stride = w + 4
        const pixels = ctx.getImageData(x - 2, y - 2, stride, h + 4).data
        const origin = Math.floor(stride / 2)
        const visited = new Uint8Array(pixels.length / 4)
        const surface = i => [0, 1, 2].every(k => Math.abs(pixels[i * 4 + k] - pixels[origin * 4 + k]) < 16)
        const queue = [origin]
        while (queue.length) {
          const i = queue.pop()
          if (i < 0 || i >= visited.length || visited[i] || !surface(i)) continue
          visited[i] = 1
          queue.push(i + stride, i - stride, i + 1, i - 1)
        }
        if (visited[6 * stride + origin]) return true
        const middle = (Math.floor(h / 2) + 2) * stride
        const depth = (i, step) => {
          let d = 0
          while (d < 12 && surface(i + d * step)) d++
          return d
        }
        const left = depth(middle + 2, 1)
        const right = depth(middle + w + 1, -1)
        return left < 6 || left > 8 || Math.abs(left - right) > 1
      })
    }, { data: png.toString('base64'), samples })
    failures.push(...issues.map(({ tone, display, dir }) => [width, tone, display, dir]))
  }
  assert.deepEqual(failures, [])
})

for (const theme of themeNames()) test(theme + ' sizes picture and text logos without displacing header controls', async t => {
  const { page } = await open(t, theme, 'navigation')
  const dir = join(dist, theme)
  const view = renderer({ dir, fixture: 'navigation' })
  const group = json(join(dir, 'sections/header-group.json'))
  const headers = ['Workshop', 'The Everyday Ceramics and Tableware Workshop', ''].map(name =>
    ['small', 'standard', 'large'].map(size => {
      view.globals.shop.name = name || 'Studio'
      Object.assign(group.sections.header.settings, { logo_size: size, logo: name ? null : 'studio' })
      return view.compose(group).match(/<header [^]*?<\/header>/)[0]
    }))
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const dir of ['ltr', 'rtl']) {
      const sizes = await page.evaluate(async ({ dir, headers }) => {
        document.documentElement.dir = dir
        const sizes = []
        for (const versions of headers) {
          const values = []
          for (const html of versions) {
            document.querySelector('header').outerHTML = html
            const label = document.querySelector('.wordmark span, .wordmark img')
            if (label.decode) await label.decode()
            values.push(label.decode ? label.height : parseFloat(getComputedStyle(label).fontSize))
            const controls = [...document.querySelectorAll('.wordmark, .mast .utility, .header-search input, .header-search button')]
              .map(el => el.getBoundingClientRect()).filter(r => r.width).sort((a, b) => a.left - b.left)
            for (const [i, box] of controls.entries()) {
              if (box.height < 44 || box.width < 44 || box.left < 0 || box.right > innerWidth ||
                  (i && box.left + 0.5 < controls[i - 1].right)) throw Error(JSON.stringify(controls))
            }
            if (controls.length < 4 || document.documentElement.scrollWidth > innerWidth) throw Error('Missing or displaced controls')
          }
          sizes.push(values)
        }
        return sizes
      }, { dir, headers })
      for (const [a, b, c] of sizes) assert.ok(a < b && b < c, JSON.stringify({ theme, dir, width, sizes }))
    }
  }
})
