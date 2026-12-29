import { handleize, loadShop, pageContext } from './shop.mjs'
export { loadShop } from './shop.mjs'
import { font, fontFilters } from './fonts.mjs'
import { handles, installConditions, lookup, operators } from './drops.mjs'
import { Context, Liquid, LookupType, Parser, TokenKind } from 'liquidjs'
import { join } from 'node:path'
import { colorFilters } from './color.mjs'
import { core, read, json, defaults, schema, safeName } from './files.mjs'

// Shopify's left trim stops at the first character of all-whitespace text.
// Respect an earlier -%} that already consumed the text from the other end.
class ThemeParser extends Parser {
  parseTokens(tokens) {
    for (const token of tokens) {
      if (token.kind === TokenKind.HTML && !token.trimLeft && token.trimRight === token.end - token.begin) {
        token.trimRight--
      }
    }
    return super.parseTokens(tokens)
  }
}

// Keep JS arrays for pagination, iteration and filters such as where. Mark
// only the original drop, including paginated views. Its spelling is illustrative.
const dropText = new WeakMap()
class ThemeContext extends Context {
  // Rendered snippets inherit the current render options and limiters.
  spawn(scope) { return new ThemeContext(scope, this.opts, this, this) }
  readProperty(object, key) {
    if (typeof object === 'string' && (key === 'first' || key === 'title')) return null
    const value = super.readProperty(object, key)
    if (Array.isArray(value)) {
      if (key === 'products' && object !== this.globals.recommendations && object.products_count !== undefined) dropText.set(value, 'CollectionProductsDrop')
      if (key === 'results' && object.results_count !== undefined) dropText.set(value, 'SearchResultsDrop')
    }
    return value
  }
}

class ThemeLiquid extends Liquid {
  _render(template, scope, options) {
    const ctx = scope instanceof Context ? scope : new ThemeContext(scope, this.options, options, { liquid: this })
    return super._render(template, ctx, options)
  }
  parse(code, file) { return new ThemeParser(this).parse(code, file) }
  _parsePartialFile(file, sync, current) {
    return new ThemeParser(this).parseFile(file, sync, LookupType.Partials, current)
  }
}

const resourceIndex = {
  page: 'pages', product: 'all_products', link_list: 'linklists', collection: 'collections',
  article: 'articles', blog: 'blogs', metaobject: 'metaobjects'
}
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const attributes = options => Object.entries(options).map(([k, v]) => `${k}="${escape(v)}"`).join(' ')

