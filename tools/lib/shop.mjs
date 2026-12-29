import { join } from 'node:path'
import { root, json, safeName } from './files.mjs'

// Fixture-only commerce model. Never packaged with a theme.
const fixture = name => json(join(root, 'fixtures', safeName(name) + '.json'))
const sample = fixture('buying')
const formats = { mug1: [400, 400], lamp1: [399, 532], speaker1: [600, 400], clock1: [400, 400] }

function productFor(item, index, data, params, items) {
  const p = { ...item, ...data.updates?.[item.handle] }
  const id = index + 1
  const images = []
  if (p.featured_image && !data.noImages) {
    const other = items.find(entry => entry.handle === item.handle.replace(/1$/, '2'))
    for (const photo of [p.featured_image, other?.featured_image]) {
      if (!photo || images.some(entry => entry.src === '/' + photo.src)) continue
      images.push({ ...photo, src: '/' + photo.src, id: id * 10 + images.length })
    }
    if (data.mixed && formats[item.handle]) {
      const [width, height] = formats[item.handle]
      Object.assign(images[0], { width, height, src: '/images/' + item.handle + '-studio.' + (item.handle === 'clock1' ? 'svg' : 'jpg') })
    }
  }
  if (data.media && index === 0) {
    for (const entry of items) {
      const photo = entry.featured_image
      if (!photo || images.some(image => image.src === '/' + photo.src)) continue
      images.push({ ...photo, src: '/' + photo.src, id: 1000 + images.length })
      if (images.length === 12) break
    }
  }
  for (const image of images) image.aspect_ratio = image.width / image.height
  const media = images.map(photo => ({ ...photo, media_type: 'image', preview_image: photo }))
  if (data.media && index === 0) {
    for (const [i, type] of ['video', 'external_video', 'model'].entries()) {
      media.push({ media_type: type, id: 2000 + i, preview_image: images[i], alt: p.title })
    }
  }
  const custom = Object.fromEntries(['campaign', 'specifications', 'box_contents', 'origin_proof', 'live_viewers',
    'viewers_updated_at', 'rating_histogram'].map(key => [key, { value: null }]))
  const plan = p.plan ?? data.plan
  const options = (index === 0 && data.products.length > 1) || p.colors?.length > 1
  const variants = []
  const colors = options ? [...(p.colors ?? sample.colors)] : ['Default Title']
  if (options && data.values) {
    while (colors.length < data.values) colors.push('Finish ' + (colors.length + 1))
  } else if (options && data.swatches) colors.push('Mint', 'Sun', 'Berry')
  for (const [i, color] of colors.entries()) {
    for (const size of data.multi && options ? sample.sizes : [null]) {
      const price = p.price + (p.compare_at_price ? 0 : i * 200)
      const available = p.available && i !== 2 && (!options || !data.lastVariant || i === 1)
      const unit = data.unit ? { unit_price: Math.round(price / 4),
        unit_price_measurement: { reference_value: 100, reference_unit: 'ml' } }
        : { unit_price: null, unit_price_measurement: null }
      variants.push({
        metafields: { custom: structuredClone(custom) }, ...unit, requires_selling_plan: plan === 'required', requires_shipping: !data.gift,
        featured_media: media[i % 2] ?? media[0] ?? null,
        store_availabilities: data.pickup ? [
          { pick_up_enabled: true, available: i === 0, pick_up_time: 'Ready in 2 hours', location: { name: 'Studio North' } },
          { pick_up_enabled: false, available: true, pick_up_time: '', location: { name: 'Warehouse' } }
        ] : [],
        sku: data.identifiers ? color : null, id: id * 100 + variants.length + 1, price, available, compare_at_price: p.compare_at_price ?? null,
        title: [color, size].filter(Boolean).join(' / '), options: [color, size].filter(Boolean),
        inventory_quantity: available ? 12 : 0, inventory_management: 'shopify', inventory_policy: 'deny',
        quantity_rule: data.quantityRule ?? { min: 1, increment: 1, max: null }, featured_image: images[i % 2] ?? images[0] ?? null,
        selling_plan_allocations: plan ? [
          { price: price - 200, unit_price: data.unit ? Math.round((price - 200) / 4) : null, price_adjustments: [], selling_plan: { id: 801, name: sample.plan, description: '', options: [] } },
          ...data.multiplePlans && i === 0 ? [{ price: price - 400, unit_price: data.unit ? Math.round((price - 400) / 4) : null, price_adjustments: [{ price: price - 400 }, { price }],
            selling_plan: { id: 802, name: 'Every 60 days', description: 'Cancel before the next delivery.', options: [] } }] : []
        ] : [],
        quantity_price_breaks: data.tiers ? [{ minimum_quantity: 3, price: price - 300 }, { minimum_quantity: 6, price: price - 500 }] : []
      })
    }
  }
  if (p.campaign) {
    const fields = ['code', 'terms', 'benefit', 'market', 'starts_at', 'ends_at', 'time_zone', 'campaign_id']
    custom.campaign.value = Object.fromEntries(fields.map(key => [key, { value: p.campaign[key] ?? null }]))
  }
  const fields = record => Object.fromEntries(Object.entries(record).map(([key, value]) => [key, { value }]))
  if (p.specifications) custom.specifications.value = p.specifications.map(fields)
  if (options && data.facts) {
    const facts = data.facts
    Object.assign(custom, fields({
      ...facts, viewers_updated_at: new Date(Date.now() - 30000).toISOString(),
      origin_proof: fields(facts.origin_proof), specifications: facts.specifications.map(fields)
    }))
    variants[0].inventory_quantity = 3
    variants[1].metafields.custom.box_contents.value = 'One mug and a coaster'
  }
  const groups = options ? [colors, ...(data.multi ? [sample.sizes] : [])] : []
  if (options && data.missingPair) variants.splice(3, 1)
  const ids = params.get('option_values')?.split(',')
  const selected = ids && options ? groups.map((group, i) => group[Number(ids[i]) - i * 10 - 1]) : null
  const chosen = selected ? variants.find(v => v.options.every((value, i) => selected[i] === value)) ?? null :
    variants.find(v => v.id === Number(params.get('variant'))) ?? variants.find(v => v.available) ?? variants[0]
  const values = selected ?? chosen.options
  const rating = p.rating ?? (data.evidence && options ? 4.8 : null)
  return {
    object_type: 'product', vendor: data.identifiers ? 'Ceramics' : null, id, title: data.title ?? p.title, url: '/products/' + p.handle, handle: p.handle,
    media, featured_media: media[0] ?? null, variants_count: variants.length, 'gift_card?': Boolean(data.gift), price_max: variants.at(-1).price,
    images, featured_image: images[0] ?? null, price: p.price, price_varies: options && !p.compare_at_price,
    compare_at_price: p.compare_at_price ?? null, compare_at_price_varies: false,
    description: p.description ?? (data.brief ? '' : options ? sample.details + (data.evidence ? sample.wide : '') : sample.story),
    available: p.available, has_only_default_variant: !options, variants, selected_variant: ids || params.has('variant') ? chosen : null, selected_or_first_available_variant: chosen,
    requires_selling_plan: plan === 'required',
    options_with_values: groups.map((group, n) => ({
      name: n ? "Size" : "Colour", selected_value: values[n], position: n + 1,
      values: group.map((name, i) => ({
        swatch: data.swatches && n === 0 ? {
          color: ['#294d81', null, '#d3bda2', '#92c2b7', '#edbe46', '#923548'][i],
          image: i === 1 ? images[1] : null
        } : null,
        product_url: data.missingPair && !n && i === 2 ? '/products/lamp1' : null, id: n * 10 + i + 1, name, selected: values[n] === name,
        variant: variants.find(v => v.options.every((x, j) => x === (n === j ? name : values[j]))) ?? null
      }))
    })),
    metafields: {
      reviews: { rating: { value: rating ? { rating, scale_max: 5 } : null }, rating_count: { value: p.reviews ?? (rating ? 42 : null) } },
      custom: { ...custom, requires_customization: { value: Boolean(p.customize ?? data.customize) }, key_spec: { 'list?': Array.isArray(p.key_spec), value: p.key_spec ?? (data.evidence && options ? '320 ml' : null) } }
    }
  }
}

