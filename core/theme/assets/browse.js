class StoreSearch extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const input = this.querySelector('input')
    const panel = this.querySelector('.suggest')
    const close = () => {
      clearTimeout(this.timer)
      this.request?.abort()
      panel.hidden = true
    }
    input.addEventListener('input', event => {
      close()
      const q = input.value.trim()
      if (!q || event.isComposing) return
      this.timer = setTimeout(async () => {
        const controller = new AbortController()
        this.request = controller
        const url = new URL(this.dataset.suggest, location.origin)
        url.search = new URLSearchParams({ q, section_id: 'predictive-search', 'resources[type]': 'product', 'resources[limit]': '5' })
        try {
          const response = await fetch(url, { signal: controller.signal })
          if (!response.ok) return
          const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
          const matches = doc.querySelector('[data-matches]')
          if (controller.signal.aborted || !matches) return
          panel.replaceChildren(matches)
          panel.hidden = false
        } catch { /* Keep native search available. */ }
      }, 200)
    }, { signal })
    this.addEventListener('keydown', event => {
      if (event.key === 'Escape') { close(); input.focus() }
      if (event.key === 'ArrowDown' && !panel.hidden) {
        event.preventDefault()
        panel.querySelector('a')?.focus()
      }
    }, { signal })
    document.addEventListener('pointerdown', e => { if (!this.contains(e.target)) close() }, { signal })
    this.addEventListener('focusout', e => { if (!this.contains(e.relatedTarget)) close() }, { signal })
  }
  disconnectedCallback() {
    this.events.abort()
    clearTimeout(this.timer)
    this.request?.abort()
  }
}

class BrowseResults extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const sheet = this.querySelector('.sheet')
    const media = matchMedia('(min-width: 900px)')
    if (sheet) {
      const adapt = () => {
        sheet.open = media.matches
        sheet.querySelector('[data-dismiss]').hidden = media.matches
      }
      adapt()
      media.addEventListener('change', adapt, { signal })
      const close = () => {
        sheet.querySelectorAll('.facet').forEach(node => { node.open = false })
        if (!media.matches) {
          sheet.open = false
          sheet.querySelector('summary').focus()
        }
      }
      sheet.querySelector('[data-dismiss]').onclick = close
      sheet.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          if (media.matches) sheet.querySelector('.facet[open] summary')?.focus()
          close()
        }
        if (event.key !== 'Tab' || media.matches || !sheet.open) return
        const focusable = [...sheet.querySelectorAll('button, summary, input, select')]
          .filter(el => !el.disabled && el.getClientRects().length)
        const first = focusable[0]
        const last = focusable.at(-1)
        if (event.shiftKey && event.target === first || !event.shiftKey && event.target === last) {
          event.preventDefault()
          const next = event.shiftKey ? last : first
          next.focus()
        }
      }, { signal })
      for (const item of sheet.querySelectorAll('.facet')) {
        item.addEventListener('toggle', () => {
          if (!item.open) return
          sheet.querySelectorAll('.facet').forEach(other => { if (other !== item) other.open = false })
          const panel = item.querySelector('.panel')
          panel.style.transform = ''
          if (media.matches) {
            const bounds = this.getBoundingClientRect()
            const box = panel.getBoundingClientRect()
            const shift = Math.max(bounds.left - box.left, Math.min(0, bounds.right - box.right))
            panel.style.transform = 'translateX(' + shift + 'px)'
          }
        }, { signal })
      }
      document.addEventListener('pointerdown', event => {
        if (sheet.open && !sheet.contains(event.target)) close()
      }, { signal })
    }
    this.addEventListener('change', event => {
      if (event.target.matches('[name=sort_by]')) event.target.form.requestSubmit()
    }, { signal })
    this.addEventListener('click', event => {
      const next = event.target.closest('[data-next]')
      if (!next || event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      this.load(next)
    }, { signal })
    // A bfcache hit resumes the existing document. On a cold Back only,
    // follow the current page's next links to obtain fresh prices and stock.
    if (this.initialized) return
    this.initialized = true
    const state = history.state?.listing
    this.pages = 0
    const age = Date.now() - state?.savedAt
    if (state?.url === location.href && performance.getEntriesByType('navigation')[0]?.type === 'back_forward' &&
        age >= 0 && age < 600000 && Number.isInteger(state.pages) && state.pages > 0 && state.pages <= 5) {
      this.restore(state)
    } else if (state) this.save(0)
  }

  save(pages) {
    const listing = pages && pages <= 5 && location.href.length <= 1024
      ? { url: location.href, pages, savedAt: Date.now(), y: scrollY }
      : null
    history.replaceState({ ...history.state, listing }, '')
  }

  async restore(state) {
    for (let i = 0; i < state.pages; i++) {
      const next = this.querySelector('[data-next]')
      if (!next || !await this.load(next, true)) return
    }
    scrollTo(0, state.y)
  }

  disconnectedCallback() { this.events.abort() }

  async load(link, restoring = false) {
    if (link.hasAttribute('aria-busy')) return
    link.setAttribute('aria-busy', 'true')
    try {
      const url = new URL(link.href)
      url.searchParams.set('section_id', this.dataset.section)
      const response = await fetch(url, { signal: this.events.signal })
      if (!response.ok) throw Error()
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      const incoming = doc.querySelector('browse-results .grid')
      if (!incoming?.children.length) throw Error()
      const first = incoming.firstElementChild
      const y = scrollY
      const grid = this.querySelector('.grid')
      grid.append(...incoming.children)
      const pager = doc.querySelector('.pagination')
      this.querySelector('.pagination').replaceWith(...(pager ? [pager] : []))
      this.pages++
      if (restoring) return true
      const focus = first.querySelector('.card-link') ?? first
      focus.focus({ preventScroll: true })
      scrollTo(0, y)
      this.save(this.pages)
    } catch {
      if (!restoring && this.isConnected) location.assign(link.href)
    } finally {
      link.removeAttribute('aria-busy')
    }
  }
}

if (!customElements.get('store-search')) customElements.define('store-search', StoreSearch)
if (!customElements.get('browse-results')) customElements.define('browse-results', BrowseResults)
