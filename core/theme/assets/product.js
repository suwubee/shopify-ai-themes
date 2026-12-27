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
        reveal(index + direction * (event.key === 'ArrowRight' ? 1 : -1))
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
    const direction = this.matches(':dir(rtl)') ? -1 : 1
    rail.scrollLeft = direction * current * rail.clientWidth
    // Escape can arrive before a pending scroll event. Read the visible frame
    // before the dialog closes and the rail loses its layout.
    const remember = () => {
      if (rail.clientWidth) current = Math.round(direction * rail.scrollLeft / rail.clientWidth)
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
      if (choice) {
        event.preventDefault()
        this.select(choice)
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
    const featured = this.hasAttribute('data-featured')
    const view = new URL(location.href).searchParams.get('view')
    if (view && !featured) url.searchParams.set('view', view)
    const previous = this.querySelector('form.purchase')
    const count = previous.elements.quantity.value
    const plan = previous.elements.selling_plan?.value
    this.busy(true)
    this.querySelector('[data-buy-error]').textContent = ''
    try {
      url.searchParams.set('section_id', featured ? 'featured-product' : this.dataset.section)
      const response = await fetch(url, { signal: request.signal })
      if (!response.ok) throw Error()
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      if (request.signal.aborted) return
      const next = doc.querySelector('product-view')
      const selectors = ['[data-product-media]', '[data-product-controls]', '[data-product-facts]']
      if (!next?.querySelector('.purchase') || selectors.some(s => !next.querySelector(s))) throw Error()
      const facts = featured ? [] : await variantFacts(this, next, url, request.signal)
      if (request.signal.aborted) return
      const restore = choice === document.activeElement
      const share = this.querySelector('product-share')
      if (share) {
        share.querySelector('label').hidden = true
        share.querySelector('[role=status]').textContent = ''
      }
      // Preserve merchant and app additions to the form, including file inputs.
      const oldFields = previous.querySelector('[data-variant-fields]')
      const newForm = next.querySelector('form.purchase')
      if (featured) newForm.querySelector('.buy').setAttribute('form', previous.getAttribute('id'))
      oldFields.replaceWith(newForm.querySelector('[data-variant-fields]'))
      newForm.replaceWith(previous)
      for (const selector of selectors) this.querySelector(selector).replaceWith(next.querySelector(selector))
      for (const [range, replacement] of facts) {
        range.deleteContents()
        range.insertNode(replacement)
      }
      this.dispatchEvent(new Event('product:changed', { bubbles: true }))
      const { quantity, selling_plan: plans, id } = this.querySelector('form.purchase').elements
      quantity.value = count
      if (!quantity.validity.valid) quantity.value = quantity.min
      if (plans?.querySelector('option[value="' + plan + '"]')) plans.value = plan
      if (!featured) {
        const address = new URL(location.href)
        for (const key of ['variant', 'option_values']) address.searchParams.delete(key)
        if (id.value) address.searchParams.set('variant', id.value)
        else address.searchParams.set('option_values', url.searchParams.get('option_values'))
        history.replaceState(history.state, '', address)
      }
      if (restore) {
        const selected = this.querySelector('[data-choice="' + choice.dataset.choice + '"]')
        const target = selected?.closest('details')?.querySelector('summary') ?? selected
        target?.focus({ preventScroll: true })
      }
      this.update()
    } catch {
      if (!request.signal.aborted) this.querySelector('[data-buy-error]').textContent = this.dataset.error
    } finally {
      if (!request.signal.aborted) this.busy(false)
    }
  }

  busy(value) {
    this.toggleAttribute('data-loading', value)
    const accelerated = this.querySelector('.accelerated')
    if (accelerated) accelerated.inert = value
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
    const accelerated = this.querySelector('.accelerated')
    if (accelerated) accelerated.hidden = Boolean(plan?.value)
    this.position()
  }

  position() {
    const sticky = this.querySelector('.sticky-buy')
    const main = this.querySelector('.purchase .buy')
    if (!sticky || !main) return
    const rect = main.getBoundingClientRect()
    const bottom = document.querySelector('footer')?.getBoundingClientRect().top ?? Infinity
    const typing = document.activeElement?.matches('input:not([type=radio],[type=checkbox]), textarea, select')
    // Leave room for the bottom gesture area before handing back to the inline button.
    sticky.hidden = innerWidth >= 900 || bottom < innerHeight || typing ||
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
    if (section.querySelector('[data-featured-product]')) continue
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
