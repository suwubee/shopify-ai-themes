// Load on the first choice alongside its section. Commit only the latest response.
export async function applySelection(product, choice, url, request, response) {
  const featured = product.hasAttribute('data-featured')
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
  if (request.signal.aborted) return
  const next = doc.querySelector('product-view')
  // DOMParser parses noscript children as live controls in an inert document.
  next?.querySelector('[data-product-controls] > noscript')?.remove()
  const selectors = ['[data-product-media]', '[data-product-controls]', '[data-product-facts]']
  if (!next?.querySelector('[data-product-controls] > form.purchase') || selectors.some(s => !next.querySelector(s))) throw Error()
  const incoming = next.querySelector('[data-variant-fields]')?.dataset.selected
  if (url.searchParams.has('variant') && incoming !== url.searchParams.get('variant')) throw Error()
  if (!next.querySelector('[data-product-controls] .choices a[data-choice="' + choice.dataset.choice + '"][aria-current]')) throw Error()
  const facts = featured ? [] : await variantFacts(product, next, url, request.signal)
  if (request.signal.aborted) return
  const restore = choice === document.activeElement
  const share = product.querySelector('product-share')
  if (share) {
    share.querySelector('label').hidden = true
    share.querySelector('[role=status]').textContent = ''
  }
  // Preserve merchant and app additions to the form, including file inputs.
  const previous = product.querySelector('[data-product-controls] > form.purchase')
  const oldFields = previous.querySelector('[data-variant-fields]')
  const count = oldFields.querySelector('input[name=quantity]')?.value ?? product.count
  const plan = oldFields.querySelector('select[name=selling_plan]')?.value ?? product.plan
  const newForm = next.querySelector('[data-product-controls] > form.purchase')
  const fields = newForm.querySelector('[data-variant-fields]')
  if (featured) {
    // Shopify renders the section by file name. Restore this instance's ID references.
    for (const node of fields.querySelectorAll('[id], [for], [form], [aria-describedby]')) {
      for (const attr of ['id', 'for', 'form', 'aria-describedby']) {
        const value = node.getAttribute(attr)
        if (value) node.setAttribute(attr, value.replaceAll(newForm.getAttribute('id'), previous.getAttribute('id')))
      }
    }
  }
  oldFields.replaceWith(fields)
  newForm.replaceWith(previous)
  for (const selector of selectors) product.querySelector(selector).replaceWith(next.querySelector(selector))
  for (const [range, replacement] of facts) {
    range.deleteContents()
    range.insertNode(replacement)
  }
  const quantity = fields.querySelector('input[name=quantity]')
  const plans = fields.querySelector('select[name=selling_plan]')
  product.count = count
  product.plan = plan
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
  if (!featured) {
    const address = new URL(location.href)
    for (const key of ['variant', 'option_values']) address.searchParams.delete(key)
    if (incoming) address.searchParams.set('variant', incoming)
    else address.searchParams.set('option_values', url.searchParams.get('option_values'))
    history.replaceState(history.state, '', address)
  }
  if (restore) {
    const selected = product.querySelector('[data-product-controls] .choices a[data-choice="' + choice.dataset.choice + '"]')
    const target = selected?.closest('details')?.querySelector('summary') ?? selected
    target?.focus({ preventScroll: true })
  }
  product.busy(false, true)
  product.dispatchEvent(new Event('product:changed', { bubbles: true }))
}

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
