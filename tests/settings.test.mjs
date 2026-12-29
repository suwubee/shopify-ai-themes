import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from '../tools/map.mjs'
import { renderer, loadShop } from '../tools/lib/liquid.mjs'
import { section, documentFor } from './arrangements.mjs'

const { components, settings } = catalog()
const examples = loadShop('marketing').data.showcase
const product = '/products/mug1'
const paths = {
  article: '/blogs/journal/morning', blog: '/blogs/journal', page: '/pages/about', cart: '/cart',
  'list-collections': '/collections', collection: '/collections/kitchen', search: '/search?q=mug', 'predictive-search': '/search/suggest?q=mug',
  'featured-products': '/search?q=mug', shortcuts: '/search?q=mug', password: '/password', '404': '/404'
}
const copy = { title: 'Light', label: 'Shop', link: '/collections/all', text: '<p>Read more</p>' }
const answer = { collection: 'audio', label: 'Music' }
const parents = {
  _announcement: ['header', 'notice'], '_footer-menu': ['footer', 'primary'], '_footer-text': ['footer', 'contact'],
  _offer: ['product', 'offer'], _faq: ['product-details'], _answer: ['gift-finder'], _column: ['columns'],
  _slide: ['slideshow'], _step: ['steps'], _question: ['faq'], _promise: ['promises'], _milestone: ['timeline']
}
const sample = {
  _announcement: { message: 'Open today' }, _answer: answer, _column: copy, _slide: copy, _milestone: { title: 'Opening' },
  _faq: { question: 'Care?', answer: '<p>Rinse.</p>' }, '_footer-menu': { menu: 'main-menu' }, '_footer-text': copy,
  _question: { question: 'Care?', answer: '<p>Rinse.</p>' }, _step: { heading: 'Rinse' }, _promise: { heading: 'Parts' },
  'custom-liquid': { custom_liquid: '<p>About</p>' }, button: copy, 'article-row': { journal: 'journal' }, 'collection-tiles': { selection: ['kitchen'] },
  'featured-product': { featured_item: 'mug1' }, 'gift-finder': { question: 'Which gift?' },
  'featured-products': { collection: 'all', empty_only: false }, shortcuts: { empty_only: false },
  header: { menu: 'main-menu', menu_style: 'grouped' }, hero: { lead_style: 'product' },
  lookbook: { item_4: 'jug1', item_5: 'clock1' }, 'picture-text': copy, services: { support: 'Repairs' }
}

// Two valid edits, with the rest of the component held constant.
function edits(f) {
  const pair = {
    market: ['US', 'FR'], starts_at: ['', '2020-04-10T17:00:00Z'], ends_at: ['', '2099-04-15T17:00:00Z'],
    as_of: ['2024-06-01', '2025-06-01'], rows: ['', 'Size | A | B\nSmall | 5 | 7'],
    palette: [f.default, { ...f.default, brand: '#006633' }]
  }[f.id]
  if (pair) return pair
  switch (f.type) {
    case 'range': return [f.min, f.max]
    case 'select': return [f.options[0].value, f.options.at(-1).value]
    case 'checkbox': return [false, true]
    case 'text': case 'textarea': return ['First', 'Second']
    case 'liquid': case 'richtext': return ['<p>First</p>', '<p>Second</p>']
    case 'number': return [0, 90]
    case 'font_picker': return [f.default, 'fraunces_n4']
    case 'url': return ['/pages/about', '/pages/contact']
    case 'image_picker': case 'video': return [null, 'studio']
    case 'video_url': return [null, 'https://vimeo.com/123456']
    case 'product': return [null, 'tote1']
    case 'link_list': return [null, 'main-menu']
    case 'page': return [null, 'sizing']
    case 'blog': return [null, 'journal']
    case 'collection': return ['kitchen', 'audio']
    case 'collection_list': return [['kitchen'], ['audio']]
    default: throw Error('Supply shopper edits for ' + f.type)
  }
}

