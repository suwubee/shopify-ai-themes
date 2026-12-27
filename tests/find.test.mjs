import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderer } from '../tools/lib/liquid.mjs'
import { chromium } from 'playwright-core'
import { serve } from '../tools/preview.mjs'
import { documentFor, section } from './arrangements.mjs'

test('labelled conditions, zero bound, reset and every supplied sample survive a localized query', () => {
  const view = renderer({ prefix: '/fr', path: '/search?q=a%26b&filter.v.price.gte=0&sort_by=price-ascending&page=2' })
  const facet = view.globals.search.filters[0]
  facet.values = Array.from({ length: 63 }, (_, i) => ({
    ...facet.values[0], label: 'Pattern ' + i, active: i === 0, count: 0,
    swatch: i === 0 ? { color: '#ff0000', image: null } : null,
    image: i === 62 ? view.globals.collections.all.products[0].featured_image : null
  }))
  facet.active_values = [facet.values[0]]
  const html = view.render()
  assert.match(html, /class="match-count"[^>]*>.*0/)
  assert.match(html, /Category.*Pattern 0 ×/)
  assert.match(html, /Price[^]*\$0.00/)
  assert.match(html, /href="\/fr\/search\?q=a%26b&amp;sort_by=price-ascending">Clear all/)
  assert.match(html, /class="swatch".*background-color/)
  assert.match(html, /class="swatch">.*<img[^]*Pattern 62/)
  assert.equal(html.match(/type="checkbox"/g).length, 63)
})

test('content-only shops keep a search route and disabled accounts stay absent', () => {
  const html = renderer({ fixture: 'new' }).render()
  assert.match(html, /class="utility find" href="\/search"/)
  assert.doesNotMatch(html, /shopify-account/)
})

