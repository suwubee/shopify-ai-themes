import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { renderer } from '../tools/lib/liquid.mjs'
import { serve } from '../tools/preview.mjs'
import { core, read, schema } from '../tools/lib/files.mjs'
import { join } from 'node:path'

let browser, site
const types = 'coupon deadline newsletter faq steps comparison before-after lookbook testimonial video ranking review-summary promises recently-viewed'.split(' ')
const widths = [280, 320, 360, 390, 480, 599, 600, 640, 720, 900, 1120, 1320]
before(async () => {
  browser = await chromium.launch({ args: ['--no-sandbox'] })
  site = await serve({ fixture: 'marketing' })
})
after(async () => { await browser?.close(); await site?.close() })

async function open(t, javaScriptEnabled = true) {
  const page = await browser.newPage({ javaScriptEnabled, viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(4000)
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  await page.addInitScript(() => {
    window.Shopify = { customerPrivacy: { preferencesProcessingAllowed: () => true } }
  })
  if (javaScriptEnabled) await page.goto(site.url + '/products/lamp1')
  await page.goto(site.url + '/products/mug1')
  await page.evaluate(async () => {
    await document.fonts.ready
    const content = document.querySelector('.content')
    document.body.replaceChildren(content)
    content.classList.remove('wrap')
  })
  return page
}

test('G1 both presentations and automatic containers from 280 through 1320 px', async t => {
  const page = await open(t)
  const issues = await page.evaluate(({ types, widths }) => {
    const host = document.querySelector('.content')
    const problems = []
    for (const display of ['auto', 'compact', 'showcase']) {
      for (const tone of ['page', 'ink', 'tint_2']) {
        for (const item of host.children) {
          item.dataset.display = display
          item.dataset.tone = tone
        }
        for (const width of widths) {
          host.style.width = width + 'px'
          for (const type of types) {
            const el = host.querySelector('.m-' + type)
            const report = problem => problems.push([type, display, tone, width, problem])
            const stage = el.querySelector('.stage')
            const full = display === 'showcase' || (display === 'auto' && stage.clientWidth >= 600)
            if ((getComputedStyle(stage).containerName === 'showcase') !== full) report('mode')
            if (el.offsetWidth !== width || el.scrollWidth > width + 1 || stage.scrollWidth > stage.clientWidth + 1) report('overflow')
            if (el.offsetHeight < 44 || el.offsetHeight > (full ? 1050 : 540)) report('height ' + el.offsetHeight)
            if (el.querySelector('.reveal') && full === el.querySelector('.reveal').checkVisibility()) report('disclosure')
            if (['steps', 'comparison', 'newsletter', 'before-after'].includes(type)) {
              if (full !== el.querySelector('.revealed').checkVisibility()) report('content')
              if (!full && el.offsetHeight > 95) report('compact height')
            }
            for (const target of el.querySelectorAll('a,button,input,summary')) {
              const rect = target.getBoundingClientRect()
              if (rect.width && (rect.width < 44 || rect.height < 44)) report('target ' + target.tagName)
            }
          }
        }
      }
    }
    host.style.width = '1120px'
    for (const node of host.children) node.dataset.display = 'auto'
    for (const parent of ['decision', 'product-details']) {
      host.classList.add(parent)
      if (host.querySelector('.m-steps .revealed').checkVisibility()) problems.push(parent)
      host.classList.remove(parent)
    }
    return problems
  }, { types, widths })
  assert.deepEqual(issues.slice(0, 12), [])
})

test('G1 markup and heights match before and after enhancement', async t => {
  const enhanced = await open(t)
  const native = await open(t, false)
  for (const display of ['showcase', 'compact']) {
    const sizes = await Promise.all([enhanced, native].map(page => page.evaluate(({ display, types, widths }) => {
      const host = document.querySelector('.content')
      for (const item of host.children) item.dataset.display = display
      const heights = {}
      for (const width of widths) {
        host.style.width = width + 'px'
        for (const type of types) {
          // The consented local history has no server-side counterpart.
          if (type === 'recently-viewed') continue
          const el = document.querySelector('.m-' + type)
          heights[type + ' ' + width] = el.offsetHeight
        }
      }
      return heights
    }, { display, types, widths })))
    const changes = Object.keys(sizes[0]).filter(k => Math.abs(sizes[0][k] - sizes[1][k]) > 1)
    assert.deepEqual(changes.map(k => [k, sizes[0][k], sizes[1][k]]).slice(0, 15), [], display)
  }
})

test('G2 presets choose showcase, editor guidance is safe and assets are conditional', () => {
  const presets = schema(read(join(core, 'sections/content.liquid'))).presets
  for (const type of types) {
    const entry = type === 'coupon' ? schema(read(join(core, 'sections/coupon.liquid'))).presets[0]
      : presets.find(p => p.blocks?.[0]?.type === type).blocks[0]
    assert.equal(entry.settings.display, 'showcase', type)
    assert.ok(entry.settings.tone)
  }
  const campaign = designMode => renderer({ path: '/pages/campaign', designMode }).render()
  assert.doesNotMatch(campaign(false), /STUDIO|M\. Rivers|module-hint/)
  assert.match(campaign(true), /module-hint/)
  assert.doesNotMatch(renderer().render(), /marketing\.css/)
  for (const type of [...types, 'delivery', 'stock', 'origin', 'viewers', 'specs', 'size-guide', 'box-contents']) {
    const view = renderer({ path: '/products/mug1', fixture: 'marketing' })
    const block = view.document().sections.showcase.blocks[type]
    const html = view.home({ order: ['host'], sections: { host: { type: 'content', blocks: { block }, block_order: ['block'] } } })
    assert.equal(html.match(/disclosures\.css/g)?.length, 1, type)
    const fact = ['delivery', 'stock', 'origin', 'specs', 'box-contents'].includes(type)
    assert.equal(html.includes('marketing.css'), !fact, type)
  }
})

test('G3–G4 keyboard comparison, spot selection, first FAQ open and video controls', async t => {
  const page = await open(t)
  await page.evaluate(() => {
    for (const item of document.querySelector('.content').children) item.dataset.display = 'showcase'
  })
  const slider = page.locator('photo-pair input')
  await slider.press('End')
  assert.equal(await slider.inputValue(), '100')
  await slider.press('ArrowLeft')
  assert.equal(await page.locator('photo-pair').evaluate(n => n.style.getPropertyValue('--split')), '99%')
  await page.locator('[data-spot="2"]').press('Enter')
  assert.equal(await page.locator('.scene .mini[aria-current]').getAttribute('href'), '/products/lamp1')
  assert.ok(await page.locator('.scene .mini[aria-current]').evaluate(el => el === document.activeElement))
  assert.equal(await page.locator('.m-faq details[open]').count(), 1)
  assert.ok(await page.locator('.film summary .play svg').isVisible())
  await page.locator('.film summary').press('Enter')
  assert.ok(await page.locator('.film video').isVisible())
  await page.locator('.film summary').press('Enter')
  await page.waitForFunction(() => document.querySelector('.film video').paused)
})

test('G5 campaign page alternates surfaces with one signup and one primary heading', async t => {
  const page = await open(t)
  await page.goto(site.url + '/pages/campaign')
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    assert.equal(await page.locator('main h1').count(), 1)
    assert.equal(await page.locator('main > .shopify-section').count(), 8)
    assert.equal(await page.locator('.newsletter:visible').count(), 1)
    assert.equal(await page.locator('.m-testimonial:visible').count(), 2)
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width)
    const tones = await page.locator('main > .shopify-section').evaluateAll(sections =>
      sections.map(s => s.querySelector('[data-tone]').dataset.tone))
    assert.ok(tones.every((tone, i) => i === 0 || tone !== tones[i - 1]))
  }
})

