import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'

versions(({ name, serve }) => {
  if (name !== 'trail') return

  test('wrapped shelf headings keep both slashes in a separate gutter', async t => {
    const { page, url } = await open(t)
    await page.goto(url + '/')
    const heading = page.locator('.shelf-head h2').first()
    const lines = await heading.evaluate(h => {
      h.textContent = 'Weather protection for long walks and exposed ridges'
      const range = document.createRange()
      range.selectNodeContents(h)
      return [...range.getClientRects()].map(rect => rect.left - h.getBoundingClientRect().left)
    })
    assert.ok(lines.length > 1)
    assert.ok(lines.every(x => x >= 24 && Math.abs(x - lines[0]) < 1), JSON.stringify(lines))
  })

  test('prices and touch controls line up with mixed measurements and ratings', async t => {
    const { page, url } = await open(t)
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      for (const path of ['/', '/search?q=a', '/collections/all']) {
        await page.goto(url + path)
        await page.evaluate(() => document.fonts.ready)
        const cards = page.locator('.grid .card')
        const line = await cards.evaluateAll(items => items.slice(0, 2).map(card => {
          const price = card.querySelector('.price').getBoundingClientRect()
          const action = card.querySelector('.choose, .quick-add button').getBoundingClientRect()
          return {
            spec: !!card.querySelector('.card-spec'), price: price.bottom,
            button: action.y, height: action.height
          }
        }))
        assert.deepEqual(line.map(c => c.spec), [true, false])
        assert.ok(Math.abs(line[0].price - line[1].price) < 1, JSON.stringify({ width, path, line }))
        assert.ok(line.every(c => c.height >= 44 && Math.abs(c.button - line[0].button) < 1))
        const link = cards.first().locator('.card-link')
        await link.focus()
        assert.equal(await link.evaluate(el => getComputedStyle(el, '::after').outlineStyle), 'solid')
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
      }
    }
  })

  async function open(t) {
    const site = await serve({ fixture: 'long' })
    t.after(() => site.close())
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(() => browser.close())
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    return { page, url: site.url }
  }
})