// Only expose the dialect exercised by the theme. Null denotes a known, empty field.
export function renderer({ dir = core, fixture = 'normal', locale = 'en', settings = {}, designMode, path = '/', state, prefix = '', appBlocks = {} } = {}) {
  const url = new URL(path, 'http://localhost')
  const store = loadShop(fixture, url.searchParams)
  const page = pageContext(store, url, state)
  // Shopify localizes resource links, form actions and pagination as well as routes.
  const localized = path => prefix + path
  if (prefix) {
    const seen = new WeakSet()
    function localize(resource) {
      if (!resource || typeof resource !== 'object' || seen.has(resource)) return
      seen.add(resource)
      for (const [key, value] of Object.entries(resource)) {
        if (['url', 'product_url', 'url_to_remove', 'canonical_url'].includes(key) && typeof value === 'string' && value.startsWith('/')) {
          resource[key] = localized(value)
        } else localize(value)
      }
    }
    localize(store)
    localize(page.globals)
    localize(page.pages)
  }
  const data = path => json(join(dir, path + '.json'))
  const messages = data('locales/' + (locale === 'en' ? 'en.default' : safeName(locale)))
  const config = defaults(data('config/settings_schema').flatMap(group => group.settings ?? []))
  const { current, presets } = data('config/settings_data')
  const saved = typeof current === 'string' ? presets[current] : current
  const { blog, article } = page.globals
  const menus = store.data.missingMenu ? {} : { 'main-menu': store.menu, shop: store.menu }
  const metaobjects = handles({})
  const globals = {
    localization: {
      available_countries: store.countries, available_languages: store.languages,
      country: store.countries.find(c => c.iso_code === state?.country) ?? store.countries[0],
      language: store.languages.find(l => l.iso_code === locale) ?? store.languages[0]
    },
    additional_checkout_buttons: false, content_for_additional_checkout_buttons: '',
    shop: { ...store.shop, metaobjects }, content_for_header: '', collections: handles(store.collections), ...page.globals,
    linklists: handles(menus), blogs: handles({ journal: blog }), articles: handles({ 'journal/morning': article }),
    pages: handles(page.pages),
    all_products: handles(Object.fromEntries(store.products.map(item => [item.handle, item]))),
    metaobjects,
    template: { name: page.type, suffix: page.template.split('.')[1] ?? null },
    current_page: Math.max(1, Number(url.searchParams.get('page')) || 1),
    request: { path: localized(url.pathname), origin: url.origin, page_type: page.type, locale: { iso_code: locale }, design_mode: designMode ?? store.data.editor ?? false },
    settings: { ...config, ...saved, ...store.data.settings, ...settings },
    routes: {
      cart_add_url: '/cart/add', cart_change_url: '/cart/change', cart_update_url: '/cart/update',
      account_url: '/account', root_url: '/', cart_url: '/cart', search_url: '/search', all_products_collection_url: '/collections/all', collections_url: '/collections',
      product_recommendations_url: '/recommendations/products', predictive_search_url: '/search/suggest'
    }
  }
  for (const key of Object.keys(globals.routes)) globals.routes[key] = localized(globals.routes[key])
  globals.routes.root_url = prefix || '/'
  for (const field of ['heading_font', 'body_font']) globals.settings[field] = font(globals.settings[field])
  const engine = new ThemeLiquid({
    globals, root: join(dir, 'snippets'), extname: '.liquid', cache: true,
    strictVariables: true, strictFilters: true, operators
  })
  installConditions(engine)
  for (const key of Object.keys(engine.filters)) {
    if (!'replace_first url_encode prepend where slice upcase round floor newline_to_br downcase strip_html divided_by remove_first truncatewords at_most escape escape_once sort reverse replace strip_newlines default append split times strip date plus minus first last size map join json'.split(' ').includes(key)) {
      delete engine.filters[key]
    }
  }
  delete engine.tags.layout
  delete engine.tags.block
  const { slice, first } = engine.filters
  const rawDate = engine.filters.date
  const filters = {
    handleize,
    slice(value, ...args) { return slice.call(this, dropText.get(value) ?? value, ...args) },
    first(value) { return typeof value === 'string' ? null : first.call(this, value) },
    date(value, format, ...args) {
      // A bare calendar date belongs to the shop day. JS otherwise parses it as UTC.
      if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) value += 'T00:00:00'
      if (!Array.isArray(format)) return rawDate.call(this, value, format, ...args)
      const [option, id] = format
      const pattern = messages.date_formats?.[id]
      if (option !== 'format' || !pattern) throw Error('Unknown date format ' + id)
      const month = Number(rawDate.call(this, value, '%m'))
      const label = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, month - 1))
      return rawDate.call(this, value, pattern.replace('%B', label))
    },
    ...colorFilters, ...fontFilters,
    // Local stand-ins for Shopify-hosted controls and players.
    item_count_for_variant: (cart, id) => cart.items.reduce((sum, row) => sum + (row.variant_id === id ? row.quantity : 0), 0),
    payment_terms: form => '<shopify-payment-terms data-variant="' + form.variant.id + '"></shopify-payment-terms>',
    payment_button: () => {
      // Illustrate the exposed unbranded controls only. No payment or order is created.
      const [buy, more] = {
        en: ['Buy it now', 'More payment options'], 'zh-CN': ['立即购买', '更多支付方式'],
        fr: ['Acheter maintenant', 'Autres moyens de paiement'], de: ['Jetzt kaufen', 'Weitere Zahlungsmethoden'],
        es: ['Comprar ahora', 'Más opciones de pago'], ja: ['今すぐ購入', 'その他のお支払い方法']
      }[locale]
      return '<div class="shopify-payment-button"><shopify-accelerated-checkout>' +
        '<button type="button" class="shopify-payment-button__button shopify-payment-button__button--unbranded">' + buy + '</button>' +
        '</shopify-accelerated-checkout><button type="button" class="shopify-payment-button__more-options">' + more + '</button></div>'
    },
    login_button: () => '<button type="button" data-follow>Follow on Shop</button>',
    payment_type_svg_tag: type => '<svg width="58" height="32" viewBox="0 0 58 32" role="img"><title>' +
      escape(type) + '</title><text x="3" y="21" font-size="13" fill="currentColor">' + escape(type) + '</text></svg>',
    unit_price_with_measurement: (value, m) => filters.money(value) + '/' + (m.reference_value === 1 ? '' : m.reference_value) + m.reference_unit,
    video_tag: item => '<video controls playsinline preload="none" src="/images/studio.webm" poster="' + escape(item.preview_image.src) + '"></video>',
    external_video_tag: item => '<iframe title="' + escape(item.alt) + '" srcdoc="Video preview"></iframe>',
    model_viewer_tag: item => '<model-viewer poster="' + escape(item.preview_image.src) + '"><img alt="" src="' +
      escape(item.preview_image.src) + '"></model-viewer>',
    structured_data: resource => JSON.stringify({ "@context": "https://schema.org", "@type": resource.variants ? "Product" : "Article", name: resource.title }),
    preload_tag: (href, ...args) => '<link rel="preload" ' + attributes({ href, ...Object.fromEntries(args) }) + '>',
    default_errors: errors => errors ? escape(errors) : '',
    format_code: value => value.match(/.{1,4}/g).join(' '),
    money_with_currency: cents => filters.money(cents) + ' ' + globals.cart.currency.iso_code,
    shopify_asset_url: name => '/provider/' + name,
    asset_url: name => '/assets/' + name,
    stylesheet_tag: url => `<link rel="stylesheet" href="${escape(url)}">`,
    image_url: (image, ...args) => {
      if (!image?.src) throw Error('Expected an image')
      return { ...image, toString() { return image.src }, width: Math.min(image.width, Object.fromEntries(args).width ?? image.width), original: image.width }
    },
    image_tag: (img, ...args) => {
      const { widths, ...attrs } = Object.fromEntries(args)
      // Shopify's image_tag applies image.presentation.focal_point automatically.
      if (img.presentation?.focal_point) attrs.style = 'object-position: ' + img.presentation.focal_point + ';'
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
          const action = { customer: '/contact', localization: '/localization', product: '/cart/add', contact: '/contact', new_comment: url.pathname + '/comments', storefront_password: '/password' }[type]
          if (!action) throw Error('Unknown form type ' + type)
          const attrs = { method: 'post', action: localized(action) }
          for (const [, name, value] of this.args.matchAll(/(class|id|aria-label):\s*('[^']+'|\w+)/g)) {
            attrs[name] = value.startsWith("'") ? value.slice(1, -1) : ctx.getSync([value])
          }
          if (type === 'product') attrs.enctype = 'multipart/form-data'
          emitter.write('<form ' + attributes(attrs) + '>')
          emitter.write('<input type="hidden" name="form_type" value="' + type + '">')
          const newsletter = type === 'customer'
          const errors = newsletter && url.searchParams.has('signup_error') ? 'Check your email address' : null
          ctx.push({ form: { variant: type === 'product' ? ctx.getSync(['variant']) : null, errors, message: '', send_on: '', name: '', body: '', email: '', author: '', 'posted_successfully?': url.searchParams.has(newsletter ? 'subscribed' : 'posted'),
            ...(type === 'new_comment' ? state?.comment : null), ...state?.forms?.[type] } })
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
            return { url: localized(url.pathname) + '?' + params }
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
  function component(kind, id, entry, parent = {}, index = null) {
    if (entry.disabled) return ''
    if (kind === 'block' && entry.type.startsWith('shopify://apps/')) {
      const renderApp = appBlocks[entry.type]
      if (!renderApp) throw Error('Missing preview stub for app block ' + entry.type)
      return renderApp({ id, settings: entry.settings, section: parent.section, cart: globals.cart })
    }
    const { template, fields } = source(kind + 's/' + safeName(entry.type))
    const values = defaults(fields)
    if (entry.type === 'shortcuts') values.destinations = { links: entry.settings?.link_style === 'pills' ? store.data.occasions ?? [] : [] }
    if (entry.type === '_announcement') values.message = store.data.announcement ?? null
    if (entry.type === 'hero') values.image = store.image
    if (entry.type === 'collection' && store.data.navigation) values.show_collection_image = true
    Object.assign(values, entry.settings)
    for (const field of fields) {
      if (typeof values[field.id] === 'string' && values[field.id].startsWith('t:setup.')) {
        const language = locale === 'zh-CN' ? 'zh-CN' : 'en.default'
        values[field.id] = data('locales/' + language + '.schema').setup[values[field.id].slice(8)]
      }
      // Support simple title expressions without running arbitrary input as a theme template.
      if (field.type === 'liquid' && values[field.id]) {
        const output = values[field.id].replace(/{{\s*(page|article|collection|blog|product)\.title\s*(\|\s*escape)?\s*}}/g,
          (_, key, escaped) => {
            const title = key === page.type || (key === 'blog' && page.type === 'article') ? globals[key]?.title ?? '' : ''
            return escaped ? escape(title) : title
          })
        if (/{[{%]/.test(output)) throw Error('Unsupported custom Liquid in preview')
        values[field.id] = output
      }
      if (field.type === 'video_url' && typeof values[field.id] === 'string') {
        const url = new URL(values[field.id])
        const host = url.hostname.replace(/^(www|player)\./, '')
        if (!['vimeo.com', 'youtube.com', 'youtu.be'].includes(host)) throw Error('Unsupported video host')
        const type = host === 'vimeo.com' ? 'vimeo' : 'youtube'
        const id = url.searchParams.get('v') ?? url.pathname.split('/').pop()
        values[field.id] = { type, id, toString: () => url.href }
      }
      if (field.type === 'collection_list' && Array.isArray(values[field.id])) {
        values[field.id] = values[field.id].map(handle => lookup(globals.collections, handle))
      }
      const index = resourceIndex[field.type]
      if (index && typeof values[field.id] === 'string') {
        values[field.id] = lookup(globals[index], values[field.id])
      }
      if (typeof values[field.id] === 'string' && ['image_picker', 'video'].includes(field.type)) {
        const image = values[field.id] === 'studio' ? store.image : store.products.find(item => item.handle === values[field.id])?.featured_image
        values[field.id] = image && field.type === 'video' ? { preview_image: image, alt: image.alt } : image ?? null
      }
    }
    const resource = { id, settings: values, index }
    if (kind === 'block') resource.shopify_attributes = globals.request.design_mode
      ? attributes({ 'data-shopify-editor-block': JSON.stringify({ id, type: entry.type }) }) : ''
    const context = { ...parent, [kind]: resource, _entry: entry }
    const body = engine.renderSync(template, context).trim()
    return kind === 'section' ? `<div id="shopify-section-${escape(id)}" class="shopify-section">${body}</div>` : body
  }
  function compose(doc) {
    return doc.order.map((id, i) => component('section', id, doc.sections[id], {}, i + 1)).join('\n')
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
      const dynamic = token.args.match(/^['"]blocks['"](?:,\s*closest\.product:\s*([\w.]+))?$/)
      if (dynamic) { this.product = dynamic[1]; return }
      const m = token.args.match(/^['"]block['"],\s*type:\s*['"]([\w-]+)['"],\s*id:\s*['"]([\w-]+)['"](?:,\s*closest\.product:\s*([\w.]+))?(?:,\s*loading:\s*(\w+))?(?:,\s*(fallback|earlier|single):\s*([\w.]+))?(?:,\s*column:\s*'(primary|secondary|tertiary)')?$/)
      if (!m) throw Error('Unsupported content_for: ' + token.args)
      ;[, this.type, this.id, this.product, this.loading, this.param, this.source, this.column] = m
    },
    render(ctx) {
      const entry = ctx.getSync(['_entry'])
      const parent = { section: ctx.getSync(['section']), closest: ctx.environments.closest ?? { product: globals.product } }
      if (this.product) parent.closest = { product: ctx.getSync(this.product.split('.')) }
      if (this.type === '_footer-menu') {
        parent.column = this.column
        parent.fallback = null
        parent.earlier = ''
        if (this.param) parent[this.param] = ctx.getSync(this.source.split('.'))
      }
      if (this.type === '_product-card') parent.single = this.param === 'single' && ctx.getSync(this.source.split('.'))
      if (this.loading) parent.loading = ctx.getSync([this.loading])
      if (!this.id) {
        return (entry.block_order ?? []).map(id => component('block', id, entry.blocks[id], parent)).join('')
      }
      return component('block', this.id, entry.blocks?.[this.id] ?? { type: this.type }, parent)
    }
  })
  return {
    engine, globals, compose,
    document() {
      const doc = data('templates/' + page.template)
      if (page.type === 'product' && store.data.productBlocks) {
        const purchase = Object.values(doc.sections).find(section => section.type === 'product')
        Object.assign(purchase.blocks, structuredClone(store.data.productBlocks))
        purchase.block_order = [...(purchase.block_order ?? []), ...Object.keys(store.data.productBlocks)]
      }
      if (page.type === 'product' && store.data.showcase) {
        const blocks = store.data.showcase
        doc.sections.showcase = { type: 'content', blocks, block_order: Object.keys(blocks) }
        doc.order.push('showcase')
      }
      // Editorial examples and campaign evidence belong only to the mock shop.
      if (page.template === 'page.campaign' && store.data.campaign) {
        const { showcase, campaign } = store.data
        const populate = entry => {
          const example = showcase[entry.type]
          if (example) {
            Object.assign(entry.settings, example.settings)
            if (example.blocks) {
              entry.blocks = example.blocks
              entry.block_order = example.block_order
            }
          } else for (const block of Object.values(entry.blocks ?? {})) populate(block)
        }
        for (const section of Object.values(doc.sections)) populate(section)
        Object.assign(doc.sections.voices.blocks.voices.blocks.second.settings, campaign.second)
      }
      return doc
    },
    section(id) {
      if (page.template === 'page.campaign') {
        const entry = this.document().sections[id]
        if (entry) return component('section', id, entry)
      }
      if (id === 'showcase' && store.data.showcase) return component('section', id, this.document().sections.showcase)
      const documents = ['sections/header-group', 'sections/drawer-group', 'sections/footer-group', 'templates/cart', 'templates/product']
      if (!['gift_card', 'policy', 'recommendations'].includes(page.type)) documents.unshift('templates/' + page.template)
      if (id === 'featured-product') return component('section', id, { type: id })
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
        return this.section(url.searchParams.get('section_id') ?? 'related')
      } else body = compose(this.document())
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
