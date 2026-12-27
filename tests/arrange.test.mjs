import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'
import { core, read, schema } from '../tools/lib/files.mjs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { serve } from '../tools/preview.mjs'

import { documentFor, section, editorial, promotions, appBlocks } from './arrangements.mjs'
const config = name => schema(read(join(core, 'sections', name + '.liquid')))

test('ordinary content presets, equal columns and editor-only hints', () => {
  const presets = config('content').presets
  assert.ok(presets.some(p => p.blocks?.map(b => b.type).join() === 'heading,text,button'))
  assert.equal(config('columns').max_blocks, 4)
  const empty = documentFor({ a: section('columns', {}, { first: { type: '_column' } }), b: section('picture-text') })
  assert.doesNotMatch(renderer().compose(empty), /class="region/)
  assert.match(renderer({designMode:true}).compose(empty), /preview-cards/)
})

test('ordered collection tiles use the directory fallback and omit empty and deleted destinations', () => {
  const view = renderer()
  view.globals.collections.travel.products_count = 0
  const tiles = selection => view.compose(documentFor({ a: section('collection-tiles', { selection }) }))
  const html = tiles(['stationery', 'travel', 'deleted', 'audio', 'kitchen'])
  assert.deepEqual([...html.matchAll(/href="\/collections\/(.*?)"/g)].map(m => m[1]), ['stationery','audio','kitchen'])
  assert.ok(html.includes(view.globals.collections.audio.products[0].featured_image.src))
  assert.doesNotMatch(tiles(['travel','deleted']), /category-grid|Liquid error/)
  assert.equal((tiles([]).match(/class="tile"/g) ?? []).length, 5)
})

test('blog row and index use the publication date, exclude future entries and expose page two', () => {
  const view = renderer({ path: '/blogs/journal?page=2' })
  const posts = Array.from({length:10}, (_,i) => ({ ...view.globals.article, title: 'Entry ' + i, image: null }))
  view.globals.blog.articles = posts
  const second = view.render()
  assert.match(second, /Entry 9/)
  assert.doesNotMatch(second, /Entry 8|Editorial team/)
  posts.unshift({ ...posts[0], title: 'Scheduled', published_at: '2099-01-01' })
  const row = view.compose(documentFor({ posts: section('article-row', { journal: 'journal', show_author: true }) }))
  assert.doesNotMatch(row, /Scheduled|2025-05-10/)
  assert.match(row, /datetime="2025-06-12".*Editorial team/s)
  assert.deepEqual(row.match(/Entry \d/g), ['Entry 0','Entry 1','Entry 2'])
  assert.doesNotMatch(view.compose(documentFor({ posts: section('article-row', { journal: 'missing' }) })), /class="region/)
})

test('discussion paginates eleven comments and handles moderation, errors and disabled comments', () => {
  const path = '/blogs/journal/morning?page=2&posted'
  const view = renderer({ path })
  view.globals.article.comments = Array.from({ length:11 }, (_,i) => ({author:'Reader '+i,content:'Thanks'}))
  view.globals.blog['moderated?'] = true
  assert.match(view.render(), /Reader 10.*waiting for approval/s)
  assert.doesNotMatch(view.render(), /Reader 9/)
  view.globals.blog['moderated?'] = false
  assert.doesNotMatch(view.render(), /waiting for approval/)
  view.globals.blog['comments_enabled?'] = false
  assert.doesNotMatch(view.render(), /comment\[body\]/)
  const rejected = renderer({path:path.split('?')[0], state:{comment:{errors:'Check name',body:'A & B'}}})
  assert.match(rejected.render(), /role="alert"[^>]*>Check name.*A &amp; B/s)
})

test('only the first section prioritises the first slide, and no empty widget reaches a shopper', () => {
  const view = renderer()
  const top = view.compose(documentFor({ promotions }))
  assert.equal((top.match(/fetchpriority="high"/g) ?? []).length, 1)
  assert.equal((top.match(/loading="lazy"/g) ?? []).length, 2)
  assert.doesNotMatch(view.compose(documentFor({ intro: editorial.sections.rich, promotions })), /fetchpriority="high"/)
  const missing = documentFor({
    slides: section('slideshow', {}, { first: section('_slide') }),
    feature: section('featured-product',{ featured_item: 'missing' }),
    movie: section('content', {}, { movie: section('video',{ external_film:'https://youtu.be/example' }) }),
    code: section('custom-liquid', {custom_liquid:'  '})
  })
  assert.doesNotMatch(view.compose(missing), /class="region|Liquid error|<iframe|preview-cards/)
  assert.match(renderer({designMode:true}).compose(missing), /preview-cards/)
  assert.doesNotMatch(view.home(), /editorial\.css|slides\.js|editor\.js|product\.js/)
})

test('custom Liquid displays at every app host, preserves native forms and omits blank results', () => {
  const view = renderer({path:'/products/mug1',fixture:'bag'})
  const code = { custom_liquid: '<aside>{{ product.title | escape }}</aside>' }
  const block = section('custom-liquid',code)
  for (const type of ['product','product-details','content','page','_blocks','cart','cart-drawer','footer','featured-product']) {
    const allowed = config(type).blocks.map(b => b.type)
    assert.ok(allowed.includes('@app') && (allowed.includes('custom-liquid') || allowed.includes('@theme')))
    const html = view.compose(documentFor({host: section(type, type === 'featured-product' ? {featured_item:'mug1'} : {}, { block })}))
    assert.ok(html.includes('<aside>' + view.globals.product.title + '</aside>'), type)
    if (type === 'product') assert.match(html, /class="purchase"/)
  }
  assert.doesNotMatch(renderer().compose(documentFor({code:section('custom-liquid',{custom_liquid:'{{ product.title }}'})})), /class="region/)
  assert.match(renderer({path:'/password'}).compose(documentFor({code:section('custom-liquid',{custom_liquid:'<p>Opening</p>'})})), /<p>Opening<\/p>/)
  assert.throws(() => view.compose(documentFor({code:section('custom-liquid',{custom_liquid:'{% broken'})})), /Unsupported custom Liquid/)
})

test('features share plan rules, with a product-page route for gifts or personalization', () => {
  const doc = documentFor({first:section('featured-product',{featured_item:'mug1'})})
  const plan = renderer({fixture:'required'}).compose(doc)
  assert.match(plan, /name="selling_plan"[^>]*required>[^]*?<option value="801"[^>]*selected>/)
  assert.doesNotMatch(plan, /accelerated|sticky-buy/)
  const gift = renderer({fixture:'gift'}).compose(doc)
  assert.doesNotMatch(gift,/class="purchase"/)
  const view = renderer()
  view.globals.all_products.mug1.metafields.custom.requires_customization.value = true
  assert.match(view.compose(doc), /class="button" href="\/products\/mug1"/)
  assert.doesNotMatch(view.compose(doc), /class="purchase"/)
})

async function visit(t, {designMode = false, javaScriptEnabled = true, doc = editorial} = {}) {
  const options = { fixture:'full', appBlocks, designMode }
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const site = await serve(options)
  const page = await browser.newPage({javaScriptEnabled, reducedMotion:'reduce', hasTouch:true})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(5000)
  t.after(async () => { await browser.close(); await site.close(); assert.deepEqual(errors, []) })
  await page.route(site.url+'/', route => route.fulfill({contentType:'text/html', body:renderer(options).home(doc)}))
  await page.goto(site.url)
  await page.evaluate(() => document.fonts.ready)
  return page
}

test('editorial sections fit the grid, reverse on phones and keep the correct art', async t => {
  const page = await visit(t)
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({ width, height:900 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    const text = await page.locator('.split-story .story-copy').boundingBox()
    const pic = await page.locator('.split-story img').boundingBox()
    if (width < 680) assert.ok(pic.y > text.y)
    else assert.ok(pic.x > text.x)
    const cards = await page.locator('.story-column').evaluateAll(nodes => nodes.map(n=>n.offsetWidth))
    assert.equal(new Set(cards).size, 1)
    assert.equal(await page.locator('.promotion img').first().evaluate(n => n.currentSrc.includes('mug1')), width < 680)
    assert.equal(await page.locator('#shopify-section-rich .wrap').evaluate(n => getComputedStyle(n).textAlign),'center')
  }
  await page.evaluate(() => { document.documentElement.dir = 'rtl' })
  await page.locator('.promotion-track').press('ArrowLeft')
  await page.waitForFunction(() => document.querySelector('output').value === '2 / 3')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),1440)
})

test('an inline variant refresh stays local and a different featured form buys its own product', async t => {
  const page = await visit(t)
  const first = page.locator('#shopify-section-feature')
  const second = page.locator('#shopify-section-second')
  const start = page.url()
  const choose = async id => {
    await first.locator('[data-choice="'+id+'"]').click()
    await first.locator('[data-choice="'+id+'"][aria-current]').waitFor()
  }
  assert.equal(await page.locator('product-view').count(),2)
  assert.ok(await first.locator('.accelerated').isVisible())
  await choose(3)
  assert.ok(await first.locator('.buy').isDisabled())
  assert.equal(await first.locator('.accelerated').count(), 0)
  assert.ok(await second.locator('.accelerated').isVisible())
  await choose(2)
  assert.equal(page.url(),start)
  assert.equal(await first.locator('.specimen').getAttribute('data-media'),'11')
  assert.ok(await first.locator('.accelerated').isVisible())
  assert.equal(await first.locator('.buy').getAttribute('form'), 'Buy-feature')
  assert.equal(await first.locator('input[name=id]').inputValue(),'102')
  assert.equal(await first.locator('[data-example]').textContent(),'feature')
  assert.equal(await second.locator('input[name=id]').inputValue(),'201')
  await second.locator('.buy').click()
  await page.locator('.drawer[open]').waitFor()
  assert.match(await page.locator('dialog .line-name').innerText(), /Lamp/)
  assert.equal(page.url(),start)
})

test('two featured purchases keep separate choices, field IDs and cart destinations', async t => {
  const doc = documentFor({ feature: editorial.sections.feature, second: editorial.sections.second })
  const options = { fixture: 'featured-choices', appBlocks }
  const site = await serve(options)
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  t.after(async () => { await browser.close(); await site.close() })
  const page = await browser.newPage()
  page.setDefaultTimeout(4500)
  const url = site.url + '/?view=campaign'
  let settings = {}
  await page.route(url, route => route.fulfill({contentType:'text/html', body:renderer({...options, settings}).home(doc)}))
  await page.goto(url)
  const first = page.locator('#shopify-section-feature')
  const second = page.locator('#shopify-section-second')
  const plan = first.locator('[name=selling_plan]')
  const text = second.locator('.personalization input')
  const requests = []
  page.on('request', request => {
    const address = new URL(request.url())
    if (address.searchParams.has('section_id')) requests.push(address.search)
  })
  const checkIDs = async () => {
    assert.deepEqual(await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(node => node.id)
      const missing = [...document.querySelectorAll('product-view [aria-describedby]')]
        .flatMap(node => node.getAttribute('aria-describedby').split(' ')).filter(id => !ids.includes(id))
      return [...ids.filter((id,i) => ids.indexOf(id) !== i), ...missing]
    }), [])
    assert.equal(await page.locator('product-view .accelerated, .sticky-buy').count(), 0)
  }
  await checkIDs()
  assert.ok(await first.locator('.buy').isDisabled())
  await plan.selectOption('802')
  await first.locator('[name=quantity]').fill('2')
  await text.fill('Hello')
  for (const view of [second, first]) {
    await view.locator('[data-choice="2"]').click()
    await view.locator('[data-choice="2"][aria-current]').waitFor()
  }
  await checkIDs()
  assert.equal(page.url(), url)
  assert.ok(requests.length === 2 && requests.every(q => q.endsWith('&section_id=featured-product') && !q.includes('view=')))
  assert.equal(await first.locator('[name=quantity]').inputValue(), '2')
  assert.equal(await plan.inputValue(), '')
  assert.ok(await first.locator('.buy').isDisabled())
  assert.equal(await text.inputValue(), 'Hello')
  await plan.selectOption('801')
  await second.locator('.buy').click()
  await page.locator('.drawer[open]').waitFor()
  assert.equal(site.state.lines[0].properties.Engraving, 'Hello')
  assert.equal(site.state.lines[0].id, 202)
  assert.equal(await second.locator('[data-existing-label]').innerText(), '1 in cart')
  await page.keyboard.press('Escape')
  await first.locator('.buy').click()
  await page.locator('.drawer[open]').waitFor()
  assert.deepEqual(site.state.lines.map(row => [row.id, row.quantity, row.selling_plan]), [[202,1,undefined],[102,2,801]])
  settings = { cart_mode: 'page' }
  await page.reload()
  assert.equal(await page.locator('.drawer').count(), 0)
  await text.fill('Again')
  await second.locator('.buy').click()
  await page.waitForURL('**/cart')
  assert.equal(site.state.lines.at(-1).properties.Engraving, 'Again')
})

test('empty shelves do not remove space between a hero and a coloured section', async t => {
  const empty = section('featured-products', {start_after: 50})
  const coupon = section('coupon', { tone: 'soft', display: 'showcase', code: 'WELCOME', terms: 'First order' })
  const { rich, feature } = editorial.sections
  const doc = documentFor({ lead: section('hero'), empty, another: empty, coupon, rich, feature })
  const page = await visit(t, { doc })
  assert.equal(await page.locator('.shelf').count(), 0)
  assert.ok(await page.locator('.coupon-region').isVisible())
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const gaps = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect()
      const region = rect('.coupon-region')
      const ticket = rect('.coupon-region .campaign')
      const rich = rect('#shopify-section-rich .region')
      const gap = () => rect('.coupon-region').top - rect('.hero').bottom
      const before = gap()
      const empty = [...document.querySelectorAll('#shopify-section-empty, #shopify-section-another')]
      empty.forEach(node => node.remove())
      const after = gap()
      document.querySelector('#shopify-section-lead').after(...empty)
      return {
        before, after, expected: parseFloat(getComputedStyle(document.body).getPropertyValue('--gap')),
        edges: [ticket.top - region.top, region.bottom - ticket.bottom,
          rect('#shopify-section-rich h2').top - rich.top, rich.bottom - rect('#shopify-section-rich p').bottom]
      }
    })
    assert.equal(gaps.before, gaps.expected)
    assert.equal(gaps.after, gaps.before)
    assert.ok(gaps.edges[0] >= 28 && gaps.edges.every(n => Math.abs(n - gaps.edges[0]) < 1), JSON.stringify(gaps))
  }
})

