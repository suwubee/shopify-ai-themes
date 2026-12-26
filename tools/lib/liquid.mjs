import { loadShop, pageContext } from './shop.mjs'
export { loadShop } from './shop.mjs'
import { font, fontFilters } from './fonts.mjs'
import { Liquid } from 'liquidjs'
import { join } from 'node:path'
import { colorFilters } from './color.mjs'
import { core, read, json, defaults, schema, safeName } from './files.mjs'

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const attributes = options => Object.entries(options).map(([k, v]) => `${k}="${escape(v)}"`).join(' ')

// Only expose the dialect exercised by the theme. Null denotes a known, empty field.
export function renderer({ dir = core, fixture = 'normal', locale = 'en', settings = {}, designMode, path = '/', state } = {}) {
  const url = new URL(path, 'http://localhost')
  const store = loadShop(fixture, url.searchParams)
  const page = pageContext(store, url, state)
  const data = path => json(join(dir, path + '.json'))
  const messages = data('locales/' + (locale === 'en' ? 'en.default' : safeName(locale)))
  const config = defaults(data('config/settings_schema').flatMap(group => group.settings ?? []))
  const saved = data('config/settings_data').current
  const globals = {
    shop: store.shop, content_for_header: '', collections: store.collections, ...page.globals,
    request: { page_type: page.type, locale: { iso_code: locale }, design_mode: designMode ?? store.data.editor ?? false },
    settings: { ...config, ...saved, ...store.data.settings, ...settings },
    routes: {
      root_url: '/', cart_url: '/cart', search_url: '/search', all_products_collection_url: '/collections/all',
      product_recommendations_url: '/recommendations/products', predictive_search_url: '/search/suggest'
    }
  }
  for (const field of ['heading_font', 'body_font']) globals.settings[field] = font(globals.settings[field])
  const engine = new Liquid({
    globals, root: join(dir, 'snippets'), extname: '.liquid', cache: true,
    strictVariables: true, strictFilters: true
  })
  for (const key of Object.keys(engine.filters)) {
    if (!'slice downcase strip_html divided_by remove_first truncatewords at_most escape escape_once sort replace strip_newlines default append split times strip date plus minus first last size map join json'.split(' ').includes(key)) {
      delete engine.filters[key]
    }
  }
  delete engine.tags.layout
  delete engine.tags.block
  const filters = {
    ...colorFilters, ...fontFilters,
    structured_data: resource => JSON.stringify({ "@context": "https://schema.org", "@type": resource.variants ? "Product" : "Article", name: resource.title }),
    preload_tag: (href, ...args) => '<link rel="preload" ' + attributes({ href, ...Object.fromEntries(args) }) + '>',
    default_errors: errors => errors ? escape(errors) : '',
    format_code: value => value.match(/.{1,4}/g).join(' '),
    money_with_currency: cents => filters.money(cents) + ' ' + globals.cart.currency.iso_code,
    asset_url: name => '/assets/' + name,
    stylesheet_tag: url => `<link rel="stylesheet" href="${escape(url)}">`,
    image_url: (image, ...args) => {
      if (!image?.src) throw Error('Expected an image')
      return { ...image, toString() { return image.src }, width: Math.min(image.width, Object.fromEntries(args).width ?? image.width), original: image.width }
    },
    image_tag: (img, ...args) => {
      const { widths, ...attrs } = Object.fromEntries(args)
      if (widths) attrs.srcset = widths.split(',').map(w => img.src + ' ' + w.trim() + 'w').join(', ')
      return '<img ' + attributes({ src: img.src, alt: img.alt, width: img.width,
        height: Math.round(img.width * img.height / img.original), ...attrs }) + '>'
    },
    money: cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: globals.cart.currency.iso_code }).format(cents / 100),
    t: (key, ...args) => {
      const str = key.split('.').reduce((o, k) => o?.[k], messages)
      if (typeof str !== 'string') throw Error('Missing translation: ' + key)
      const values = Object.fromEntries(args)
      return str.replace(/{{\s*(\w+)\s*}}/g, (_, k) => {
        if (!Object.hasOwn(values, k)) throw Error('Missing translation parameter: ' + k)
        return escape(values[k])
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

  engine.registerTag('layout', {
    parse(token) { if (token.args !== 'none') throw Error('Unsupported layout') },
    render() { return '' }
  })
  for (const tag of ['form', 'paginate']) {
    engine.registerTag(tag, {
      parse(token, tokens) {
        this.args = token.args
        const templates = this.templates = []
        engine.parser.parseStream(tokens)
          .on('template', tpl => templates.push(tpl))
          .on('tag:end' + tag, function () { this.stop() })
          .on('end', () => { throw Error('Unclosed ' + tag) })
          .start()
      },
      *render(ctx, emitter) {
        if (tag === 'form') {
          const type = this.args.match(/^'([\w_]+)'/)?.[1]
          const action = { product: '/cart/add', contact: '/contact', new_comment: url.pathname + '/comments', storefront_password: '/password' }[type]
          if (!action) throw Error('Unknown form type ' + type)
          const attrs = { method: 'post', action }
          for (const [, name, value] of this.args.matchAll(/(class|id):\s*('[^']+'|\w+)/g)) {
            attrs[name] = value.startsWith("'") ? value.slice(1, -1) : ctx.getSync([value])
          }
          emitter.write('<form ' + attributes(attrs) + '>')
          ctx.push({ form: { errors: null, name: '', body: '', email: '', author: '', 'posted_successfully?': url.searchParams.has('posted') } })
        } else {
          const [, key, prop, limit] = this.args.match(/^(\w+)(?:\.(\w+))? by (\d+)$/) ?? []
          if (!key) throw Error('Unsupported pagination ' + this.args)
          const resource = ctx.getSync([key])
          const list = prop ? resource[prop] : resource
          const current = Math.max(1, Number(url.searchParams.get('page')) || 1)
          const pages = Math.ceil(list.length / limit)
          const part = list.slice((current - 1) * limit, current * limit)
          const link = n => {
            if (n < 1 || n > pages) return null
            const params = new URLSearchParams(url.search)
            params.delete('section_id')
            params.set('page', n)
            return { url: url.pathname + '?' + params }
          }
          ctx.push({ [key]: prop ? { ...resource, [prop]: part } : part,
            paginate: { pages, current_page: current, next: link(current + 1), previous: link(current - 1) } })
        }
        try { yield engine.renderer.renderTemplates(this.templates, ctx, emitter) } finally { ctx.pop() }
        if (tag === 'form') emitter.write('</form>')
      }
    })
  }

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
    if (entry.type === '_announcement') values.message = store.data.announcement ?? null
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
      const m = token.args.match(/^['"]block['"],\s*type:\s*['"]([\w-]+)['"],\s*id:\s*['"]([\w-]+)['"](?:,\s*closest\.product:\s*([\w.]+))?(?:,\s*loading:\s*(\w+))?$/)
      if (!m) throw Error('Unsupported content_for: ' + token.args)
      ;[, this.type, this.id, this.product, this.loading] = m
    },
    render(ctx) {
      const entry = ctx.getSync(['_entry'])
      const parent = { section: ctx.getSync(['section']), closest: ctx.environments.closest ?? {} }
      if (this.product) parent.closest = { product: ctx.getSync(this.product.split('.')) }
      if (this.loading) parent.loading = ctx.getSync([this.loading])
      if (!this.id) {
        return (entry.block_order ?? []).map(id => component('block', id, entry.blocks[id], parent)).join('')
      }
      return component('block', this.id, entry.blocks?.[this.id] ?? { type: this.type }, parent)
    }
  })
  return {
    engine, globals, compose,
    section(id) {
      const documents = ['sections/header-group', 'sections/drawer-group', 'sections/footer-group', 'templates/cart', 'templates/product']
      if (!['gift_card', 'policy', 'recommendations'].includes(page.type)) documents.unshift('templates/' + page.template)
      if (id === 'predictive-search') return component('section', id, { type: id })
      for (const path of documents) {
        const sections = data(path).sections
        if (Object.hasOwn(sections, id)) return component('section', id, sections[id])
      }
      return null
    },
    render() {
      if (page.type === 'gift_card') return engine.renderSync(source('templates/gift_card').template)
      let body
      if (page.type === 'policy') {
        body = '<div class="shopify-policy__container"><div class="shopify-policy__title"><h1>Delivery policy</h1></div><div class="shopify-policy__body"><p>Orders are prepared in the order received.</p><p>Delivery options are shown at checkout.</p></div></div>'
      } else if (page.type === 'recommendations') {
        return this.section(url.searchParams.get('section_id') ?? 'details')
      } else body = compose(data('templates/' + page.template))
      const layout = page.type === 'password' ? 'password' : 'theme'
      return engine.renderSync(source('layout/' + layout).template, { content_for_layout: body })
    },

    tokens(palette = globals.settings.palette) {
      return engine.renderSync(source('snippets/theme-tokens').template, { settings: { ...globals.settings, palette } })
    },
    home(doc = data('templates/index')) {
      return engine.renderSync(source('layout/theme').template, { content_for_layout: compose(doc) })
    }
  }
}
