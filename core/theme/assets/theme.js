class StoreMenu extends HTMLElement {
  connectedCallback() {
    this.controller?.abort()
    this.controller = new AbortController()
    const { signal } = this.controller
    const close = () => this.querySelectorAll('details[open]').forEach(item => { item.open = false })
    const flyout = this.querySelector('.flyout')
    if (flyout && typeof HTMLDialogElement !== 'undefined') {
      const root = this.querySelector('details')
      const trigger = root.querySelector('summary')
      const drawer = document.createElement('dialog')
      drawer.className = 'menu-drawer'
      drawer.setAttribute('aria-label', flyout.getAttribute('aria-label'))
      const finish = () => {
        close()
        drawer.close()
        root.append(flyout)
        drawer.remove()
        trigger.focus({ preventScroll: true })
      }
      const back = item => {
        item.open = false
        item.querySelector('summary').focus()
      }
      const exit = flyout.querySelector('[data-close-menu]')
      exit.hidden = false
      exit.onclick = finish
      for (const button of flyout.querySelectorAll('[data-back]')) {
        button.hidden = false
        button.onclick = () => back(button.closest('details'))
      }
      drawer.oncancel = event => {
        event.preventDefault()
        const branch = [...flyout.querySelectorAll('details[open]')].at(-1)
        if (branch) back(branch)
        else finish()
      }
      drawer.onclick = event => {
        const box = drawer.getBoundingClientRect()
        if (event.target === drawer && (event.clientX < box.left || event.clientX > box.right)) finish()
      }
      root.ontoggle = () => {
        if (!root.open || drawer.open) return
        root.append(drawer)
        drawer.append(flyout)
        drawer.showModal()
      }
      window.addEventListener('resize', () => {
        if (drawer.open && !this.getClientRects().length) finish()
      }, { signal })
    }
    this.addEventListener('toggle', event => {
      const item = event.target
      if (!item.open) return
      if (item.matches('.branch')) {
        const panel = item.querySelector('.submenu')
        if (flyout?.closest('dialog')) panel.querySelector('[data-back]').focus()
        if (item.matches('.links > .branch')) {
          panel.style.transform = ''
          const box = panel.getBoundingClientRect()
          const bounds = this.closest('.mast').getBoundingClientRect()
          const shift = Math.max(bounds.left - box.left, Math.min(0, bounds.right - box.right))
          if (shift) panel.style.transform = 'translateX(' + shift + 'px)'
        }
      }
      for (const other of item.parentElement.querySelectorAll(':scope > details[open]')) {
        if (item !== other) other.open = false
      }
    }, { capture: true, signal })
    this.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.target.closest('dialog')) return
      const item = event.target.closest('details[open]')
      if (item) {
        item.open = false
        item.querySelector('summary').focus()
      } else close()
    }, { signal })
    for (const name of ['pointerdown', 'focusin']) {
      document.addEventListener(name, event => {
        if (!this.contains(event.target)) close()
      }, { signal })
    }
  }

  disconnectedCallback() {
    this.controller?.abort()
  }
}

if (!customElements.get('store-menu')) customElements.define('store-menu', StoreMenu)

class ItemQuantity extends HTMLElement {
  connectedCallback() {
    const input = this.querySelector('input')
    for (const button of this.querySelectorAll('[data-step]')) {
      button.hidden = false
      button.onclick = () => {
        const before = input.value
        input.stepUp(Number(button.dataset.step))
        if (before !== input.value) input.dispatchEvent(new Event('change', { bubbles: true }))
      }
    }
  }
}
if (!customElements.get('item-quantity')) customElements.define('item-quantity', ItemQuantity)

// Infer both separators and the currency position from the shop's Liquid money format.
const sample = document.body.dataset.money
window.storeMoney = cents => sample.replace(/1(.)?234(.)?56[78](?:(.)89)?/u, (_, group, second, decimal) => {
  const [whole, fraction] = (cents / 100).toFixed(decimal ? 2 : 0).split('.')
  const digits = whole.replace(/\B(?=(\d{3})+(?!\d))/g, second ?? group ?? '')
  return decimal ? digits + decimal + fraction : digits
})

