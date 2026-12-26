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
    const untilClock = left - 14 * 86400000
    if (timer) timer.hidden = untilClock > 0
    if (timer?.hidden) {
      timer.textContent = ''
    } else if (timer) {
      const seconds = Math.ceil(left / 1000)
      const days = Math.floor(seconds / 86400)
      timer.textContent = (days ? days + timer.dataset.days + ' ' : '') + [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
        .map(value => String(value).padStart(2, '0')).join(':')
    }
    const next = timer?.hidden ? Math.min(untilClock, 60000) : timer ? 1000 : 60000
    this.timer = setTimeout(this.tick, Math.min(left, next))
  }
  disconnectedCallback() {
    clearTimeout(this.timer)
    window.removeEventListener('pageshow', this.tick)
    document.removeEventListener('visibilitychange', this.tick)
  }
}

if (!customElements.get('copy-coupon')) customElements.define('copy-coupon', class extends Reading {})
if (!customElements.get('live-reading')) customElements.define('live-reading', Reading)
