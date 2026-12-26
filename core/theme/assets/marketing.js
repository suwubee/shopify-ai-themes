// End instants are absolute, including across page restores and sleeping tabs.
class Reading extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector('button')
    if (button && navigator.clipboard) {
      button.disabled = false
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText(this.querySelector('code').textContent)
          button.textContent = button.dataset.copied
        } catch {
          button.disabled = true
        }
      }
    }
    if (!this.hasAttribute('data-end')) return
    this.tick()
    window.addEventListener('pageshow', this.tick)
    document.addEventListener('visibilitychange', this.tick)
  }
  tick = () => {
    clearTimeout(this.timer)
    const now = Date.now()
    const left = Number(this.dataset.end) * 1000 - now
    if (!(left > 0 && now >= Number(this.dataset.start) * 1000)) {
      (this.closest('.coupon-region') ?? this.closest('.module'))?.remove()
      return
    }
    const timer = this.querySelector('output')
    if (timer) {
      const seconds = Math.ceil(left / 1000)
      const days = Math.floor(seconds / 86400)
      timer.textContent = (days ? days + timer.dataset.days + ' ' : '') + [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
        .map(value => String(value).padStart(2, '0')).join(':')
    }
    this.timer = setTimeout(this.tick, Math.min(left, timer ? 1000 : 60000))
  }
  disconnectedCallback() {
    clearTimeout(this.timer)
    window.removeEventListener('pageshow', this.tick)
    document.removeEventListener('visibilitychange', this.tick)
  }
}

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
    const group = [...document.querySelectorAll('product-view .choices')].find(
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
  'copy-coupon': class extends Reading {}, 'live-reading': Reading,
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
  const video = event.target.querySelector('video')
  if (event.target.open) video.play().catch(() => { /* Player controls remain available. */ })
  else video.pause()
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
