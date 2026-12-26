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
  const options = index === 0 && data.products.length > 1
  const variants = []
  const colors = options ? sample.colors : ['Default Title']
  for (const [i, color] of colors.entries()) {
    for (const size of data.multi && options ? sample.sizes : [null]) {
      const price = p.price + (p.compare_at_price ? 0 : i * 200)
      const available = p.available && i !== 2
      variants.push({
        id: id * 100 + variants.length + 1, price, available, compare_at_price: p.compare_at_price ?? null,
        title: [color, size].filter(Boolean).join(' / '), options: [color, size].filter(Boolean),
        inventory_quantity: available ? 12 : 0, inventory_management: 'shopify', inventory_policy: 'deny',
        quantity_rule: { min: 1, increment: 1, max: null }, featured_image: images[i % 2] ?? images[0] ?? null,
        selling_plan_allocations: data.plan ? [{ price: price - 200, selling_plan: { id: 801, name: sample.plan } }] : [],
        quantity_price_breaks: data.tiers ? [{ minimum_quantity: 3, price: price - 300 }, { minimum_quantity: 6, price: price - 500 }] : []
      })
    }
  }
  const chosen = variants.find(v => v.id === Number(params.get('variant'))) ?? variants[0]
  const groups = options ? [colors, ...(data.multi ? [sample.sizes] : [])] : []
  const rating = p.rating ?? (data.evidence && options ? 4.8 : null)
  return {
    object_type: 'product', id, title: data.title ?? p.title, url: '/products/' + p.handle, handle: p.handle,
    images, featured_image: images[0] ?? null, price: p.price, price_varies: options && !p.compare_at_price,
    compare_at_price: p.compare_at_price ?? null, compare_at_price_varies: false,
    description: options ? sample.details + (data.evidence ? sample.wide : '') : sample.story,
    available: p.available, has_only_default_variant: !options, variants, selected_or_first_available_variant: chosen,
    requires_selling_plan: data.plan === 'required',
    options_with_values: groups.map((group, n) => ({
      name: n ? 'Size' : 'Colour', position: n + 1,
      values: group.map((name, i) => ({
        id: n * 10 + i + 1, name, selected: chosen.options[n] === name,
        variant: variants.find(v => v.options.every((x, j) => x === (n === j ? name : chosen.options[j]))) ?? null
      }))
    })),
    metafields: {
      reviews: { rating: { value: rating ? { rating, scale_max: 5 } : null }, rating_count: { value: p.reviews ?? (rating ? 42 : null) } },
      custom: { key_spec: { value: data.evidence && options ? '320 ml' : null } }
    }
  }
}

export function loadShop(name = 'normal', params = new URLSearchParams()) {
  const changes = fixture(name)
  const data = changes.extends ? { ...fixture(changes.extends), ...changes } : changes
  const items = data.products.slice(0, data.limit)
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
    const group = { title, url, handle, products: list, products_count: list.length, image: null,
      description: '<p>Useful objects and simple forms for the kitchen, the desk and the spaces in between.</p>' }
    collections[handle] = group
    if (handle !== 'all') {
      collections.push(group)
      if (list.length) links.push({ title: data.menu ? title + ' and everyday accessories' : title, url, links: [] })
    }
  }
  collections.frontpage = null
  if (data.menu) links.push({ title: 'The journal', url: '/blogs/journal',
    links: [{ title: 'A quieter morning', url: '/blogs/journal/morning', links: [] }] })
  return { data, products, collections, menu: { links },
    shop: { name: data.name, description: null, url: '/', currency: 'USD', password_message: null,
      policies: data.menu ? [{ title: 'Delivery policy', url: '/policies/shipping-policy' }] : [] },
    image: data.hero && products.length && !data.noImages ? { ...data.hero, src: '/' + data.hero.src } : null }
}