export function loadShop(name = 'normal', params = new URLSearchParams()) {
  const changes = fixture(name)
  const data = changes.extends ? { ...fixture(changes.extends), ...changes } : changes
  const items = data.products.slice(0, data.limit)
  if (data.cutouts) {
    for (const { featured_image: image } of items) {
      if (image) image.src = image.src.replace('.svg', '-cutout.svg')
    }
  }
  const products = Array.from({ length: data.repeat ?? 1 }, (_, rep) =>
    items.map((item, i) => {
      const product = productFor(item, rep * items.length + i, data, params, items)
      if (rep) {
        product.handle += '-' + rep
        product.url = '/products/' + product.handle
      }
      return product
    })).flat()
  const collections = []
  const links = []
  for (const title of ['All', ...data.collections]) {
    const handle = title.toLowerCase()
    const url = '/collections/' + handle
    const list = handle === 'all' ? products : products.filter((_, i) => items[i % items.length].category === title)
    const group = { published_at: new Date(Date.UTC(2025, 0, collections.length + 1)).toISOString(), featured_image: list[0]?.featured_image ?? null, title, url, handle, products: list, all_products_count: list.length, products_count: list.length, image: data.navigation ? list[0]?.featured_image ?? null : null,
      description: data.collection_description ?? '<p>Useful objects and simple forms for the kitchen, the desk and the spaces in between.</p>' }
    collections[handle] = group
    if (handle !== 'all') {
      collections.push(group)
      if (list.length) links.push({ type: 'collection_link', object: group, title: data.menu ? title + ' and everyday accessories' : title, url, links: [] })
    }
  }
  if (data.menu) links.push({ type: 'blog_link', object: null, title: 'The journal', url: '/blogs/journal',
    links: [{ title: 'A quieter morning', url: '/blogs/journal/morning', links: [] }] })
  if (data.navigation) {
    links[0].links = [{ title: 'Tableware', url: links[0].url, links: [
      { title: products[0].title, url: products[0].url, links: [] }
    ] }]
    links[1].links = [{ title: 'Table lamps', url: products[1].url, links: [] }]
  }
  const countries = [{ iso_code: 'US', name: 'United States', currency: { iso_code: 'USD' } }]
  const languages = [{ iso_code: 'en', endonym_name: 'English' }]
  if (data.international) {
    countries.push({ iso_code: 'FR', name: 'France', currency: { iso_code: 'EUR' } })
    languages.push({ iso_code: 'fr', endonym_name: 'Français' }, { iso_code: 'ja', endonym_name: '日本語' })
  }
  const policy = data.policy || data.menu ? { title: 'Delivery policy', url: '/policies/shipping-policy' } : null
  return { data, products, collections, menu: { links, title: 'Shop', handle: 'main-menu' }, countries, languages,
    shop: { features: { 'follow_on_shop?': false }, brand: { logo: null }, name: data.name, description: null, url: '/', currency: 'USD', password_message: null,
      policies: policy ? [policy] : [], shipping_policy: policy, refund_policy: null, customer_accounts_enabled: Boolean(data.navigation),
      enabled_payment_types: data.international ? ['visa', 'master'] : [] },
    image: data.hero && products.length && !data.noImages ? { ...data.hero, src: '/' + data.hero.src } : null }
}

