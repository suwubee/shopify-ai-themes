import { test } from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { core, registry, json, read, schema } from '../tools/lib/files.mjs'
import { renderer, loadShop } from '../tools/lib/liquid.mjs'
import { serve } from '../tools/preview.mjs'

const fixture = 'marketing'
const path = '/products/mug1'
const examples = loadShop(fixture).data.showcase
const types = Object.keys(examples)
const tones = Object.keys(json(join(registry, 'tones.json')))
const sample = (type, patch = {}) => ({ ...examples[type], settings: { ...examples[type].settings, ...patch } })
const doc = (blocks, type = 'content') => ({
  sections: { test: { type, blocks, block_order: Object.keys(blocks) } }, order: ['test']
})
const render = (view, type, patch) => view.compose(doc({ item: sample(type, patch) }))
const absent = html => assert.doesNotMatch(html, /class="module|<form|<details|<copy-coupon|<live-reading/)

test('all public marketing blocks have presets, editable roots and empty visitor states', () => {
  assert.equal(types.length, 21)
  const presets = schema(read(join(core, 'sections/content.liquid'))).presets
  for (const type of types) {
    const config = schema(read(join(core, 'blocks', type + '.liquid')))
    assert.ok(config.presets.length)
    assert.equal(config.tag, null)
    assert.ok(type === 'coupon' || presets.some(p => p.blocks?.[0].type === type), type)
  }
  const empty = Object.fromEntries(types.map(type => [type, { type }]))
  for (const page of [path, '/']) {
    const view = renderer({ path: page })
    const editor = renderer({ path: page, designMode: true })
    for (const host of ['content', '_blocks', ...(page === path ? ['product-details'] : [])]) {
      absent(view.compose(doc(empty, host)).replace(/<details class="fold"[^]*?<\/details>/, ''))
      assert.equal(editor.compose(doc(empty, host)).match(/class="module module-hint"/g).length, types.length)
    }
    for (const entry of Object.values(empty)) absent(view.compose(doc({ entry })))
    for (const [name, child] of [['faq', '_question'], ['steps', '_step'], ['promises', '_promise']]) {
      absent(view.compose(doc({ a: { type: name, blocks: { child: { type: child } }, block_order: ['child'] } })))
    }
  }
  for (const locale of ['en', 'zh-CN', 'fr', 'de', 'es', 'ja']) {
    const view = renderer({ fixture, path, locale })
    const html = view.compose(doc(examples))
    assert.equal(html.match(/class="module m-/g).length, types.length)
    assert.doesNotMatch(html, /Liquid error|translation missing|undefined/)
  }
})

test('shopper dates follow the storefront locale and preserve the offer offset', () => {
  for (const [locale, date] of Object.entries({
    en: '15 April 2099', 'zh-CN': '2099 年 4 月 15 日', de: '15. April 2099',
    es: '15 de abril de 2099', fr: '15 avril 2099', ja: '2099年4月15日'
  })) {
    const view = renderer({ path, fixture, locale })
    const ends_at = '2099-04-15T17:00:00+08:00'
    const html = render(view, 'deadline', { ends_at, time_zone: '' })
    assert.ok(html.includes('<time datetime="' + ends_at + '">' + date), html)
    assert.match(html, /17:00 \(UTC\+08:00\)/)
    assert.match(render(view, 'coupon', { ends_at: '2099-04-15T17:00:00Z', time_zone: 'UTC' }), /17:00 \(UTC\)<\/time><\/small>/)
    assert.ok(render(view, 'comparison', { as_of: '2025-04-15' }).includes(date.replace('2099', '2025')))
  }
})

test('eligibility, evidence, date and owner failures suppress unsupported claims', () => {
  const view = renderer({ path, fixture })
  for (const name of ['coupon', 'deadline']) {
    for (const patch of [{ market: 'FR' },
      { ends_at: '2020-03-24T22:00:00Z' }, { starts_at: '2088-05-01T00:00:00Z' },
      { ends_at: '2099-05-01T00:00:00' }, { starts_at: 'yesterday' }, { ends_at: 'not a date' },
      { ends_at: '2099-02-31T12:00:00Z' }, { ends_at: '2099-01-01T00:00:00+17:30' }]) {
      absent(render(view, name, patch))
    }
    assert.match(render(view, name, { ends_at: '2099-09-09T19:00:00+08:00' }), /<copy-coupon/)
  }
  for (const [type, fields] of Object.entries({
    coupon: ['code'], deadline: ['ends_at'], testimonial: ['quote', 'author'], ranking: ['basis', 'period', 'market', 'ranked'],
    'before-after': ['conditions', 'source', 'before', 'after'], comparison: ['subject', 'other', 'basis', 'as_of', 'source', 'rows']
  })) for (const field of fields) absent(render(view, type, { [field]: '' }))
  for (const as_of of ['tomorrow', '2025-02-31', '2099-01-01']) absent(render(view, 'comparison', { as_of }))
  assert.match(render(view, 'size-guide', { guide: 'sizing' }), /across the rim/)
  assert.equal(render(view, 'lookbook', { item_4: 'mug1', item_5: 'lamp1' }).match(/class="mini"/g).length, 3)
  const product = view.globals.product
  const data = product.metafields.custom
  const variant = product.selected_or_first_available_variant
  assert.match(render(view, 'stock'), /3 in stock/)
  variant.inventory_policy = 'continue'
  absent(render(view, 'stock'))
  assert.match(render(view, 'viewers'), /7 active sessions/)
  for (const age of [300, 600, -60]) {
    data.viewers_updated_at.value = new Date(Date.now() - age * 1000).toISOString()
    absent(render(view, 'viewers'))
  }
  assert.equal(render(view, 'review-summary').match(/<meter/g).length, 5)
  for (const counts of [[9, 1, 0, 0, 0], [9, 2, 0, 0, 0], [8, 2, 0, 0], [9, 0, 1, 1, -1]]) {
    data.rating_histogram.value = counts
    const html = render(view, 'review-summary')
    assert.match(html, /4\.8/)
    assert.doesNotMatch(html, /<meter/)
  }
  data.origin_proof.value.subject.value = ''
  absent(render(view, 'origin'))
  const offers = Object.fromEntries(Object.entries(examples.coupon.settings).map(([k, value]) => [k, { value }]))
  data.campaign.value = offers
  const purchase = () => view.section('purchase')
  assert.match(purchase(), /<code>STUDIO<\/code>/)
  variant.quantity_price_breaks = [{ minimum_quantity: 4, price: 1900 }]
  assert.doesNotMatch(purchase(), /STUDIO/)
  variant.quantity_price_breaks = []
  for (const key of ['campaign_id', 'time_zone', 'starts_at', 'ends_at', 'market', 'benefit']) offers[key] = { value: null }
  assert.match(purchase(), /<code>STUDIO<\/code>/)
  assert.doesNotMatch(purchase(), /data-end=/)
  offers.market.value = 'FR'
  assert.doesNotMatch(purchase(), /STUDIO/)
})

async function openShop(t, consent = true) {
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const site = await serve({ fixture })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  t.after(async () => {
    await browser.close()
    await site.close()
    assert.deepEqual(errors, [])
  })
  if (consent) await page.addInitScript(() => {
    window.Shopify = { customerPrivacy: { preferencesProcessingAllowed: () => true } }
  })
  await page.goto(site.url + '/products/lamp1')
  await page.goto(site.url + path)
  await page.evaluate(() => document.fonts.ready)
  return page
}

test('Chromium, isolated blocks at 280/360/720/1120 in every tone, open and closed', async t => {
  const page = await openShop(t)
  assert.equal(await page.locator('.content>.module:visible').count(), types.length)
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390)
  await page.setViewportSize({ width: 1200, height: 900 })
  const view = renderer({ path, fixture })
  for (const tone of tones) {
    const markup = types.map(type => render(view, type, { tone }))
    const defects = await page.evaluate(({ markup, tone }) => {
      const samples = []
      document.body.replaceChildren()
      for (const width of [280, 360, 720, 1120]) {
        for (const html of markup) {
          const source = document.createElement('template')
          source.innerHTML = html
          const block = source.content.querySelector('.module')
          const container = document.createElement('div')
          container.style.width = width + 'px'
          container.append(block)
          document.body.append(container)
          samples.push({ width, block })
        }
      }
      document.dispatchEvent(new Event('shopify:section:load'))
      const issues = []
      for (const open of [false, true]) {
        document.querySelectorAll('details').forEach(detail => { detail.open = open })
        for (const { width, block } of samples) {
          const report = problem => issues.push([tone, width, block.className, open, problem])
          if (block.dataset.tone !== tone || block.offsetWidth !== width || !block.offsetHeight) report('missing')
          if (block.scrollWidth > width + 1) report('overflow ' + block.scrollWidth)
          for (const el of block.querySelectorAll('input, a, summary, button')) {
            const rect = el.getBoundingClientRect()
            if (rect.width && (rect.width < 44 || rect.height < 44)) report(el.outerHTML.slice(0, 80))
          }
        }
      }
      return issues
    }, { markup, tone })
    assert.deepEqual(defects, [])
  }
})

test('one page, real controls, expired tab, variant refresh and erasable local history', async t => {
  const page = await openShop(t)
  const at = selector => page.locator(selector)
  assert.equal(await at('.scene .mini').count(), 3)
  assert.equal(await at('.m-ranking .mini').count(), 5)
  await at('.m-before-after summary').click()
  await at('photo-pair input').press('ArrowRight')
  assert.equal(await at('photo-pair').evaluate(el => el.style.getPropertyValue('--split')), '51%')
  await at('.choices > button').click()
  assert.match(await at('dialog[open]').innerText(), /8 cm/)
  await page.keyboard.press('Escape')
  assert.equal(await at('dialog[open]').count(), 0)
  assert.equal(await at('video').first().evaluate(v => v.paused && !v.autoplay), true)
  await page.evaluate(() => {
    navigator.clipboard.writeText = async text => { window.lastCopy = text }
  })
  await at('.copy button').click()
  assert.equal(await page.evaluate(() => window.lastCopy), 'STUDIO')
  assert.match(await at('.copy button').innerText(), /copied/i)
  await at('[data-choice="2"]').click()
  await page.waitForURL(/variant=102/)
  assert.equal(await at('.m-stock').count(), 0)
  assert.match(await at('.m-box-contents').textContent(), /coaster/)
  await at('[data-choice="1"]').click()
  await page.waitForURL(/variant=101/)
  assert.equal(await at('.m-stock').count(), 1)
  assert.match(await at('recent-list').innerText(), /Lamp/)
  await at('recent-list button').click()
  assert.equal(await at('recent-list').isVisible(), false)
  assert.equal(await page.evaluate(() => localStorage.getItem('recent-products')), null)
  const timer = at('output[role=timer]')
  assert.equal(await timer.isVisible(), false)
  for (const days of [15, 14, 1, 16]) {
    await timer.evaluate((el, days) => {
      el.closest('[data-end]').dataset.end = Math.floor(Date.now() / 1000) + days * 86400
      document.dispatchEvent(new Event('visibilitychange'))
    }, days)
    assert.equal(await timer.isVisible(), days <= 14)
    assert.equal(Boolean(await timer.textContent()), days <= 14)
  }
  await page.evaluate(() => {
    document.querySelectorAll('[data-end]').forEach(el => { el.dataset.end = Math.floor(Date.now() / 1000) })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert.equal(await at('.m-coupon, .m-deadline, .m-viewers').count(), 0)
})

test('no preference consent, no recent history', async t => {
  const page = await openShop(t, false)
  assert.equal(await page.evaluate(() => localStorage.getItem('recent-products')), null)
  assert.equal(await page.locator('recent-list').isVisible(), false)
})

test('empty product facts and an unconfigured history list leave no region height', async t => {
  const page = await openShop(t, false)
  const view = renderer({ path, settings: { remember_products: true } })
  const empty = types.map(type => view.compose(doc({ entry: { type } })))
  const height = await page.evaluate(html => {
    const main = document.querySelector('main')
    main.innerHTML = html
    main.style.flex = 'none'
    return main.offsetHeight
  }, empty.join(''))
  assert.equal(height, 0)
})

test('coupons and deadlines show one offer and retain distinct restrictions', () => {
  const view = renderer({ path, fixture })
  for (const type of ['coupon', 'deadline']) {
    absent(render(view, type, { benefit: '', terms: '' }))
    for (const terms of ['', '  First order  ', 'Online only']) {
      const html = render(view, type, { benefit: ' First order', terms })
      assert.equal(html.match(/First order/g)?.length, 1)
      assert.equal(html.includes('Online only'), terms === 'Online only')
    }
  }
})

test('merchant statements suffice, time and country restrictions still apply', () => {
  const shop = renderer({ path, fixture })
  const show = (type, settings) => shop.compose(doc({ trial: { type, settings } }))
  const coupon = { code: 'WELCOME10', terms: '10% off your first order' }
  assert.match(show('coupon', coupon), /WELCOME10/)
  assert.doesNotMatch(show('coupon', coupon), /<time|data-end|output/)
  assert.match(show('coupon', { ...coupon, market: 'de, US' }), /WELCOME10/)
  absent(show('coupon', { ...coupon, market: 'AU,DE' }))
  const end = { ends_at: '2099-04-01T00:00:00+02:00' }
  assert.match(show('deadline', { ...end, benefit: 'Orders close' }), /<time/)
  absent(show('deadline', end))
  assert.match(show('testimonial', { quote: 'A useful size', author: 'Lee' }), /Lee/)
  assert.doesNotMatch(show('testimonial', { quote: 'A useful size', author: 'Lee' }), /<a /)
})

test('editor identifies only the missing proof in the active language', () => {
  for (const locale of ['en', 'zh-CN', 'fr', 'de', 'es', 'ja']) {
    const view = renderer({ fixture, path, locale, designMode: true })
    const { editor } = json(join(core, 'locales', (locale === 'en' ? 'en.default' : locale) + '.json'))
    const expect = (type, patch, key) => {
      const html = render(view, type, patch)
      const hint = html.match(/module-hint[^]*?<span>([^]*?)<\/span>/)?.[1]
      assert.equal(hint?.trim(), editor[key], locale + ' ' + type + ' ' + key)
    }
    expect('comparison', { subject: '', rows: 'Weight | 1 g | 2 g' }, 'subject')
    expect('comparison', { source: '' }, 'source')
    expect('comparison', { basis: '' }, 'basis')
    expect('before-after', { conditions: '' }, 'conditions')
    expect('ranking', { period: '' }, 'period')
    expect('deadline', { ends_at: '' }, 'end')
    expect('deadline', { benefit: '', terms: '' }, 'benefit')
    expect('coupon', { benefit: '', terms: '' }, 'benefit')
    expect('coupon', { starts_at: '2099-01-01T00:00:00Z' }, 'start')
    expect('testimonial', { author: '' }, 'author')
    const item = view.globals.product
    item.metafields.custom.origin_proof.value.reference.value = ''
    expect('origin', {}, 'source')
    item.metafields.reviews.rating_count.value = 0
    expect('review-summary', {}, 'review_count')
    item.selected_or_first_available_variant.inventory_policy = 'continue'
    expect('stock', {}, 'overselling')
    const header = view.compose({ sections: { head: { type: 'header' }, foot: { type: 'footer' } }, order: ['head', 'foot'] })
    for (const key of ['announcement', 'footer_menu', 'footer_text']) assert.ok(header.includes(editor[key]), locale + ' ' + key)
  }
})
