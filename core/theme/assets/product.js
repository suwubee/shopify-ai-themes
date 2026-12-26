class ProductView extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    this.addEventListener('click', event => {
      const choice = event.target.closest('[data-choice]')
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      if (choice) {
        event.preventDefault()
        this.select(choice)
      }
      const photo = event.target.closest('[data-photo]')
      if (photo) {
        event.preventDefault()
        const main = this.querySelector('.specimen img')
        main.removeAttribute('srcset')
        main.src = photo.href
        main.alt = photo.querySelector('img').alt
        this.querySelector('[data-photo][aria-current]')?.removeAttribute('aria-current')
        photo.setAttribute('aria-current', 'true')
      }
    }, { signal })
    for (const name of ['change', 'input']) this.addEventListener(name, () => this.update(), { signal })
    for (const name of ['scroll', 'resize', 'focusin', 'focusout', 'toggle']) {
      window.addEventListener(name, () => this.position(), { signal, passive: true, capture: true })
    }
    this.observer = new ResizeObserver(() => this.position())
    this.observer.observe(this.querySelector('.decision'))
    this.update()
  }

  disconnectedCallback() {
    this.events.abort()
    this.observer.disconnect()
    this.pending?.abort()
  }

  async select(choice) {
    if (this.hasAttribute('data-adding')) return
    this.pending?.abort()
    const request = new AbortController()
    this.pending = request
    const url = new URL(choice.href)
    const view = new URL(location.href).searchParams.get('view')
    if (view) url.searchParams.set('view', view)
    const previous = this.querySelector('form.purchase')
    const count = previous.elements.quantity.value
    const plan = previous.elements.selling_plan?.value
    this.busy(true)
    this.querySelector('[data-buy-error]').textContent = ''
    try {
      url.searchParams.set('section_id', this.dataset.section)
      const response = await fetch(url, { signal: request.signal })
      if (!response.ok) throw Error()
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      if (request.signal.aborted) return
      const next = doc.querySelector('product-view')
      const selectors = ['[data-product-media]', '[data-product-controls]']
      if (!next?.querySelector('.purchase') || selectors.some(s => !next.querySelector(s))) throw Error()
      const restore = choice === document.activeElement
      for (const selector of selectors) this.querySelector(selector).replaceWith(next.querySelector(selector))
      const { quantity, selling_plan: plans, id } = this.querySelector('form.purchase').elements
      quantity.value = count
      if (!quantity.validity.valid) quantity.value = quantity.min
      if (plans?.querySelector('option[value="' + plan + '"]')) plans.value = plan
      const address = new URL(location.href)
      for (const key of ['variant', 'option_values']) address.searchParams.delete(key)
      if (id.value) address.searchParams.set('variant', id.value)
      else address.searchParams.set('option_values', url.searchParams.get('option_values'))
      history.replaceState(history.state, '', address)
      if (restore) this.querySelector('[data-choice="' + choice.dataset.choice + '"]')?.focus({ preventScroll: true })
      this.update()
    } catch {
      if (!request.signal.aborted) this.querySelector('[data-buy-error]').textContent = this.dataset.error
    } finally {
      if (!request.signal.aborted) this.busy(false)
    }
  }

  busy(value) {
    this.toggleAttribute('data-loading', value)
    for (const button of this.querySelectorAll('.buy:has([data-amount])')) button.disabled = value
  }

  update() {
    const fields = this.querySelector('form.purchase').elements
    const count = fields.quantity.valueAsNumber
    const plan = fields.selling_plan
    const chosen = plan?.selectedOptions?.[0] ?? plan
    let unit = chosen?.dataset.price || this.querySelector('.buy').dataset.unit
    const tiers = [...this.querySelectorAll('[data-break]')]
    const active = tiers.filter(tier => count >= Number(tier.dataset.break)).at(-1)
    for (const tier of tiers) {
      tier.hidden = Boolean(plan?.value)
      tier.classList.toggle('earned', tier === active)
    }
    if (!plan?.value && active) unit = active.dataset.price
    if (fields.quantity.validity.valid) {
      for (const amount of this.querySelectorAll('[data-amount]')) {
        amount.textContent = window.storeMoney(Number(unit) * count)
      }
    }
    this.position()
  }

  position() {
    const sticky = this.querySelector('.sticky-buy')
    const main = this.querySelector('.purchase .buy')
    if (!sticky || !main) return
    const rect = main.getBoundingClientRect()
    const bottom = document.querySelector('footer')?.getBoundingClientRect().top ?? Infinity
    const typing = document.activeElement?.matches('input:not([type=radio],[type=checkbox]), textarea, select')
    sticky.hidden = innerWidth >= 900 || bottom < innerHeight || typing ||
      Boolean(document.querySelector('store-menu details[open], .suggest:not([hidden])')) ||
      Boolean(document.querySelector('dialog[open]')) || (rect.bottom > 0 && rect.bottom <= innerHeight)
  }
}

if (!customElements.get('product-view')) customElements.define('product-view', ProductView)