export function basket(store, state) {
  const data = store.data
  const lines = state?.lines ?? data.cart ?? []
  const items = lines.map(({ id, quantity, selling_plan, properties, key }, index) => {
    const product = store.products.find(p => p.variants.some(v => v.id === id))
    const variant = product.variants.find(v => v.id === id)
    const plan = variant.selling_plan_allocations.find(a => a.selling_plan.id === selling_plan)
    const eligible = lines.reduce((sum, row) => sum + (row.id === id && !row.selling_plan ? row.quantity : 0), 0)
    const tier = variant.quantity_price_breaks.filter(t => t.minimum_quantity <= eligible).at(-1)
    const original = (plan?.price ?? tier?.price ?? variant.price) * quantity
    const discount = data.discounts && id === 101 ? 400 : 0
    return {
      key: key ?? (id + ':' + (selling_plan ?? 0)), quantity, id, variant, product, product_id: product.id,
      image: variant.featured_image, url: product.url + '?variant=' + id, url_to_remove: '/cart/change?line=' + (index + 1) + '&quantity=0',
      variant_id: id, final_price: Math.round((original - discount) / quantity),
      options_with_values: product.options_with_values.map(({ name }, i) => ({ name, value: variant.options[i] })),
      original_line_price: original, final_line_price: original - discount,
      line_level_discount_allocations: discount ? [{ amount: discount, discount_application: { title: 'Studio pair' } }] : [],
      selling_plan_allocation: plan ?? null, properties: Object.entries(properties ?? {}),
      unit_price: variant.unit_price, unit_price_measurement: variant.unit_price_measurement
    }
  })
  const subtotal = items.reduce((sum, item) => sum + item.final_line_price, 0)
  const savings = data.discounts && subtotal ? Math.min(500, subtotal) : 0
  return {
    items, requires_shipping: items.some(item => item.variant.requires_shipping), item_count: items.reduce((sum, line) => sum + line.quantity, 0),
    taxes_included: Boolean(data.unit), duties_included: Boolean(data.international),
    note: state?.note ?? '', total_price: subtotal - savings, currency: { iso_code: state?.currency ?? data.currency ?? 'USD' },
    cart_level_discount_applications: savings ? [{ title: 'Workshop credit', total_allocated_amount: savings }] : []
  }
}