test('G1 one to six commitments keep their icons and fit the available row', async t => {
  const page = await open(t)
  const issues = await page.evaluate(({ widths }) => {
    const host = document.querySelector('.content')
    const block = host.querySelector('.m-promises')
    block.dataset.display = 'showcase'
    const list = block.querySelector('ul')
    const sample = list.firstElementChild
    const issues = []
    for (let count = 1; count <= 6; count++) {
      list.replaceChildren(...Array.from({ length: count }, () => sample.cloneNode(true)))
      for (const width of widths) {
        host.style.width = width + 'px'
        const facts = [...list.children]
        if (facts.some(li => !li.querySelector('svg')?.checkVisibility()) || block.scrollWidth > width) {
          issues.push([width, count, 'icons or overflow'])
        }
        if (width >= 1120 && facts.some(li => li.offsetTop !== facts[0].offsetTop)) issues.push([width, count, 'row'])
      }
    }
    return issues
  }, { widths })
  assert.deepEqual(issues, [])
})

test('G2 empty campaign preserves the grouped quote layout only in the editor', async t => {
  const editor = await serve({ designMode: true })
  t.after(() => editor.close())
  const page = await open(t)
  await page.goto(editor.url + '/pages/campaign')
  const quotes = page.locator('.stack.row .module-hint')
  assert.equal(await quotes.count(), 2)
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    const rows = await quotes.evaluateAll(els => els.map(el => el.getBoundingClientRect().top))
    assert.equal(rows[0] === rows[1], width === 1440)
  }
})
