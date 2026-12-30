import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ serve }) => {
  async function open(t, width, javaScriptEnabled = true) {
    const site = await serve({ prefix: '/fr' })
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(async () => { await browser.close(); await site.close() })
    const page = await browser.newPage({ viewport: { width, height: 720 }, javaScriptEnabled })
    page.setDefaultTimeout(5000)
    await page.goto(site.url + '/collections/all?sort_by=price-ascending')
    return page
  }

  test('slow Back replay does not pull the shopper away from a newly opened filter', async t => {
    const page = await open(t, 1440)
    const cards = page.locator('browse-results .card')
    await page.click('[data-next]')
    await cards.nth(20).locator('.card-link').click()
    await page.waitForURL(/\/products\//)
    const replay = Promise.withResolvers()
    await page.route('**/*section_id=*', route => replay.resolve(route), { times: 1 })
    await page.goBack()
    await page.locator('[data-next][aria-busy]').waitFor()
    assert.ok(await page.evaluate(() => history.state.listing.y > 100))
    await page.evaluate(() => scrollTo(0, 0))
    const filter = page.locator('.facet summary').first()
    await filter.click()
    const top = (await filter.boundingBox()).y
    await (await replay.promise).continue()
    await cards.nth(23).waitFor()
    assert.ok(await filter.evaluate(node => node === document.activeElement))
    const after = (await filter.boundingBox()).y
    assert.ok(Math.abs(after - top) < 3, JSON.stringify({ top, after }))
  })

  test('uninterrupted Back replay still reaches the original row on phones', async t => {
    const page = await open(t, 375)
    const cards = page.locator('browse-results .card')
    await page.click('[data-next]')
    const link = cards.nth(20).locator('.card-link')
    await link.evaluate(node => node.scrollIntoView({ block: 'center' }))
    const top = (await link.boundingBox()).y
    await link.click()
    await page.waitForURL(/\/products\//)
    await page.goBack()
    await cards.nth(23).waitFor()
    const after = (await link.boundingBox()).y
    assert.ok(Math.abs(after - top) < 3, JSON.stringify({ top, after }))
  })

  test('native pagination preserves the locale and sort with JavaScript off', async t => {
    const page = await open(t, 375, false)
    await page.click('[data-next]')
    const url = new URL(page.url())
    assert.equal(url.pathname, '/fr/collections/all')
    assert.equal(url.searchParams.get('sort_by'), 'price-ascending')
    assert.equal(url.searchParams.get('page'), '2')
    assert.equal(url.searchParams.has('section_id'), false)
    assert.equal(await page.locator('browse-results .card').count(), 12)
  })
})
