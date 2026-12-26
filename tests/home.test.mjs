import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { versions } from './versions.mjs'
import { contrast } from '../tools/lib/color.mjs'

versions(({ serve, header }) => {
  const sizes = [[390, 844, 2], [768, 1024, 6], [1440, 900, 6]]
  const shops = ['normal', 'new', 'one', 'long', 'sale']

  function measure() {
    const rect = node => node.getBoundingClientRect()
    const visible = node => {
      const { top, bottom, left, right, width, height } = rect(node)
      return width > 1 && height > 1 && top >= 0 && left >= 0 && bottom <= innerHeight && right <= innerWidth
    }
    const targets = [...document.querySelectorAll('a, button, input, select, textarea, summary, [role=button]')]
    const undersized = targets.filter(node => {
      if (!node.checkVisibility() || node.matches('.skip:not(:focus)')) return false
      const { width, height } = rect(node)
      if (node.matches('.card-link')) {
        const hit = getComputedStyle(node, '::after')
        return hit.content === 'none' || parseFloat(hit.width) < 44 || parseFloat(hit.height) < 44
      }
      return width < 44 || height < 44
    })
    const colors = selector => {
      const node = document.querySelector(selector)
      if (!node) return null
      const css = getComputedStyle(node)
      const hex = rgb => '#' + rgb.match(/\d+/g).map(n => Number(n).toString(16).padStart(2, '0')).join('')
      return [hex(css.backgroundColor), hex(css.color)]
    }
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      header: rect(document.querySelector('header')).height,
      hero: rect(document.querySelector('.hero')).height,
      complete: [...document.querySelector('.shelf')?.querySelectorAll('.card .picture img:first-child') ?? []].filter(img => visible(img) && img.complete && img.naturalWidth > 0).length,
      broken: [...document.images].filter(img => (img.complete || visible(img)) && !img.naturalWidth).map(img => img.src),
      small: undersized.map(node => node.outerHTML.slice(0, 100)),
      colors: ['body', '.hero', '.button', '.sale', '.no-photo'].map(colors).filter(Boolean),
      text: document.body.innerText
    }
  }

  test('Chromium home pages', async t => {
    const browser = await chromium.launch({ args: ["--no-sandbox"] })
    t.after(() => browser.close())
    for (const fixture of shops) {
      const site = await serve({ fixture })
      try {
        for (const [width, height, minimum] of sizes) {
          await t.test(`${fixture} ${width}x${height}`, async sub => {
            const page = await browser.newPage({ viewport: { width, height } })
            sub.after(() => page.close())
            const errors = []
            page.on('pageerror', error => errors.push(error.message))
            page.on('response', response => { if (!response.ok()) errors.push(response.url()) })
            await page.goto(site.url)
            await page.evaluate(() => document.fonts.ready)
            const m = await page.evaluate(measure)
            assert.deepEqual(errors, [])
            assert.deepEqual(m.broken, [])
            // Check deferred files too, after measuring the unmodified first screen.
            await page.evaluate(() => Promise.all([...document.images].map(img => {
              img.loading = 'eager'
              return img.decode()
            })))
            assert.doesNotMatch(m.text, /Liquid (?:syntax )?error|translation missing|missing translation|undefined variable/i)
            assert.equal(m.overflow, 0)
            assert.ok(width === 390 ? m.header === 60 : m.header <= (header.arrangement === 'stacked' ? 84 : 82) && m.header >= 44)
            assert.ok(m.hero <= height / 2, 'Hero height ' + m.hero)
            assert.deepEqual(m.small, [])
            for (const [bg, text] of m.colors) assert.ok(contrast(bg, text) >= 4.5, bg + ' / ' + text)
            if (fixture === 'new' || fixture === 'one') {
              assert.equal(await page.locator('.card').count(), fixture === 'one' ? 1 : 0)
              assert.equal(await page.locator('.card img').count(), 0)
              assert.match(m.text, fixture === 'one' ? /No image/ : /collection is coming soon/)
            } else assert.ok(m.complete >= minimum, 'Only ' + m.complete + ' complete product pictures')
            if (fixture === 'sale') {
              assert.equal(await page.locator('.sale').count(), 2)
              assert.equal(await page.locator('.badge').count(), 3)
              assert.equal(await page.locator('.rating').count(), 1)
            }
            if (width === 390 && fixture !== 'new') {
              await page.locator('.mobile-menu > details > summary').click()
              assert.deepEqual((await page.evaluate(measure)).small, [])
              await page.keyboard.press('Escape')
              assert.equal(await page.locator('details[open]').count(), 0)
            }
          })
        }
      } finally {
        await site.close()
      }
    }
  })
})
