const replayLimit = 5

class BrowseResults extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const sheet = this.querySelector('.sheet')
    const media = matchMedia('(min-width: 900px)')
    if (sheet) {
      const form = sheet.closest('form')
      const validate = () => {
        for (const high of sheet.querySelectorAll('[data-range]')) {
          const low = high.closest('.panel').querySelector('input')
          high.setCustomValidity(low.valueAsNumber > high.valueAsNumber ? high.dataset.range : '')
        }
      }
      form.addEventListener('input', validate, { signal })
      form.addEventListener('invalid', event => {
        sheet.open = true
        event.target.closest('.facet').open = true
      }, { capture: true, signal })
      validate()
      const adapt = () => {
        sheet.open = media.matches
        sheet.querySelector('[data-dismiss]').hidden = media.matches
      }
      adapt()
      media.addEventListener('change', adapt, { signal })
      const close = () => {
        sheet.querySelectorAll('.facet').forEach(node => { node.open = false })
        if (!media.matches) {
          form.reset()
          validate()
          sheet.open = false
          sheet.querySelector('summary').focus()
        }
      }
      sheet.addEventListener('toggle', event => {
        if (event.target !== sheet || media.matches) return
        if (sheet.open) sheet.querySelector('[data-dismiss]').focus()
        else { form.reset(); validate() }
      }, { signal })
      sheet.querySelector('[data-dismiss]').onclick = close
      sheet.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          if (media.matches) sheet.querySelector('.facet[open] summary')?.focus()
          close()
        }
        if (event.key !== 'Tab' || media.matches || !sheet.open) return
        const focusable = [...sheet.querySelectorAll('.facet-list :is(button, summary, input, select)')]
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
    window.addEventListener('pagehide', () => {
      const listing = history.state?.listing
      if (listing && this.pages) history.replaceState({ ...history.state, listing: { ...listing, y: scrollY } }, '')
    }, { signal })
    this.addEventListener('click', event => {
      const next = event.target.closest('[data-next]')
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      if (!next) {
        if (this.pages > replayLimit && event.button === 0) this.rememberCard(event.target)
        return
      }
      event.preventDefault()
      this.load(next)
    }, { signal })
    // A bfcache hit resumes the existing document. On a cold Back only,
    // follow the current page's next links to obtain fresh prices and stock.
    if (this.initialized) return
    this.initialized = true
    this.startUrl = location.href
    this.pageUrls = new WeakMap()
    const state = history.state?.listing
    this.pages = 0
    const age = Date.now() - state?.savedAt
    if (state?.url === location.href && performance.getEntriesByType('navigation')[0]?.type === 'back_forward' &&
        age >= 0 && age < 600000) {
      if (state.card && Number.isFinite(state.top)) {
        this.save(0)
        window.addEventListener('pageshow', () => requestAnimationFrame(() => {
          const item = [...this.querySelectorAll('.grid [data-result]')].find(el => el.dataset.result === state.card)
          if (item) scrollBy(0, item.getBoundingClientRect().top - state.top)
        }), { once: true, signal })
      } else if (Number.isInteger(state.pages) && state.pages > 0 && state.pages <= replayLimit) {
        this.restore(state)
      }
    } else if (state) this.save(0)
  }

  // Beyond the replay budget, return to the card's native page in one request.
  rememberCard(target) {
    const item = target.closest('a[href]:not([target]):not([download])')?.closest('.grid [data-result]')
    if (!item) return
    const url = this.pageUrls.get(item) || this.startUrl
    if (url.length > 1024 || new URL(url).origin !== location.origin) return
    const listing = { url, savedAt: Date.now(), card: item.dataset.result, top: item.getBoundingClientRect().top }
    history.replaceState({ ...history.state, listing }, '', url)
  }

  save(pages) {
    const listing = pages && pages <= replayLimit && location.href.length <= 1024
      ? { url: location.href, pages, savedAt: Date.now(), y: scrollY }
      : null
    history.replaceState({ ...history.state, listing }, '')
  }

  async restore(state) {
    // Keep replaying the list, but never undo a new interaction while it loads.
    const pending = new AbortController()
    const cancel = () => pending.abort()
    for (const type of ['pointerdown', 'keydown', 'wheel']) {
      window.addEventListener(type, cancel, { passive: true, signal: pending.signal })
    }
    try {
      for (let i = 0; i < state.pages; i++) {
        const next = this.querySelector('[data-next]')
        if (!next || !await this.load(next, true)) return
      }
      if (!pending.signal.aborted) scrollTo(0, state.y)
    } finally {
      pending.abort()
    }
  }

  disconnectedCallback() { this.events.abort() }

  async load(link, restoring = false) {
    if (link.hasAttribute('aria-busy')) return
    link.setAttribute('aria-busy', 'true')
    try {
      const url = new URL(link.href)
      url.searchParams.delete('section_id')
      const pageUrl = url.href
      url.searchParams.set('section_id', this.dataset.section)
      const response = await fetch(url, { signal: this.events.signal })
      if (!response.ok) throw Error()
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      const incoming = doc.querySelector('browse-results .grid')
      if (!incoming?.children.length) throw Error()
      const grid = this.querySelector('.grid')
      const seen = new Set([...grid.children].map(item => item.dataset.result).filter(Boolean))
      for (const item of [...incoming.children]) {
        this.pageUrls.set(item, pageUrl)
        const key = item.dataset.result
        if (key && seen.has(key)) item.remove()
        else seen.add(key)
      }
      const first = incoming.firstElementChild
      if (!first) throw Error()
      const y = scrollY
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

if (!customElements.get('browse-results')) customElements.define('browse-results', BrowseResults)
