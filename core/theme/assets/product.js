class MediaGallery extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    const track = this.querySelector('.media-track')
    const slides = [...track.children]
    const thumbs = [...this.querySelectorAll('[data-photo]')]
    const position = this.querySelector('[data-position]')
    const [back, forward] = this.querySelectorAll('.media-index button')
    let index = slides.findIndex(slide => slide.classList.contains('specimen'))
    const reveal = i => {
      if (!slides[i]) return
      track.scrollLeft = i * track.clientWidth
      mark(i)
    }
    const mark = i => {
      if (!slides[i]) return
      if (i !== index) {
        const previous = slides[index]
        previous?.querySelector('video')?.pause()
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
    track.addEventListener('scroll', () => mark(Math.round(track.scrollLeft / track.clientWidth)), { signal })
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
        this.zoom(photo, slides, reveal)
      }
    }, { signal })
    track.addEventListener('keydown', event => {
      if (event.target.closest('video, model-viewer')) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        reveal(index + (event.key === 'ArrowRight' ? 1 : -1))
        track.focus({ preventScroll: true })
      }
    }, { signal })
  }

  zoom(photo, slides, reveal) {
    const photos = [...this.querySelectorAll('[data-zoom-image]')]
    const modal = document.createElement('dialog')
    modal.className = 'zoom'
    modal.setAttribute('aria-label', this.dataset.zoom)
    const close = document.createElement('button')
    close.type = 'button'
    close.textContent = '×'
    close.setAttribute('aria-label', this.dataset.close)
    const rail = document.createElement('div')
    rail.className = 'media-track'
    for (const link of photos) {
      const img = new Image()
      img.loading = 'lazy'
      img.alt = link.querySelector('img').alt
      img.src = link.href
      const frame = document.createElement('figure')
      frame.append(img)
      img.onclick = event => {
        if (!frame.classList.toggle('enlarged')) return
        const box = frame.getBoundingClientRect()
        frame.scrollLeft = (event.clientX - box.left) * 2 - box.width / 2
        frame.scrollTop = (event.clientY - box.top) * 2 - box.height / 2
      }
      rail.append(frame)
    }
    modal.append(close, rail)
    this.append(modal)
    modal.showModal()
    let current = photos.indexOf(photo)
    rail.scrollLeft = current * rail.clientWidth
    // Escape can arrive before a pending scroll event. Read the visible frame
    // before the dialog closes and the rail loses its layout.
    const remember = () => {
      if (rail.clientWidth) current = Math.round(rail.scrollLeft / rail.clientWidth)
    }
    modal.oncancel = remember
    close.onclick = () => {
      remember()
      modal.close()
    }
    modal.onkeydown = event => {
      remember()
      if (event.key === '+' || event.key === '-') {
        const frame = rail.children[current]
        frame.classList.toggle('enlarged', event.key === '+')
        frame.scrollLeft = frame.clientWidth / 2
        frame.scrollTop = frame.clientHeight / 2
      }
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      rail.scrollLeft += rail.clientWidth * (event.key === 'ArrowRight' ? 1 : -1)
    }
    modal.onclose = () => {
      const link = photos[current] ?? photo
      modal.remove()
      reveal(slides.indexOf(link.parentElement))
      link.focus({ preventScroll: true })
    }
  }

  disconnectedCallback() {
    this.resize.disconnect()
    this.events.abort()
  }
}

