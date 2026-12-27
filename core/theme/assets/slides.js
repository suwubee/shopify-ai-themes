class PromoSlides extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    this.track = this.querySelector('.promotion-track')
    const total = this.track.children.length
    const nav = this.querySelector('.promotion-nav')
    nav.hidden = total < 2
    if (nav.hidden) {
      this.track.removeAttribute('tabindex')
      this.track.firstElementChild?.removeAttribute('inert')
      return
    }
    this.track.tabIndex = 0
    const [back, next] = nav.querySelectorAll('button')
    const output = nav.querySelector('output')
    const update = () => {
      const i = this.position
      const label = (i + 1) + ' / ' + total
      if (output.value !== label) output.value = label
      for (const [index, slide] of [...this.track.children].entries()) slide.inert = i !== index
    }
    back.onclick = () => this.show(this.position - 1)
    next.onclick = () => this.show(this.position + 1)
    this.track.addEventListener('scroll', update, { signal })
    this.track.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      this.track.focus({ preventScroll: true })
      this.show(this.position + (event.key === 'ArrowRight' ? 1 : -1) * this.direction)
    }, { signal })
    update()
  }

  get direction() { return this.matches(':dir(rtl)') ? -1 : 1 }
  get position() { return Math.round(Math.abs(this.track.scrollLeft) / this.track.clientWidth) || 0 }

  show(index) {
    const count = this.track.children.length
    this.track.scrollLeft = this.direction * ((index + count) % count) * this.track.clientWidth
  }

  disconnectedCallback() { this.events.abort() }
}

if (!customElements.get('promo-slides')) customElements.define('promo-slides', PromoSlides)
