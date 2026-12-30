import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ serve }) => {
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  async function open(t, fixture, path, width = 390, height = 844, javaScriptEnabled = true, onCartForm) {
    const site = await serve({ fixture, onCartForm, prefix: process.env.PREVIEW_PREFIX })
    const page = await browser.newPage({ viewport: { width, height }, javaScriptEnabled })
    page.setDefaultTimeout(3500)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    await page.goto(site.url + path)
    await page.evaluate(() => document.fonts.ready)
    return { page, site }
  }

  async function unobscured(locator) {
    return locator.evaluate(el => {
      const r = el.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= innerHeight && r.height >= 44 &&
        el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
    })
  }

  const product = '/products/mug1'
  for (const [width, height] of [[375, 667], [390, 844], [1440, 900]]) {
    test('announced product, evidence and volume offer at ' + width, async t => {
      const { page } = await open(t, 'full', product, width, height)
      for (const selector of ['.notice', '.evidence', '.offer', '.choices']) assert.ok(await page.locator(selector).isVisible())
      const main = page.locator('.purchase .buy')
      const sticky = page.locator('.sticky-buy .buy')
      assert.equal((await main.boundingBox()).height, 56)
      const box = await main.boundingBox()
      const needsSticky = width === 375 && box.y + box.height > height - 24
      assert.ok(await unobscured(needsSticky ? sticky : main))
      assert.equal(await sticky.isVisible(), needsSticky)
      if (needsSticky) {
        const options = await page.locator('.choices').boundingBox()
        assert.ok(options.y + options.height <= (await page.locator('.sticky-buy').boundingBox()).y)
      }
      await page.locator('[data-choice="2"]').click()
      await page.waitForURL(/variant=102/)
      assert.ok(await page.locator('[data-choice="2"]').evaluate(el => el === document.activeElement))
      if (width === 390) {
        await page.locator('related-items .mini').first().waitFor()
        await page.evaluate(() => scrollTo(0, document.querySelector('.purchase').getBoundingClientRect().bottom + 2))
        await sticky.waitFor()
        assert.ok(await unobscured(sticky))
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
        await sticky.waitFor({ state: 'hidden' })
      }
    })
  }

  test('desktop scrolling skips mobile purchase bar layout reads', async t => {
    const { page } = await open(t, 'full', product, 1440)
    const reads = await page.evaluate(() => {
      const product = document.querySelector('product-view')
      const button = product.querySelector('.purchase .buy')
      const sticky = product.querySelector('.sticky-buy')
      if (!sticky.hidden) throw Error('Mobile bar visible at desktop width')
      const measure = button.getBoundingClientRect.bind(button)
      let count = 0
      button.getBoundingClientRect = () => { count++; return measure() }
      window.dispatchEvent(new Event('scroll'))
      delete button.getBoundingClientRect
      return count
    })
    assert.equal(reads, 0)
    await page.setViewportSize({ width: 375, height: 560 })
    await page.locator('.sticky-buy').waitFor()
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.locator('.sticky-buy').waitFor({ state: 'hidden' })
  })

  test('sold-out deep link, reselect, volume prices, double click and drawer focus', async t => {
    const { page, site } = await open(t, 'full', product + '?variant=103')
    const buy = page.locator('.purchase .buy')
    assert.equal(await buy.isDisabled(), true)
    assert.match(await buy.innerText(), /Sold out/)
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.equal(await page.locator('[name=id]').inputValue(), '102')
    assert.match(await page.locator('.specimen img').getAttribute('src'), /mug2/)
    for (let i = 0; i < 2; i++) await page.locator('.purchase [data-step="1"]').click()
    assert.match(await buy.innerText(), /69\.00/)
    assert.match(await page.locator('.earned').innerText(), /23\.00/)
    const gallery = await page.locator('[data-product-media]').innerHTML()
    let adds = 0
    page.on('request', req => { if (req.url().endsWith('/cart/add.js')) adds++ })
    await buy.evaluate(el => { el.click(); el.click() })
    await page.locator('dialog[open]').waitFor()
    assert.equal(adds, 1)
    assert.equal(site.state.lines.length, 1)
    assert.equal(site.state.lines[0].quantity, 3)
    assert.equal(await page.locator('[data-product-media]').innerHTML(), gallery)
    assert.ok(await page.locator('dialog [data-close]').evaluate(el => el === document.activeElement))
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({ state: 'hidden' })
    await page.locator('[data-choice="1"]').click()
    await page.waitForURL(/variant=101/)
    assert.match(await buy.innerText(), /63\.00/)
  })

  test('failed add is not replayed and a deliberate retry succeeds', async t => {
    let writes = 0
    const { page, site } = await open(t, 'normal', product, 390, 844, true, () => {
      if (++writes === 1) throw Object.assign(Error('Not enough stock'), { status: 422 })
    })
    const button = page.locator('.purchase .buy')
    const rejected = page.waitForResponse('**/cart/add.js')
    await button.click()
    assert.equal((await rejected).status(), 422)
    await page.getByText('Not enough stock', { exact: true }).waitFor()
    await page.locator('.purchase .buy:enabled').waitFor()
    assert.equal(writes, 1)
    assert.equal(site.state.lines.length, 0)
    assert.equal(await button.isEnabled(), true)
    await button.click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(writes, 2)
    assert.equal(site.state.lines.length, 1)
  })

  test('a stock refusal is visible while a partial addition is being reconciled', async t => {
    let writes = 0
    const { page, site } = await open(t, 'normal', product, 390, 844, true, form => {
      writes++
      site.state.lines.push({ id: Number(form.get('id')), quantity: 1 })
      throw Object.assign(Error('Only one available'), { status: 422 })
    })
    const release = Promise.withResolvers()
    await page.route('**/*sections=*', async route => {
      await release.promise
      await route.continue()
    })
    const button = page.locator('.purchase .buy')
    await page.locator('.purchase [name=quantity]').fill('2')
    try {
      const read = page.waitForRequest('**/*sections=*')
      await button.click()
      assert.equal((await read).method(), 'GET')
      assert.equal(await page.locator('[data-buy-error]').textContent(), 'Only one available')
      assert.equal(await button.isDisabled(), true)
    } finally {
      release.resolve()
    }
    await page.locator('.purchase .buy:enabled').waitFor()
    assert.equal(writes, 1)
    assert.equal(await page.locator('dialog item-quantity input').first().inputValue(), '1')
    assert.equal(await page.locator('[data-buy-error]').textContent(), 'Only one available')
  })

  test('an older section response cannot overwrite the latest selection', async t => {
    const { page } = await open(t, 'full', product)
    await page.route(/variant=102&section_id/, async route => {
      const response = await route.fetch()
      await new Promise(done => setTimeout(done, 250))
      await route.fulfill({ response }).catch(() => {})
    })
    await page.locator('[data-choice="2"]').click()
    await page.locator('[data-choice="3"]').click()
    await page.waitForURL(/variant=103/)
    await page.waitForTimeout(350)
    assert.equal(await page.locator('[name=id]').inputValue(), '103')
    assert.ok(await page.locator('.purchase .buy').isDisabled())
  })

  for (const fixture of ['optional', 'required']) {
    test('selling plan ' + fixture, async t => {
      const { site, page } = await open(t, fixture, product)
      if (fixture === 'optional') await page.selectOption('[name=selling_plan]', '801')
      else assert.match(await page.locator('.purchase').innerText(), /Subscription required/)
      await page.locator('.purchase .buy').click()
      await page.locator('dialog[open]').waitFor()
      assert.equal(site.state.lines[0].selling_plan, 801)
      assert.match(await page.locator('dialog').innerText(), /Every 30 days/)
    })
  }

  test('cart allocations, shipping, change, 422 rollback and removal to empty', async t => {
    const { page } = await open(t, 'bag', '/cart')
    const cart = page.locator('main cart-view')
    const price = cart.locator('.checkout strong')
    const quantity = cart.locator('[name="updates[]"]').first()
    assert.match(await cart.innerText(), /Studio pair −\$4.00/)
    assert.match(await cart.innerText(), /Workshop credit/)
    assert.match(await cart.locator('.shipping').innerText(), /22.00/)
    assert.ok(await unobscured(cart.locator('[name=checkout]')))
    await cart.locator('[data-step="1"]').first().click()
    await page.waitForFunction(() => document.querySelector('main .checkout strong').textContent.includes('152.00'))
    assert.match(await cart.locator('.shipping').innerText(), /reached/)
    await quantity.fill('90')
    await quantity.blur()
    await cart.locator('[data-line-error]').first().waitFor()
    assert.equal(await quantity.inputValue(), '3')
    assert.match(await price.innerText(), /152.00/)
    await cart.locator('[data-remove]').first().click()
    await page.waitForFunction(() => document.querySelectorAll('main .line').length === 1)
    await cart.locator('[data-remove]').click()
    await cart.locator('.empty a').waitFor()
    assert.equal(await page.locator('[data-cart-count]').textContent(), '')
    assert.equal(await cart.locator('.checkout').count(), 0)
  })

  test('offline line change restores confirmed state and operability', async t => {
    const { page } = await open(t, 'bag', '/cart')
    await page.context().setOffline(true)
    await page.locator('main [data-step="1"]').first().click()
    await page.locator('main [data-line-error]').first().waitFor()
    assert.equal(await page.locator('main item-quantity input').first().inputValue(), '2')
    assert.equal(await page.locator('main cart-view[aria-busy]').count(), 0)
    await page.context().setOffline(false)
  })

  test('filter, remove, load without scroll jump and restore on back', async t => {
    const { page } = await open(t, 'normal', '/collections/all')
    await page.locator('.sheet > summary').click()
    await page.locator('.facet summary').first().click()
    await page.locator('.facet input').first().check()
    await page.locator('.facet button').first().click()
    await page.locator('.active-filters a').first().click()
    const more = page.locator('[data-next]')
    await more.scrollIntoViewIfNeeded()
    const y = await page.evaluate(() => scrollY)
    await more.click()
    await page.locator('.grid .card').nth(23).waitFor()
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - y) < 3)
    await page.locator('.grid .card').nth(12).click()
    await page.waitForURL(/products/)
    await page.goBack()
    await page.locator('.grid .card').nth(23).waitFor()
    await page.selectOption('[name=sort_by]', 'price-ascending')
    await page.waitForURL(/price-ascending/)
    assert.match(await page.locator('.grid .card').first().innerText(), /16.00/)
  })

  test('desktop panels stay inside the list and predictive results show money', async t => {
    const { page } = await open(t, 'normal', '/collections/all', 1440, 900)
    const bounds = await page.locator('browse-results').boundingBox()
    for (const filter of await page.locator('.facet').all()) {
      await filter.locator('summary').click()
      const rect = await filter.locator('.panel').boundingBox()
      assert.ok(rect.x >= bounds.x && rect.x + rect.width <= bounds.x + bounds.width + 1)
    }
    await page.fill('.header-search input', 'mug')
    await page.locator('.suggest .mini').first().waitFor()
    assert.match(await page.locator('.suggest').innerText(), /\$24.00/)
  })

  test('native shopping path with scripting disabled', async t => {
    const { page } = await open(t, 'normal', product, 390, 844, false)
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    await page.locator('.purchase .buy').click()
    await page.waitForURL('**/cart')
    await page.locator('main [data-remove]').click()
    await page.locator('main .empty').waitFor()
  })

  test('a successful add with a null section recovers with a read, never a second add', async t => {
    const { page, site } = await open(t, 'normal', product)
    let writes = 0
    await page.route('**/cart/add.js', async route => {
      writes++
      const response = await route.fetch()
      await route.fulfill({ response, json: { ...await response.json(), sections: { drawer: null } } })
    })
    const button = page.locator('.purchase .buy')
    await button.click()
    await page.locator('dialog[open] .line').waitFor()
    assert.equal(writes, 1)
    assert.equal(site.state.lines[0].quantity, 1)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.activeElement.matches('.purchase .buy'))
  })

  test('drawer and cart agree on note, discounts and quantity, with keyboard focus restored', async t => {
    const { page, site } = await open(t, 'bag', '/cart', 375, 667)
    const note = page.locator('main textarea')
    await page.locator('main .note summary').click()
    await note.fill('Gift & card')
    await Promise.all([page.waitForResponse('**/cart/update.js'), note.blur()])
    await page.locator('[data-open-cart]').click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(site.state.note, 'Gift & card')
    assert.ok(await page.locator('dialog textarea').isVisible())
    assert.equal(await page.locator('dialog textarea').inputValue(), 'Gift & card')
    assert.ok(await unobscured(page.locator('dialog [name=checkout]')))
    await page.locator('dialog [data-step="1"]').first().click()
    await page.waitForFunction(() => document.querySelector('dialog .checkout').innerText.includes('152.00'))
    assert.equal(await page.locator('dialog [name="updates[]"]').first().inputValue(), '3')
    assert.match(await page.locator('dialog').innerText(), /Workshop credit/)
    await page.locator('dialog [data-close]').click()
    await page.waitForFunction(() => document.activeElement.hasAttribute('data-open-cart'))
    assert.equal(await page.locator('main [name="updates[]"]').first().inputValue(), '3')
  })

  test('second option group survives switching colours and the sticky action submits that combination', async t => {
    const { page, site } = await open(t, 'two-options', product + '?view=launch', 375, 667)
    await page.locator('[data-choice="12"]').click()
    await page.waitForURL(/variant=102/)
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=104/)
    assert.equal(await page.locator('[data-choice="12"]').getAttribute('aria-current'), 'true')
    await page.evaluate(() => scrollTo(0, 0))
    await page.locator('.sticky-buy').waitFor()
    const sticky = page.locator('.sticky-buy .buy')
    assert.ok(await unobscured(sticky))
    await sticky.click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(site.state.lines[0].id, 104)
  })

  test('filter and pagination links work without scripting', async t => {
    const { page } = await open(t, 'normal', '/collections/all', 390, 844, false)
    await page.locator('[data-next]').click()
    await page.waitForURL(/page=2/)
    await page.locator('.sheet > summary').click()
    await page.locator('.facet summary').first().click()
    await page.locator('.facet input').first().check()
    await page.locator('.facet button').first().click()
    await page.locator('.active-filters a').first().waitFor()
    assert.equal(await page.locator('.card').count(), 12)
    assert.equal(await page.locator('[data-next]').count(), 0)
  })

  test('listing add uses the drawer only for a product with no choice to make', async t => {
    const { page, site } = await open(t, 'full', '/collections/all')
    assert.equal(await page.locator('.card').first().locator('.quick-add').count(), 0)
    const quick = page.locator('.quick-add button').first()
    assert.ok(await unobscured(quick))
    await quick.click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(site.state.lines[0].id, 201)
    await page.keyboard.press('Escape')
    await page.locator('.card-link').first().click()
    await page.waitForURL('**/products/mug1')
  })
})
