const views = () => [...document.querySelectorAll('cart-view[data-section]')]
const status = document.querySelector('[data-cart-status]')
const lines = root => [...root.querySelectorAll('[data-line]')]
const lineFor = (root, key) => lines(root).find(line => line.dataset.line === key)
const control = (root, key) => key ? lineFor(root, key)?.querySelector('item-quantity input') :
  root.querySelector('.lines > form [name=note]')
const drafts = new Map()
let writing
let checkout

function reflect() {
  document.documentElement.toggleAttribute('data-cart-editing', writing || drafts.size > 0)
  for (const view of views()) {
    const express = view.querySelector('.cart-express')
    if (express) express.hidden = writing || drafts.size > 0 || view.hasAttribute('data-retry')
    if (writing) view.setAttribute('aria-busy', 'true')
    else view.removeAttribute('aria-busy')
  }
}

function announce(text) {
  // showModal makes the document status inert while the drawer is open.
  status.textContent = text
  const live = document.querySelector('.drawer[open] [data-drawer-status]')
  if (live) live.textContent = text
}

function report(view, key, message) {
  const error = lineFor(view, key)?.querySelector('[data-line-error]') ?? view.querySelector('[data-cart-error]')
  error.textContent = message
  control(view, key)?.setAttribute('aria-invalid', 'true')
  if (checkout) error.focus()
  checkout = null
}

function apply(sections) {
  const targets = views().map(view => {
    const html = sections?.[view.dataset.section]
    const body = html && new DOMParser().parseFromString(html, 'text/html').querySelector('[data-basket]')
    if (!body) throw Error()
    return { view, body }
  })
  for (const { view, body } of targets) {
    const active = document.activeElement
    const line = active.closest('[data-line]')
    const index = lines(view).indexOf(line)
    const step = active.dataset.step
    const note = control(view, '')
    const focusNote = note === active
    const area = control(body, '')
    if (area && note?.closest('details').open) area.closest('details').open = true
    // A second line can finish saving after the first one was refused.
    for (const error of view.querySelectorAll('[data-line-error]:not(:empty)')) {
      const key = error.closest('[data-line]').dataset.line
      const row = lineFor(body, key)
      if (!row) continue
      row.querySelector('[data-line-error]').textContent = error.textContent
      control(body, key).setAttribute('aria-invalid', 'true')
    }
    // Preserve edits made after the request started, including an unfinished number.
    for (const [key, draft] of drafts) {
      const field = control(body, key)
      if (field) field.value = draft.value
    }
    view.querySelector('[data-basket]').replaceWith(body)
    if (focusNote && area) {
      area.focus({ preventScroll: true })
      area.setSelectionRange(note.selectionStart, note.selectionEnd)
    } else if (index >= 0) {
      const next = lineFor(view, line.dataset.line) ?? lines(view)[index] ?? lines(view).at(-1)
      const node = next?.querySelector(step ? '[data-step="' + step + '"]' : 'item-quantity input') ??
        view.querySelector('.empty a')
      node?.focus({ preventScroll: true })
    }
  }
  const { count, announcement } = targets[0].body.dataset
  for (const badge of document.querySelectorAll('[data-cart-count]')) {
    badge.textContent = count === '0' ? '' : count
    badge.parentElement.setAttribute('aria-label', badge.dataset.label + ' (' + count + ')')
  }
  announce(announcement)
  for (const product of document.querySelectorAll('product-view')) product.cartChanged?.(targets[0].body)
}

async function saveCart(action, data, notice) {
  const targets = views().map(item => item.dataset.section)
  const address = new URL(location.href)
  address.searchParams.delete('section_id')
  address.searchParams.delete('sections')
  address.hash = ''
  const context = address.href.slice(address.origin.length)
  const headers = { Accept: 'application/json' }
  let body
  if (data instanceof FormData) {
    data.set('sections', targets.join(','))
    data.set('sections_url', context)
    body = data
  } else {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify({ ...data, sections: targets, sections_url: context })
  }
  let failure
  let accepted = false
  try {
    const response = await fetch(status.dataset[action], { method: 'POST', headers, body })
    const result = await response.json()
    if (!response.ok || result.status >= 400) {
      throw Object.assign(Error(), { status: response.status, description: result.errors ?? result.description })
    }
    accepted = true
    if (action === 'update' && 'note' in result && (result.note ?? '') === data.note) {
      for (const view of views()) {
        const note = control(view, '')
        if (!note) continue
        view.removeAttribute('data-retry')
        note.removeAttribute('aria-invalid')
        view.querySelector('[data-cart-error]').textContent = ''
        note.defaultValue = data.note
        note.value = drafts.get('')?.value ?? data.note
        if (note.value) note.closest('details').open = true
      }
      announce(status.dataset.saved)
      return
    }
    apply(result.sections)
    return
  } catch (error) { failure = error }
  // A field validation response is definitive. Return focus without a second round trip.
  if (action === 'add' && failure.status === 422) {
    if (typeof failure.description === 'object') throw failure
    // Shopify can add the remaining stock on a 422. Show the reason now
    // while the single recovery read reconciles the actual quantity.
    if (notice && typeof failure.description === 'string') notice.textContent = failure.description
  }
  // A lost response can still have committed. Read once, never replay.
  address.searchParams.set('sections', targets.join(','))
  try {
    const fresh = await fetch(address, { signal: AbortSignal.timeout?.(8000) })
    if (!fresh.ok) throw Error()
    apply(await fresh.json())
  } catch {
    throw failure
  }
  if (failure.description || action === 'add' && !accepted) throw failure
}