export function basket(store, state) {
  const data = store.data
  const items = (state?.lines ?? data.cart ?? []).map(({ id, quantity, selling_plan }, index) => {
    const product = store.products.find(p => p.variants.some(v => v.id === id))
    const variant = product.variants.find(v => v.id === id)
    const plan = variant.selling_plan_allocations.find(a => a.selling_plan.id === selling_plan)
    const tier = variant.quantity_price_breaks.filter(t => t.minimum_quantity <= quantity).at(-1)
    const original = (plan?.price ?? tier?.price ?? variant.price) * quantity
    const discount = data.discounts && id === 101 ? 400 : 0
    return {
      key: id + ':' + (selling_plan ?? 0), quantity, id, variant, product, product_id: product.id,
      image: variant.featured_image, url: product.url + '?variant=' + id, url_to_remove: '/cart/change?line=' + (index + 1) + '&quantity=0',
      original_line_price: original, final_line_price: original - discount,
      line_level_discount_allocations: discount ? [{ amount: discount, discount_application: { title: 'Studio pair' } }] : [],
      selling_plan_allocation: plan ?? null, properties: []
    }
  })
  const subtotal = items.reduce((sum, item) => sum + item.final_line_price, 0)
  const savings = data.discounts && subtotal ? Math.min(500, subtotal) : 0
  return {
    items, item_count: items.reduce((sum, line) => sum + line.quantity, 0),
    note: state?.note ?? '', total_price: subtotal - savings, currency: { iso_code: data.currency ?? 'USD' },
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
    label: name, value: name, param_name: color, count: products.filter(p => p.id % 2 === i).length,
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
    results, products: results, default_sort_by: 'manual', sort_by: sort,
    sort_options: [{ value: 'manual', name: 'Featured' }, { value: 'price-ascending', name: 'Price, low to high' }],
    filters: [
      { type: 'list', label: 'Category', values: choices, active_values: active },
      { type: 'price_range', label: 'Price', active_values: [], url_to_remove: clean(min, max),
        min_value: { param_name: min, value: params.get(min) ? Number(params.get(min)) * 100 : null },
        max_value: { param_name: max, value: params.get(max) ? Number(params.get(max)) * 100 : null } }
    ]
  }
}

export function pageContext(store, url, state) {
  const { products, collections, image } = store
  const [, path, handle, slug] = url.pathname.split('/')
  const params = url.searchParams
  const product = path === 'products' ? products.find(p => p.handle === handle) ?? null : null
  const collection = path === 'collections' && handle ? collections[handle] : null
  const article = { title: 'A quieter morning', url: '/blogs/journal/morning', image, content: sample.story,
    excerpt_or_content: sample.story, comments: [{ author: 'Alex', content: '<p>A lovely way to start the day.</p>' }] }
  const blog = { title: 'Journal', url: '/blogs/journal', 'comments_enabled?': true,
    articles: products.length ? [article, { ...article, title: 'Setting the table', image: null }] : [] }
  const page = handle === 'contact' ? { title: 'Contact', content: '<p>Send us a question about your order.</p>' }
    : { title: 'Our studio', content: '<h1>Our studio</h1>' + sample.story + sample.wide }
  const terms = params.get('q') ?? ''
  const matches = products.filter(p => p.title.toLowerCase().includes(terms.toLowerCase()))
  const limit = Math.min(10, Math.max(1, Number(params.get('limit')) || 4))
  const recs = products.filter(p => p.id !== Number(params.get('product_id'))).slice(0, limit)
  const type = ({
    '': 'index', 'index.html': 'index', cart: 'cart', products: product ? 'product' : '404',
    search: 'search', collections: !handle ? 'list-collections' : collection ? 'collection' : '404',
    pages: 'page', blogs: slug ? 'article' : 'blog', password: 'password', policies: 'policy',
    gift_card: 'gift_card', 'gift-cards': 'gift_card', recommendations: 'recommendations'
  })[path] ?? '404'
  const globals = {
    product, page, blog, article, cart: basket(store, state),
    collection: collection ? { ...collection, ...listing(collection.products, url) } : null,
    search: { performed: Boolean(terms), terms, ...listing(matches, url) },
    predictive_search: { performed: handle === 'suggest', resources: { products: matches.slice(0, 5) } },
    recommendations: { performed: path === 'recommendations', products_count: recs.length, products: recs },
    gift_card: { enabled: true, expired: Boolean(store.data.expired), expires_on: '2028-05-01', balance: 7500, code: 'SAMPLE0000000000' },
    page_title: product?.title ?? collection?.title ?? ({ article, blog, page })[type]?.title ?? store.shop.name,
    page_image: product?.featured_image ?? image, page_description: null, canonical_url: url.pathname
  }
  let template = type
  if (type === 'product' && ['launch', 'bundle'].includes(params.get('view'))) template += '.' + params.get('view')
  if (type === 'page' && handle === 'contact') template = 'page.contact'
  return { globals, template, type }
}
