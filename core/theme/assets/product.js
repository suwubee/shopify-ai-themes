class MediaGallery extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const track = this.querySelector('.media-track')
    const direction = this.matches(':dir(rtl)') ? -1 : 1
    const slides = [...track.children]
    const thumbs = [...this.querySelectorAll('[data-photo]')]
    const position = this.querySelector('[data-position]')
    const [back, forward] = this.querySelectorAll('.media-index button')
    let index = slides.findIndex(slide => slide.classList.contains('specimen'))
    const reveal = i => {
      if (!slides[i]) return
      track.scrollLeft = direction * i * track.clientWidth
      mark(i)
    }
    const mark = i => {
      if (!slides[i]) return
      if (i !== index) {
        const previous = slides[index]
        previous?.querySelector('video')?.pause()
        previous?.querySelector('model-viewer')?.controlsUI?.pause()
        const frame = previous?.querySelector('iframe')
        if (frame) frame.src = frame.src
      }
      index = i
      if (position) {
        if (position.textContent !== String(i + 1)) position.textContent = i + 1
        back.disabled = i === 0
        forward.disabled = i === slides.length - 1
      }
      slides.forEach((slide, j) => {
        slide.classList.toggle('specimen', j === i)
        slide.inert = j !== i
        if (j === i) thumbs[j]?.setAttribute('aria-current', 'true')
        else thumbs[j]?.removeAttribute('aria-current')
      })
      const thumb = thumbs[i]
      if (thumb) {
        const list = thumb.parentElement
        const top = thumb.getBoundingClientRect().top - list.getBoundingClientRect().top
        if (top < 0 || top + thumb.offsetHeight > list.clientHeight) list.scrollTop += top
      }
    }
    if (position) {
      back.onclick = () => reveal(index - 1)
      forward.onclick = () => reveal(index + 1)
    }
    reveal(Math.max(0, index))
    this.resize = new ResizeObserver(() => reveal(index))
    this.resize.observe(track)
    track.addEventListener('scroll', () => mark(Math.round(direction * track.scrollLeft / track.clientWidth)), { signal })
    // Defer the viewer and full-size source until a shopper inspects a photo.
    let viewer
    const details = () => viewer ??= import(this.dataset.viewer).then(m => m.load(this.dataset.viewerStyle))
    track.addEventListener('pointerdown', event => {
      if (event.target.closest('[data-zoom-image]')) details().catch(() => {})
    }, { signal })
    track.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !event.target.matches('[data-zoom-image] > img')) return
      details().then(({ magnify }) => magnify(event, signal), () => {})
    }, { signal })
    this.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const thumb = event.target.closest('[data-photo]')
      if (thumb) {
        event.preventDefault()
        reveal(thumbs.indexOf(thumb))
      }
      const photo = event.target.closest('[data-zoom-image]')
      if (photo && typeof HTMLDialogElement !== 'undefined') {
        event.preventDefault()
        details().then(({ openViewer }) => {
          if (!signal.aborted && !this.querySelector('.zoom')) openViewer(this, photo, slides, reveal, signal)
        }, () => { if (!signal.aborted) location.assign(photo.href) })
      }
    }, { signal })
    track.addEventListener('keydown', event => {
      if (event.target.closest('video, model-viewer')) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        reveal(index + direction * (event.key === 'ArrowRight' ? 1 : -1))
        track.focus({ preventScroll: true })
      }
    }, { signal })
  }

  disconnectedCallback() {
    this.resize.disconnect()
    this.events.abort()
  }
}

if (!customElements.get('media-gallery')) customElements.define('media-gallery', MediaGallery)