test('external film makes no early request, keeps a fallback and unloads on close', async t => {
  const page = await visit(t)
  const film = page.locator('.film')
  assert.ok(await film.locator('.play').evaluate(el => {
    const style = getComputedStyle(el)
    const root = getComputedStyle(document.documentElement)
    const sample = document.createElement('span')
    sample.style.color = root.getPropertyValue('--color-action')
    document.body.append(sample)
    const correct = style.backgroundColor === getComputedStyle(sample).color && style.borderWidth === '0px'
    sample.remove()
    return correct
  }))
  assert.equal(await film.locator('iframe').count(),0)
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('vimeo.com'))),false)
  await page.route('https://player.vimeo.com/**', route => route.abort())
  await film.locator('summary').press('Enter')
  await film.locator('iframe').waitFor()
  assert.match(await film.locator('a').getAttribute('href'), /vimeo.com/)
  await film.locator('summary').press('Enter')
  await film.locator('iframe').waitFor({state:'detached'})
})

test('native links, film fallback and purchase stay available without scripts', async t => {
  const page = await visit(t,{javaScriptEnabled:false})
  assert.equal(await page.locator('.promotion a').count(),3)
  await page.locator('.film summary').click()
  assert.ok(await page.locator('.film > a').isVisible())
  const feature = page.locator('#shopify-section-feature')
  assert.match(await feature.locator('[data-choice="2"]').getAttribute('href'), /variant=102/)
  assert.equal(await feature.locator('.purchase').getAttribute('action'), '/cart/add')
})

