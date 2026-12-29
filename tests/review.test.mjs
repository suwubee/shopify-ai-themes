import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ name, serve, renderer }) => {
  async function visit(t, path, options = {}) {
    const site = await serve(options)
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    page.setDefaultTimeout(4000)
    const errors = []
    page.on('pageerror', err => errors.push(err.message))
    t.after(async () => {
      await browser.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    await page.goto(site.url + path)
    return { site, page }
  }

  test('F1 locale prefix protects cart, buying, recommendations, search and localization', async t => {
    const prefix = '/fr'
    const { site, page } = await visit(t, '/products/mug1', { prefix, fixture: 'store', locale: 'fr', settings: { cart_note: true } })
    assert.equal(new URL(site.url).pathname, prefix)
    assert.equal(await page.locator('.wordmark').getAttribute('href'), prefix)
    for (const path of ['/cart.js', '/search/suggest.json?q=mug', '/recommendations/products.json', '/?sections=drawer']) {
      assert.equal((await page.request.get(new URL(path, site.url).href)).status(), 404)
    }
    await page.locator('related-items .mini').first().waitFor()
    await page.click('[data-choice="2"]')
    await page.waitForURL('**/fr/products/mug1?variant=102')
    await page.click('.purchase .buy')
    await page.locator('dialog[open] .line').waitFor()
    assert.equal(site.state.lines[0].id, 102)
    await page.click('dialog [data-step="1"]')
    await page.waitForFunction(() => document.querySelector('dialog [name="updates[]"]').value === '2' && !document.querySelector('[aria-busy=true]'))
    await page.keyboard.press('Escape')
    await page.goto(site.url + '/cart')
    const note = page.locator('main [name="note"]')
    await page.locator('main .note summary').click()
    await note.fill('Please wrap')
    await Promise.all([page.waitForResponse('**/fr/cart/update.js'), note.blur()])
    assert.equal(site.state.note, 'Please wrap')
    await page.click('main [data-remove]')
    await page.locator('main .empty').waitFor()
    await page.fill('.header-search input', 'mug')
    await page.locator('.suggest .mini').first().waitFor()
    assert.match(await page.locator('.suggest .mini').first().getAttribute('href'), /^\/fr\/products\//)
    await page.press('.header-search input', 'Enter')
    await page.waitForURL('**/fr/search?**')
    await page.selectOption('#FooterLocale [name=country_code]', 'FR')
    await page.waitForURL('**/fr/')
    assert.equal(site.state.currency, 'EUR')
  })

  test('F2 one remaining variant never makes a multi-variant product quick-add eligible', () => {
    const html = renderer({ fixture: 'last-variant' }).render()
    const card = html.slice(html.indexOf('class="card"')).split('class="card"')[1]
    assert.match(card, /class="choose"/)
    assert.doesNotMatch(card, /quick-add/)
  })

  test('F3 a named card link covers the picture while the adjacent action stays independent', async t => {
    const { page } = await visit(t, '/collections/all')
    const card = page.locator('.card').first()
    assert.equal(await card.locator('h3 > a.card-link').count(), 1)
    assert.equal(await card.locator('h3 a').innerText(), 'Coast Striped Mug')
    for (const [point, target] of [['.picture', '.card-link'], ['.choose', '.choose']]) {
      assert.ok(await card.locator(point).evaluate((el, selector) => {
        const rect = el.getBoundingClientRect()
        return !!document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2).closest(selector)
      }, target))
    }
  })

  test('F4 listing state is small, expires and never restores on reload', async t => {
    const { page } = await visit(t, '/collections/all')
    const more = async () => {
      await page.click('[data-next]')
      await page.locator('.grid .card').nth(23).waitFor()
    }
    await more()
    assert.ok(await page.evaluate(() => history.state.listing.pages === 1 && JSON.stringify(history.state).length < 512))
    await page.reload()
    assert.equal(await page.locator('.grid .card').count(), 12)
    await more()
    await page.evaluate(() => history.replaceState({ listing: { ...history.state.listing, savedAt: Date.now() - 601000 } }, ''))
    await page.goto(new URL('/cart', page.url()).href)
    await page.goBack()
    assert.equal(await page.locator('.grid .card').count(), 12)
  })

  test('deep lists return to the selected card without replaying every earlier page', async t => {
    const { page } = await visit(t, '/collections/all?sort_by=price-ascending', { fixture: 'large', prefix: '/fr' })
    await page.setViewportSize({ width: 375, height: 812 })
    const cards = page.locator('browse-results .grid [data-result]')
    for (let i = 1; i <= 9; i++) {
      await page.click('[data-next]')
      await cards.nth(i * 12).waitFor()
    }
    // Scroll back to a card from page nine after loading page ten.
    const card = cards.nth(101)
    const id = await card.getAttribute('data-result')
    await card.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const before = (await card.boundingBox()).y
    await card.locator('.card-link').click()
    await page.waitForURL(/products/)
    let requests = 0
    page.on('request', req => { if (new URL(req.url()).searchParams.has('section_id')) requests++ })
    await page.goBack()
    const url = new URL(page.url())
    assert.equal(url.pathname, '/fr/collections/all')
    assert.equal(url.searchParams.get('sort_by'), 'price-ascending')
    assert.equal(url.searchParams.get('page'), '9')
    const restored = page.locator(`[data-result="${id}"]`)
    await page.waitForFunction(([key, top]) => {
      const row = document.querySelector(`[data-result="${key}"]`)
      return row && Math.abs(row.getBoundingClientRect().top - top) < 3
    }, [id, before])
    assert.ok(await restored.isVisible())
    assert.equal(requests, 0)
    assert.equal(await page.evaluate(() => history.state.listing), null)
    await page.click('[data-next]')
    await cards.nth(23).waitFor()
  })


  test('F5 organization logo and collection-aware product breadcrumbs', () => {
    const records = view => [...view.render().matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
    const view = renderer()
    view.globals.shop.brand = { logo: { src: '//cdn.example/logo.png', width: 400, height: 80, alt: '' } }
    const home = records(view)
    assert.equal(home.find(row => row['@type'] === 'Organization').logo, 'https://cdn.example/logo.png')
    assert.doesNotMatch(JSON.stringify(home), /SearchAction/)
    const trail = path => records(renderer({ path })).find(row => row['@type'] === 'BreadcrumbList').itemListElement
    assert.deepEqual(trail('/collections/kitchen/products/mug1').map(x => [x.position, x.name]),
      [[1, 'Formday'], [2, 'Kitchen'], [3, 'Coast Striped Mug']])
    assert.equal(trail('/products/mug1').length, 2)
  })
})
