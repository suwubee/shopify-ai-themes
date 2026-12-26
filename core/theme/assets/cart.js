const drawer = () => document.querySelector('cart-view .drawer')
const views = () => [...document.querySelectorAll('cart-view[data-section]')]
const message = () => document.querySelector('[data-cart-status]')
let writing = false
let returnFocus

function openDrawer(trigger) {
  const dialog = drawer()
  if (!dialog || dialog.open) return
  returnFocus = trigger
  dialog.showModal()
  dialog.querySelector('[data-close]').focus()
}

class CartView extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const dialog = this.querySelector('dialog')
    dialog?.addEventListener('close', () => returnFocus?.focus({ preventScroll: true }), { signal })
    this.addEventListener('click', event => {
      if (event.target.closest('[data-close]') || event.target === dialog) dialog.close()
      const remove = event.target.closest('[data-remove]')
      if (remove) {
        event.preventDefault()
        this.change(remove, 0)
      }
    }, { signal })
    this.addEventListener('change', event => {
      const field = event.target
      if (writing && field.matches('item-quantity input')) {
        field.value = field.defaultValue
        return
      }
      if (field.matches('textarea[name=note]')) mutate('update', { note: field.value }, field)
      if (!field.matches('item-quantity input')) return
      if (!field.validity.valid) {
        field.value = field.defaultValue
        return
      }
      this.change(field, field.valueAsNumber)
    }, { signal })
  }

  change(field, quantity) {
    const line = field.closest('[data-line]')
    mutate('change', { id: line.dataset.line, quantity }, field)
  }

  disconnectedCallback() { this.events.abort() }
}

function apply(sections) {
  const targets = views().map(view => {
    const html = sections?.[view.dataset.section]
    const body = html && new DOMParser().parseFromString(html, 'text/html').querySelector('[data-basket]')
    if (!body) throw Error()
    return { view, body }
  })
  for (const { view, body } of targets) view.querySelector('[data-basket]').replaceWith(body)
  const { count, total } = targets[0].body.dataset
  for (const badge of document.querySelectorAll('[data-cart-count]')) {
    badge.textContent = count === '0' ? '' : count
    badge.parentElement.setAttribute('aria-label', badge.dataset.label + ' (' + count + ')')
  }
  const status = drawer()?.open ? drawer().querySelector('[data-drawer-status]') : message()
  status.textContent = count + ' · ' + total
}

async function mutate(action, data, origin) {
  if (writing || !views().length) return
  writing = true
  const product = origin.closest('product-view')
  const card = origin.closest('.card')
  const view = origin.closest('cart-view')
  const line = origin.closest('[data-line]')
  const key = line?.dataset.line
  const active = document.activeElement
  const step = active?.dataset.step
  const errorTarget = () => product?.querySelector('[data-buy-error]') || card?.querySelector('[data-card-error]') ||
    [...view.querySelectorAll('[data-line]')].find(el => el.dataset.line === key)?.querySelector('[data-line-error]') ||
    view.querySelector('[data-cart-error]')
  const targets = views().map(item => item.dataset.section)
  const address = new URL(location.href)
  address.searchParams.delete('section_id')
  address.searchParams.delete('sections')
  const payload = { ...data, sections: targets, sections_url: address.pathname + address.search }
  const restoreFocus = () => {
    if (!view || action === 'update') return
    const next = [...view.querySelectorAll('[data-line]')].find(el => el.dataset.line === key)
    const node = next?.querySelector(step ? '[data-step="' + step + '"]' : 'input') ??
      view.querySelector('item-quantity button, .empty a, [data-close]')
    node?.focus({ preventScroll: true })
  }
  errorTarget().textContent = ''
  product?.setAttribute('data-adding', '')
  product?.busy(true)
  for (const item of views()) item.setAttribute('aria-busy', 'true')
  async function refresh() {
    address.searchParams.set('sections', targets.join(','))
    const fresh = await fetch(address)
    if (!fresh.ok) throw Error()
    apply(await fresh.json())
  }
  try {
    const response = await fetch(message().dataset.root + 'cart/' + action + '.js', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
    const result = await response.json()
    if (!response.ok || result.status >= 400) throw Object.assign(Error(), { description: result.description })
    if (action === 'update') {
      // Keep the live textarea and checkout button mounted through blur.
      for (const area of document.querySelectorAll('cart-view textarea[name=note]')) {
        if (area !== origin) area.value = result.note
        area.defaultValue = result.note
      }
    } else if (targets.some(id => !result.sections?.[id])) {
      await refresh()
    } else apply(result.sections)
    if (product || card) openDrawer(active)
    else restoreFocus()
  } catch (error) {
    // An interrupted response can still have committed. Never replay a write.
    try {
      await refresh()
      restoreFocus()
    } catch {
      if (origin.matches('input, textarea')) origin.value = origin.defaultValue
    }
    errorTarget().textContent = error.description || message().dataset.error
  } finally {
    product?.removeAttribute('data-adding')
    product?.busy(false)
    for (const item of views()) item.removeAttribute('aria-busy')
    writing = false
  }
}

if (!customElements.get('cart-view')) customElements.define('cart-view', CartView)
document.addEventListener('click', event => {
  const cart = event.target.closest('[data-open-cart]')
  if (cart && drawer() && !event.ctrlKey && !event.metaKey) {
    event.preventDefault()
    openDrawer(cart)
  }
})

document.addEventListener('submit', event => {
  const form = event.target
  if (form.matches('product-view .purchase, .quick-add') && drawer()) {
    event.preventDefault()
    if (writing || form.closest('product-view')?.hasAttribute('data-loading')) return
    if (form.querySelector('button[type=submit]').disabled) return
    const values = new FormData(form)
    const item = { id: Number(values.get('id')), quantity: Number(values.get('quantity')) }
    if (values.get('selling_plan')) item.selling_plan = Number(values.get('selling_plan'))
    for (const [name, value] of values) {
      const property = name.match(/^properties\[(.+)\]$/)
      if (property) (item.properties ??= {})[property[1]] = value
    }
    mutate('add', { items: [item] }, form)
  }
})

class RelatedItems extends HTMLElement {
  async connectedCallback() {
    if (this.children.length) return
    try {
      const response = await fetch(this.dataset.url)
      if (!response.ok) return
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      const related = doc.querySelector('related-items')
      if (related && this.isConnected) this.replaceChildren(...related.children)
    } catch { /* Recommendations are optional. */ }
  }
}

if (!customElements.get('related-items')) customElements.define('related-items', RelatedItems)
