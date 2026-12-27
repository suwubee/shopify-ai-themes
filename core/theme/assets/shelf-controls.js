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