for (const table of document.querySelectorAll('.prose table, .shopify-policy__body table')) {
  if (table.rows[0]?.cells.length <= 3) continue
  const scroll = document.createElement('div')
  scroll.className = 'table-scroll'
  scroll.tabIndex = 0
  table.replaceWith(scroll)
  scroll.append(table)
}

class ShelfControls extends HTMLElement {
  connectedCallback() {
    const rail = this.closest('.shelf, .shortcut-row').querySelector('.grid, .shortcuts')
    if (rail.children.length < 2) return
    const [previous, next] = this.querySelectorAll('button')
    const refresh = () => {
      this.hidden = rail.scrollWidth <= rail.clientWidth
      const offset = Math.abs(rail.scrollLeft)
      previous.disabled = offset <= 1
      next.disabled = offset + rail.clientWidth >= rail.scrollWidth - 1
    }
    const move = direction => {
      const step = rail.children[1].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left
      rail.scrollBy({ left: direction * step * Math.max(1, Math.floor(rail.clientWidth / Math.abs(step))) })
      refresh()
    }
    previous.onclick = () => move(-1)
    next.onclick = () => move(1)
    rail.onscroll = refresh
    this.resize = new ResizeObserver(refresh)
    this.resize.observe(rail)
    refresh()
  }
  disconnectedCallback() { this.resize?.disconnect() }
}

if (!customElements.get('shelf-controls')) customElements.define('shelf-controls', ShelfControls)

// Shopify can return the same result on multiple forms of a single type.
const feedback = [...document.querySelectorAll('form [data-feedback]')]
if (feedback.length) {
  const current = feedback.find(el => el.closest('form').id === location.hash.slice(1)) ?? feedback[0]
  for (const message of feedback) {
    if (message !== current) message.remove()
  }
  current.closest('form').setAttribute('data-submitted', '')
  // Let the browser navigate to the form fragment before focusing its result.
  window.addEventListener('pageshow', () => requestAnimationFrame(() => current.focus()), { once: true })
}

// Shopify replaces sections in the editor, so delegate from the document.
document.addEventListener('change', event => {
  if (event.target.matches('form.locales select')) event.target.form.requestSubmit()
})

class StoreSearch extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const input = this.querySelector('input')
    const panel = this.querySelector('.suggest')
    const status = this.querySelector('[role=status]')
    const close = () => {
      input.setAttribute('aria-expanded', 'false')
      status.textContent = ''
      clearTimeout(this.timer)
      this.request?.abort()
      panel.hidden = true
    }
    input.addEventListener('compositionend', () => input.dispatchEvent(new Event('input')), { signal })
    input.addEventListener('input', event => {
      close()
      const q = input.value.trim()
      if (!q || event.isComposing) return
      this.timer = setTimeout(async () => {
        const controller = new AbortController()
        this.request = controller
        const url = new URL(this.dataset.suggest, location.origin)
        const productsOnly = this.dataset.scope === 'products'
        url.search = new URLSearchParams({ q, section_id: 'predictive-search',
          'resources[type]': productsOnly ? 'product' : 'product,query,collection,article,page',
          'resources[limit]': productsOnly ? '5' : '10' })
        try {
          const response = await fetch(url, { signal: controller.signal })
          if (!response.ok) return
          const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
          const matches = doc.querySelector('[data-matches]')
          if (controller.signal.aborted || !matches) return
          panel.replaceChildren(matches)
          panel.hidden = false
          input.setAttribute('aria-expanded', 'true')
          status.textContent = panel.getAttribute('aria-label') + ' ' + matches.querySelectorAll('a').length
        } catch { /* Keep native search available. */ }
      }, 200)
    }, { signal })
    this.addEventListener('keydown', event => {
      if (event.isComposing || panel.hidden) return
      if (event.key === 'Tab') {
        if (panel.contains(event.target)) input.focus()
        close()
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        input.focus()
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const choices = [input, ...panel.querySelectorAll('a')]
        const offset = event.key === 'ArrowDown' ? 1 : -1
        choices[(choices.indexOf(event.target) + offset + choices.length) % choices.length].focus()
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

if (!customElements.get('store-search')) customElements.define('store-search', StoreSearch)
