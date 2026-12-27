import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { catalog } from '../tools/map.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { serve } from '../tools/preview.mjs'
import { section, documentFor } from './arrangements.mjs'

// Each entry is the entire merchant edit, plus the words a shopper should find.
// Empty settings mean “show this product's existing data” or a built-in form.
const child = (type, settings) => ({ one: section(type, settings) })
const inputs = {
  _blocks: [{}, 'Opening hours', child('heading', { title: 'Opening hours' })],
  'article-row': [{ journal: 'journal' }, 'A quieter morning'],
  'collection-tiles': [{ selection: ['audio'] }, 'Audio'],
  columns: [{}, 'Repairs', child('_column', { title: 'Repairs' })],
  contact: [{}, 'Send'],
  content: [{}, 'Visit us', child('text', { text: '<p>Visit us</p>' })],
  rich: [{}, 'Our story', child('heading', { title: 'Our story' })],
  deadline: [{ benefit: 'Last day for pickup', ends_at: '2099-04-15T17:00:00Z' }, 'Last day for pickup'],
  promises: [{}, 'Free repairs', child('_promise', { heading: 'Free repairs' })],
  faq: [{}, 'Can I wash it?', child('_question', { question: 'Can I wash it?', answer: '<p>Hand wash.</p>' })],
  timeline: [{}, '创立工作室', child('_milestone', { year: '2019', title: '创立工作室' })],
  steps: [{}, 'Rinse gently', child('_step', { instruction: 'Rinse gently' })],
  comparison: [{ subject: 'Cup', other: 'Mug', basis: 'To rim', source: '/pages/about',
    as_of: '2025-04-01', rows: 'Volume | 200 ml | 320 ml' }, '320 ml'],
  'before-after': [{ before: 'mug1', after: 'mug2', conditions: 'Same lighting', source: '/pages/about' }, 'Same lighting'],
  lookbook: [{ scene: 'studio', item_1: 'lamp1' }, 'Lamp'],
  testimonial: [{ quote: 'Easy to hold', author: 'J.' }, 'Easy to hold'],
  newsletter: [{ signup: 'Monthly recipes' }, 'Monthly recipes'],
  video: [{ external_film: 'https://vimeo.com/123456' }, 'Play video'],
  ranking: [{ ranked: 'audio', market: 'US', basis: 'Units sold', period: 'May 2025' }, 'May 2025'],
  specs: [{}, 'Oak'],
  'box-contents': [{}, 'One stoneware mug'],
  'review-summary': [{}, '4.8'],
  'size-guide': [{ guide: 'sizing' }, 'Measure across the rim'],
  delivery: [{}, 'working days'],
  stock: [{}, '3 in stock'],
  origin: [{}, 'Portugal'],
  viewers: [{}, '7 active sessions'],
  'recently-viewed': [{}, 'Lamp'],
  coupon: [{ code: 'WELCOME10', benefit: '10% off your first order' }, 'WELCOME10'],
  'custom-liquid': [{ custom_liquid: '<p>Workshop hours</p>' }, 'Workshop hours'],
  'featured-product': [{ featured_item: 'lamp1' }, 'Lamp'],
  'featured-products': [{ collection: 'kitchen' }, 'Mug'],
  'gift-finder': [{ question: 'For music lovers?' }, 'Audio', child('_answer', { collection: 'audio' })],
  hero: [{ heading: 'Weekend edition' }, 'Weekend edition'],
  'picture-text': [{ title: 'Made by hand' }, 'Made by hand'],
  'product-details': [{}, 'Product details'],
  recommendations: [{}, 'Lamp'],
  services: [{ support: 'Email for repairs' }, 'Email for repairs'],
  shortcuts: [{}, 'Audio'],
  slideshow: [{}, 'Summer colours', child('_slide', { title: 'Summer colours' })]
}