class ProductView extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    this.addEventListener('click', event => {
      const choice = event.target.closest('[data-product-controls] .choices a[data-choice]')
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      if (choice && !this.useLinks && !choice.hasAttribute('data-linked')) {
        event.preventDefault()
        this.select(choice)
      }
    }, { signal })
    this.addEventListener('submit', event => {
      if (event.target.matches('[data-product-controls] > form.purchase') && (this.hasAttribute('data-loading') || event.target.querySelector('[data-variant-fields] .buy').disabled)) event.preventDefault()
    }, { signal })
    for (const name of ['change', 'input']) this.addEventListener(name, event => {
      const field = event.target
      if (field.matches('[name=quantity], [name=selling_plan]') && field.form?.matches('[data-product-controls] > form.purchase')) {
        this.update(name === 'change' ? field.name : false)
      }
    }, { signal })
    for (const name of ['scroll', 'resize', 'focusin', 'focusout', 'toggle']) {
      window.addEventListener(name, () => this.position(), { signal, passive: true, capture: true })
    }
    const gift = this.querySelector('template[data-gift]')
    if (gift) {
      gift.replaceWith(gift.content)
      this.querySelector('gift-recipient [aria-invalid]')?.focus()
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

  recipientError(errors) {
    return this.querySelector('gift-recipient')?.mark(errors)
  }

  async select(choice) {
    if (this.hasAttribute('data-adding')) return
    this.pending?.abort()
    const request = new AbortController()
    this.pending = request
    const url = new URL(choice.href)
    const featured = this.hasAttribute('data-featured')
    const view = new URL(location.href).searchParams.get('view')
    if (view && !featured) url.searchParams.set('view', view)
    this.busy(true)
    this.querySelector('[data-buy-error]').textContent = ''
    try {
      url.searchParams.set('section_id', featured ? 'featured-product' : this.dataset.section)
      const [module, response] = await Promise.all([
        import(this.dataset.variants).catch(error => {
          this.useLinks = true
          throw error
        }),
        fetch(url, { signal: request.signal })
      ])
      if (request.signal.aborted) return
      if (!response.ok) throw Error()
      await module.applySelection(this, choice, url, request, response)
    } catch {
      if (request.signal.aborted) return
      this.removeAttribute('data-loading')
      this.setAttribute('data-stale', '')
      this.querySelector('[data-buy-error]').textContent = this.dataset.error
    }
  }

  busy(value, announce = false) {
    this.toggleAttribute('data-loading', value)
    if (!value) this.removeAttribute('data-stale')
    const accelerated = this.querySelector('[data-variant-fields] .accelerated')
    if (accelerated) accelerated.inert = value
    if (value) {
      for (const button of this.querySelectorAll('[data-product-controls] .buy[data-unit]')) button.disabled = true
    } else this.update(announce)
  }

  update(announce = false) {
    const controls = this.querySelector('[data-product-controls]')
    const fields = controls.querySelector('[data-variant-fields]')
    const quantity = fields.querySelector('item-quantity input')
    const buy = fields.querySelector('.buy[data-unit]')
    const status = this.querySelector('[data-choice-status]')
    const describe = parts => {
      const options = [...controls.querySelectorAll('[data-choice][aria-current]')].map(el => el.querySelector('span:last-of-type').textContent)
      status.textContent = [...options, ...parts].filter(Boolean).join(' · ')
    }
    if (!quantity) {
      if (announce) describe([buy.textContent.trim()])
      this.position()
      return
    }
    const count = quantity.valueAsNumber
    const rule = quantity.dataset
    const plan = fields.querySelector('select[name=selling_plan]')
    // A linked app field can submit a plan without exposing its price to the theme.
    const linked = !plan && quantity.form.elements.selling_plan
    const appPlan = linked?.value && !linked.matches?.(':disabled, :is([type=radio], [type=checkbox]):not(:checked)')
    const subscription = plan?.value || appPlan
    const chosen = plan?.selectedOptions[0]
    let unit = chosen?.dataset.price || buy.dataset.unit
    const tiers = [...controls.querySelectorAll('[data-break]')]
    const total = count + Number(rule.eligible)
    const active = tiers.filter(tier => total >= Number(tier.dataset.break)).at(-1)
    for (const tier of tiers) {
      tier.hidden = Boolean(subscription)
      tier.classList.toggle('earned', tier === active)
    }
    const hint = controls.querySelector('[data-next-tier]')
    if (hint && tiers.length) {
      const next = tiers.find(tier => Number(tier.dataset.break) > total)
      const standalone = tiers.find(tier => Number(tier.dataset.break) > count)
      hint.hidden = !next || next === standalone || Boolean(subscription) || !quantity.validity.valid ||
        quantity.max !== '' && Number(next.dataset.break) > Number(quantity.max) + Number(rule.eligible)
      if (!hint.hidden) hint.firstElementChild.textContent = next.textContent.trim()
    }
    if (!subscription && active) unit = active.dataset.price
    for (const terms of fields.querySelectorAll('[data-terms]')) terms.hidden = terms.dataset.terms !== plan.value
    const limited = quantity.max !== '' && Number(quantity.max) < Number(quantity.min)
    const missing = plan && (!chosen || chosen.disabled)
    const ready = !limited && !missing && !this.matches('[data-loading], [data-stale]')
    for (const amount of controls.querySelectorAll('.buy[data-unit] > [data-amount]')) {
      const action = amount.previousElementSibling
      action.textContent = limited ? action.dataset.limit : action.dataset.add
      amount.closest('button').disabled = !ready
      amount.hidden = limited || missing || Boolean(appPlan) || !quantity.validity.valid
      if (!amount.hidden) amount.textContent = window.storeMoney(Number(unit) * count)
    }
    for (const control of fields.querySelectorAll('.accelerated, shopify-payment-terms')) {
      control.hidden = !ready || Boolean(subscription) || !quantity.validity.valid
    }
    const effective = controls.querySelector('[data-effective]')
    if (effective) {
      const adjusted = !limited && !missing && !appPlan && (plan?.value || active)
      effective.previousElementSibling.hidden = Boolean(adjusted)
      effective.hidden = !adjusted
      effective.textContent = window.storeMoney(Number(unit))
    }
    if (announce && (announce !== 'quantity' || unit !== this.lastPrice)) {
      const price = appPlan ? '' : plan?.value ? chosen.textContent.trim() : missing ? controls.querySelector('.identity .price')?.textContent.trim() : window.storeMoney(Number(unit))
      const availability = !limited && buy.querySelector('[data-amount]') ? status.dataset.available : buy.textContent.trim()
      describe([price, availability])
    }
    if (announce || this.lastPrice === undefined) this.lastPrice = unit
    this.position()
  }

  cartChanged(cart) {
    const fields = this.querySelector('[data-variant-fields]')
    const id = fields.querySelector('[name=id]')
    const quantity = fields.querySelector('item-quantity input')
    if (!id || !quantity) return
    const rows = [...cart.querySelectorAll('[data-line][data-variant]')].filter(row => row.dataset.variant === id.value)
    const sum = items => items.reduce((n, row) => n + Number(row.querySelector('item-quantity input').defaultValue), 0)
    const existing = sum(rows)
    const rule = quantity.dataset
    rule.eligible = sum(rows.filter(row => !row.hasAttribute('data-plan')))
    quantity.min = existing >= Number(rule.min) ? quantity.step : Number(rule.min) - existing
    if (rule.cap) quantity.max = Number(rule.cap) - existing
    const label = fields.querySelector('[data-existing-label]')
    label.hidden = !existing
    label.textContent = label.dataset.existingLabel.replace('#', existing)
    this.update()
  }

  position() {
    const sticky = this.querySelector('[data-product-controls] .sticky-buy')
    if (!sticky) return
    let hide = innerWidth >= 900
    if (!hide) {
      const main = this.querySelector('[data-variant-fields] .buy[data-unit]')
      if (!main) return
      hide = main === document.activeElement ||
        document.activeElement?.matches('input:not([type=radio],[type=checkbox]), textarea, select') ||
        Boolean(document.querySelector('store-menu details[open], .suggest:not([hidden]), dialog[open]'))
      if (!hide) {
        const { bottom } = main.getBoundingClientRect()
        // Reserve 24px for the phone gesture area.
        hide = (bottom > 0 && bottom <= innerHeight - 24) || document.querySelector('footer')?.getBoundingClientRect().top < innerHeight
      }
    }
    sticky.toggleAttribute('hidden', hide)
  }
}

if (!customElements.get('product-view')) customElements.define('product-view', ProductView)
