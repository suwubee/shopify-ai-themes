import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ serve }) => {
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  async function open(t, width = 390) {
    const site = await serve({ fixture: 'bag', prefix: '/fr' })
    const page = await browser.newPage({ viewport: { width, height: 844 } })
    const errors = []
    page.setDefaultTimeout(3000)
    page.on('pageerror', error => errors.push(error.message))
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    await page.goto(site.url + '/products/mug1')
    await page.evaluate(() => customElements.whenDefined('cart-view'))
    await page.locator('[data-open-cart]').click()
    const drawer = page.locator('dialog.drawer')
    await drawer.waitFor()
    return { page, drawer, site }
  }

  test('closing the drawer with an unfinished quantity does not lock the next add', async t => {
    const { page, drawer } = await open(t)
    const quantity = drawer.locator('item-quantity input').first()
    await quantity.fill('')
    await page.keyboard.press('Escape')
    await drawer.waitFor({ state: 'hidden' })
    await page.locator('.purchase .buy').click()
    await drawer.waitFor()
    assert.equal(await page.locator('html[data-cart-editing]').count(), 0)
    assert.notEqual(await quantity.inputValue(), '')
  })

  test('a replaced drawer releases its abandoned draft and accepts a new edit once', async t => {
    const { page, drawer } = await open(t, 1440)
    await drawer.locator('item-quantity input').first().fill('')
    await drawer.evaluate(dialog => {
      const view = dialog.closest('cart-view')
      const fresh = view.cloneNode(true)
      fresh.querySelector('dialog').removeAttribute('open')
      fresh.querySelector('.lines form').reset()
      view.replaceWith(fresh)
      // A delayed input event from a retired section must not repopulate the queue.
      view.querySelector('item-quantity input').dispatchEvent(new Event('input', { bubbles: true }))
    })
    await page.locator('[data-open-cart]').click()
    assert.equal(await page.locator('html[data-cart-editing]').count(), 0)
    let calls = 0
    await page.route('**/cart/change.js', route => { calls++; return route.continue() })
    await drawer.locator('[data-step="1"]').first().click()
    await page.waitForFunction(() => document.querySelector('dialog item-quantity input').defaultValue === '3')
    assert.equal(calls, 1)
  })

  test('typing the original quantity back before closing does not leave a pending edit', async t => {
    const { page, drawer } = await open(t)
    const quantity = drawer.locator('item-quantity input').first()
    const original = await quantity.inputValue()
    await quantity.fill('')
    await quantity.fill(original)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.activeElement.hasAttribute('data-open-cart'))
    assert.equal(await page.locator('html[data-cart-editing]').count(), 0)
  })

  test('reverting a quantity during an unrelated note save leaves no pending edit', async t => {
    const { page, drawer, site } = await open(t)
    const pending = Promise.withResolvers()
    await page.route('**/cart/update.js', route => pending.resolve(route), { times: 1 })
    await drawer.locator('.note summary').click()
    const note = drawer.locator('textarea')
    await note.fill('Keep upright')
    await note.blur()
    const route = await pending.promise
    const quantity = drawer.locator('item-quantity input').first()
    const before = await quantity.inputValue()
    await quantity.fill('')
    await quantity.fill(before)
    await page.keyboard.press('Escape')
    await drawer.waitFor({ state: 'hidden' })
    await route.continue()
    await page.waitForFunction(() => !document.querySelector('cart-view[aria-busy]'))
    assert.equal(site.state.note, 'Keep upright')
    assert.equal(await page.locator('html[data-cart-editing]').count(), 0)
  })

  test('restoring the original quantity while that line saves still reverses the edit', async t => {
    const { page, drawer } = await open(t, 1366)
    const quantity = drawer.locator('item-quantity input').first()
    const before = await quantity.inputValue()
    const pending = Promise.withResolvers()
    const changes = []
    await page.route('**/cart/change.js', route => {
      changes.push(route.request().postDataJSON().quantity)
      if (changes.length === 1) pending.resolve(route)
      else return route.continue()
    })
    await quantity.fill('3')
    await quantity.blur()
    const route = await pending.promise
    await quantity.fill(before)
    await quantity.blur()
    await route.continue()
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-cart-editing'))
    assert.deepEqual(changes, [3, Number(before)])
    assert.equal(await quantity.inputValue(), before)
  })

  test('typing the pending quantity again before its confirmation releases the drawer', async t => {
    const { page, drawer } = await open(t)
    const quantity = drawer.locator('item-quantity input').first()
    const pending = Promise.withResolvers()
    let writes = 0
    await page.route('**/cart/change.js', route => {
      if (++writes === 1) pending.resolve(route)
      else return route.continue()
    })
    await quantity.fill('3')
    await quantity.blur()
    const route = await pending.promise
    await quantity.fill('')
    await quantity.fill('3')
    await page.keyboard.press('Escape')
    await drawer.waitFor({ state: 'hidden' })
    await route.continue()
    await page.waitForFunction(() => !document.querySelector('cart-view[aria-busy]'))
    assert.equal(await quantity.inputValue(), '3')
    assert.equal(writes, 1)
    assert.equal(await page.locator('html[data-cart-editing]').count(), 0)
  })
})
