const drawer = () => document.querySelector('cart-view > dialog.drawer')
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
    const dialog = this.querySelector(':scope > dialog.drawer')
    dialog?.addEventListener('close', () => returnFocus?.focus({ preventScroll: true }), { signal })
    this.addEventListener('click', event => {
      if (event.target.closest('.cart-apps')) return
      if (event.target.closest('[data-close]') || event.target === dialog) dialog.close()
      const remove = event.target.closest('[data-remove]')
      if (remove) {
        event.preventDefault()
        this.change(remove, 0)
      }
    }, { signal })
    this.addEventListener('change', event => {
      if (event.target.closest('.cart-apps')) return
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
  const { count, announcement } = targets[0].body.dataset
  for (const badge of document.querySelectorAll('[data-cart-count]')) {
    badge.textContent = count === '0' ? '' : count
    badge.parentElement.setAttribute('aria-label', badge.dataset.label + ' (' + count + ')')
  }
  message().textContent = announcement
  const live = drawer()?.querySelector('[data-drawer-status]')
  if (live) live.textContent = announcement
}

async function mutate(action, data, origin) {
  if (writing || !views().length) return
  writing = true
  const product = origin.closest('product-view')
  const card = origin.closest('.card, .hero')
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
  address.hash = ''
  const context = address.href.slice(address.origin.length)
  const headers = { Accept: 'application/json' }
  let body
  if (data instanceof FormData) {
    data.set('sections', targets.join(','))
    data.set('sections_url', context)
    body = data
  } else {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify({ ...data, sections: targets, sections_url: context })
  }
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
    const response = await fetch(message().dataset[action], {
      method: 'POST', headers, body
    })
    const result = await response.json()
    if (!response.ok || result.status >= 400) throw Object.assign(Error(), { description: result.description })
    if (action === 'update') {
      // Keep the live textarea and checkout button mounted through blur.
      for (const area of document.querySelectorAll('cart-view .lines > form textarea[name=note]')) {
        if (area !== origin) {
          area.value = result.note
          area.closest('details').open = Boolean(result.note)
        }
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
  if (event.target.closest('.cart-apps')) return
  const cart = event.target.closest('[data-open-cart]')
  if (cart && drawer() && !event.ctrlKey && !event.metaKey) {
    event.preventDefault()
    openDrawer(cart)
  }
})

document.addEventListener('submit', event => {
  const form = event.target
  if (event.defaultPrevented || form.closest('.cart-apps') || event.submitter?.closest('.accelerated')) return
  if (form.matches('product-view .purchase, .quick-add') && drawer()) {
    event.preventDefault()
    if (writing || form.closest('product-view')?.hasAttribute('data-loading')) return
    if (form.querySelector('.buy, .quick-add button')?.disabled) return
    mutate('add', new FormData(form), form)
  }
})

class RelatedItems extends HTMLElement {
  async connectedCallback() {
    if (!this.dataset.url || this.children.length) return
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
