import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'
import { documentFor, section } from './arrangements.mjs'

const journal = '/blogs/journal'
const tagged = journal + '/tagged/morning-rituals'
const topics = html => html.match(/<nav class="blog-topics".*?<\/nav>/s)?.[0] ?? ''
const posts = html => html.split('<div class="tiles stories">')[1]?.split('</main>')[0] ?? ''
const loading = html => [...html.matchAll(/<img [^>]*loading="(\w+)"/g)].map(match => match[1])

test('blog and article topics link to the localized tagged archive and omit empty tags', () => {
  for (const path of [journal, journal + '/morning']) {
    const view = renderer({ path, prefix: '/fr' })
    const nav = topics(view.render())
    assert.match(nav, /href="\/fr\/blogs\/journal\/tagged\/morning-rituals">Morning rituals<\/a>/)
    assert.match(nav, /href="\/fr\/blogs\/journal\/tagged\/home-table">Home &amp; table<\/a>/)
    assert.doesNotMatch(nav, /aria-current|Clear all/)
    view.globals.article.tags = view.globals.blog.all_tags = [' ', '!!!']
    assert.equal(topics(view.render()), '')
  }
})

test('tagged archive keeps selected topics, lists matching posts, and clears to the root blog', () => {
  const view = renderer({ path: tagged, prefix: '/fr' })
  const html = view.render()
  const nav = topics(html)
  assert.match(nav, /aria-current="true">Morning rituals</)
  assert.match(nav, /href="\/fr\/blogs\/journal">Clear all</)
  assert.match(nav, /href="\/fr\/blogs\/journal\/tagged\/home-table"/)
  assert.doesNotMatch(nav, /href="[^"]*morning-rituals"/)
  assert.match(posts(html), /A quieter morning/)
  assert.doesNotMatch(posts(html), /Setting the table/)
  const both = renderer({ path: tagged + '+home-table' }).render()
  assert.match(topics(both), /aria-current="true">Home &amp; table</)
  assert.equal(topics(both).match(/aria-current=/g).length, 2)
  assert.match(posts(renderer({ path: journal }).render()), /Setting the table/)
})

test('tagged pagination keeps the localized topic path while switching topics resets pagination', () => {
  const view = renderer({ path: tagged + '?page=2', prefix: '/fr' })
  view.globals.blog.articles = Array.from({ length: 21 }, (_, i) => ({
    ...view.globals.article, title: 'Story ' + (i + 1), url: '/fr/blogs/journal/' + (i + 1)
  }))
  const html = view.render()
  assert.match(html, /href="\/fr\/blogs\/journal\/tagged\/morning-rituals\?page=1"/)
  assert.match(html, /href="\/fr\/blogs\/journal\/tagged\/morning-rituals\?page=3"/)
  assert.match(posts(html), />Story 10</)
  assert.doesNotMatch(posts(html), />Story (9|19)</)
  assert.doesNotMatch(topics(html), /\?page=/)
  assert.match(topics(html), /aria-current="true">Morning rituals</)
})

test('only two leading cards in the first blog or journal row load eagerly', () => {
  const view = renderer({ path: journal })
  const { article, blog } = view.globals
  blog.articles = Array.from({ length: 4 }, (_, i) => ({ ...article, url: article.url + i }))
  const lead = section('content')
  for (const stories of [section('blog'), section('article-row', { journal: 'journal', post_limit: 4 })]) {
    const first = view.compose(documentFor({ stories }))
    assert.deepEqual(loading(first), ['eager', 'eager', 'lazy', 'lazy'])
    const cards = first.match(/<img [^>]+>/g)
    assert.doesNotMatch(cards[0], /sizes="auto,/)
    assert.match(cards[2], /sizes="auto, /)
    assert.deepEqual(loading(view.compose(documentFor({ lead, stories }))), Array(4).fill('lazy'))
  }
})
