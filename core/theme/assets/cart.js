const drawer = () => document.querySelector('cart-view > dialog.drawer')
const status = document.querySelector('[data-cart-status]')
const actions = () => import(status.dataset.actions)
let adding = false

// Empty drawers only need the edit machinery after the first addition.
if (document.querySelector('[data-basket] .basket')) actions()

function openDrawer(trigger) {
  const dialog = drawer()
  if (!dialog || dialog.open) return
  dialog.onclose = () => trigger?.focus({ preventScroll: true })
  dialog.showModal()
  dialog.querySelector('[data-close]').focus()
  dialog.querySelector('[data-drawer-status]').textContent = dialog.querySelector('[data-basket]').dataset.announcement
}

document.addEventListener('click', event => {
  if (event.target.closest('.cart-apps')) return
  const cart = event.target.closest('[data-open-cart]')
  if (cart && drawer() && !event.ctrlKey && !event.metaKey) {
    event.preventDefault()
    openDrawer(cart)
  }
  if (event.target.closest('.drawer [data-close]') || event.target === drawer()) drawer().close()
})

document.addEventListener('submit', async event => {
  const form = event.target
  if (event.defaultPrevented || !form.matches('product-view [data-product-controls] > form.purchase, .quick-add') ||
      !drawer() || event.submitter?.closest('.accelerated')) return
  event.preventDefault()
  const product = form.closest('product-view')
  if (adding || product?.hasAttribute('data-loading') || form.querySelector('.buy, button[type=submit]')?.disabled) return
  const active = document.activeElement
  const data = new FormData(form)
  const error = form.closest('product-view, .card, .hero').querySelector('[data-buy-error], [data-card-error]')
  adding = true
  error.textContent = ''
  form.setAttribute('aria-busy', 'true')
  product?.setAttribute('data-adding', '')
  product?.busy(true)
  try {
    const { add } = await actions()
    await add(data, error)
    openDrawer(active)
  } catch (failure) {
    if (!error.textContent && !product?.recipientError?.(failure.description)) {
      error.textContent = typeof failure.description === 'string' ? failure.description : status.dataset.error
    }
  } finally {
    product?.removeAttribute('data-adding')
    product?.busy(false)
    form.removeAttribute('aria-busy')
    adding = false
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
