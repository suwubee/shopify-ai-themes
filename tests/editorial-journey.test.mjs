import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { renderer } from '../tools/lib/liquid.mjs'
import { documentFor, section } from './arrangements.mjs'
import { versions } from './versions.mjs'

const articlePath = '/blogs/journal/morning'
const portrait = { src: '/portrait.svg', alt: 'A tall shelf', width: 600, height: 1500 }

test('the end of a post links to the blog and only its actual neighbours', () => {
  const view = renderer({ path: articlePath })
  const { blog } = view.globals
  const links = () => view.render().match(/<nav class="article-links".*?<\/nav>/s)?.[0] ?? ''
  const previous = { title: 'Up & away', url: '/fr/blogs/journal/up' }
  const next = { title: 'Low < light', url: '/fr/blogs/journal/low' }
  blog.url = '/fr/blogs/journal'
  assert.match(links(), /href="\/fr\/blogs\/journal"/)
  assert.doesNotMatch(links(), /rel="(?:prev|next)"/)
  blog.previous_article = previous
  blog.next_article = next
  assert.match(links(), /rel="prev" href="\/fr\/blogs\/journal\/up".*Up &amp; away/s)
  assert.match(links(), /rel="next" href="\/fr\/blogs\/journal\/low".*Low &lt; light/s)
  blog.previous_article = null
  assert.doesNotMatch(links(), /rel="prev"/)
  assert.match(links(), /rel="next"/)
})

test('a blog with no published cards offers a way out, while its home row stays absent', () => {
  const view = renderer({ path: '/blogs/journal' })
  view.globals.blog.articles = [
    { ...view.globals.article, published_at: '2099-01-01', title: 'Later' },
    { ...view.globals.article, title: 'No link', url: '' },
    { ...view.globals.article, title: '' }
  ]
  const index = view.render()
  assert.match(index, /class="tiles stories">\s*<div class="empty"/)
  assert.doesNotMatch(index, />(Later|No link)</)
  assert.doesNotMatch(view.compose(documentFor({ posts: section('article-row', { journal: 'journal' }) })), /class="stories|journal-link/)
})

versions(({ serve, renderer }) => {
  test('one post fills a row, portrait covers leave space to read, and text-only posts need no stock art', async t => {
    const site = await serve()
    t.after(() => site.close())
    const browser = await chromium.launch({ args: ['--no-sandbox'] })
    t.after(() => browser.close())
    const page = await browser.newPage({ javaScriptEnabled: false })
    await page.route(site.url + '/portrait.svg', route => route.fulfill({
      contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1500"/>'
    }))
    const visit = async (path, html) => {
      await page.route(site.url + path, route => route.fulfill({ contentType: 'text/html', body: html }))
      await page.goto(site.url + path)
      await page.evaluate(() => document.fonts.ready)
    }
    const view = renderer({ path: '/blogs/journal' })
    const { article, blog } = view.globals
    article.image = portrait
    blog.articles = [article]
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      await visit('/blogs/journal?width=' + width, view.render())
      const thumb = page.locator('.stories img')
      assert.equal(await thumb.getAttribute('loading'), 'eager')
      assert.doesNotMatch(await thumb.getAttribute('sizes'), /^auto, /)
      const image = await thumb.boundingBox()
      const title = await page.locator('.stories h2').boundingBox()
      assert.ok(width === 390 ? title.y >= image.y + image.height : title.x >= image.x + image.width)
      assert.ok(title.width >= 240)
      const story = renderer({ path: articlePath })
      story.globals.article.image = portrait
      story.globals.blog.previous_article = { title: 'Before', url: '/blogs/journal/before' }
      story.globals.blog.next_article = { title: 'After', url: '/blogs/journal/after' }
      await visit(articlePath + '?width=' + width, story.render())
      const cover = page.locator('article > img')
      assert.equal(await cover.getAttribute('alt'), portrait.alt)
      assert.match(await cover.getAttribute('srcset'), /320w.*760w.*1520w/)
      assert.ok((await cover.boundingBox()).height <= 844 / 2)
      assert.ok((await page.locator('article .prose').boundingBox()).y < 844)
      const links = page.locator('article .article-links a')
      assert.deepEqual(await links.allTextContents().then(items => items.map(s => s.trim())), ['Journal', 'Before', 'After'])
      assert.ok(await links.evaluateAll(items => items.every(link => link.offsetHeight >= 44)))
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
      const topics = page.locator('.blog-topics')
      assert.ok(await topics.locator('a').evaluateAll(items => items.every(link => link.offsetHeight >= 44)))
      await topics.getByRole('link', { name: 'Morning rituals' }).click()
      assert.equal(new URL(page.url()).pathname, '/blogs/journal/tagged/morning-rituals')
      assert.equal(await topics.locator('[aria-current]').textContent(), 'Morning rituals')
      assert.deepEqual(await page.locator('.stories h2').allTextContents(), ['A quieter morning'])
      await topics.getByRole('link', { name: 'Clear all' }).click()
      assert.equal(new URL(page.url()).pathname, '/blogs/journal')
      assert.deepEqual(await page.locator('.stories h2').allTextContents(), ['A quieter morning', 'Setting the table'])
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
    }
    const home = renderer({ path: '/' })
    for (const count of [1, 2, 3, 4]) {
      home.globals.blog.articles = Array.from({ length: count }, (_, i) => ({
        ...article, image: i === 0 ? null : portrait, title: 'Story ' + i, url: '/blogs/journal/' + i
      }))
      const row = section('article-row', { journal: 'journal', post_limit: count })
      await visit('/?count=' + count, home.home(documentFor({ posts: row })))
      assert.equal(await page.locator('.journal-row .tile').count(), count)
      assert.equal(await page.locator('.journal-row .tile').first().locator('svg, img').count(), 0)
      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: 844 })
        const cards = await page.locator('.journal-row .tile').evaluateAll(nodes => nodes.map(n => ({
          w: n.offsetWidth, y: n.offsetTop
        })))
        assert.ok(cards.every(card => card.w > 210 && Math.abs(card.w - cards[0].w) <= 1))
        assert.equal(new Set(cards.map(card => card.y)).size, width === 320 ? count : 1)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
      }
    }
  })
})
