import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ renderer, serve }) => {
  const path = '/products/mug1'
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())
  async function visit(t, fixture, route = path, settings = {}, javaScriptEnabled = true) {
    const site = await serve({ fixture, settings, prefix: '/fr' })
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled })
    page.setDefaultTimeout(4000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    await page.goto(site.url + route)
    return { page, site }
  }

  test('provider controls are optional on both carts and terms follow the choice', async t => {
    const cart = renderer({ fixture: 'bag', path: '/cart' })
    cart.globals.additional_checkout_buttons = true
    cart.globals.content_for_additional_checkout_buttons = '<shopify-accelerated-checkout-cart></shopify-accelerated-checkout-cart>'
    assert.equal(cart.render().match(/<shopify-accelerated-checkout-cart>/g)?.length, 2)
    cart.globals.settings.dynamic_checkout = false
    const off = cart.render()
    assert.doesNotMatch(off, /<shopify-accelerated-checkout-cart>/)
    assert.equal(off.match(/name="checkout"/g).length, 2)
    const { page } = await visit(t, 'normal')
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.equal(await page.locator('shopify-payment-terms').getAttribute('data-variant'), '102')
  })

  test('named options, final piece and order costs come from the cart', () => {
    const cart = renderer({ fixture: 'bag', path: '/cart' })
    const html = cart.render()
    for (const term of ['Colour: Ocean', '$22.00 each', '$44.00', 'Studio pair', 'Workshop credit', 'Estimated total', '$128.00 USD', 'Shipping calculated']) {
      assert.equal(html.split(term).length - 1, 2, term)
    }
    Object.assign(cart.globals.cart, { requires_shipping: false, taxes_included: true })
    assert.match(cart.render(), /Tax included\./)
    assert.doesNotMatch(cart.render(), /Shipping calculated|Duties calculated/)
  })

  test('checkout waits for an in-flight line and a newer note', async t => {
    const { page, site } = await visit(t, 'bag', '/cart')
    const calls = []
    await page.route('**/cart/*.js', async route => {
      calls.push(new URL(route.request().url()).pathname)
      await new Promise(resolve => setTimeout(resolve, 250))
      await route.continue()
    })
    await page.locator('main .note summary').click()
    await page.locator('main item-quantity input').first().fill('4')
    await page.locator('main textarea').fill('Keep upright')
    const checkout = page.waitForRequest(req => req.method() === 'POST' && req.url() === site.url + '/cart')
    await page.locator('main [name=checkout]').click()
    await checkout
    assert.deepEqual(calls, ['/fr/cart/change.js', '/fr/cart/update.js'])
    assert.equal(site.state.note, 'Keep upright')
    assert.equal(site.state.lines[0].quantity, 4)
  })

  test('closing the drawer during a save cannot expose express checkout or lose a newer note', async t => {
    const { page, site } = await visit(t, 'bag')
    const express = page.locator('.accelerated')
    await express.waitFor()
    const notes = []
    const gate = Promise.withResolvers()
    await page.route('**/cart/update.js', async route => {
      notes.push(route.request().postDataJSON().note)
      await gate.promise
      await route.continue()
    })
    await page.locator('[data-open-cart]').click()
    await page.locator('dialog .note summary').click()
    const note = page.locator('dialog textarea')
    await note.fill('First')
    await Promise.all([page.waitForRequest('**/cart/update.js'), note.blur()])
    await note.fill('Second')
    await note.blur()
    await page.keyboard.press('Escape')
    assert.ok(await express.isHidden())
    gate.resolve()
    await express.waitFor()
    assert.deepEqual(notes, ['First', 'Second'])
    assert.equal(site.state.note, 'Second')
  })

  test('refused notes remain editable and clear the error on confirmed retry', async t => {
    const { page, site } = await visit(t, 'bag', '/cart')
    await page.route('**/cart/update.js', route => route.fulfill({
      status: 422, json: { description: 'Note was refused' }
    }), { times: 1 })
    await page.locator('main .note summary').click()
    const note = page.locator('main textarea')
    await note.fill('Please wrap')
    // A held press must not let a blur response replace the button before activation.
    await page.locator('main [name=checkout]').click({ delay: 350 })
    await page.locator('main [data-cart-error]:focus').waitFor()
    assert.equal(await note.inputValue(), 'Please wrap')
    await page.locator('main .update').click()
    await page.locator('main [data-cart-error]').waitFor({ state: 'hidden' })
    assert.equal(await note.getAttribute('aria-invalid'), null)
    assert.equal(site.state.note, 'Please wrap')
  })

  test('missing combinations, linked products and stale purchase prevention', async t => {
    const { page } = await visit(t, 'combinations')
    await page.locator('[data-choice="12"]').click()
    await page.waitForURL(/variant=102/)
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/option_values=2(%2C|,)12/)
    assert.match(await page.locator('.purchase .buy').innerText(), /Unavailable/)
    assert.equal(await page.locator('.purchase [name=id], .identity .price, shopify-payment-terms').count(), 0)
    assert.equal(await page.locator('.buy:disabled').count(), 2)
    await page.reload()
    assert.match(await page.locator('.purchase .buy').innerText(), /Unavailable/)
    await page.locator('[data-choice="11"]').click()
    await page.waitForURL(/variant=103/)
    assert.match(await page.locator('[data-choice-status]').textContent(), /Clay.*Small.*26.00.*Available/)
    await page.route('**/*variant=101&section_id*', route => route.fulfill({ status: 503 }))
    await page.locator('[data-choice="1"]').click()
    await page.locator('[data-buy-error]').waitFor()
    assert.equal(await page.locator('.buy:disabled').count(), 2)
    await page.locator('[data-choice="3"]').click()
    await page.waitForURL('**/fr/products/lamp1')
  })

  test('recipient refusal keeps values and identifies the field without repeating the address', async t => {
    const { page, site } = await visit(t, 'gift')
    const email = page.locator('[data-recipient=email]')
    const toggle = page.locator('.recipient-toggle input')
    await toggle.check()
    await email.fill('a@example.test')
    const reads = []
    page.on('request', request => {
      if (new URL(request.url()).searchParams.has('sections')) reads.push(request.url())
    })
    await page.route('**/cart/add.js', route => route.fulfill({ status: 422, json: {
      errors: { email: ['invalid'] }
    } }), { times: 1 })
    await page.locator('.purchase .buy').click()
    await page.waitForSelector('[data-recipient=email][aria-invalid]:focus')
    assert.deepEqual(reads, [])
    assert.equal(await email.inputValue(), 'a@example.test')
    assert.doesNotMatch(await page.locator('.decision [role=alert]').textContent(), /example/)
    await toggle.uncheck()
    await page.locator('.purchase .buy').click()
    await page.locator('.drawer[open]').waitFor()
    assert.equal(site.state.lines[0].properties, undefined)
    const html = renderer({ fixture: 'gift', path, state: { forms: { product: {
      errors: ['send_on'], email: 'a@example.test', name: 'A & B', message: '<thanks>', send_on: '2029-04-01'
    } } } }).render()
    for (const pattern of [/value="a@example.test"/, /value="A &amp; B"/, /&lt;thanks&gt;/,
      /data-recipient="send_on"[^>]*aria-invalid="true"[^>]*value="2029-04-01"/]) assert.match(html, pattern)
  })

  test('only usable cards offer redemption, copy or print', async t => {
    const card = renderer({ path: '/gift_card' })
    card.globals.gift_card.pass_url = '/passes/sample'
    assert.match(card.render(), /href="\/passes\/sample"/)
    for (const state of [{ balance: 0 }, { enabled: false }, { expired: true }]) {
      Object.assign(card.globals.gift_card, { enabled: true, balance: 80 }, state)
      assert.doesNotMatch(card.render(), /data-qr|<code|data-copy|data-print|passes\/sample/)
    }
    const { page } = await visit(t, 'normal', '/gift_card')
    await page.addInitScript(() => {
      window.QRCode = class {
        constructor(node, options) {
          const canvas = document.createElement('canvas')
          Object.assign(canvas, options)
          node.append(canvas)
        }
      }
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: text => { window.copied = text } } })
    })
    await page.reload()
    const scan = page.locator('[data-qr] canvas')
    assert.deepEqual(await scan.evaluate(el => [el.text, el.offsetWidth, el.offsetHeight]), ['sample-issued-card', 160, 160])
    await page.locator('[data-copy]').click()
    assert.equal(await page.evaluate(() => window.copied), 'SAMPLE0000000000')
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject() })
    await page.locator('[data-copy]').click()
    assert.match(await page.locator('[role=status]').textContent(), /manually/)
    await page.emulateMedia({ media: 'print' })
    assert.ok(await scan.isVisible())
    assert.equal(await page.locator('button:visible, a:visible').count(), 0)
  })

  test('server clamp interrupts checkout and a lost response is read once', async t => {
    const { page } = await visit(t, 'bag', '/cart')
    let writes = 0
    await page.route('**/cart/change.js', async route => {
      writes++
      const data = route.request().postDataJSON()
      if (writes === 1) data.quantity = 3
      const response = await route.fetch({ postData: data })
      if (writes === 1) await route.fulfill({ response })
      else await route.abort()
    })
    const amount = page.locator('main item-quantity input').first()
    await amount.fill('5')
    await page.locator('main [name=checkout]').click()
    await page.locator('main [data-line-error]').filter({ hasText: 'adjusted to 3' }).waitFor()
    assert.equal(await amount.inputValue(), '3')
    await amount.fill('4')
    await amount.blur()
    await page.waitForFunction(() => document.querySelector('main item-quantity input').defaultValue === '4')
    assert.equal(writes, 2)
  })

  test('minimum, step and cap include separate properties and redraw after changes', async t => {
    const { page, site } = await visit(t, 'rules')
    const input = page.locator('.purchase [name=quantity]')
    assert.match(await page.locator('.purchase .quantity-rules').innerText(), /Minimum 2.*Step 2.*Maximum 10.*4 in cart/)
    assert.equal(await input.getAttribute('max'), '6')
    assert.match(await page.locator('.purchase .buy').innerText(), /38.00/)
    assert.match(await page.locator('.identity').innerText(), /19.00/)
    for (const value of ['3', '8']) {
      await input.fill(value)
      assert.equal(await input.evaluate(el => el.validity.valid), false)
      assert.ok(await page.locator('.accelerated').isHidden())
    }
    await input.fill('2')
    await page.locator('.purchase .buy').click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(site.state.lines.length, 3)
    assert.match(await page.locator('dialog .checkout').innerText(), /114.00/)
    assert.equal(await input.getAttribute('max'), '4')
    await page.locator('dialog [data-remove]').first().click()
    await page.waitForFunction(() => document.querySelectorAll('dialog .line').length === 2)
    assert.equal(await input.getAttribute('max'), '6')
    assert.match(await page.locator('dialog .line').first().innerText(), /Text: B.*6\+ at \$19.00/s)
    assert.equal(await page.evaluate(() => document.activeElement.closest('[data-line]')?.dataset.line), '101:b')
    await page.keyboard.press('Escape')
    await page.locator('[data-open-cart]').click()
    await page.locator('dialog [data-remove]').first().click()
    await page.waitForFunction(() => document.querySelectorAll('dialog .line').length === 1)
    await page.keyboard.press('Escape')
    assert.match(await page.locator('.purchase .quantity-rules').innerText(), /Next price · 6\+ at \$19.00/)
    await input.fill('4')
    assert.ok(await page.locator('[data-next-tier]').isHidden())
    const capped = renderer({ fixture: 'rules', path, state: { lines: [{ id: 101, quantity: 10 }] } }).render()
    assert.equal(capped.match(/class="button buy"[^>]+disabled/g)?.length, 2)
    assert.doesNotMatch(capped, /class="accelerated"/)
  })

  test('all required plans need a valid selection and cannot silently switch', async t => {
    const { page, site } = await visit(t, 'frequencies')
    const select = page.locator('[name=selling_plan]')
    assert.equal(await select.locator('option:enabled').count(), 2)
    assert.equal(await page.locator('.buy:disabled').count(), 2)
    await select.selectOption('802')
    assert.match(await page.locator('.plan-terms').innerText(), /Recurring price \$24.00.*Cancel/s)
    assert.match(await page.locator('.identity').innerText(), /20.00/)
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=102/)
    assert.equal(await select.inputValue(), '')
    assert.equal(await page.locator('.buy:disabled').count(), 2)
    await select.selectOption('801')
    await page.locator('.purchase .buy').click()
    await page.locator('dialog[open]').waitFor()
    assert.equal(site.state.lines[0].selling_plan, 801)
    const empty = renderer({ fixture: 'required', path })
    empty.globals.product.selected_or_first_available_variant.selling_plan_allocations = []
    assert.equal(empty.render().match(/class="button buy"[^>]+disabled/g)?.length, 2)
  })

  test('required personalisation follows the chosen SKU and stays with the exact line', async t => {
    const { page, site } = await visit(t, 'combinations')
    const input = page.locator('.personalization input')
    await input.fill('   ')
    assert.equal(await input.evaluate(el => el.checkValidity()), false)
    await input.fill('First')
    await page.locator('[data-choice="2"]').click()
    await page.waitForURL(/variant=103/)
    assert.match(await page.locator('.decision').innerText(), /Ceramics.*SKU Clay/s)
    assert.equal(await input.inputValue(), 'First')
    assert.equal(await page.locator('.accelerated').count(), 0)
    for (const text of ['First', 'Second']) {
      await input.fill(text)
      await page.locator('.purchase .buy').click()
      await page.locator('dialog[open]').waitFor()
      await page.keyboard.press('Escape')
    }
    await page.goto(site.url + '/cart')
    await page.locator('main [data-step="1"]').last().click()
    await page.waitForFunction(() => document.querySelectorAll('main .line input')[1]?.defaultValue === '2')
    assert.deepEqual(site.state.lines.map(row => [row.id, row.properties.Engraving, row.quantity]), [[103, 'First', 1], [103, 'Second', 2]])
    await page.goto(site.url + '/collections/all')
    assert.equal(await page.locator('.quick-add').count(), 0)
  })

  test('page mode supports product and grid adds and ordinary cart links', async t => {
    const { page, site } = await visit(t, 'normal', path, { cart_mode: 'page' })
    assert.equal(await page.locator('dialog.drawer').count(), 0)
    await page.locator('.purchase .buy').click()
    await page.waitForURL('**/fr/cart')
    await page.goto(site.url + '/collections/all')
    await page.locator('.quick-add button').first().click()
    await page.waitForURL('**/fr/cart')
    assert.equal(await page.locator('main .line').count(), 2)
    await page.goto(site.url)
    await page.locator('[data-open-cart]').click()
    await page.waitForURL('**/fr/cart')
  })

  test('explicit field labels, distinct targets and server focus', async t => {
    const { page, site } = await visit(t, 'bag', '/cart')
    for (const route of ['/cart', '/search?q=a', '/blogs/journal/morning', '/password', '/pages/contact']) {
      await page.goto(site.url + route)
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
        .filter(el => !el.id || document.querySelectorAll('#' + CSS.escape(el.id)).length !== 1 ||
          ![...el.labels].some(label => label.htmlFor === el.id)).map(el => el.outerHTML)), [], route)
    }
    site.state.forms = { contact: { name: 'A', errors: Object.assign(['email', 'body'], {
      messages: { email: 'Check email', body: 'Check message' }
    }) } }
    await page.reload()
    await page.locator('main input[type=email][aria-invalid=true]:focus').waitFor()
    assert.equal(await page.locator('main input[type=email]').evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'Check email')
  })

  test('native gift opt-in keeps recipient data out of a purchase for yourself', async t => {
    const { page, site } = await visit(t, 'gift', path, {}, false)
    await page.locator('[data-recipient=email]').fill('recipient@example.test')
    await page.locator('.purchase .buy').first().click()
    await page.waitForURL('**/fr/cart')
    assert.equal(site.state.lines[0].properties, undefined)
    await page.goto(site.url + path)
    await page.locator('[data-recipient=email]').fill('recipient@example.test')
    await page.locator('.purchase .buy').last().click()
    await page.waitForURL('**/fr/cart')
    assert.equal(site.state.lines[1].properties['Recipient email'], 'recipient@example.test')
    assert.equal(site.state.lines[1].properties.__shopify_send_gift_card_to_recipient, 'true')
  })
})