class GiftRecipient extends HTMLElement {
  connectedCallback() {
    const toggle = this.querySelector('[type=checkbox]')
    const fields = this.querySelector('.fields')
    const date = fields.querySelector('[type=date]')
    const today = new Date()
    fields.querySelector('[type=hidden]').value = today.getTimezoneOffset()
    const local = day => [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-')
    date.min = local(today)
    today.setDate(today.getDate() + 90)
    date.max = local(today)
    toggle.onchange = () => {
      fields.hidden = !toggle.checked
      for (const control of fields.querySelectorAll('input, textarea')) control.disabled = !toggle.checked
      fields.querySelector('[type=email]').required = toggle.checked
    }
    toggle.onchange()
    this.oninput = event => {
      const field = event.target
      if (!field.dataset.recipient) return
      field.removeAttribute('aria-invalid')
      field.nextElementSibling.textContent = ''
    }
  }

  mark(errors) {
    if (!errors || this.querySelector('.fields').hidden) return false
    const keys = Object.keys(errors.properties ?? errors).map(key => key.toLowerCase().replace(/[^a-z]/g, ''))
    for (const field of this.querySelectorAll('[data-recipient]')) {
      const key = field.dataset.recipient.replace('_', '')
      if (!keys.some(name => name === key || name.endsWith('recipient' + key))) continue
      field.setAttribute('aria-invalid', 'true')
      field.nextElementSibling.textContent = this.dataset.check
    }
    const first = this.querySelector('[aria-invalid]')
    first?.focus()
    return Boolean(first)
  }
}

if (!customElements.get('media-gallery')) customElements.define('media-gallery', MediaGallery)
if (!customElements.get('gift-recipient')) customElements.define('gift-recipient', GiftRecipient)

class ProductView extends HTMLElement {
  connectedCallback() {
    this.events?.abort()
    this.events = new AbortController()
    const { signal } = this.events
    this.addEventListener('click', event => {
      const choice = event.target.closest('[data-choice]')
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      if (choice && !choice.hasAttribute('data-linked')) {
        event.preventDefault()
        this.select(choice)
      }
    }, { signal })
    this.addEventListener('submit', event => {
      if (event.target.matches('.purchase') && (this.hasAttribute('data-loading') || this.querySelector('.purchase .buy').disabled)) event.preventDefault()
    }, { signal })
    for (const name of ['change', 'input']) this.addEventListener(name, event => {
      if (event.target.matches('[name=quantity], [name=selling_plan]')) this.update(name === 'change' ? event.target.name : false)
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
    const view = new URL(location.href).searchParams.get('view')
    if (view) url.searchParams.set('view', view)
    const previous = this.querySelector('form.purchase')
    const count = previous.elements.quantity?.value ?? this.count
    const plan = previous.elements.selling_plan?.value ?? this.plan
    this.busy(true)
    this.querySelector('[data-buy-error]').textContent = ''
    try {
      url.searchParams.set('section_id', this.dataset.section)
      const response = await fetch(url, { signal: request.signal })
      if (!response.ok) throw Error()
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      if (request.signal.aborted) return
      const next = doc.querySelector('product-view')
      // DOMParser parses noscript children as live controls in an inert document.
      next?.querySelector('[data-product-controls] > noscript')?.remove()
      const selectors = ['[data-product-media]', '[data-product-controls]', '[data-product-facts]']
      if (!next?.querySelector('.purchase') || selectors.some(s => !next.querySelector(s))) throw Error()
      const incoming = next.querySelector('[data-variant-fields]')?.dataset.selected
      if (url.searchParams.has('variant') && incoming !== url.searchParams.get('variant')) throw Error()
      if (!next.querySelector('[data-choice="' + choice.dataset.choice + '"][aria-current]')) throw Error()
      const facts = await variantFacts(this, next, url, request.signal)
      if (request.signal.aborted) return
      const restore = choice === document.activeElement
      // Preserve merchant and app additions to the form, including file inputs.
      const oldFields = previous.querySelector('[data-variant-fields]')
      const newForm = next.querySelector('form.purchase')
      oldFields.replaceWith(newForm.querySelector('[data-variant-fields]'))
      newForm.replaceWith(previous)
      for (const selector of selectors) this.querySelector(selector).replaceWith(next.querySelector(selector))
      for (const [range, replacement] of facts) {
        range.deleteContents()
        range.insertNode(replacement)
      }
      this.dispatchEvent(new Event('product:changed', { bubbles: true }))
      const { quantity, selling_plan: plans } = this.querySelector('form.purchase').elements
      this.count = count
      this.plan = plan
      if (quantity && count) {
        quantity.value = count
        if (!quantity.validity.valid) quantity.value = quantity.min
      }
      if (plans && plan) {
        if (![...plans.options].some(option => option.value === plan)) {
          if (plans.required) plans.selectedIndex = 0
          else {
            const prompt = new Option(plans.labels[0].firstChild.textContent.trim(), '')
            prompt.disabled = true
            plans.prepend(prompt)
            plans.selectedIndex = 0
          }
        } else plans.value = plan
      }
      const address = new URL(location.href)
      for (const key of ['variant', 'option_values']) address.searchParams.delete(key)
      if (incoming) address.searchParams.set('variant', incoming)
      else address.searchParams.set('option_values', url.searchParams.get('option_values'))
      history.replaceState(history.state, '', address)
      if (restore) {
        const selected = this.querySelector('[data-choice="' + choice.dataset.choice + '"]')
        const target = selected?.closest('details')?.querySelector('summary') ?? selected
        target?.focus({ preventScroll: true })
      }
      this.busy(false, true)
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
    const accelerated = this.querySelector('.accelerated')
    if (accelerated) accelerated.inert = value
    if (value) {
      for (const button of this.querySelectorAll('.buy')) button.disabled = true
    } else this.update(announce)
  }

  update(announce = false) {
    const fields = this.querySelector('form.purchase').elements
    const status = this.querySelector('[data-choice-status]')
    const describe = parts => {
      const options = [...this.querySelectorAll('[data-choice][aria-current]')].map(el => el.querySelector('span:last-of-type').textContent)
      status.textContent = [...options, ...parts].filter(Boolean).join(' · ')
    }
    if (!fields.quantity) {
      if (announce) describe([this.querySelector('.buy').textContent.trim()])
      this.position()
      return
    }
    const quantity = fields.quantity
    const count = quantity.valueAsNumber
    const rule = quantity.dataset
    const plan = fields.selling_plan
    const chosen = plan?.selectedOptions[0]
    let unit = chosen?.dataset.price || this.querySelector('.buy').dataset.unit
    const tiers = [...this.querySelectorAll('[data-break]')]
    const total = count + Number(rule.eligible)
    const active = tiers.filter(tier => total >= Number(tier.dataset.break)).at(-1)
    for (const tier of tiers) {
      tier.hidden = Boolean(plan?.value)
      tier.classList.toggle('earned', tier === active)
    }
    const hint = this.querySelector('[data-next-tier]')
    if (hint) {
      const next = tiers.find(tier => Number(tier.dataset.break) > total)
      hint.hidden = !next || Boolean(plan?.value) || !quantity.validity.valid ||
        quantity.max !== '' && Number(next.dataset.break) > Number(quantity.max) + Number(rule.eligible)
      if (!hint.hidden) hint.firstElementChild.textContent = next.textContent.trim()
    }
    if (!plan?.value && active) unit = active.dataset.price
    for (const terms of this.querySelectorAll('[data-terms]')) terms.hidden = terms.dataset.terms !== plan.value
    const limited = quantity.max !== '' && Number(quantity.max) < Number(quantity.min)
    const missing = plan && (!chosen || chosen.disabled)
    const ready = !limited && !missing && !this.matches('[data-loading], [data-stale]')
    for (const amount of this.querySelectorAll('[data-amount]')) {
      const action = amount.previousElementSibling
      action.textContent = limited ? action.dataset.limit : action.dataset.add
      amount.closest('button').disabled = !ready
      amount.hidden = limited || missing || !quantity.validity.valid
      if (!amount.hidden) amount.textContent = window.storeMoney(Number(unit) * count)
    }
    for (const control of this.querySelectorAll('.accelerated, shopify-payment-terms')) {
      control.hidden = !ready || Boolean(plan?.value) || !quantity.validity.valid
    }
    const effective = this.querySelector('[data-effective]')
    if (effective) {
      const adjusted = !limited && !missing && (plan?.value || active)
      effective.previousElementSibling.hidden = Boolean(adjusted)
      effective.hidden = !adjusted
      effective.textContent = window.storeMoney(Number(unit))
    }
    if (announce && (announce !== 'quantity' || unit !== this.lastPrice)) {
      const price = plan?.value ? chosen.textContent.trim() : missing ? this.querySelector('.identity .price')?.textContent.trim() : window.storeMoney(Number(unit))
      const availability = !limited && this.querySelector('.buy [data-amount]') ? status.dataset.available : this.querySelector('.buy').textContent.trim()
      describe([price, availability])
    }
    if (announce || this.lastPrice === undefined) this.lastPrice = unit
    this.position()
  }

  cartChanged(cart) {
    const { id, quantity } = this.querySelector('.purchase').elements
    if (!id || !quantity) return
    const rows = [...cart.querySelectorAll('[data-variant]')].filter(row => row.dataset.variant === id.value)
    const sum = items => items.reduce((n, row) => n + Number(row.querySelector('item-quantity input').defaultValue), 0)
    const existing = sum(rows)
    const rule = quantity.dataset
    rule.eligible = sum(rows.filter(row => !row.hasAttribute('data-plan')))
    quantity.min = existing >= Number(rule.min) ? quantity.step : Number(rule.min) - existing
    if (rule.cap) quantity.max = Number(rule.cap) - existing
    const label = this.querySelector('[data-existing-label]')
    label.hidden = !existing
    label.textContent = label.dataset.existingLabel.replace('#', existing)
    this.update()
  }

  position() {
    const sticky = this.querySelector('.sticky-buy')
    const main = this.querySelector('.purchase .buy')
    if (!sticky || !main) return
    const rect = main.getBoundingClientRect()
    const bottom = document.querySelector('footer')?.getBoundingClientRect().top ?? Infinity
    const typing = document.activeElement?.matches('input:not([type=radio],[type=checkbox]), textarea, select')
    // Leave room for the bottom gesture area before handing back to the inline button.
    sticky.hidden = innerWidth >= 900 || bottom < innerHeight || typing || main === document.activeElement ||
      Boolean(document.querySelector('store-menu details[open], .suggest:not([hidden])')) ||
      Boolean(document.querySelector('dialog[open]')) || (rect.bottom > 0 && rect.bottom <= innerHeight - 24)
  }
}

if (!customElements.get('product-view')) customElements.define('product-view', ProductView)

// Comments survive an empty result without leaving a gap. Replace only the
// variant-dependent ranges, preserving open forms and app-owned siblings.
function factRanges(root) {
  const ranges = new Map()
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_COMMENT)
  let start
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.data.startsWith('variant:')) start = node
    if (node.data !== '/variant' || !start) continue
    const range = root.ownerDocument.createRange()
    range.setStartAfter(start)
    range.setEndBefore(node)
    ranges.set(start.data, range)
    start = null
  }
  return ranges
}

async function variantFacts(view, next, url, signal) {
  const changes = []
  const jobs = []
  for (const section of document.querySelectorAll('main > .shopify-section')) {
    const current = factRanges(section)
    if (!current.size) continue
    const compare = source => {
      const updated = factRanges(source)
      for (const [key, range] of current) {
        if (!updated.has(key)) throw Error('Missing variant facts')
        changes.push([range, updated.get(key).cloneContents()])
      }
    }
    if (section.contains(view)) compare(next)
    else {
      const target = new URL(url)
      target.searchParams.set('section_id', section.id.slice('shopify-section-'.length))
      jobs.push(fetch(target, { signal }).then(async response => {
        if (!response.ok) throw Error()
        compare(new DOMParser().parseFromString(await response.text(), 'text/html').body)
      }))
    }
  }
  await Promise.all(jobs)
  return changes
}