test('wide and tall logos fit beside account access before and after the component loads', async t => {
  const { page, url } = await preview(t, { fixture: 'navigation' })
  const view = renderer({ fixture: 'navigation' })
  const settings = { logo_size: 'large', logo: 'studio' }
  const header = view.compose(documentFor({ top: section('header', settings) }))
  const body = view.render().replace(/<header [^]*?<\/header>/, header.slice(header.indexOf('>') + 1, -6))
  await page.route('**/brand', route => route.fulfill({ contentType: 'text/html', body }))
  await page.goto(url + '/brand')
  assert.ok(await page.locator('a.account').isVisible())
  await page.evaluate(() => customElements.define('shopify-account', class extends HTMLElement {}))
  assert.ok(await page.locator('shopify-account').isVisible())
  assert.ok(await page.locator('a.account').isHidden())
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const heights = await page.locator('.wordmark img').evaluate(async img => {
      document.documentElement.dir = 'rtl'
      const check = async (width, height) => {
        img.src = 'data:image/svg+xml,' + encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`)
        await img.decode()
        const box = img.getBoundingClientRect()
        const account = document.querySelector('shopify-account').getBoundingClientRect()
        if (box.left < account.right || box.right > innerWidth || getComputedStyle(img).objectFit !== 'contain') {
          throw Error('Logo overlaps the account or clips the mark')
        }
        return Math.round(box.height)
      }
      const sizes = []
      for (const size of ['small', 'standard', 'large']) {
        img.parentElement.dataset.size = size
        sizes.push(await check(50, 300))
        await check(600, 60)
      }
      return sizes
    })
    assert.deepEqual(heights, [32, 42, 52])
  }
})

test('an empty directory offers the catalogue without claiming a failed search', () => {
  const view = renderer({ fixture: 'one', path: '/collections' })
  view.globals.collections.length = 0
  const body = view.render().split('<main')[1].split('</main>')[0]
  assert.doesNotMatch(body, /No matches/)
  assert.match(body, /href="\/collections\/all">Shop all/)
})

test('sparse directory continues to the first populated page with Shopify’s featured image', () => {
  for (const page of [1, 2]) {
    const view = renderer({ path: '/collections?page=' + page })
    const groups = view.globals.collections
    const last = { ...groups[0], featured_image: { ...groups[0].featured_image, src: '/images/directory.jpg' } }
    groups.splice(0, groups.length, ...Array(24).fill({ products_count: '' }), last)
    const main = view.render().split('<main')[1].split('</main>')[0]
    assert.doesNotMatch(main, /No matches|No collections|Liquid error/)
    assert.match(main, page === 1 ? /Continue[^]*href="\/collections\?page=2"/ : /src="\/images\/directory.jpg"/)
  }
})

test('only the first footer column inherits the shop menu and repeated destinations disappear', () => {
  const view = renderer({ fixture: 'store' })
  const { shop, linklists } = view.globals
  shop.features['follow_on_shop?'] = true
  linklists.footer = { title: 'Information', links: [{ title: 'Help', url: '/help' }, shop.policies[0]] }
  const footer = view.compose(documentFor({ end: { type: 'footer', settings: { instagram: '/profile', x: '/profile', linkedin: '/team' }, blocks: {
    secondary: { type: '_footer-menu', static: true, settings: { menu: 'footer' } }
  } } }))
  for (const url of ['/help', shop.policies[0].url, '/profile', '/team']) {
    assert.equal(footer.split('href="' + url + '"').length, 2)
  }
  assert.equal(footer.match(/class="foot-links"/g).length, 1)
  assert.match(footer, /aria-label="LinkedIn">\s*<svg/)
  assert.match(footer, /data-follow/)
  shop.features['follow_on_shop?'] = false
  assert.doesNotMatch(view.render(), /data-follow/)
})

test('page keeps the title and demotes a different pasted heading including uppercase markup', () => {
  const view = renderer({ path: '/pages/about' })
  for (const leading of ['Our studio', 'Materials']) {
    view.globals.page.content = '<H1 id="first">' + leading + '</H1><h1>Care</h1>'
    const html = view.section('main')
    assert.equal(html.match(/<h1/g).length, 1)
    assert.equal(html.match(/Our studio/g).length, 1)
    assert.match(html, /<h2>Care<\/h2>/)
    if (leading === 'Materials') assert.match(html, /<h2 id="first">Materials<\/h2>/)
  }
})

test('sharing preview follows the chosen media, omits tracking and keeps canonical and breadcrumbs localized', () => {
  const view = renderer({ path: '/collections/kitchen/products/mug1?variant=102&utm_source=test', prefix: '/fr' })
  const { product } = view.globals
  const image = product.selected_variant.featured_media.preview_image
  image.alt = 'A & B'
  const html = view.render().split('</head>')[0]
  assert.ok(html.includes('property="og:image" content="http://localhost' + image.src + '"'))
  assert.match(html, /og:image:alt" content="A &amp; B"/)
  assert.match(html, /og:url" content="\/fr\/collections\/kitchen\/products\/mug1\?variant=102"/)
  assert.doesNotMatch(html, /utm_source/)
  const records = [...html.matchAll(/application\/ld\+json">([^]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
  assert.equal(records[0].name, product.title)
  assert.equal(records[1].itemListElement[1].item, 'http://localhost/fr/collections/kitchen')
  assert.match(renderer({ path: '/blogs/journal/morning' }).render(), /"@type":"Article"/)
  assert.doesNotMatch(renderer({ fixture: 'one', path: '/products/mug1' }).render(), /property="og:image"/)
})

test('system fonts skip downloads and repeated leads and distant thumbnails do not compete', () => {
  const view = renderer({ fixture: 'media', path: '/products/mug1' })
  const fonts = view.globals.settings
  fonts.heading_font = fonts.body_font = { family: 'System', weight: 400, 'system?': true, fallback_families: 'sans-serif' }
  assert.doesNotMatch(view.tokens(), /font-face|preload/)
  const gallery = view.render().split('class="thumbs"')[1].split('</media-gallery>')[0]
  assert.doesNotMatch(gallery, /loading="eager"/)
  assert.equal(gallery.match(/loading="lazy" fetchpriority="low"/g).length, 15)
  const leads = renderer().compose(documentFor({ first: section('hero'), second: section('hero') }))
  assert.equal(leads.match(/fetchpriority="high"/g).length, 1)
  assert.match(leads, /loading="lazy"/)
})

async function preview(t, options = {}) {
  const site = await serve(options)
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  t.after(async () => {
    await browser.close()
    await site.close()
    assert.deepEqual(errors, [])
  })
  return { page, url: site.url }
}

test('drawer drills down, restores the trigger and supports the grouped desktop layout', async t => {
  const { page, url } = await preview(t, { fixture: 'navigation' })
  const view = renderer({ fixture: 'navigation' })
  const leaf = view.globals.linklists.shop.links[0].links[0]
  leaf.links = Array.from({ length: 20 }, (_, i) => ({ title: 'Destination ' + i, url: '/pages/' + i }))
  const header = view.compose(documentFor({ top: section('header', { menu_style: 'grouped', menu_picture: true, return_header: true }) }))
  await page.route('**/tree', route => route.fulfill({ contentType: 'text/html', body: view.render().replace(/<header [^]*?<\/header>/, header.slice(header.indexOf('>') + 1, -6)) }))
  await page.goto(url + '/tree')
  await page.setViewportSize({ width: 320, height: 568 })
  const trigger = page.locator('.mobile-menu > details > summary')
  assert.ok(await page.locator('.account').isVisible())
  assert.equal(await page.locator('shopify-account').getAttribute('menu'), 'customer-account-main-menu')
  await trigger.click()
  await page.locator('.menu-drawer .branch summary').first().click()
  await page.locator('.menu-drawer .branch .branch summary').first().click()
  await page.locator('.menu-drawer a[href="/pages/19"]').focus()
  for (const count of [1, 0]) {
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.menu-drawer .branch[open]').count(), count)
    assert.ok(await page.locator('.menu-drawer summary:focus').isVisible())
  }
  await page.keyboard.press('Escape')
  assert.ok(await trigger.evaluate(el => el === document.activeElement))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('.links .branch summary').first().click()
  assert.ok(await page.locator('.link-group a[href="/pages/19"]').isVisible())
  assert.ok(await page.locator('.links .submenu img').first().isVisible())
  await page.keyboard.press('Escape')
  // Two changes in the same frame can coalesce into one downward scroll.
  await page.evaluate(() => new Promise(resolve => {
    document.activeElement.blur()
    window.addEventListener('scroll', () => resolve(), { once: true })
    scrollTo(0, 600)
  }))
  assert.ok(await page.locator('header').evaluate(el => el.getBoundingClientRect().bottom < 0))
  await page.evaluate(() => scrollTo(0, 120))
  await page.waitForFunction(() => document.querySelector('header').getBoundingClientRect().top === 0)
})

test('invalid ranges stay local, Escape drops drafts and a failed append follows the real next page', async t => {
  const { page, url } = await preview(t)
  await page.goto(url + '/collections/all')
  const open = page.locator('.sheet > summary')
  await open.click()
  await page.locator('.facet summary').last().click()
  await page.fill('[type=number][name$=gte]', '50')
  await page.fill('[data-range]', '30')
  await page.locator('.facet button').last().click()
  assert.ok(await page.locator('[data-range]').evaluate(input => input.validity.customError))
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('[data-range]').inputValue(), '')
  assert.ok(await open.evaluate(el => document.activeElement === el))
  await page.route('**/*section_id=main*', route => route.fulfill({ status: 500 }))
  await page.click('[data-next]')
  await page.waitForURL(/page=2/)
  assert.equal(await page.locator('browse-results .card').count(), 12)
})

test('mixed resources appear in order, arrows traverse choices and Escape restores the field', async t => {
  const { page, url } = await preview(t)
  const view = renderer({ path: '/search/suggest?q=mug' })
  const matches = view.globals.predictive_search.resources
  matches.products.length = 1
  matches.queries = [{ text: 'mug set', url: '/search?q=mug+set' }]
  matches.collections = [view.globals.collections.kitchen]
  matches.articles = [view.globals.article]
  matches.pages = [{ title: 'Care', url: '/pages/care' }]
  await page.route('**/search/suggest?*', route => route.fulfill({ body: view.section('predictive-search') }))
  await page.goto(url + '/search')
  const input = page.locator('.query input')
  await input.fill('mug')
  await page.locator('.query .suggest a').first().waitFor()
  const aligned = async selector => {
    const [left, width, field, size, outline] = await page.locator(selector).evaluate(node => {
      const panel = node.querySelector('.suggest').getBoundingClientRect()
      const form = node.querySelector('form')
      const field = form.getBoundingClientRect()
      return [panel.left, panel.width, field.left, field.width, getComputedStyle(form).outlineStyle]
    })
    assert.deepEqual([left, width], [field, size])
    assert.notEqual(outline, 'none')
    return size
  }
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 })
    assert.equal(await aligned('.query'), (await page.locator('browse-results').boundingBox()).width)
  }
  assert.equal(await input.getAttribute('aria-expanded'), 'true')
  assert.deepEqual(await page.locator('.query .suggest a').evaluateAll(links => links.map(link => link.getAttribute('href'))),
    ['/products/mug1', '/search?q=mug+set', '/collections/kitchen', '/blogs/journal/morning', '/pages/care'])
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) await page.keyboard.press(key)
  assert.equal(await page.locator(':focus').textContent(), 'mug set')
  await page.keyboard.press('Escape')
  assert.ok(await input.evaluate(el => document.activeElement === el && el.value === 'mug'))
  assert.equal(await input.getAttribute('aria-expanded'), 'false')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('.mast').evaluate(el => { el.dataset.nav = 'stacked' })
  await page.locator('.header-search input').fill('mug')
  const last = page.locator('.header-search .suggest a').last()
  await last.waitFor()
  assert.ok(await aligned('.header-search') >= 360)
  assert.ok(await last.evaluate(el => {
    const box = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
  }), 'Product cards must not cover the last suggestion')
})

test('product link uses the live variant, respects cancel and offers manual copy on denial', async t => {
  const { page, url } = await preview(t)
  const view = renderer({ path: '/products/mug1?variant=101' })
  const body = view.home(documentFor({ main: section('product', { share_product: true }) }))
  await page.route('**/demo?*', route => route.fulfill({ contentType: 'text/html', body }))
  await page.goto(url + '/demo?secret=private')
  await page.evaluate(() => {
    document.querySelector('.purchase [name=id]').value = '102'
    navigator.share = async data => { window.shared = data.url; throw new DOMException('', 'AbortError') }
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw Error() } } })
  })
  const button = page.locator('product-share button')
  await button.click()
  assert.equal(await page.evaluate(() => window.shared), url + '/products/mug1?variant=102')
  assert.ok(await page.locator('product-share input').isHidden())
  await page.evaluate(() => { navigator.share = null })
  await button.click()
  assert.equal(await page.locator('product-share input').inputValue(), url + '/products/mug1?variant=102')
  assert.ok(await page.locator('product-share input:focus').isVisible())
  await page.evaluate(() => { navigator.clipboard.writeText = async () => {} })
  await button.click()
  assert.equal(await page.locator('product-share [role=status]').innerText(), 'Link copied')
})

test('a second contact or signup gets its own result and focus while the first stays usable', async t => {
  const { page, url } = await preview(t)
  for (const [type, query, id] of [['contact', 'posted', 'Contact-two'], ['newsletter', 'signup_error', 'Signup-two-panel']]) {
    const view = renderer({ path: '/pages/about?' + query })
    const form = type === 'contact' ? section('contact') : section('content', {}, { panel: section('newsletter', { signup: 'News' }) })
    const forms = view.compose(documentFor({ one: form, two: form }))
    const body = view.render().replace(/<main[^]*?<\/main>/, '<main>' + forms + '</main>')
    await page.route('**/' + type, route => route.fulfill({ contentType: 'text/html', body }))
    await page.goto(url + '/' + type + '#' + id)
    assert.equal(await page.locator('main [data-feedback]').count(), 1)
    await page.locator('#' + id + ' [data-feedback]:focus').waitFor()
    assert.ok(await page.locator('main form').first().locator('input[type=email]').isVisible())
  }
  const password = renderer({ path: '/password?subscribed' }).render()
  assert.match(password, /id="LaunchSignup"[^]*Thanks for signing up[^]*id="Password-[^"]+"[^]*type="password"/)
  assert.doesNotMatch(password, /<header|data-open-cart/)
})

test('3D controls initialize on model pages and the device action stays hidden until supported', async t => {
  const { page, url } = await preview(t, { fixture: 'media' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route('https://cdn.shopify.com/**', route => route.fulfill({ body: '', contentType: 'text/css' }))
  await page.addInitScript(() => {
    customElements.define('model-viewer', class extends HTMLElement {})
    window.Shopify = {
      loadFeatures: features => features.forEach(feature => feature.onLoad()),
      ModelViewerUI: class {
        constructor(viewer) { viewer.dataset.ready = 'true' }
        pause() { window.paused = true }
      }
    }
    window.ShopifyXR = {
      addModels: models => { window.models = (window.models ?? []).concat(models) },
      setupXRElements: () => { window.registered = true }
    }
  })
  await page.goto(url + '/products/mug1')
  await page.locator('[data-photo]').last().click()
  assert.ok(await page.locator('.specimen model-viewer[data-ready]').isVisible())
  assert.ok(await page.locator('[data-shopify-xr]').isHidden())
  assert.ok(await page.evaluate(() => window.registered && window.models[0].id === Number(document.querySelector('.specimen').dataset.media)))
  await page.locator('[data-photo]').first().click()
  assert.ok(await page.evaluate(() => window.paused))

  const feature = section('featured-product', { featured_item: 'mug1' })
  const body = renderer({ fixture: 'media' }).home(documentFor({ first: feature, second: feature }))
  await page.route('**/features', route => route.fulfill({ contentType: 'text/html', body }))
  await page.goto(url + '/features')
  assert.equal(await page.locator('product-share').count(), 0)
  assert.equal(await page.locator('model-viewer[data-ready]').count(), 2)
  assert.equal(await page.evaluate(() => window.models.length), 1)
  const galleries = page.locator('media-gallery')
  await galleries.last().locator('[data-photo]').last().click()
  assert.ok(await galleries.last().locator('.specimen model-viewer').isVisible())
  assert.ok(await galleries.first().locator('.specimen [data-zoom-image]').isVisible())
  assert.deepEqual(await page.locator('form.purchase').evaluateAll(forms => forms.map(form => form.getAttribute('id'))), ['Buy-first', 'Buy-second'])
})

test('full suffixes, aligned prices and larger text survive a narrow listing with no duplicate font requests', async t => {
  const { page, url } = await preview(t, { settings: { larger_text: true, heading_font: 'fraunces_n4', body_font: 'inter_n4' } })
  await page.goto(url + '/collections/all')
  const check = await page.evaluate(async () => {
    const cards = [...document.querySelectorAll('.grid .card')].slice(0, 2)
    const heading = document.querySelector('h1')
    for (const node of [heading, document.querySelector('.prose')]) {
      for (const type of ['strong', 'em']) {
        const tag = document.createElement(type)
        tag.textContent = 'Sample'
        node.append(tag)
        if (type === 'strong') {
          const italic = document.createElement('em')
          italic.textContent = 'text'
          tag.append(italic)
        }
      }
    }
    cards.forEach((card, i) => { card.querySelector('a.card-link').textContent = 'Item '.repeat(20) + (i ? 'North' : 'South') })
    await document.fonts.ready
    return {
      size: getComputedStyle(document.documentElement).fontSize,
      aligned: cards[0].querySelector('.price').offsetTop === cards[1].querySelector('.price').offsetTop,
      readable: cards.every(card => {
        const title = card.querySelector('h3')
        return title.scrollHeight <= title.clientHeight + 1 && title.clientHeight > 75
      }),
      fonts: performance.getEntriesByType('resource').filter(entry => entry.name.includes('.woff2')).map(entry => entry.name)
    }
  })
  assert.equal(check.size, '18px')
  assert.ok(check.aligned && check.readable)
  assert.equal(new Set(check.fonts).size, check.fonts.length)
  assert.equal(check.fonts.length, 8)
})

test('a compact announcement hint stays selectable and footer links share their starting edge', async t => {
  const { page, url } = await preview(t)
  const view = renderer({ designMode: true })
  const footer = renderer().compose(documentFor({ end: section('footer', { footer_layout: 'columns' }) }))
  const body = view.render().replace(/<footer [^]*?<\/footer>/, footer)
  await page.route('**/editor', route => route.fulfill({ contentType: 'text/html', body }))
  await page.goto(url + '/editor')
  const hint = page.locator('.notice-hint[data-shopify-editor-block]')
  assert.equal(await hint.count(), 1)
  assert.ok((await hint.boundingBox()).width < 220)
  for (const nav of await page.locator('.foot-links').all()) {
    const starts = await nav.locator('a').evaluateAll(links => links.map(a => {
      const range = document.createRange()
      range.selectNodeContents(a)
      return range.getBoundingClientRect().left
    }))
    assert.ok(starts.length > 1 && Math.max(...starts) - Math.min(...starts) < 1)
  }
})

test('mixed search keeps the term and order when clearing two conditions without scripting', async t => {
  const { page, url } = await preview(t, { prefix: '/fr' })
  const native = await page.context().browser().newPage({ javaScriptEnabled: false })
  await native.goto(url + '/search?q=a&filter.p.m.custom.category=Kitchen&filter.v.price.lte=35&sort_by=price-ascending')
  await native.locator('.active-filters a').last().click()
  const target = new URL(native.url())
  assert.equal(target.pathname, '/fr/search')
  assert.deepEqual(Object.fromEntries(target.searchParams), { q: 'a', sort_by: 'price-ascending' })
  assert.equal(await native.locator('.active-filters').count(), 0)
})

test('clear a saved search by keyboard and keep focus in the empty field', async t => {
  const { page, url } = await preview(t, { fixture: 'navigation' })
  await page.goto(url + '/search?q=mug')
  const input = page.locator('store-search input:visible').first()
  const clear = page.locator('store-search [type=reset]:visible').first()
  await input.press('Tab')
  assert.ok(await clear.evaluate(el => el.matches(':focus') && el.offsetWidth >= 44 && el.offsetHeight >= 44))
  await page.keyboard.press('Enter')
  assert.equal(await input.inputValue(), '')
  assert.ok(await input.evaluate(el => el.matches(':focus') && el.getAttribute('aria-expanded') === 'false'))
  assert.equal(await clear.count(), 0)
})
