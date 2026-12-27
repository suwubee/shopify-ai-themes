class ProductShare extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector('button')
    const label = this.querySelector('label')
    const field = this.querySelector('input')
    const status = this.querySelector('[role=status]')
    label.hidden = true
    button.hidden = false
    button.onclick = async () => {
      const view = this.closest('product-view')
      const url = new URL(this.dataset.url, location.origin)
      url.search = ''
      url.hash = ''
      const id = view.querySelector('form.purchase').elements.id?.value
      if (id) url.searchParams.set('variant', id)
      status.textContent = ''
      label.hidden = true
      if (navigator.share) {
        try {
          await navigator.share({ title: view.querySelector('h1').textContent, url: url.href })
          return
        } catch (error) {
          if (error.name === 'AbortError') return
        }
      }
      try {
        await navigator.clipboard.writeText(url.href)
        status.textContent = this.dataset.copied
      } catch {
        field.value = url.href
        label.hidden = false
        field.focus()
        field.select()
      }
    }
  }
}
if (!customElements.get('product-share')) customElements.define('product-share', ProductShare)

const registeredModels = new Set()
class ProductModel extends HTMLElement {
  connectedCallback() {
    this.controller = new AbortController()
    enableModels(this, this.controller.signal)
  }
  disconnectedCallback() { this.controller.abort() }
}
if (!customElements.get('product-model')) customElements.define('product-model', ProductModel)

function enableModels(gallery, signal) {
  const models = [...gallery.querySelectorAll('[data-model]')]
  if (!models.length || !window.Shopify?.loadFeatures) return
  const register = error => {
    if (error || signal.aborted) return
    const xr = window.ShopifyXR
    if (!xr) {
      document.addEventListener('shopify_xr_initialized', () => register(), { once: true, signal })
      return
    }
    for (const entry of models) {
      const model = JSON.parse(entry.textContent)
      if (registeredModels.has(model.id)) continue
      xr.addModels([model])
      registeredModels.add(model.id)
    }
    xr.setupXRElements()
  }
  const controls = error => {
    if (error || signal.aborted || !window.Shopify.ModelViewerUI) return
    for (const viewer of gallery.querySelectorAll('model-viewer')) {
      viewer.controlsUI ??= new window.Shopify.ModelViewerUI(viewer)
    }
  }
  window.Shopify.loadFeatures([
    { name: 'model-viewer-ui', version: '1.0', onLoad: controls },
    { name: 'shopify-xr', version: '1.0', onLoad: register }
  ])
}