function listing(products, url) {
  const params = url.searchParams
  const min = 'filter.v.price.gte'
  const max = 'filter.v.price.lte'
  const color = 'filter.p.m.custom.category'
  const clean = (...keys) => {
    const query = new URLSearchParams(params)
    for (const key of ['page', 'section_id', ...keys]) query.delete(key)
    return url.pathname + '?' + query
  }
  const choices = ['Kitchen', 'Living'].map((name, i) => ({
    swatch: null, image: null, label: name, value: name, param_name: color, count: products.filter(p => p.id % 2 === i).length,
    active: params.getAll(color).includes(name),
    url_to_remove: clean(color) + params.getAll(color).filter(value => value !== name)
      .map(value => '&' + color + '=' + encodeURIComponent(value)).join('')
  }))
  const active = choices.filter(c => c.active)
  const results = products.filter(p => (!active.length || choices[p.id % 2].active) &&
    p.price >= Number(params.get(min)) * 100 && (!params.get(max) || p.price <= Number(params.get(max)) * 100))
  const sort = params.get('sort_by')
  if (sort === 'price-ascending') results.sort((a, b) => a.price - b.price)
  return {
    results, products_count: results.length, products: results, default_sort_by: 'manual', sort_by: sort,
    sort_options: [{ value: 'manual', name: 'Featured' }, { value: 'price-ascending', name: 'Price, low to high' }],
    filters: [
      { type: 'list', label: 'Category', values: choices, active_values: active },
      { type: 'price_range', label: 'Price', active_values: [], url_to_remove: clean(min, max),
        min_value: { param_name: min, value: params.get(min) ? Number(params.get(min)) * 100 : null },
        max_value: { param_name: max, value: params.get(max) ? Number(params.get(max)) * 100 : null } }
    ]
  }
}

export function handleize(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
}

