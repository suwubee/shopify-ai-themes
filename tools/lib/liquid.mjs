import { Liquid } from 'liquidjs'
import { join } from 'node:path'
import { colorFilters } from './color.mjs'
import { root, core, read, json, defaults, schema, safeName } from './files.mjs'

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const attributes = options => Object.entries(options).map(([k, v]) => `${k}="${escape(v)}"`).join(' ')

export function loadShop(name = 'normal') {
  const fixture = key => json(join(root, 'fixtures', safeName(key) + '.json'))
  const changes = fixture(name)
  const data = changes.extends ? { ...fixture(changes.extends), ...changes } : changes
  const products = data.products.map(item => {
    const p = { ...item, ...data.updates?.[item.handle] }
    return {
      title: data.title ?? p.title, url: '/products/' + p.handle, handle: p.handle,
      featured_image: p.featured_image, price: p.price, price_varies: false,
      compare_at_price: p.compare_at_price ?? null, compare_at_price_varies: false,
      available: p.available, has_only_default_variant: true,
      variants: [{ inventory_quantity: p.available ? 12 : 0, inventory_policy: 'deny', inventory_management: 'shopify' }],
      metafields: { reviews: {
        rating: { value: p.rating ? { rating: p.rating, scale_max: 5 } : null },
        rating_count: { value: p.reviews ?? null }
      } }
    }
  })
  const collections = {}
  const links = []
  for (const title of ['All', ...data.collections]) {
    const handle = title.toLowerCase()
    const url = '/collections/' + handle
    const list = handle === 'all' ? products : products.filter((_, i) => data.products[i].category === title)
    collections[handle] = { title, url, handle, products: list, products_count: list.length, image: null }
    if (handle !== 'all') links.push({ title, url })
  }
  return { shop: { name: data.name }, collections, menu: { links }, image: data.hero ?? null }
}

// Only expose the dialect exercised by the theme. Null denotes a known, empty field.
export function renderer({ dir = core, fixture = 'normal', locale = 'en', settings = {}, designMode = false } = {}) {
  const store = loadShop(fixture)
  const data = path => json(join(dir, path + '.json'))
  const messages = data('locales/' + (locale === 'en' ? 'en.default' : safeName(locale)))
  const config = defaults(data('config/settings_schema').flatMap(group => group.settings ?? []))
  const saved = data('config/settings_data').current
  const globals = {
    shop: store.shop, page_title: store.shop.name, canonical_url: '/', content_for_header: '',
    cart: { item_count: 0 }, collections: store.collections,
    request: { locale: { iso_code: locale }, design_mode: designMode },
    settings: { ...config, ...saved, ...settings },
    routes: { root_url: '/', cart_url: '/cart', search_url: '/search', all_products_collection_url: '/collections/all' }
  }
  const engine = new Liquid({
    globals, root: join(dir, 'snippets'), extname: '.liquid', cache: true,
    strictVariables: true, strictFilters: true
  })
  for (const key of Object.keys(engine.filters)) {
    if (!'escape default append split times strip date plus minus first last size map join json'.split(' ').includes(key)) {
      delete engine.filters[key]
    }
  }
  delete engine.tags.layout
  delete engine.tags.block
  const filters = {
    ...colorFilters,
    asset_url: name => 'assets/' + name,
    stylesheet_tag: url => `<link rel="stylesheet" href="${escape(url)}">`,
    image_url: (image, ...args) => {
      if (!image?.src) throw Error('Expected an image')
      return { ...image, width: Math.min(image.width, Object.fromEntries(args).width ?? image.width), original: image.width }
    },
    image_tag: (img, ...args) => {
      const { widths, ...attrs } = Object.fromEntries(args)
      if (widths) attrs.srcset = widths.split(',').map(w => img.src + ' ' + w.trim() + 'w').join(', ')
      return '<img ' + attributes({ src: img.src, alt: img.alt, width: img.width,
        height: Math.round(img.width * img.height / img.original), ...attrs }) + '>'
    },
    money: cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100),
    t: (key, ...args) => {
      const str = key.split('.').reduce((o, k) => o?.[k], messages)
      if (typeof str !== 'string') throw Error('Missing translation: ' + key)
      const values = Object.fromEntries(args)
      return str.replace(/{{\s*(\w+)\s*}}/g, (_, k) => {
        if (!Object.hasOwn(values, k)) throw Error('Missing translation parameter: ' + k)
        return values[k]
      })
    }
  }
  for (const [name, filter] of Object.entries(filters)) engine.registerFilter(name, filter)
  for (const name of ['schema', 'doc']) engine.registerTag(name, {
    parse(token, tokens) {
      while (tokens.length) if (tokens.shift().name === 'end' + name) return
      throw Error('Unclosed ' + name)
    },
    render() { return '' }
  })

  const cache = new Map()
  function source(path) {
    if (!cache.has(path)) {
      const code = read(join(dir, path + '.liquid'))
      cache.set(path, { template: engine.parse(code, path), fields: /^(blocks|sections)\//.test(path) ? schema(code).settings : [] })
    }
    return cache.get(path)
  }
  function component(kind, id, entry, parent = {}) {
    if (entry.disabled) return ''
    const { template, fields } = source(kind + 's/' + safeName(entry.type))
    const values = defaults(fields)
    if (entry.type === 'hero') values.image = store.image
    if (entry.type === 'header') values.menu = store.menu
    Object.assign(values, entry.settings)
    for (const field of fields) {
      if (field.type === 'collection' && typeof values[field.id] === 'string') {
        values[field.id] = store.collections[values[field.id]] ?? null
      }
    }
    const resource = { id, settings: values }
    if (kind === 'block') resource.shopify_attributes = ''
    const context = { ...parent, [kind]: resource, _entry: entry }
    const body = engine.renderSync(template, context).trim()
    return kind === 'section' ? `<div id="shopify-section-${escape(id)}" class="shopify-section">${body}</div>` : body
  }
  function compose(doc) {
    return doc.order.map(id => component('section', id, doc.sections[id])).join('\n')
  }
  engine.registerTag('sections', {
    parse(token) {
      const m = token.args.match(/^['"]([\w-]+)['"]$/)
      if (!m) throw Error('Unsupported section group: ' + token.args)
      this.group = m[1]
    },
    render() { return compose(data('sections/' + this.group)) }
  })
  engine.registerTag('content_for', {
    parse(token) {
      if (/^['"]blocks['"]$/.test(token.args)) return
      const m = token.args.match(/^['"]block['"],\s*type:\s*['"]([\w-]+)['"],\s*id:\s*['"]([\w-]+)['"](?:,\s*closest\.product:\s*([\w.]+))?$/)
      if (!m) throw Error('Unsupported content_for: ' + token.args)
      ;[, this.type, this.id, this.product] = m
    },
    render(ctx) {
      const entry = ctx.getSync(['_entry'])
      const parent = { section: ctx.getSync(['section']), closest: ctx.environments.closest ?? {} }
      if (this.product) parent.closest = { product: ctx.getSync(this.product.split('.')) }
      if (!this.id) {
        return (entry.block_order ?? []).map(id => component('block', id, entry.blocks[id], parent)).join('')
      }
      return component('block', this.id, entry.blocks?.[this.id] ?? { type: this.type }, parent)
    }
  })
  return {
    engine, globals, compose,
    tokens(palette = globals.settings.palette) {
      return engine.renderSync(source('snippets/theme-tokens').template, { settings: { ...globals.settings, palette } })
    },
    home(doc = data('templates/index')) {
      return engine.renderSync(source('layout/theme').template, { content_for_layout: compose(doc) })
    }
  }
}
