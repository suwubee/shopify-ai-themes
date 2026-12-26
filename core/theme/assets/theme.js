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