function entryFor({ id, kind }, field, value, pictures) {
  const image = pictures ? 'mug1' : null
  const children = {
    timeline: section('_milestone', { title: 'First event' }),
    columns: section('_column', { ...copy, image }), slideshow: section('_slide', { ...copy, image }),
    'gift-finder': section('_answer', answer), ...Object.fromEntries(['group', '_blocks', 'content'].map(name =>
      [name, section('heading', { title: 'About' })]))
  }
  const example = examples[id]
  const data = { ...example?.settings, ...sample[id] }
  if (['hero', 'picture-text', '_slide', '_column', '_step'].includes(id)) data.image = image
  if (id === 'featured-products' && field === 'curated_only') data.collection = null
  if (id === 'header') data.logo = image
  if (id === 'video') Object.assign(data, { film: null, external_film: 'https://vimeo.com/123456', poster: image })
  const child = children[id]
  const item = section(id, { ...data, [field]: value }, child ? { child } : example?.blocks)
  if (kind === 'section') return item
  const [parent, key = 'child'] = parents[id] ?? ['content']
  if (key !== 'child') item.static = true
  const host = section(parent, sample[parent], { [key]: item })
  if (item.static) host.block_order = []
  return ['steps', 'faq', 'promises', 'timeline'].includes(parent) ? section('content', {}, { host }) : host
}

function removePictures(g) {
  for (const item of g.collections.all.products) {
    Object.assign(item, { images: [], media: [], featured_image: null })
    for (const variant of item.variants) variant.featured_image = null
  }
  if (g.collection) Object.assign(g.collection, { image: null, featured_image: null })
  for (const line of g.cart.items) line.image = null
  for (const group of g.collections) Object.assign(group, { image: null, featured_image: null })
  for (const post of g.blog.articles) post.image = null
}

function render(component, field, value, pictures) {
  const id = component.id
  const fixture = ['header', 'collection'].includes(id) ? 'navigation' : ['shortcuts', '_offer'].includes(id) ? 'normal' : 'marketing'
  const path = field === 'catalog_label' ? '/collections/all' : paths[id] ?? product
  const view = renderer({ fixture, path })
  const g = view.globals
  if (id === 'shortcuts') g.linklists['main-menu'].links = [{ title: 'Care', url: '/pages/care' }]
  g.shop.features = { 'follow_on_shop?': true }
  if (!pictures) removePictures(g)
  return view.compose(documentFor({ sample: entryFor(component, field, value, pictures) }))
}

function globalEdit(_, field, value, pictures) {
  const cart = ['free_shipping', 'cart_note', 'cart_mode'].includes(field)
  const detail = /^(personalization_|dynamic_checkout|show_identifiers|thumbnails|returns|delivery_time)/.test(field)
  const fixture = cart ? 'bag' : ({ card_swatches: 'store', show_identifiers: 'combinations', show_badges: 'sale' }[field] ?? 'marketing')
  const path = cart ? '/cart' : detail || field === 'low_stock_threshold' ? product : '/'
  const view = renderer({ fixture, path, settings: { card_layout: 'compare', personalization_label: 'Engraving', [field]: value } })
  const g = view.globals
  if (field === 'favicon' && value) g.settings.favicon = g.collections.all.products[0].featured_image
  if (field.startsWith('personalization_')) g.product.metafields.custom.requires_customization = { value: true }
  if (!pictures) removePictures(g)
  if (field === 'low_stock_threshold') return view.compose(documentFor({ facts: section('content', {}, { stock: section('stock') }) }))
  if (path === '/' && !pictures) {
    const home = view.document()
    home.sections.lead.settings.image = null
    return view.home(home)
  }
  return view.render()
}

// Photo placement, cropping, rollover, thumbnails and menu artwork have no object to
// change when the photo itself is absent. Before/after and lookbook require evidence
// in the form of pictures. Every other appearance control gets both shop shapes.
const photoOnly = ['picture_side', 'phone_first', 'framing', 'card_hover', 'picture_fit', 'picture_background',
  'menu_picture', 'show_collection_image', 'thumbnails']
const normalize = html => html.replace(/<!--[^]*?-->/g, '').replace(/>\s+</g, '><').trim()
test('every saved setting changes shopper markup in its applicable state', t => {
  const failures = []
  let count = 0
  let states = 0
  function check(component, f, output) {
    if (!f.id) return
    count++
    const both = !['image_picker', 'video'].includes(f.type)
      && !photoOnly.includes(f.id) && !['before-after', 'lookbook'].includes(component?.id)
    for (const pictures of both ? [true, false] : [true]) {
      states++
      const key = [component?.kind ?? 'theme', component?.id, f.id, pictures ? 'photos' : 'text'].join(' ')
      const [a, b] = edits(f).map(value => normalize(output(component, f.id, value, pictures)))
      if (a === b || /Liquid error|translation missing/i.test(a + b)) failures.push(key)
    }
  }
  for (const c of components) for (const f of c.schema?.settings ?? []) check(c, f, render)
  for (const group of settings) for (const f of group.settings ?? []) check(null, f, globalEdit)
  t.diagnostic(count + ' settings in ' + states + ' states')
  assert.deepEqual(failures, [])
})
