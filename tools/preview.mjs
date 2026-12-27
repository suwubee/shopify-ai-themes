import { loadShop, basket } from './lib/shop.mjs'
import { fontFile } from './lib/fonts.mjs'
import { createServer } from 'node:http'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { core, files, isMain, root } from './lib/files.mjs'
import { renderer } from './lib/liquid.mjs'

const media = { '.webm': 'video/webm', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html' }

function resources({ dir = core, ...options }) {
  const entries = new Map([['index.html', Buffer.from(renderer({ dir, ...options }).home())]])
  for (const [folder, base] of [['assets', dir], ['images', join(root, 'fixtures')]]) {
    for (const file of files(join(base, folder))) {
      const bytes = readFileSync(join(base, folder, file))
      entries.set(folder + '/' + file, bytes)
      // The original still lifes have one opaque ground behind the object and shadow.
      if (folder === 'images' && /[12]\.svg$/.test(file)) {
        const cutout = bytes.toString().replace(/^<rect x="0" y="0" width="400" height="400" [^>]+\/>/m, '')
        entries.set('images/' + file.replace('.svg', '-cutout.svg'), Buffer.from(cutout))
      }
    }
  }
  for (const [, file] of entries.get('index.html').toString().matchAll(/\/fonts\/([\w.-]+)/g)) {
    entries.set('fonts/' + file, fontFile(file))
  }
  return entries
}

export function writeStatic(out, options = {}) {
  for (const [path, bytes] of resources(options)) {
    const file = join(out, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, bytes)
  }
}

function changeCart(store, state, path, body) {
  const next = structuredClone(state)
  const find = id => store.products.flatMap(p => p.variants).find(v => v.id === Number(id))
  const invalid = () => { throw Object.assign(Error('Quantity unavailable'), { status: 422 }) }
  if (path.endsWith('/add')) {
    for (const item of body.items ?? [body]) {
      const variant = find(item.id)
      const plan = Number(item.selling_plan) || undefined
      const product = store.products.find(p => p.variants.includes(variant))
      if (!variant?.available || (product.requires_selling_plan && !plan) ||
          (plan && !variant.selling_plan_allocations.some(a => a.selling_plan.id === plan))) invalid()
      const properties = item.properties ?? {}
      if (properties.__shopify_send_gift_card_to_recipient && !properties['Recipient email']) {
        throw Object.assign(Error('Recipient email is required'), { status: 422 })
      }
      const existing = next.lines.find(line => line.id === variant.id && line.selling_plan === plan &&
        JSON.stringify(line.properties ?? {}) === JSON.stringify(properties))
      const quantity = Number(item.quantity ?? 1)
      if (!Number.isInteger(quantity) || quantity < 1) invalid()
      if (existing) existing.quantity += quantity
      else {
        const line = { id: variant.id, quantity, selling_plan: plan }
        if (Object.keys(properties).length) {
          line.properties = properties
          next.sequence = (next.sequence ?? 0) + 1
          line.key = variant.id + ':custom-' + next.sequence
        }
        next.lines.push(line)
      }
    }
  } else if (path.endsWith('/change')) {
    const line = body.line ? next.lines[Number(body.line) - 1] :
      next.lines.find(row => (row.key ?? (row.id + ':' + (row.selling_plan ?? 0))) === body.id || row.id === Number(body.id))
    if (!line) invalid()
    line.quantity = Number(body.quantity)
  } else if (path.endsWith('/clear')) next.lines = []
  else {
    if (body.note !== undefined) next.note = body.note
    const updates = body.updates ?? body['updates[]']
    if (updates) next.lines.forEach((line, i) => {
      const key = line.key ?? (line.id + ':' + (line.selling_plan ?? 0))
      const value = Array.isArray(updates) ? updates[i] : updates[key] ?? updates[line.id]
      if (value != null) line.quantity = Number(value)
    })
  }
  if (next.lines.some(row => !Number.isInteger(row.quantity) || row.quantity < 0 ||
    row.quantity > find(row.id).inventory_quantity)) invalid()
  next.lines = next.lines.filter(line => line.quantity)
  Object.assign(state, next)
}

function cartJson(cart) {
  return { ...cart, currency: cart.currency.iso_code, items: cart.items.map(line => ({
    ...line, title: line.product.title, product_title: line.product.title, image: line.image?.src ?? null,
    variant_id: line.id, price: line.variant.price, line_price: line.final_line_price
  })) }
}

export async function serve(options = {}) {
  const prefix = options.prefix ?? ''
  if (prefix && !/^\/[a-z]{2,3}(?:-[a-z]{2})?$/i.test(prefix)) throw Error('Expected a locale path such as /fr')
  const entries = resources(options)
  const store = loadShop(options.fixture)
  const state = { lines: structuredClone(store.data.cart ?? []), note: '' }
  const page = path => renderer({ ...options, locale: state.language ?? options.locale, path, state })
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    let path = url.pathname
    const params = url.searchParams
    const send = (data, status = 200) => {
      const json = typeof data !== 'string'
      res.writeHead(status, { 'Content-Type': (json ? 'application/json' : 'text/html') + '; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(json ? JSON.stringify(data) : data)
    }
    const sections = (request, ids) => Object.fromEntries(
      (Array.isArray(ids) ? ids : ids.split(',')).slice(0, 5).map(id => [id, request.section(id)]))
    try {
      if (/^\/(assets|images|fonts)\//.test(path)) {
        const file = path.slice(1)
        if (!entries.has(file)) return res.writeHead(404).end()
        res.setHeader('Content-Type', media[extname(file)] ?? 'application/octet-stream')
        return res.end(entries.get(file))
      }
      // Provider scripts are unavailable in the offline preview.
      if (path === '/provider/vendor/qrcode.js') return res.writeHead(204).end()
      if (prefix && path !== prefix && !path.startsWith(prefix + '/')) return send('Locale prefix required', 404)
      path = path.slice(prefix.length) || '/'
      if (path === '/cart.js') return send(cartJson(basket(store, state)))
      if (req.method === 'POST' || path === '/cart/change') {
        const contentType = req.headers['content-type'] ?? ''
        const request = req.method === 'POST' ? new Request(url, {
          method: 'POST', headers: req.headers, body: req, duplex: 'half'
        }) : null
        let body
        if (contentType.includes('application/json')) body = await request.json()
        else {
          const form = request ? await request.formData() : params
          if (path === '/cart/add.js') options.onCartForm?.(form)
          body = Object.fromEntries(form)
          if (form.has('updates[]')) body['updates[]'] = form.getAll('updates[]')
          for (const [name, value] of form) {
            const property = name.match(/^properties\[(.+)\]$/)
            if (property && value) (body.properties ??= {})[property[1]] = typeof value === 'string' ? value : value.name
          }
        }
        if (path === '/localization') {
          const country = store.countries.find(c => c.iso_code === body.country_code)
          if (country) {
            state.country = country.iso_code
            state.currency = country.currency.iso_code
          }
          if (store.languages.some(l => l.iso_code === body.language_code)) state.language = body.language_code
          return res.writeHead(303, { Location: prefix + '/' }).end()
        }
        if (body.form_type === 'customer') {
          const ok = /.+@.+/.test(body['contact[email]'])
          return res.writeHead(303, { Location: prefix + (ok ? '/?subscribed=1' : '/?signup_error=1') }).end()
        }
        if (path.startsWith('/cart')) {
          if (body.sections_url && prefix && !body.sections_url.startsWith(prefix + '/') && body.sections_url !== prefix) {
            return send('Locale prefix required for sections_url', 400)
          }
          changeCart(store, state, path.replace(/\.js$/, ''), body)
          if (path.endsWith('.js')) {
            const cart = cartJson(basket(store, state))
            const result = path === '/cart/add.js' ? { items: cart.items.filter(row =>
              (body.items ?? [body]).some(item => Number(item.id) === row.id)) } : cart
            if (body.sections) result.sections = sections(page(body.sections_url?.slice(prefix.length) || '/cart'), body.sections)
            return send(result)
          }
          return res.writeHead(303, { Location: prefix + '/cart' }).end()
        }
        const target = path === '/contact' ? '/pages/contact' : path.replace(/\/comments$/, '')
        return res.writeHead(303, { Location: prefix + target + '?posted=1' }).end()
      }
      const request = page(path === '/index.html' ? '/' : path + url.search)
      if (path === '/search/suggest' && !params.has('section_id') && !params.has('sections')) {
        return send(request.section('predictive-search'))
      }
      if (path === '/recommendations/products.json') {
        return send({ products: request.globals.recommendations.products })
      }
      if (path === '/search/suggest.json') {
        const products = request.globals.predictive_search.resources.products
        return send({ resources: { results: { products: products.map(p => ({
          title: p.title, url: p.url, price: (p.price / 100).toFixed(2), image: p.featured_image?.src ?? null
        })) } } })
      }
      if (params.has('sections')) return send(sections(request, params.get('sections')))
      if (params.has('section_id')) {
        const body = request.section(params.get('section_id'))
        return send(body ?? '', body === null ? 404 : 200)
      }
      return send(request.render(), request.globals.request.page_type === '404' && path !== '/404' ? 404 : 200)
    } catch (error) {
      if (error.status) return send({ status: error.status, description: error.message }, error.status)
      console.error(error.message)
      return send('Liquid error: ' + error.message, 500)
    }
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok))
  return { url: 'http://127.0.0.1:' + server.address().port + prefix, state, close: () => new Promise(done => server.close(done)) }
}

export const previewOptions = {
  prefix: { type: 'string' }, fixture: { type: 'string', default: 'normal' }, locale: { type: 'string', default: 'en' },
  dir: { type: 'string' }, out: { type: 'string' }
}

if (isMain(import.meta.url)) {
  const { values } = parseArgs({ options: previewOptions })
  if (values.dir) values.dir = resolve(values.dir)
  if (values.out) writeStatic(values.out, values)
  else console.log((await serve(values)).url)
}
