import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ renderer, serve }) => {
  let browser
  before(async () => { browser = await chromium.launch({ args: ['--no-sandbox'] }) })
  after(() => browser?.close())

  test('the editor can select every shelf card even when the offset exhausts the collection', () => {
    for (const [fixture, offset, count] of [['new', 0, 0], ['one', 0, 1], ['one', 1, 0], ['one', 6, 0], ['normal', 24, 0]]) {
      const doc = { order: ['test'], sections: { test: {
        type: 'featured-products', settings: { start_after: offset },
        blocks: { card: { type: '_product-card', static: true } }
      } } }
      const html = renderer({ fixture, designMode: true }).compose(doc)
      assert.equal((html.match(/data-shopify-editor-block=/g) ?? []).length, 1, fixture + offset)
      assert.equal((html.match(/class="card-link"/g) ?? []).length, count)
      assert.equal(html.includes('preview-cards'), !count)
      assert.doesNotMatch(html, /Liquid (syntax )?error|translation missing/i)
      const live = renderer({ fixture }).compose(doc)
      assert.doesNotMatch(live, /preview-cards|data-shopify-editor-block/)
      if (!count) assert.doesNotMatch(live, /<section|class="region/)
    }
  })

  test('empty listing and recovery sections render a selectable editor card only', () => {
    for (const path of ['/collections/all', '/search', '/search?q=none', '/404', '/cart']) {
      for (const designMode of [false, true]) {
        const view = renderer({ path, fixture: 'new', designMode })
        const html = view.render()
        const cards = Object.values(view.document().sections).filter(section => section.blocks?.card?.static)
        assert.ok(cards.length, path)
        assert.equal((html.match(/class="preview-cards" data-shopify-editor-block=/g) ?? []).length, designMode ? cards.length : 0, path)
        assert.doesNotMatch(html, /Liquid (syntax )?error|translation missing/i)
      }
    }
  })

  test('a search page containing only non-product links still exposes the static card in the editor', () => {
    for (const designMode of [false, true]) {
      const view = renderer({ path: '/search?q=about', fixture: 'new', designMode })
      const results = [{ object_type: 'page', url: '/pages/about', title: 'About', content: '' }]
      Object.assign(view.globals.search, { results, results_count: results.length })
      const html = view.section('main')
      assert.match(html, /href="\/pages\/about">About<\/a>/)
      assert.equal(html.includes('class="preview-cards" data-shopify-editor-block='), designMode)
    }
  })

  async function visit(t, path) {
    const site = await serve({ fixture: 'single-faq' })
    const page = await browser.newPage()
    page.setDefaultTimeout(4000)
    t.after(async () => { await page.close(); await site.close() })
    await page.goto(site.url + path)
    await page.evaluate(() => document.fonts.ready)
    return page
  }

  test('purchase controls align and the unbranded button follows the main button shape', async t => {
    const page = await visit(t, '/products/mug1')
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const rect = selector => page.locator('.purchase ' + selector).boundingBox()
      const buy = await rect('.buy')
      const quantity = await rect('item-quantity')
      assert.equal(quantity.height, buy.height)
      assert.equal(quantity.y, buy.y)
      assert.ok(buy.height >= 56)
      const pay = page.locator('.shopify-payment-button__button--unbranded')
      assert.equal((await pay.boundingBox()).height, 56)
      const radius = node => getComputedStyle(node).borderTopLeftRadius
      assert.equal(await pay.evaluate(radius), await page.locator('.purchase .buy').evaluate(radius))
      assert.equal(await pay.evaluate(node => getComputedStyle(node).borderTopStyle), 'solid')
      const more = page.locator('.shopify-payment-button__more-options')
      assert.ok(await more.isVisible())
      assert.ok((await more.boundingBox()).height >= 44)
      assert.equal(await more.evaluate(el => getComputedStyle(el).textDecorationLine), 'underline')
      const wallet = page.locator('shopify-accelerated-checkout')
      assert.equal(await wallet.evaluate(el => getComputedStyle(el).getPropertyValue('--shopify-accelerated-checkout-button-block-size').trim()), '55px')
      await pay.focus()
      assert.equal(await pay.evaluate(el => getComputedStyle(el).outlineStyle), 'solid')
      await page.mouse.move(0, 0)
      const background = el => getComputedStyle(el).backgroundColor
      const resting = await pay.evaluate(background)
      await pay.hover()
      assert.notEqual(await pay.evaluate(background), resting)
      await pay.evaluate(el => { el.disabled = true })
      assert.equal(await pay.evaluate(el => getComputedStyle(el).cursor), 'not-allowed')
      await pay.evaluate(el => { el.disabled = false })
    }
  })

  test('one divider from returns to the FAQ and no space for a blank rich text answer', async t => {
    const page = await visit(t, '/products/mug1')
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const faq = page.locator('.decision .m-faq')
      assert.equal(await faq.locator('.entries > *').count(), 1)
      const borders = await faq.evaluate(node => {
        const first = node.querySelector('details')
        let total = parseFloat(getComputedStyle(node.previousElementSibling).borderBottomWidth)
        for (let el = first; el !== node.parentElement; el = el.parentElement) total += parseFloat(getComputedStyle(el).borderTopWidth)
        return total
      })
      assert.equal(borders, 1)
      const answerEnd = await faq.locator('.prose p').evaluate(node => {
        const range = document.createRange()
        range.selectNodeContents(node)
        return range.getBoundingClientRect().bottom
      })
      const next = await page.locator('.product-details .fold').first().boundingBox()
      assert.ok(next.y - answerEnd <= 36, 'gap below answer ' + (next.y - answerEnd))
    }
    const view = renderer({ path: '/products/mug1', fixture: 'single-faq' })
    const doc = view.document()
    const faq = doc.sections.purchase.blocks.questions
    faq.blocks.second.settings.question = 'Missing answer'
    const one = view.compose(doc)
    faq.block_order.pop()
    assert.equal(one, view.compose(doc))
  })

  test('drawer uses a gallery-weight icon and notes open only when requested or saved', async t => {
    const page = await visit(t, '/products/mug1')
    const icon = node => [getComputedStyle(node).strokeWidth, node.getBoundingClientRect().width]
    const gallery = await page.locator('.no-photo.specimen svg').evaluate(icon)
    await page.locator('[data-open-cart]').click()
    const note = page.locator('dialog textarea[name=note]')
    assert.equal(await note.isVisible(), false)
    assert.deepEqual(await page.locator('dialog .line-name svg').evaluate(icon), gallery)
    await page.locator('dialog .note summary').click()
    await note.fill('Please wrap')
    await Promise.all([page.waitForResponse('**/cart/update.js'), note.blur()])
    await page.reload()
    await page.locator('[data-open-cart]').click()
    assert.ok(await note.isVisible())
    assert.equal(await note.inputValue(), 'Please wrap')
  })

  async function editing(t, width) {
    const site = await serve({ fixture: 'normal', designMode: true })
    const page = await browser.newPage({ viewport: { width, height: 844 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    t.after(async () => {
      await page.close()
      await site.close()
      assert.deepEqual(errors, [])
    })
    await page.goto(site.url)
    return page
  }

  test('reloaded rich text gets one keyboard scroll region per wide table', async t => {
    const page = await editing(t, 375)
    const result = await page.evaluate(() => {
      const section = document.createElement('section')
      section.className = 'prose'
      const wide = '<td>VeryLongUnbrokenSpecification</td>'.repeat(5)
      section.innerHTML = '<table><tr>' + wide + '</tr></table><table><tr><td>Note</td></tr></table>'
      document.querySelector('main').append(section)
      for (let pass = 0; pass < 2; pass++) {
        section.dispatchEvent(new CustomEvent('shopify:section:load', { bubbles: true, detail: { sectionId: 'details' } }))
      }
      const scroll = section.querySelector('.table-scroll')
      scroll?.focus()
      return [section.querySelectorAll('.table-scroll').length, scroll === document.activeElement,
        scroll?.scrollWidth > scroll?.clientWidth, section.querySelectorAll(':scope > table').length]
    })
    assert.deepEqual(result, [1, true, true, 1])
  })

  test('already expired campaigns release page listeners on first connection', async t => {
    const page = await editing(t, 1366)
    const result = await page.evaluate(() => {
      const module = document.createElement('div')
      module.className = 'module'
      const reading = document.createElement('live-reading')
      reading.dataset.start = '0'
      reading.dataset.end = '1'
      let ticks = 0
      const tick = reading.tick
      reading.tick = () => { ticks++; tick() }
      module.append(reading)
      document.querySelector('main').append(module)
      window.dispatchEvent(new Event('pageshow'))
      document.dispatchEvent(new Event('visibilitychange'))
      return [module.isConnected, ticks]
    })
    assert.deepEqual(result, [false, 1])
  })
})
