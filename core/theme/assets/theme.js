class StoreMenu extends HTMLElement {
  connectedCallback() {
    this.controller?.abort()
    this.controller = new AbortController()
    const { signal } = this.controller
    const menu = this.querySelector('details')
    this.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary').focus()
      }
    }, { signal })
    document.addEventListener('pointerdown', event => {
      if (!this.contains(event.target)) menu.open = false
    }, { signal })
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

class CopyCoupon extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector('button')
    button.hidden = !navigator.clipboard
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(this.querySelector('code').textContent.trim())
        button.textContent = button.dataset.copied
      } catch { button.hidden = true }
    }
    const expire = () => {
      const remaining = Number(this.dataset.end) * 1000 - Date.now()
      if (remaining <= 0) this.parentElement.hidden = true
      else this.timer = setTimeout(expire, Math.min(remaining, 2147483647))
    }
    expire()
  }
  disconnectedCallback() { clearTimeout(this.timer) }
}
if (!customElements.get('copy-coupon')) customElements.define('copy-coupon', CopyCoupon)
