class StoreMenu extends HTMLElement {
  connectedCallback() {
    this.controller?.abort()
    this.controller = new AbortController()
    const { signal } = this.controller
    const close = () => this.querySelectorAll('details[open]').forEach(item => { item.open = false })
    this.addEventListener('toggle', event => {
      const item = event.target
      if (!item.open) return
      for (const other of item.parentElement.querySelectorAll(':scope > details[open]')) {
        if (item !== other) other.open = false
      }
    }, { capture: true, signal })
    this.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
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
  disconnectedCallback() { this.resize.disconnect() }
}

if (!customElements.get('shelf-controls')) customElements.define('shelf-controls', ShelfControls)

// Shopify replaces sections in the editor, so delegate from the document.
document.addEventListener('change', event => {
  if (event.target.matches('form.locales select')) event.target.form.requestSubmit()
})
