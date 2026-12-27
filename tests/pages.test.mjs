import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { pagePaths as paths } from './paths.mjs'
import { fontFilters } from '../tools/lib/fonts.mjs'
import { shelfSize, versions } from './versions.mjs'

versions(({ settings, shelves, shortcuts, serve, renderer }) => {
  const widths = [320, 390, 768, 1024, 1440, 1920]
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  function measure() {
    const visible = el => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth
    }
    const fontFiles = performance.getEntriesByType('resource').filter(r => r.name.includes('.woff2')).map(r => r.name.split('/').at(-1))
    const pictures = [...document.querySelectorAll('browse-results .grid .picture img')]
    const targets = [...document.querySelectorAll('a,button,summary,input,select,textarea')].filter(node => {
      if (!node.checkVisibility() || node.matches('.skip:not(:focus)')) return false
      const { width, height } = node.getBoundingClientRect()
      if (node.matches('.card-link')) {
        const hit = getComputedStyle(node, '::after')
        return hit.content === 'none' || parseFloat(hit.width) < 44 || parseFloat(hit.height) < 44
      }
      return width < 44 || height < 44
    })
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      text: document.body.innerText, titles: document.querySelectorAll('main h1').length,
      small: targets.map(n => n.outerHTML.slice(0, 85)),
      photos: pictures.filter(img => visible(img) && img.complete && img.naturalWidth > 0).length,
      fonts: fontFiles.length, fontFiles
    }
  }

  for (const fixture of ['normal', 'long', 'new', 'one', 'full', 'bag', 'sale']) {
    test('page matrix with real fonts and six widths, ' + fixture, async t => {
      const site = await serve({ fixture })
      const page = await browser.newPage()
      t.after(async () => { await page.close(); await site.close() })
      const errors = []
      page.on('response', res => {
        if (fixture === 'new' && res.status() === 404 && new URL(res.url()).pathname === '/products/mug1') return
        if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
      })
      page.on('pageerror', error => errors.push(error.message))
      for (const path of paths) {
        await page.goto(site.url + path)
        await page.evaluate(() => document.fonts.ready)
        for (const width of widths) {
          const height = width === 390 ? 844 : width === 320 ? 640 : 900
          await page.setViewportSize({ width, height })
          const m = await page.evaluate(measure)
          const key = [path, width].join(' ')
          if (m.overflow || m.titles !== 1 || m.small.length || m.fonts < 1 || m.fonts > 4) {
            const { text, ...details } = m
            errors.push(key + ' ' + JSON.stringify(details))
          }
          if (/liquid (syntax )?error|translation missing|undefined variable|missing translation/i.test(m.text)) errors.push(key + ' render')
          // The extreme fixture repeats a 200-character name on every card.
          // Preserve its suffixes while keeping the ordinary six-picture budget.
          if (!['new', 'one'].includes(fixture) && ['/collections/all', '/search?q=a'].includes(path) &&
            ((width === 390 && m.photos < (fixture === 'long' ? 4 : 6)) || (width === 1440 && m.photos < 8))) errors.push(key + ' photos ' + m.photos)
        }
      }
      assert.deepEqual(errors, [])
    })
  }

  test('small screens in all storefront locales', async t => {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 } })
    t.after(() => page.close())
    for (const locale of ['en', 'zh-CN', 'de', 'fr', 'es', 'ja']) {
      const site = await serve({ fixture: 'bag', locale })
      try {
        for (const path of paths) {
          const response = await page.goto(site.url + path)
          assert.ok(response.ok(), locale + path)
          await page.evaluate(() => document.fonts.ready)
          const m = await page.evaluate(measure)
          assert.equal(m.overflow, 0, locale + path)
          if (path === '/') assert.ok(await page.locator('.intro h1').evaluate(el => el.scrollHeight <= el.clientHeight + 1), locale)
          assert.doesNotMatch(m.text, /liquid error|translation missing|undefined variable/i)
        }
      } finally { await site.close() }
    }
  })

  test('mixed picture aspect ratios, baseline and font requests', async t => {
    const site = await serve({ fixture: 'mixed' })
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    t.after(async () => { await page.close(); await site.close() })
    await page.goto(site.url)
    await page.evaluate(() => document.fonts.ready)
    const checks = await page.locator('.grid .card').evaluateAll(nodes => Promise.all(nodes.slice(0, 6).map(async node => {
      const img = node.querySelector('img')
      // Decode without srcset density rounding.
      const source = new Image()
      source.src = img.currentSrc
      await source.decode()
      return {
        ratio: source.naturalWidth / source.naturalHeight, fit: getComputedStyle(img).objectFit,
        frame: img.getBoundingClientRect().width / img.getBoundingClientRect().height,
        blend: getComputedStyle(img).mixBlendMode, price: node.querySelector('.price').getBoundingClientRect().top
      }
    })))
    assert.deepEqual(checks.slice(0, 3).map(c => c.ratio), [1, 0.75, 1.5])
    if (settings.picture_fit === 'contain') assert.ok(checks.every(c => Math.abs(c.frame - c.ratio) < .01))
    assert.equal(new Set(checks.map(c => c.price)).size, 1)
    assert.ok(checks.every(c => c.fit === settings.picture_fit && c.blend === 'normal'))
  })

  test('empty, small, editor, subscription and foreign market states', () => {
    const home = fixture => renderer({ fixture }).home()
    assert.match(home('new-editor'), /preview-cards/)
    assert.doesNotMatch(home('new'), /preview-cards/)
    for (const fixture of ['one', 'small', 'few', 'empty', 'short-tail', 'large']) {
      const available = renderer({ fixture }).globals.collections.all.products_count
      const count = shelves.reduce((sum, shelf) => sum + shelfSize(shelf, available), 0)
      assert.equal((home(fixture).match(/class="card(?: card-compact)?"/g) ?? []).length, count)
    }
    assert.doesNotMatch(renderer({ fixture: 'foreign', path: '/cart' }).render(), /class="shipping"/)
    assert.match(renderer({ fixture: 'expired', path: '/gift_card' }).render(), /expired/)
    const section = renderer({ fixture: 'special', path: '/cart', state: { lines: [{ id: 101, quantity: 1 }] } }).render()
    assert.match(section, /Remove Camp &amp; Studio/)
    assert.doesNotMatch(section, /&amp;amp;/)
  })

  test('first-screen images and offscreen photos carry explicit loading hints in the source', () => {
    const html = path => renderer({ path }).render()
    const loading = source => [...source.matchAll(/<img [^>]*loading="(\w+)"/g)].map(m => m[1])
    const home = loading(html('/'))
    const { collections } = renderer().globals
    const expected = ['eager'] // Hero
    if (shortcuts?.link_style === 'pictures') {
      expected.push(...collections.filter(c => c.products_count).slice(0, 6).map(() => 'eager'))
    }
    for (const shelf of shelves) {
      const count = shelfSize(shelf, collections.all.products_count)
      for (let i = 0; i < count; i++) expected.push(shelf.start_after === 0 && i < 8 ? 'eager' : 'lazy')
    }
    assert.deepEqual(home, expected)
    assert.deepEqual(loading(html('/collections/all')), [...Array(10).fill('eager'), 'lazy', 'lazy'])
    assert.deepEqual(loading(html('/collections/all?page=2')), Array(12).fill('lazy'))
    assert.match(html('/products/mug1'), /class="sticky-buy"[^]*loading="eager" fetchpriority="low"/)
  })

  test('font files, guarded missing styles and uncompressed tone budget', async t => {
    const defaults = renderer().tokens()
    const { heading_font: heading, body_font: body } = settings
    const bold = font => fontFilters.font_modify(font, 'weight', 'bold')
    const display = heading.family === body.family && bold(heading)
    const faces = [body, bold(body), heading, bold(heading)].filter(Boolean)
      .flatMap(font => [font, fontFilters.font_modify(font, 'style', 'italic')])
    assert.equal(defaults.match(/@font-face/g).length, new Set(faces.filter(Boolean).map(font => font.file)).size)
    assert.equal(defaults.match(/rel="preload"/g).length, body.file === (display || heading).file ? 1 : 2)
    assert.ok(Buffer.byteLength(defaults.split('<style>')[2].split('</style>')[0]) < 9000)
    const single = renderer({ settings: { heading_font: 'young_serif_n4' } }).tokens()
    assert.match(single, /young-serif-latin-400-normal/)
    assert.doesNotMatch(single, /young-serif-latin-700|young-serif-latin-400-italic|undefined/)
    const site = await serve({ settings: { heading_font: 'fraunces_n4', body_font: 'inter_n4' } })
    const page = await browser.newPage()
    t.after(async () => { await page.close(); await site.close() })
    await page.goto(site.url + '/products/mug1')
    await page.evaluate(() => document.fonts.ready)
    const m = await page.evaluate(measure)
    assert.ok(m.fonts >= 2 && m.fonts <= 4, String(m.fonts))
    assert.equal(m.overflow, 0)
  })

  test('short shelves reach both edges, with no misleading view-all action', async t => {
    const page = await browser.newPage()
    t.after(() => page.close())
    for (const fixture of ['small', 'few', 'empty']) {
      const site = await serve({ fixture })
      try {
        await page.goto(site.url)
        for (const width of [390, 768, 1440]) {
          await page.setViewportSize({ width, height: 900 })
          const gap = await page.locator('.shelf .grid').evaluate(grid =>
            grid.getBoundingClientRect().right - grid.lastElementChild.getBoundingClientRect().right)
          assert.ok(Math.abs(gap) <= 1, [width, fixture, gap].join(' '))
          assert.equal(await page.locator('.shelf-head a').count(), 0)
        }
      } finally { await site.close() }
    }
  })

  test('only complete, current offers, labelled destinations and FAQ answers render', () => {
    const shop = renderer({ path: '/products/mug1' })
    const render = (type, settings, blocks = {}) => shop.compose({
      order: ['test'], sections: { test: { type, settings, blocks, block_order: Object.keys(blocks) } }
    })
    const now = { campaign_id: 'sample', starts_at: '2020-01-01T00:00:00Z', time_zone: 'UTC', market: 'US', code: 'SAMPLE', terms: 'First order only', ends_at: '2099-04-02T12:00:00Z' }
    assert.match(render('coupon', now), /<copy-coupon/)
    for (const patch of [{ code: '' }, { terms: '' }, { ends_at: '2001-01-01' }, { ends_at: '2035-03-12T12:00:00' }]) {
      assert.doesNotMatch(render('coupon', { ...now, ...patch }), /<copy-coupon/)
    }
    const answer = { type: '_answer', settings: { label: 'For cooks', collection: 'kitchen' } }
    assert.match(render('gift-finder', { question: 'For whom?' }, { answer }), /href="\/collections\/kitchen"/)
    assert.doesNotMatch(render('gift-finder', { question: 'For whom?' }), /class="wrap finder"/)
    const faq = { type: '_faq', settings: { question: 'Capacity?', answer: '<p>320 ml</p>' } }
    assert.match(render('product-details', {}, { faq }), /Capacity\?[^]*320 ml/)
    faq.settings.answer = ''
    assert.doesNotMatch(render('product-details', {}, { faq }), /Capacity\?/)
  })

  test('adjacent regions share one space and wide tables scroll locally', async t => {
    const site = await serve({ fixture: 'full' })
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    t.after(async () => { await page.close(); await site.close() })
    await page.goto(site.url)
    const padding = await page.evaluate(() => {
      const shelves = [...document.querySelectorAll('.region:has(.shelf)')]
      shelves[0].parentElement.after(shelves[1].parentElement)
      for (const shelf of shelves) shelf.dataset.tone = 'soft'
      return shelves.map(node => parseFloat(getComputedStyle(node).paddingBlockStart))
    })
    assert.ok(padding[0] > 0)
    assert.equal(padding[1], 0)
    await page.goto(site.url + '/products/mug1')
    assert.equal(await page.locator('.table-scroll[tabindex="0"]').count(), 1)
    assert.ok(await page.locator('.table-scroll').evaluate(el => el.scrollWidth > el.clientWidth))
    assert.equal((await page.evaluate(measure)).overflow, 0)
  })
})
