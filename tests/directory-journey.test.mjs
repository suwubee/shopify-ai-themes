import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderer } from '../tools/lib/liquid.mjs'

function navigation(view, menu = '', footer_layout = 'columns', blocks = {}) {
  return view.compose({ order: ['top', 'bottom'], sections: {
    top: { type: 'header', settings: { menu } },
    bottom: { type: 'footer', settings: { footer_layout }, blocks }
  } })
}

function regions(html) {
  assert.doesNotMatch(html, /Liquid (?:syntax )?error|href=""/)
  return ['mobile-menu', 'desktop-menu', 'footer'].map(name => {
    const tag = name === 'footer' ? /<footer\b[^]*?<\/footer>/ : new RegExp('<store-menu class="' + name + '[^]*?</store-menu>')
    const part = html.match(tag)?.[0] ?? ''
    return [...part.matchAll(/href="([^"]+)"/g)].map(match => match[1])
  })
}

test('a missing menu keeps the localized catalogue and directory one tap away', () => {
  for (const [locale, prefix, label] of [['zh-CN', '/zh-cn', '商品系列'], ['fr', '/fr', 'Collections']]) {
    const view = renderer({ locale, prefix, path: '/products/mug1' })
    const groups = view.globals.collections
    groups.splice(0, 0, ...Array(6).fill({ products_count: '' }))
    for (const layout of ['standard', 'signoff', 'columns']) {
      const html = navigation(view, 'deleted', layout)
      for (const links of regions(html)) {
        for (const path of ['/collections', '/collections/all']) {
          assert.equal(links.filter(url => url === prefix + path).length, 1, [locale, layout, path, ...links].join(' '))
        }
      }
      assert.ok(html.includes('href="' + prefix + '/collections">' + label + '</a>'))
      if (layout === 'columns') assert.ok(html.includes('href="' + groups[6].url + '"'))
    }
  }
})

test('zero or one shopping category does not add a directory link', () => {
  for (const fixture of ['new', 'one', 'one-frontpage', 'no-collections', 'normal']) {
    const view = renderer({ fixture })
    const groups = view.globals.collections
    if (fixture === 'normal') groups.splice(1, groups.length, groups.all, { products_count: 0 })
    const html = navigation(view)
    for (const links of regions(html)) {
      assert.ok(!links.includes('/collections'), fixture)
      assert.equal(links.filter(href => href === '/collections/all').length, fixture === 'new' ? 0 : 1, fixture)
    }
  }
})

test('merchant menus retain their destinations and preferred names', () => {
  const view = renderer({ fixture: 'navigation' })
  view.globals.linklists.footer = { links: [{ title: 'Delivery', url: '/delivery' }] }
  const custom = navigation(view, 'main-menu')
  assert.doesNotMatch(custom, /href="\/collections"/)
  assert.match(custom, /href="\/delivery"/)
  const link = { title: 'Our ranges', url: '/collections', links: [] }
  view.globals.linklists['main-menu'].links.push(link)
  view.globals.linklists.footer.links = [link]
  const html = navigation(view, 'main-menu')
  for (const links of regions(html)) assert.equal(links.filter(href => href === link.url).length, 1)
  assert.equal(html.split('Our ranges').length, 4)
})

test('a secondary footer menu never duplicates an automatic collection link', () => {
  const view = renderer()
  view.globals.linklists.extra = { links: [{ title: 'Our ranges', url: '/collections' }] }
  const html = navigation(view, '', 'columns', { secondary: { type: '_footer-menu', static: true, settings: { menu: 'extra' } } })
  const footer = regions(html)[2]
  assert.equal(footer.filter(href => href === '/collections').length, 1)
  assert.match(html, /href="\/collections">Our ranges<\/a>/)
})