test('every Add section preset shows a minimal request to shoppers', async t => {
  const sections = {}
  for (const c of catalog().components.filter(c => c.kind === 'section')) {
    for (const preset of c.schema.presets ?? []) {
      const name = preset.name.split('.').at(-1)
      assert.ok(inputs[name] && !sections[name], preset.name)
      const [settings, , children] = inputs[name]
      const block = preset.blocks?.[0]
      sections[name] = c.id === 'content' && block && name !== 'rich'
        ? section(c.id, preset.settings, { item: section(block.type, { ...block.settings, ...settings }, children) })
        : section(c.id, { ...preset.settings, ...settings }, children)
    }
  }
  assert.deepEqual(Object.keys(sections).sort(), Object.keys(inputs).sort())
  t.diagnostic(Object.keys(sections).length + ' Add section presets')
  const view = renderer({ fixture: 'marketing', path: '/products/mug1' })
  view.globals.product.selected_or_first_available_variant.metafields.custom.specifications = {
    value: [{ label: { value: 'Material' }, value: { value: 'Oak' }, unit: null, method: null }]
  }
  view.globals.recommendations = renderer({ path: '/recommendations/products?product_id=1' }).globals.recommendations
  // Keep the banner on home, product facts with their owner and each template below 25 sections.
  const product = ['specs', 'box-contents', 'review-summary', 'size-guide', 'delivery', 'stock', 'origin', 'viewers',
    'recently-viewed', 'product-details', 'recommendations', 'comparison', 'before-after', 'faq', 'steps', 'promises', 'video']
  const home = Object.keys(sections).filter(name => !product.includes(name))
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const site = await serve({ fixture: 'marketing' })
  t.after(async () => { await browser.close(); await site.close() })
  const page = await browser.newPage()
  await page.addInitScript(() => {
    window.Shopify = { customerPrivacy: { preferencesProcessingAllowed: () => true } }
  })
  await page.route('https://**', r => r.abort())
  await page.goto(site.url + '/products/lamp1')
  function check(expected) {
    const missed = {}
    for (const name of Object.keys(expected)) {
      const host = document.getElementById('shopify-section-placed-' + name)
      // Native disclosures may start closed. Their summary must be reachable.
      for (const control of host.querySelectorAll('details.fold:not([open]) summary')) {
        if (control.getClientRects().length) control.click()
      }
      const visible = [...host.children].filter(el => el.getClientRects().length || getComputedStyle(el).display === 'contents')
        .map(el => el.innerText).join(' ')
      if (!visible.toLowerCase().includes(expected[name].toLowerCase())) missed[name] = visible
    }
    return missed
  }
  for (const [path, pageView, names] of [['home', renderer(), home], ['item', view, product]]) {
    const placed = Object.fromEntries(names.map(name => ['placed-' + name, sections[name]]))
    const body = pageView.home(documentFor(placed))
    await page.route('**/minimal-' + path, r => r.fulfill({ contentType: 'text/html', body }))
    await page.goto(site.url + '/minimal-' + path)
    const expected = Object.fromEntries(names.map(name => [name, inputs[name][1]]))
    assert.deepEqual(await page.evaluate(check, expected), {})
  }
})

test('repeated merchant lines appear once after trimming', () => {
  const sections = { hero: section('hero', { heading: 'New season ', second_line: ' New season' }) }
  for (const [type, item, settings] of [
    ['promises', '_promise', { heading: 'Free repairs ', promise: ' Free repairs' }],
    ['steps', '_step', { heading: 'Rinse gently ', instruction: ' Rinse gently' }],
    ['timeline', '_milestone', { title: 'Studio opened ', sentence: ' Studio opened' }]
  ]) sections[type] = section('content', {}, { group: section(type, {}, child(item, settings)) })
  sections.story = section('picture-text', { title: ' Our studio', text: '<p><a href="/pages/studio">Our studio</a></p>' })
  const html = renderer().compose(documentFor(sections))
  assert.match(html, /href="\/pages\/studio"/)
  for (const line of ['New season', 'Free repairs', 'Rinse gently', 'Studio opened', 'Our studio']) {
    assert.equal(html.split(line).length, 2, line)
  }
})