export function pageContext(store, url, state) {
  const { products, collections, image } = store
  const [, route, handle, slug, nested] = url.pathname.split('/')
  const within = route === 'collections' && slug === 'products' && nested
  const path = within ? 'products' : route
  const params = url.searchParams
  const product = path === 'products' ? products.find(p => p.handle === (within || handle)) ?? null : null
  const collection = route === 'collections' && handle ? collections[handle] : null
  if (product) {
    // Avoid circular product → collection → product references in JSON output.
    product.collections = collections.filter(group => group.products.includes(product))
      .map(({ products, ...group }) => ({ ...group, products: [{ featured_image: products[0].featured_image }] }))
  }
  const article = { tags: ['Morning rituals', 'Home & table'], metafields: { custom: { featured_collection: null } }, author: 'Editorial team', published_at: '2025-06-12', created_at: '2025-05-10', title: 'A quieter morning', url: '/blogs/journal/morning', image, content: sample.story,
    excerpt_or_content: sample.story, comments: [{ author: 'Alex', content: '<p>A lovely way to start the day.</p>' }] }
  const blog = { title: 'Journal', previous_article: null, next_article: null, articles_count: products.length ? 2 : 0, url: '/blogs/journal', 'comments_enabled?': true, 'moderated?': false,
    articles: products.length ? [article, { ...article, tags: ['Home & table'], url: '/blogs/journal/table', title: 'Setting the table', image: null }] : [] }
  blog.all_tags = [...new Set(blog.articles.flatMap(post => post.tags))]
  const tags = path === 'blogs' && slug === 'tagged' && nested
    ? nested.split('+').map(value => blog.all_tags.find(tag => handleize(tag) === value) ?? value) : []
  if (tags.length) blog.articles = blog.articles.filter(post => tags.every(tag => post.tags.includes(tag)))
  const pages = {
    contact: { title: 'Contact', content: '<p>Send us a question about your order.</p>' },
    about: { title: 'Our studio', content: '<h1>Our studio</h1>' + sample.story + sample.wide },
    sizing: { title: 'Sizing', content: '<p>Measure across the rim.</p>' }
  }
  for (const [key, item] of Object.entries(pages)) item.url = '/pages/' + key
  const page = { ...(Object.hasOwn(pages, handle) ? pages[handle] : pages.about) }
  const terms = params.get('q') ?? ''
  const matches = products.filter(p => p.title.toLowerCase().includes(terms.toLowerCase()))
  const limit = Math.min(10, Math.max(1, Number(params.get('limit')) || 4))
  const intent = params.get('intent') ?? 'related'
  const recs = products.slice(intent === 'complementary' ? 6 : 0).filter(p => p.id !== Number(params.get('product_id'))).slice(0, limit)
  const type = ({
    '': 'index', 'index.html': 'index', cart: 'cart', products: product ? 'product' : '404',
    search: 'search', collections: !handle ? 'list-collections' : collection ? 'collection' : '404',
    pages: 'page', blogs: slug && slug !== 'tagged' ? 'article' : 'blog', password: 'password', policies: 'policy',
    gift_card: 'gift_card', 'gift-cards': 'gift_card', recommendations: 'recommendations'
  })[path] ?? '404'
  const globals = {
    product, page, blog, article, cart: basket(store, state),
    current_tags: tags.length ? tags : null,
    collection: collection ? { ...collection, ...listing(collection.products, url) } : null,
    search: { results_count: listing(matches, url).results.length, performed: Boolean(terms), terms, ...listing(matches, url) },
    predictive_search: { results_count: listing(matches, url).results.length, performed: handle === 'suggest', resources: { products: matches.slice(0, 5), queries: [], collections: [], articles: [], pages: [] } },
    recommendations: { intent, 'performed?': path === 'recommendations', products_count: recs.length, products: recs },
    gift_card: { qr_identifier: 'sample-issued-card', pass_url: null, enabled: true, expired: Boolean(store.data.expired), expires_on: '2028-05-01', balance: 7500, code: 'SAMPLE0000000000' },
    page_title: product?.title ?? collection?.title ?? ({ article, blog, page })[type]?.title ?? store.shop.name,
    page_image: product?.featured_image ?? image, page_description: null, canonical_url: url.pathname
  }
  let template = type
  if (type === 'product' && ['launch', 'bundle'].includes(params.get('view'))) template += '.' + params.get('view')
  if (type === 'page' && handle === 'campaign') {
    template = 'page.campaign'
    page.title = store.data.campaign?.title ?? page.title
    globals.page_title = page.title
  }
  if (type === 'page' && handle === 'contact') template = 'page.contact'
  if (['page', 'collection'].includes(type) && params.get('view') === 'guide') template = type + '.guide'
  if (type === 'article' && params.get('view') === 'shop') template = 'article.shop'
  if (type === 'page' && ['faq', 'about'].includes(params.get('view'))) template = 'page.' + params.get('view')
  return { globals, template, type, pages }
}
