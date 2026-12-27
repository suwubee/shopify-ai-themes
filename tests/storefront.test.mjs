import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { json, read } from '../tools/lib/files.mjs'
import { chromium } from 'playwright-core'
import { shelfSize, versions } from './versions.mjs'

versions(({ dir, serve, renderer, settings, header, shelves, home, hero: lead }) => {
  const prefix = process.env.PREVIEW_PREFIX ?? ''
  const path = '/products/mug1'
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  async function visit(t, fixture, url = path, { width = 390, scripts = true, locale = 'en', onCartForm, hasTouch = false } = {}) {
    const site = await serve({ fixture, locale, onCartForm, prefix })
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, javaScriptEnabled: scripts, hasTouch })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.setDefaultTimeout(4500)
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    const response = await page.goto(site.url + url)
    assert.ok(response.ok())
    await page.evaluate(() => document.fonts.ready)
    return { site, page }
  }

  test('accelerated checkout follows the main action and respects purchase restrictions', async t => {
    for (const fixture of ['required', 'gift']) {
      assert.doesNotMatch(renderer({ fixture, path }).render(), /class="accelerated"/)
    }
    assert.doesNotMatch(renderer({ path, settings: { dynamic_checkout: false } }).render(), /class="accelerated"/)
    assert.doesNotMatch(renderer({ path: path + '?variant=103' }).render(), /class="accelerated"/)
    const { page } = await visit(t, 'optional')
    const express = page.locator('.purchase .accelerated')
    const buy = await page.locator('.purchase .buy').boundingBox()
    assert.ok(buy.y + buy.height <= 844 && buy.y + buy.height <= (await express.boundingBox()).y)
    await page.selectOption('select[name=selling_plan]', '801')
    assert.ok(await express.isHidden())
    await page.selectOption('select[name=selling_plan]', '')
    assert.ok(await express.isVisible())
  })

  test('named swatches, unit prices, shipping terms and pickup follow the selected variant', async t => {
    const { page } = await visit(t, 'store')
    assert.equal(await page.locator('.choices .swatch').count(), 6)
    assert.equal(await page.locator('.choices .swatch img').count(), 1)
    assert.match(await page.locator('.choices [aria-current]').innerText(), /Ocean/)
    assert.match(await page.locator('[data-choice="3"]').innerText(), /Sand.*Sold out/s)
    assert.match(await page.locator('.price-note').innerText(), /Tax included.*Duties included/s)
    assert.equal(await page.locator('[data-product-controls] a[href*=shipping-policy]').count(), 0)
    assert.equal(await page.locator('[data-product-facts] a[href*=shipping-policy]').getAttribute('href'), prefix + '/policies/shipping-policy')
    assert.match(await page.locator('.identity .unit').innerText(), /6.00\/100ml/)
    assert.match(await page.locator('.pickup').innerText(), /Studio North.*Ready in 2 hours/s)
    assert.doesNotMatch(await page.locator('.pickup').innerText(), /Warehouse/)
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.match(await page.locator('.pickup').innerText(), /Pickup unavailable/)
    assert.equal(await page.locator('[data-position]').innerText(), '2')
    assert.match(await page.locator('.identity .unit').innerText(), /6.50\/100ml/)
    await page.locator('.purchase .buy').click()
    await page.locator('dialog[open]').waitFor()
    assert.match(await page.locator('dialog .line .unit').innerText(), /6.50\/100ml/)
  })

  test('a compact picker exposes all sixty values, including sold-out links, and restores focus', async t => {
    const { page } = await visit(t, 'many-options')
    const summary = page.locator('.choice-list summary')
    assert.ok(await page.locator('.choice-values').isHidden())
    await summary.click()
    assert.equal(await page.locator('[data-choice]').count(), 60)
    assert.match(await page.locator('[data-choice="3"]').innerText(), /Sold out/)
    await page.locator('[data-choice="60"]').click()
    await page.waitForURL(/variant=160/)
    assert.match(await summary.innerText(), /Finish 60/)
    assert.ok(await summary.evaluate(node => node === document.activeElement))
  })

  test('one header change preserves the saved tone on home and search', () => {
    const group = json(join(dir, 'sections/header-group.json'))
    group.sections.header.settings.return_header = true
    for (const path of ['/', '/search']) {
      const view = renderer({ path })
      const tone = html => html.match(/<header[^>]*data-tone="([^"]+)"/)[1]
      assert.equal(tone(view.render()), header.tone)
      const modified = view.compose(group)
      assert.match(modified, /<header data-return/)
      assert.equal(tone(modified), header.tone)
    }
  })

  test('media rail scrolls independently, selects images, zooms and restores keyboard focus', async t => {
    const { page } = await visit(t, 'media', path, { width: 1440 })
    assert.equal(await page.locator('[data-zoom-image]').count(), 12)
    const track = await page.locator('media-gallery .media-track').boundingBox()
    const thumbs = await page.locator('.thumbs').boundingBox()
    if (settings.thumbnails === 'side') assert.ok(thumbs.x + thumbs.width <= track.x)
    else {
      assert.ok(thumbs.y >= track.y + track.height)
      const photo = await page.locator('.specimen img').boundingBox()
      assert.equal(photo.x, thumbs.x)
      assert.ok(Math.abs(photo.width - track.width) < 1)
    }
    for (const name of ['video', 'iframe', 'model-viewer']) assert.equal(await page.locator('.slide ' + name).count(), 1)
    assert.ok(await page.locator('.thumbs').evaluate(el => el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth))
    await page.locator('[data-photo]').nth(11).click()
    assert.equal(await page.locator('[data-position]').textContent(), '12')
    assert.ok(await page.locator('.thumbs').evaluate(el => el.scrollTop > 0 || el.scrollLeft > 0))
    await page.locator('.specimen a').click()
    await page.locator('dialog.zoom[open]').waitFor()
    await page.keyboard.press('ArrowLeft')
    await page.waitForFunction(() => {
      const rail = document.querySelector('.zoom .media-track')
      return Math.round(rail.scrollLeft / rail.clientWidth) === 10
    })
    await page.keyboard.press('+')
    assert.equal(await page.locator('figure.enlarged').count(), 1)
    await page.keyboard.press('Escape')
    await page.locator('.zoom').waitFor({ state: 'detached' })
    assert.equal(await page.locator('[data-position]').textContent(), '11')
    assert.ok(await page.locator('.specimen a').evaluate(a => a === document.activeElement))
    await page.locator('[data-photo]').nth(12).click()
    assert.ok(await page.locator('.specimen video').evaluate(async video => {
      await video.play()
      return !video.paused
    }))
    await page.locator('[data-photo]').nth(13).click()
    assert.ok(await page.locator('video').evaluate(video => video.paused))
    await page.setViewportSize({ width: 390, height: 844 })
    await page.locator('.media-track').evaluate(rail => {
      if (getComputedStyle(rail).scrollSnapType !== 'x mandatory') throw Error('Missing snap points')
      rail.scrollLeft = 2 * rail.clientWidth
    })
    await page.waitForFunction(() => document.querySelector('[data-position]').textContent === '3')
    await page.locator('.media-index button').first().click()
    assert.equal(await page.locator('[data-position]').innerText(), '2')
  })

  test('media and compact choices stay reachable without scripts', async t => {
    const { page, site } = await visit(t, 'media', path, { scripts: false })
    assert.equal(await page.locator('.thumbs a[href]').count(), 15)
    assert.equal(await page.locator('.slide .picture[href]').count(), 12)
    await page.goto(site.url + '/collections/all')
    await page.locator('.quick-add button').first().click()
    await page.waitForURL('**/cart')
    assert.equal(site.state.lines.length, 1)
    const { page: picker } = await visit(t, 'many-options', path, { scripts: false })
    await picker.locator('.choice-list summary').click()
    await picker.locator('[data-choice="60"]').click()
    await picker.waitForURL(/variant=160/)
    assert.equal(await picker.locator('.purchase [name=id]').inputValue(), '160')
  })

  test('card links, alternate image and first swatches stay separate from the 44px action', async t => {
    const { page } = await visit(t, 'store', '/', { width: 1440 })
    const card = page.locator('.card').first()
    assert.equal(await page.locator('.card a :is(a, button, form)').count(), 0)
    assert.equal(await card.locator('.swatch').count(), 4)
    assert.match(await card.locator('.swatches').textContent(), /\+2/)
    assert.equal(await card.locator('.choose').getAttribute('href'), prefix + path)
    assert.match(await card.locator('.price').innerText(), /From.*24.00.*6.00\/100ml/s)
    const rect = await card.locator('.choose').boundingBox()
    assert.ok(rect.height >= 44 && rect.width >= 44)
    const hover = card.locator('.alternate')
    assert.equal(await hover.evaluate(img => getComputedStyle(img).opacity), '0')
    await card.locator('.card-link').hover()
    assert.equal(await hover.evaluate(img => getComputedStyle(img).opacity), '1')
    const plain = renderer({ fixture: 'store', settings: { card_hover: false, card_swatches: false } }).render()
    assert.doesNotMatch(plain, /class="(?:alternate|swatches)"/)
  })

  test('quick-add targets a single-variant product and announces the new total', async t => {
    const { page, site } = await visit(t, 'last-variant', '/')
    const quick = page.locator('.card').nth(1).locator('.quick-add')
    assert.equal(await quick.locator('[name=id]').inputValue(), '201')
    await quick.locator('button').click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(site.state.lines[0].id, 201)
    assert.equal(await page.locator('[data-drawer-status]').textContent(), '1 item in your cart, total $89.00.')
    await page.locator('dialog [data-step="1"]').click()
    await page.waitForFunction(() => document.querySelector('[data-cart-status]').textContent.startsWith('2 items'))
    assert.equal(await page.locator('[data-cart-status]').textContent(), '2 items in your cart, total $178.00.')
  })

  test('recipient fields and app files survive variant changes and the original multipart request', async t => {
    let body
    const { page, site } = await visit(t, 'gift', path, { locale: 'fr', onCartForm(form) { body = form } })
    await page.locator('.recipient-toggle input').check()
    assert.ok(await page.locator('gift-recipient input[type=email]').evaluate(input => input.required))
    await page.fill('gift-recipient input[type=email]', 'alex@example.test')
    await page.fill('gift-recipient textarea', 'Enjoy!')
    await page.locator('form.purchase').evaluate(form => {
      form.insertAdjacentHTML('beforeend', '<input type="file" name="properties[Label]"><input name="attributes[Box]" value="Small">')
    })
    await page.setInputFiles('input[type=file]', { name: 'label.txt', mimeType: 'text/plain', buffer: Buffer.from('For Alex') })
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    const sending = page.waitForRequest('**/cart/add.js')
    await page.locator('.purchase .buy').click()
    const request = await sending
    assert.match(request.headers()['content-type'], /^multipart\/form-data; boundary=/)
    await page.locator('dialog[open]').waitFor()
    assert.equal(body.get('attributes[Box]'), 'Small')
    assert.equal(body.get('sections_url'), prefix + path + '?variant=102')
    assert.ok(body.get('sections'))
    assert.equal(await body.get('properties[Label]').text(), 'For Alex')
    const properties = site.state.lines[0].properties
    assert.equal(properties['Recipient email'], 'alex@example.test')
    assert.equal(properties.Message, 'Enjoy!')
    assert.equal(properties.Label, 'label.txt')
    assert.equal(properties.__shopify_send_gift_card_to_recipient, 'true')
    assert.ok(Number.isFinite(Number(properties.__shopify_offset)))
    assert.doesNotMatch(await page.locator('dialog .line').innerText(), /__shopify/)
    assert.match(await page.locator('[data-cart-status]').textContent(), /1 article dans votre panier/)
  })

  test('desktop menus open one at a time, with keyboard access to three levels and accounts', async t => {
    const { page } = await visit(t, 'navigation', '/', { width: 1440 })
    const branches = page.locator('.links > .branch')
    assert.ok(await page.locator('.account[href="' + prefix + '/account"]').isVisible())
    await branches.first().locator('summary').first().focus()
    await page.keyboard.press('Enter')
    const inner = branches.first().locator('.branch summary')
    await inner.click()
    assert.ok(await page.locator('.links .branch .branch a[href="' + prefix + path + '"]').isVisible())
    await page.keyboard.press('Escape')
    assert.ok(await inner.evaluate(el => el === document.activeElement && !el.parentElement.open))
    await branches.nth(1).locator('summary').click()
    await page.waitForFunction(() => document.querySelectorAll('.links .branch[open]').length === 1)
    await page.locator('.wordmark').focus()
    assert.equal(await page.locator('.links .branch[open]').count(), 0)
  })

  test('footer provides three merchant menus, contact, socials, policies and payments', () => {
    const shop = renderer({ fixture: 'store' })
    for (const id of ['primary', 'secondary', 'tertiary']) {
      shop.globals.linklists[id] = { title: id, links: [{ title: id, url: '/pages/' + id }] }
    }
    const blocks = Object.fromEntries(['primary', 'secondary', 'tertiary'].map(heading =>
      [heading, { type: '_footer-menu', static: true, settings: { heading, menu: heading } }]))
    blocks.contact = { type: '_footer-text', static: true, settings: { heading: 'Visit', text: '<p>Weekends</p>' } }
    const footer = shop.compose({ order: ['end'], sections: { end: {
      type: 'footer', blocks, settings: { instagram: '/social', youtube: '/watch', facebook: '/follow' }
    } } })
    assert.equal(footer.match(/class="foot-links"/g).length, 3)
    assert.match(footer, /<h2>Visit<\/h2>[^]*Weekends/)
    for (const url of ['/social', '/watch', '/follow', '/policies/shipping-policy']) assert.ok(footer.includes('href="' + url + '"'))
    assert.equal(footer.match(/<svg [^>]*role="img"/g).length, 2)
  })

  test('native phone menu, market selectors and newsletter work with scripting disabled', async t => {
    const { page, site } = await visit(t, 'store', '/', { scripts: false })
    await page.locator('.mobile-menu > details > summary').click()
    await page.locator('.flyout .branch > summary').first().click()
    await page.locator('.flyout .branch .branch summary').click()
    assert.ok(await page.locator('.flyout .branch .branch a[href="' + prefix + path + '"]').isVisible())
    for (const id of ['#MenuLocale', '#FooterLocale']) {
      assert.equal(await page.locator(id + ' [name=country_code] option').count(), 2)
      assert.equal(await page.locator(id + ' [name=language_code] option').count(), 3)
    }
    await page.selectOption('#MenuLocale [name=country_code]', 'FR')
    await page.selectOption('#MenuLocale [name=language_code]', 'fr')
    await page.click('#MenuLocale button')
    await page.waitForFunction(() => document.documentElement.lang === 'fr')
    assert.equal(site.state.currency, 'EUR')
    assert.equal(await page.locator('#FooterLocale [name=language_code]').inputValue(), 'fr')
    await page.fill('.newsletter input[type=email]', 'sam@example.test')
    await page.click('.newsletter button')
    await page.locator('.newsletter [role=status]').waitFor()
    await page.goto(site.url)
    await page.locator('.newsletter').evaluate(form => form.submit())
    await page.locator('.newsletter [role=alert]').waitFor()
  })

  test('related and complementary sections request different intents and exclude the product', async t => {
    const { page } = await visit(t, 'normal')
    for (const intent of ['complementary', 'related']) {
      const list = page.locator('related-items[data-intent="' + intent + '"]')
      await list.locator('a').first().waitFor()
      assert.equal(await list.locator('a').count(), intent === 'complementary' ? 2 : 4)
      assert.equal(await list.locator('a[href="' + prefix + path + '"]').count(), 0)
      assert.equal(new URL(await list.getAttribute('data-url'), page.url()).searchParams.get('intent'), intent)
    }
  })

  test('recovery shelves and shortcuts are limited to empty states', async t => {
    const { page, site } = await visit(t, 'normal', '/search')
    for (const route of ['/search', '/search?q=zzzz', '/404', '/cart']) {
      await page.goto(site.url + route)
      assert.ok(await page.locator('.shelf').isVisible())
      if (route.startsWith('/search')) assert.ok(await page.locator('.shortcuts').isVisible())
    }
    await page.locator('.quick-add button').first().click()
    await page.locator('dialog[open]').waitFor()
    assert.ok(await page.locator('.empty-shelf').isHidden())
    await page.locator('dialog [data-remove]').click()
    await page.locator('main .empty-shelf').waitFor()
    await page.goto(site.url + '/search?q=mug')
    assert.equal(await page.locator('.shelf,.shortcuts').count(), 0)
  })

  test('preset first screens, shelf alignment and direct purchase', async t => {
    const presets = json(join(dir, 'config/settings_data.json')).presets
    const styles = Object.keys(presets).length ? presets : { Default: {} }
    for (const [style, preset] of Object.entries(styles)) {
      const site = await serve({ fixture: 'showroom', settings: preset })
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
      t.after(async () => { await page.close(); await site.close() })
      await page.goto(site.url)
      await page.evaluate(() => document.fonts.ready)
      const first = page.locator('.shelf').first().locator('.card')
      const row = await first.evaluateAll(cards => cards.slice(0, 6).map(el => {
        const price = el.querySelector('.price').getBoundingClientRect()
        return { bottom: el.getBoundingClientRect().bottom, price: price.top }
      }))
      assert.equal(row.length, 6)
      assert.ok(row.every(card => card.bottom <= 900 && card.price === row[0].price), style + JSON.stringify(row))
      const hero = page.locator('.hero')
      const wordmark = selector => page.locator(selector).evaluate(el => getComputedStyle(el).textTransform)
      assert.equal(await wordmark('.signature strong'), await wordmark('.wordmark'))
      if (header.tone !== 'page') {
        const mast = await page.locator('header').boundingBox()
        const banner = await hero.boundingBox()
        assert.ok(!banner.x || banner.y > mast.y + mast.height)
      }
      if (lead.lead_style === 'catalog') assert.ok((await hero.boundingBox()).height <= 320)
      if (header.arrangement === 'stacked') {
        const box = await page.locator('.header-search').boundingBox()
        assert.ok(Math.abs(box.x + box.width / 2 - 720) < 1)
      }
      if (settings.picture_background === 'cycle') {
        const colors = await first.locator('.picture img:first-child').evaluateAll(items => items.map(item => getComputedStyle(item).backgroundColor))
        assert.equal(new Set(colors).size, 6)
      }
      await page.setViewportSize({ width: 390, height: 844 })
      const images = await first.locator('.picture').evaluateAll(items => items.filter(el => el.getBoundingClientRect().bottom <= 844).length)
      assert.ok(images >= 2, style)
      if (lead.lead_style === 'product') {
        const action = hero.locator('button')
        assert.ok(await action.evaluate(el => getComputedStyle(el).color !== getComputedStyle(el).backgroundColor))
        await action.click()
        await page.locator('dialog[open]').waitFor({ timeout: 4000 })
        assert.equal(site.state.lines[0].id, 201)
      }
    }
  })

  test('shelf controls advance the second row, with services and pictures on the same grid', async t => {
    const { page } = await visit(t, 'full', '/', { width: 1440 })
    const available = renderer({ fixture: 'full' }).globals.collections.all.products_count
    assert.equal(await page.locator('.shelf').count(), shelves.length)
    for (const [i, config] of shelves.entries()) {
      const shelf = page.locator('.shelf').nth(i)
      assert.equal(await shelf.getAttribute('data-shelf'), config.shelf_layout)
      assert.equal(await shelf.locator('.card').count(), shelfSize(config, available))
      assert.equal(await shelf.locator('.closing').count(), config.shelf_layout === 'pair' ? 1 : 0)
    }
    assert.ok(await page.locator('.facts').isVisible())
    if (!shelves.some(s => s.rail)) return
    const rail = page.locator('.shelf-rail .grid')
    const controls = page.locator('.shelf-rail shelf-controls button')
    assert.ok(await controls.first().isDisabled())
    assert.ok(await controls.last().isVisible())
    const heading = await page.locator('.shelf-rail h2').boundingBox()
    const card = await rail.locator('.picture').first().boundingBox()
    const services = await page.locator('.facts').boundingBox()
    assert.equal(services.y < heading.y, home.findIndex(s => s.type === 'services') < home.findIndex(s => s.rail))
    assert.ok(Math.abs(heading.x - card.x) < 1)
    await controls.last().click()
    await page.waitForFunction(() => document.querySelector('.shelf-rail .grid').scrollLeft > 1)
    await controls.first().click()
    await page.waitForFunction(() => document.querySelector('.shelf-rail .grid').scrollLeft === 0)
    const last = await rail.locator('.picture').nth(3).boundingBox()
    const shelf = await page.locator('.shelf-rail .shelf').boundingBox()
    assert.ok(Math.abs(last.x + last.width - shelf.x - shelf.width) < 0.5)
  })

  test('shortcut row signals overflow and reaches the last link', async t => {
    const { page } = await visit(t, 'showroom', '/')
    const next = page.locator('.shortcut-row button').last()
    assert.ok(await next.isVisible())
    for (let i = 0; i < 5 && await next.isEnabled(); i++) await next.click()
    const nav = await page.locator('.shortcuts').boundingBox()
    const last = await page.locator('.shortcuts a').last().boundingBox()
    assert.ok(last.x >= nav.x && last.x + last.width <= nav.x + nav.width + 1)
    assert.ok(await next.isDisabled())
    await page.setViewportSize({ width: 1440, height: 900 })
    await next.waitFor({ state: 'hidden' })
  })

  test('outdoor catalogue respects the measurement setting and keeps six phone pictures in view', async t => {
    const { page } = await visit(t, 'trail', '/collections/all')
    const cards = page.locator('.grid .card')
    const first = cards.first().locator('.card-spec')
    if (settings.card_layout === 'standard') assert.equal(await first.count(), 0)
    else assert.equal(await first.innerText(), ['32 L', '870 g'].slice(0, settings.spec_count).join(' · '))
    const sixth = await cards.nth(5).locator('.picture').boundingBox()
    assert.ok(sixth.y + sixth.height <= 844 && sixth.x + sixth.width <= 390)
  })

  test('short specifications share a single line even with three long measurements', async t => {
    const site = await serve({ fixture: 'showroom', settings: { spec_count: 3, card_layout: 'quiet' } })
    const page = await browser.newPage()
    t.after(async () => { await page.close(); await site.close() })
    await page.goto(site.url + '/collections/all')
    await page.evaluate(() => document.fonts.ready)
    const spec = page.locator('.card-spec').first()
    assert.equal(await spec.innerText(), '320 ml · 210 g · 8 cm')
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const result = await spec.evaluate(el => {
        const previous = el.textContent
        const box = () => el.closest('.card').getBoundingClientRect()
        const height = box().height
        el.textContent = '32 L'
        const compact = el.clientWidth < box().width / 2
        el.textContent = 'Packed length 42 cm · Total weight 200 g · Width 23 cm'
        const fits = el.getBoundingClientRect().right <= box().right + 1 && el.scrollWidth > el.clientWidth
        const change = box().height - height
        el.textContent = previous
        return { fits, change, compact }
      })
      assert.deepEqual(result, { fits: true, change: 0, compact: true })
    }
  })

  test('saved specification tables open only with measured rows', () => {
    for (const view of ['', 'launch', 'bundle']) {
      const product = json(join(dir, 'templates/product' + (view && '.' + view) + '.json'))
      const specs = Object.values(product.sections).flatMap(section => Object.values(section.blocks ?? {}))
        .find(block => block.type === 'specs' && !block.disabled)
      const route = path + '?view=' + view
      assert.doesNotMatch(renderer({ fixture: 'normal', path: route }).render(), /class="module m-specs"/)
      if (!specs) continue
      const facts = renderer({ fixture: 'marketing', path: route }).render().match(/class="module m-specs"[^]*?<\/details>/)?.[0] ?? ''
      assert.match(facts, /240 g/)
      assert.equal(facts.includes(' open>'), !!specs.settings.expanded)
    }
  })

  test('each product layout aligns its decisions and details with the gallery', async t => {
    const { page, site } = await visit(t, 'normal', path, { width: 1440 })
    for (const view of ['', 'launch', 'bundle']) {
      await page.goto(site.url + path + '?view=' + view)
      await page.evaluate(() => document.fonts.ready)
      const details = await page.locator('.product-details').boundingBox()
      const controls = await page.locator('.decision').boundingBox()
      const gallery = await page.locator('[data-product-media]').boundingBox()
      assert.ok(gallery.x + gallery.width < controls.x)
      assert.ok(Math.abs(details.x - controls.x) < 1 && Math.abs(details.width - controls.width) < 1)
      assert.ok((await page.locator('.purchase .buy').boundingBox()).y < 844)
    }
    const { page: sparse } = await visit(t, 'minimal', path, { width: 1440 })
    const column = await sparse.locator('.decision').boundingBox()
    const photo = await sparse.locator('.slide').boundingBox()
    assert.ok(Math.abs(column.y + column.height / 2 - photo.y - photo.height / 2) < 2)
  })

  test('optional collection image stays on the title row and photos match the card width', async t => {
    const { page } = await visit(t, 'store', '/collections/all')
    assert.ok(await page.locator('.page-title img').isVisible())
    const cards = await page.locator('.card').evaluateAll(nodes => nodes.slice(0, 6).map(node => {
      const image = node.querySelector('.picture').getBoundingClientRect()
      const text = node.querySelector('h3').getBoundingClientRect()
      return image.width === text.width && image.x === text.x && image.bottom <= innerHeight
    }))
    assert.deepEqual(cards, Array(6).fill(true))
  })

  test('large galleries and country lists keep their order across Liquid batches', () => {
    const view = renderer({ fixture: 'store', path })
    const { product, localization } = view.globals
    product.media = Array.from({ length: 67 }, (_, i) => ({ ...product.media[0], id: 3000 + i }))
    product.selected_or_first_available_variant.featured_media = product.media[56]
    localization.available_countries = Array.from({ length: 67 }, (_, i) => ({ ...localization.country, name: 'Market ' + i }))
    const html = view.render()
    for (const name of ['data-media', 'data-photo']) {
      const ids = [...html.matchAll(new RegExp(name + '="(\\d+)"', 'g'))].map(match => Number(match[1]))
      assert.deepEqual(ids, product.media.map(item => item.id))
    }
    assert.match(html, /data-position>57<\/span> \/ 67/)
    assert.equal(html.match(/Market 66/g).length, 2)
  })

  test('home CSS and JS stay under 25,000 bytes including inline styles', () => {
    const html = renderer().render()
    const gzip = text => gzipSync(text, { level: 9 }).length
    const files = [...html.matchAll(/(?:href|src)="\/assets\/([\w.-]+\.(?:js|css))"/g)]
    assert.ok(files.some(([, file]) => file === 'base.css'))
    assert.ok(files.some(([, file]) => file === 'cart.js'))
    const inline = [...html.matchAll(/<(style|script)>([^]*?)<\/\1>/g)].map(match => match[2])
    const sum = files.reduce((total, [, file]) => total + gzip(read(join(dir, 'assets', file))), gzip(inline.join('\n')))
    assert.ok(sum < 25000, sum + ' compressed bytes')
  })

  test('a touch swipe advances the gallery and its zoom dialog on a phone', async t => {
    const { page } = await visit(t, 'media', path, { hasTouch: true })
    const cdp = await page.context().newCDPSession(page)
    async function swipe(y) {
      for (const x of [315, 265, 205, 145, 95, 45]) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: x === 315 ? 'touchStart' : 'touchMove', touchPoints: [{ x, y }]
        })
        await new Promise(resolve => setTimeout(resolve, 45))
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await swipe(190)
    await page.waitForFunction(() => {
      const rail = document.querySelector('.media-track')
      return rail.scrollLeft >= rail.clientWidth && document.querySelector('[data-position]').innerText !== '1'
    })
    const initial = await page.locator('[data-position]').innerText()
    await page.locator('.specimen a').tap()
    await swipe(400)
    await page.waitForFunction(position => {
      const rail = document.querySelector('.zoom .media-track')
      return rail.scrollLeft >= position * rail.clientWidth
    }, Number(initial))
    await page.keyboard.press('Escape')
    await page.locator('.zoom').waitFor({ state: 'detached' })
    assert.ok(Number(await page.locator('[data-position]').innerText()) > Number(initial))
  })

  test('enhanced market picker submits the new country without a second action', async t => {
    const { page, site } = await visit(t, 'store', '/')
    assert.equal(await page.locator('#FooterLocale button').count(), 0)
    await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/localization') && response.request().method() === 'POST'),
      page.selectOption('#FooterLocale [name=country_code]', 'FR')
    ])
    assert.equal(site.state.currency, 'EUR')
  })
})
