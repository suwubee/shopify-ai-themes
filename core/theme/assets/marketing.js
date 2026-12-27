class PhotoPair extends HTMLElement {
  connectedCallback() {
    const slider = this.querySelector('input')
    slider.hidden = false
    slider.oninput = () => this.style.setProperty('--split', slider.value + '%')
    slider.oninput()
  }
}

class SizeChart extends HTMLElement {
  connectedCallback() {
    if (!window.HTMLDialogElement) return
    this.querySelector('summary').onclick = this.open
    this.link()
    document.addEventListener('product:changed', this.link)
  }
  link = () => {
    this.button?.remove()
    const group = [...document.querySelectorAll('.product-main product-view .choices')].find(
      item => item.getAttribute('aria-label') === this.dataset.option)
    if (!group) return
    this.button = document.createElement('button')
    this.button.type = 'button'
    this.button.textContent = this.querySelector('summary').textContent
    this.button.onclick = this.open
    group.append(this.button)
  }
  open = event => {
    event.preventDefault()
    const trigger = event.currentTarget
    const dialog = document.createElement('dialog')
    dialog.className = 'size-dialog'
    dialog.setAttribute('aria-label', this.querySelector('summary').textContent)
    const close = document.createElement('button')
    close.textContent = this.dataset.close
    close.type = 'button'
    close.onclick = () => dialog.close()
    const chart = this.querySelector('.chart')
    dialog.append(close, chart)
    this.append(dialog)
    dialog.onclose = () => {
      this.querySelector('details').append(chart)
      dialog.remove()
      trigger.focus()
    }
    dialog.showModal()
  }
  disconnectedCallback() {
    document.removeEventListener('product:changed', this.link)
    this.button?.remove()
  }
}

for (const [name, element] of Object.entries({
  'photo-pair': PhotoPair, 'size-chart': SizeChart
})) if (!customElements.get(name)) customElements.define(name, element)

// Keep the real links usable with no script or a modified click.
document.addEventListener('click', event => {
  const spot = event.target.closest('[data-spot]')
  if (!spot || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const scene = spot.closest('.scene')
  const product = scene.querySelectorAll('.mini')[Number(spot.dataset.spot) - 1]
  if (!product) return
  event.preventDefault()
  for (const link of scene.querySelectorAll('[aria-current]')) link.removeAttribute('aria-current')
  spot.setAttribute('aria-current', 'true')
  product.setAttribute('aria-current', 'true')
  product.focus({ preventScroll: true })
  product.scrollIntoView({ block: 'nearest' })
})

document.addEventListener('toggle', event => {
  if (!event.target.matches('.film')) return
  const film = event.target
  const video = film.querySelector('video')
  if (!film.open) {
    video?.pause()
    film.querySelector('iframe')?.remove()
    return
  }
  for (const other of document.querySelectorAll('.film[open]')) if (other !== film) other.open = false
  if (video) video.play().catch(() => { /* Player controls remain available. */ })
  else film.querySelector('summary').after(film.querySelector('template').content.cloneNode(true))
}, true)

// Keep the consented list local. Only thumbnail images load from the storefront or its CDN.
const config = document.querySelector('[data-history]')?.dataset
if (config) {
  const key = 'recent-products'
  const scope = document.documentElement.lang + '/' + config.history
  function display(items) {
    for (const panel of document.querySelectorAll('recent-list')) {
      const list = panel.querySelector('ul')
      list.replaceChildren()
      for (const { title, path, photo } of items) {
        if (path === config.path) continue
        const link = document.createElement('a')
        link.href = path
        if (photo) {
          const url = new URL(photo, location.origin)
          if (url.origin === location.origin || url.origin === 'https://cdn.shopify.com') {
            const image = new Image()
            image.alt = ''
            image.loading = 'lazy'
            image.src = url.href
            link.append(image)
          }
        }
        link.append(title)
        const li = document.createElement('li')
        li.append(link)
        list.append(li)
      }
      panel.hidden = !list.children.length
      panel.querySelector('button').onclick = clear
    }
  }
  function clear() {
    display([])
    try { localStorage.removeItem(key) } catch { /* Storage disabled. */ }
  }
  function refresh() {
    try {
      if (!window.Shopify?.customerPrivacy?.preferencesProcessingAllowed()) return clear()
      const record = JSON.parse(localStorage.getItem(key) || '{}')
      const items = record.scope === scope ? record.items.filter(item =>
        typeof item.title === 'string' && /^\/(?:[\w-]+\/)?products\/[\w%-]+$/.test(item.path) &&
        item.path !== config.path).slice(0, 6) : []
      if (config.path) items.unshift({ title: config.title, path: config.path, photo: config.photo })
      localStorage.setItem(key, JSON.stringify({ scope, items }))
      display(items)
    } catch { display([]) }
  }
  document.addEventListener('visitorConsentCollected', refresh)
  document.addEventListener('shopify:section:load', refresh)
  window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
  if (window.Shopify?.customerPrivacy) refresh()
  else window.Shopify?.loadFeatures?.([{ name: 'consent-tracking-api', version: '0.1', onLoad: refresh }])
}
