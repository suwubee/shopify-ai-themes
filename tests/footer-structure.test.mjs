import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'
import { renderer } from '../tools/lib/liquid.mjs'

function render({ escaped = false, links = [], policies = [], heading = '', locale = 'en', layout = 'standard' } = {}) {
  const view = renderer({ locale })
  const { linklists, shop } = view.globals
  if (escaped) {
    const translate = view.engine.filters.t
    view.engine.registerFilter('t', function (key, ...args) {
      if (key === 'footer.legal') return 'Privacy &amp; terms'
      return translate.call(this, key, ...args)
    })
  }
  linklists.footer = { title: 'Footer menu', links }
  shop.policies = policies
  return view.compose({ order: ['end'], sections: { end: {
    type: 'footer', settings: { newsletter: false, footer_layout: layout },
    blocks: { primary: { type: '_footer-menu', static: true, settings: { heading } } }
  } } })
}

const help = { title: 'Questions', url: '/pages/q' }
const optOut = { title: 'Your Privacy Choices', url: '/en-us/pages/data-sharing-opt-out' }
const privacy = { title: 'Privacy policy', url: '/en-us/policies/privacy-policy' }
const shipping = { title: 'Shipping policy', url: '/en-us/policies/shipping-policy' }
const refund = { title: 'Returns', url: '/en-us/policies/refund-policy' }
const terms = { title: 'Terms of service', url: '/en-us/policies/terms-of-service' }

test('a footer menu uses a localized heading or the explicit shop heading, never its admin name', () => {
  const fallback = render({ links: [help], locale: 'fr' })
  assert.doesNotMatch(fallback, /Footer menu/)
  assert.match(fallback, /<h2>Découvrir<\/h2>/)
  const custom = render({ links: [help], heading: 'Care & support' })
  assert.match(custom, /<h2>Care &amp; support<\/h2>/)
  assert.doesNotMatch(custom, /Footer menu/)
})

test('already escaped Shopify translations render one ampersand in names and headings', () => {
  const body = render({ escaped: true, policies: [privacy] })
  assert.match(body, /aria-label="Privacy &amp; terms"/)
  assert.match(body, /<h2>Privacy &amp; terms<\/h2>/)
  assert.doesNotMatch(body, /&amp;amp;/)
})

test('customer care and privacy links are grouped once above copyright, including the localized opt-out', () => {
  const legal = { title: 'Legal notice', url: '/en-us/policies/legal-notice' }
  const html = render({ links: [optOut, privacy, help, shipping], policies: [privacy, refund, shipping, terms, legal, terms] })
  const [body, credits] = html.split('<div class="foot">')
  assert.ok(credits)
  assert.doesNotMatch(credits, /\/policies\/|data-sharing-opt-out/)
  for (const entry of [privacy, refund, shipping, terms, legal, optOut, help]) {
    assert.equal(body.split('href="' + entry.url + '"').length, 2, entry.url)
  }
  const groups = body.match(/<nav\b[^]*?<\/nav>/g)
  const care = groups.find(n => n.includes('Customer care'))
  const info = groups.find(n => n.includes('Privacy &amp; terms'))
  assert.match(care, /Shipping policy/)
  assert.match(care, /Returns/)
  assert.doesNotMatch(care, /Your Privacy Choices|Terms of service/)
  assert.match(info, /Your Privacy Choices/)
  assert.match(info, /Terms of service/)
  assert.match(info, /Privacy policy/)
  assert.match(info, /Legal notice/)
})

test('an opt-out-only menu stays accessible without an empty menu or missing collection fallback', () => {
  const html = render({ links: [optOut], layout: 'columns' })
  assert.doesNotMatch(html, /Footer menu|Customer care/)
  assert.match(html, /href="\/collections\/all"/)
  assert.match(html, /Your Privacy Choices/)
  assert.equal(html.split(optOut.url).length, 2)
  assert.doesNotMatch(render(), /class="foot-policies"/)
})

// Render each real skin with a long policy name and a regional opt-out route.
versions(({ renderer: themedRenderer, serve }) => {
  test('footer groups keep their links before the credits on phones and desktops', async t => {
    const site = await serve()
    t.after(() => site.close())
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(() => browser.close())
    const page = await browser.newPage({ javaScriptEnabled: false })
    const view = themedRenderer({ locale: 'de' })
    view.globals.linklists.footer = { title: 'Footer menu', links: [help, optOut, privacy] }
    view.globals.shop.policies = [terms, shipping, refund, { ...privacy, title: 'Datenschutzerklärung' }]
    const body = view.home({ order: [], sections: {} })
    await page.route('**/footer', route => route.fulfill({ contentType: 'text/html', body }))
    await page.goto(site.url + '/footer')
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const layout = await page.locator('footer').evaluate(footer => {
        const credits = footer.querySelector('.foot').getBoundingClientRect()
        const groups = [...footer.querySelectorAll('.foot-policies')]
        const links = [...footer.querySelectorAll('.footer-grid nav a')]
        return {
          groups: groups.length,
          links: links.length,
          fits: footer.scrollWidth <= innerWidth && links.every(a => {
            const box = a.getBoundingClientRect()
            return box.left >= 0 && box.right <= innerWidth && box.height >= 44 && box.bottom <= credits.top
          })
        }
      })
      assert.deepEqual(layout, { groups: 2, links: 6, fits: true }, JSON.stringify({ width, layout }))
    }
  })
})