export async function add(data, notice) {
  if (writing || drafts.size) throw Error()
  writing = {}
  reflect()
  try { await saveCart('add', data, notice) }
  finally {
    writing = null
    drain()
  }
}

async function drain() {
  if (writing) return
  const entry = [...drafts].find(([, draft]) => draft.ready)
  if (!entry) {
    reflect()
    if (checkout && !drafts.size) {
      const button = checkout.querySelector('[name=checkout]')
      checkout = null
      button?.form.requestSubmit(button)
    }
    return
  }
  const [key, { view, value }] = entry
  drafts.delete(key)
  const field = control(view, key)
  if (!field || value !== 0 && !field.validity.valid) {
    report(view, key, field?.validationMessage || status.dataset.unsaved)
    return drain()
  }
  writing = { key }
  reflect()
  const index = lines(view).indexOf(field.closest('[data-line]'))
  const length = lines(view).length
  try {
    await saveCart(key ? 'change' : 'update', key ? { id: key, quantity: Number(value) } : { note: value })
    const rows = lines(view)
    const confirmed = control(view, key) ?? (rows.length === length && rows[index]?.querySelector('item-quantity input'))
    // Typing back the pending value may produce input without a final change.
    if (view.isConnected && confirmed && drafts.get(key)?.value === confirmed.defaultValue) drafts.delete(key)
    if (key && Number(confirmed?.defaultValue ?? 0) !== Number(value)) {
      report(view, confirmed?.closest('[data-line]').dataset.line, status.dataset.adjusted.replace('#', confirmed?.defaultValue ?? 0))
    } else if (!key && confirmed?.defaultValue !== value) throw Error()
  } catch (error) {
    const current = control(view, key)
    if (current && view.isConnected && !drafts.has(key)) {
      if (key) current.value = current.defaultValue
      else {
        current.value = value
        drafts.set(key, { view, value })
        view.setAttribute('data-retry', '')
      }
    }
    report(view, key, typeof error.description === 'string' ? error.description : status.dataset.unsaved)
  } finally {
    writing = null
    drain()
  }
}

class CartView extends HTMLElement {
  disconnectedCallback() {
    this.removeEventListener('close', this.closed, true)
    if (this.isConnected) return
    this.oninput = this.onchange = this.onpointerdown = this.onclick = this.onsubmit = null
    if (checkout === this) checkout = null
    for (const [key, draft] of drafts) if (draft.view === this) drafts.delete(key)
    reflect()
  }

  closed(event) {
    if (!event.target.matches('dialog.drawer:not([open])')) return
    // An unfinished number in a hidden drawer must not block the next add.
    for (const [key, draft] of drafts) {
      if (!key || draft.view !== this || draft.ready) continue
      const field = control(this, key)
      if (!field || field.validity.valid) continue
      drafts.delete(key)
      field.value = field.defaultValue
      field.removeAttribute('aria-invalid')
      lineFor(this, key).querySelector('[data-line-error]').textContent = ''
    }
    reflect()
  }

  connectedCallback() {
    this.addEventListener('close', this.closed, true)
    this.oninput = event => this.edit(event.target, false)
    this.onchange = event => this.edit(event.target, true)
    // A blur save can replace Checkout between press and release. Let submit flush the edit.
    this.onpointerdown = event => {
      if (event.button === 0 && drafts.size && event.target.closest('[name=checkout]') &&
          this.contains(document.activeElement) && document.activeElement.matches('textarea[name=note], item-quantity input')) {
        event.preventDefault()
      }
    }
    this.onclick = event => {
      const remove = event.target.closest('[data-remove]')
      if (!remove || remove.closest('.cart-apps')) return
      event.preventDefault()
      drafts.set(remove.closest('[data-line]').dataset.line, { view: this, value: 0, ready: true })
      drain()
    }
    this.onsubmit = event => {
      if (!event.target.matches('.lines > form')) return
      if (!drafts.size && !writing && event.submitter?.name === 'checkout') return
      event.preventDefault()
      if (event.submitter?.name === 'checkout') {
        checkout = this
        event.submitter.focus({ preventScroll: true })
      }
      for (const draft of drafts.values()) draft.ready = true
      this.removeAttribute('data-retry')
      drain()
    }
    reflect()
  }

  edit(field, ready) {
    if (!field.matches('textarea[name=note], item-quantity input') || field.closest('.cart-apps')) return
    const key = field.closest('[data-line]')?.dataset.line ?? ''
    field.removeAttribute('aria-invalid')
    if (key) lineFor(this, key).querySelector('[data-line-error]').textContent = ''
    else {
      this.querySelector('[data-cart-error]').textContent = ''
      this.removeAttribute('data-retry')
    }
    // Restoring the initial value before blur need not fire a change event.
    // Only an in-flight save for the same field can change its baseline.
    if (writing?.key !== key && field.value === field.defaultValue) drafts.delete(key)
    else drafts.set(key, { view: this, value: field.value, ready: ready && field.validity.valid })
    if (ready && !field.validity.valid) report(this, key, field.validationMessage)
    drain()
  }
}

if (!customElements.get('cart-view')) customElements.define('cart-view', CartView)