test('empty cart and drawer expose their shipping blocks separately from shelf cards in the editor', () => {
  for (const designMode of [false, true]) {
    const html = renderer({ path: '/cart', fixture: 'new', designMode }).render()
    assert.equal((html.match(/shipping-hint" data-shopify-editor-block=/g) ?? []).length, designMode ? 2 : 0)
  }
})

test('editor reveals the selected item, restores previous state and reconnects after repeated moves', async t => {
  const page = await visit(t,{designMode:true})
  const fire = (locator, name) => locator.dispatchEvent('shopify:'+name, {bubbles:true})
  const faq = page.locator('.m-faq details').last()
  await fire(faq,'block:select')
  assert.equal(await faq.evaluate(n=>n.open), true)
  await fire(faq,'block:deselect')
  assert.equal(await faq.evaluate(n=>n.open), false)
  const drawer = page.locator('.drawer')
  const group = page.locator('.shopify-section:has(>cart-view)')
  await fire(group,'section:select')
  assert.equal(await drawer.isVisible(),true)
  await fire(group,'section:deselect')
  assert.equal(await drawer.isVisible(),false)
  const rail = page.locator('.shelf-rail .grid')
  const card = rail.locator('.card').last()
  await fire(card,'block:select')
  assert.ok(await rail.evaluate(n=>n.scrollLeft>0))
  await fire(card,'block:deselect')
  assert.equal(await rail.evaluate(n=>n.scrollLeft),0)
  for(let i=0;i<2;i++){
    const host = page.locator('#shopify-section-promotions')
    await fire(host,'section:unload')
    await host.evaluate(n => n.replaceWith(n.cloneNode(true)))
    await fire(host,'section:load')
    await fire(host,'section:reorder')
    const last = host.locator('.promotion').last()
    await fire(last,'block:select')
    await page.waitForFunction(()=>document.querySelector('output').value === '3 / 3')
    await fire(last,'block:deselect')
    await page.waitForFunction(()=>document.querySelector('output').value === '1 / 3')
    await host.locator('button').last().click()
    await page.waitForFunction(()=>document.querySelector('output').value === '2 / 3')
  }
})

test('new presets have localised copy and use the common layout controls', () => {
  const ids = ['space_above', 'space_below', 'section_width', 'alignment']
  for (const type of ['picture-text','slideshow','columns','article-row','featured-product','collection-tiles','custom-liquid','content','_blocks']) {
    const { presets, settings } = config(type)
    assert.ok(presets.length)
    for (const key of ids) assert.ok(settings.some(field => field.id === key && field.info))
    const preset = presets[type === 'content' ? 1 : 0]
    const blocks = Object.fromEntries((preset.blocks ?? []).map((block,i) => ['item'+i,block]))
    const doc = documentFor({ main:section(type,preset.settings,blocks) })
    for (const locale of ['en','zh-CN']) {
      const result = renderer({locale,designMode:true}).compose(doc)
      assert.match(result, /class="region|class="wrap preview-cards"/)
      assert.doesNotMatch(result, /Liquid (syntax )?error|translation missing|t:setup/)
      if (type === 'columns') assert.match(result, locale === 'en' ? /The idea/ : /设计初衷/)
    }
  }
})

test('a single slide needs no controls and a phone swipe advances one slide', async t => {
  const single = section('slideshow',{}, { first: promotions.blocks.first })
  const page = await visit(t, {doc:documentFor({promotions,single})})
  await page.setViewportSize({width:390,height:844})
  assert.equal(await page.locator('promo-slides').last().locator('button:visible').count(),0)
  const track = page.locator('.promotion-track').first()
  const box = await track.boundingBox()
  const cdp = await page.context().newCDPSession(page)
  for (const [type,x] of [['touchStart',320],['touchMove',260],['touchMove',100],['touchMove',50],['touchEnd',0]]) {
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x ? [{x,y:box.y+60}] : []})
  }
  await page.waitForFunction(()=>document.querySelector('output').value === '2 / 3')
  await page.locator('.promotion-nav').first().locator('button').first().press('Enter')
  await page.waitForFunction(()=>document.querySelector('output').value === '1 / 3')
})

test('editor restores the selected question across a section reload without stealing focus', async t => {
  const page = await visit(t,{designMode:true})
  const question = page.locator('#shopify-section-answers details').last()
  await page.locator('.promotion-track').focus()
  await question.evaluate(node => {
    const detail = { sectionId:'answers',blockId:'second' }
    const send = (target, type) => target.dispatchEvent(new CustomEvent('shopify:'+type,{detail,bubbles:true}))
    const host = node.closest('.shopify-section')
    send(node,'block:select')
    send(host,'section:unload')
    const replacement = host.cloneNode(true)
    host.replaceWith(replacement)
    send(replacement,'section:load')
  })
  assert.equal(await question.evaluate(n=>n.open),true)
  assert.equal(await page.evaluate(()=>document.activeElement.className),'promotion-track')
  await question.dispatchEvent('shopify:block:deselect',{bubbles:true})
  assert.equal(await question.evaluate(n=>n.open),false)
})

test('YouTube uses a provider frame only on demand and switching films stops playback', async t => {
  const movie = section('content', {}, {
    a: section('video', { external_film:'https://youtu.be/example', poster:'studio', heading:'Watch the process' }),
    b: section('video', { film:'studio', heading:'Packing' })
  })
  const page = await visit(t, {doc:documentFor({movie})})
  let requests = 0
  await page.route('https://www.youtube-nocookie.com/**', route => {
    requests++
    return route.fulfill({contentType:'text/html',body:'<p>Player</p>'})
  })
  const films = page.locator('.film')
  await films.first().locator('summary').click()
  await page.frameLocator('.film iframe').getByText('Player').waitFor()
  assert.equal(requests,1)
  await films.last().locator('summary').click()
  await films.first().locator('iframe').waitFor({state:'detached'})
  assert.ok(await films.last().locator('video').isVisible())
})
