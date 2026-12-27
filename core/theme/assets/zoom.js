let style
export function load(url) {
  return style ??= new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = url
    link.onload = () => resolve({ magnify, openViewer })
    link.onerror = reject
    document.head.append(link)
  })
}

// Keep a responsive preview while the larger CDN rendition is in flight.
function detail(source) {
  const image = new Image()
  image.alt = source.alt
  image.draggable = false
  image.src = source.currentSrc || source.src
  const full = source.parentElement.href
  if (full !== image.src) {
    const large = new Image()
    large.onload = () => { if (image.isConnected) image.src = full }
    large.src = full
  }
  return image
}

let lens
function dismiss() {
  lens?.events.abort()
  lens?.node.remove()
  lens = null
}

function magnify(event, gallerySignal) {
  const source = event.target
  if (gallerySignal.aborted || !source.matches(':hover') || event.buttons) return
  if (lens?.source !== source) {
    dismiss()
    const node = document.createElement('span')
    node.className = 'photo-lens'
    node.setAttribute('aria-hidden', 'true')
    const image = detail(source)
    node.append(image)
    document.body.append(node)
    const events = new AbortController()
    const { signal } = events
    lens = { source, node, image, events }
    gallerySignal.addEventListener('abort', dismiss, { signal })
    source.addEventListener('pointerleave', dismiss, { signal })
    source.addEventListener('pointerdown', dismiss, { signal })
    window.addEventListener('scroll', dismiss, { capture: true, signal })
    window.addEventListener('blur', dismiss, { signal })
    document.addEventListener('keydown', dismiss, { signal })
  }
  const { node, image } = lens
  const box = source.getBoundingClientRect()
  const half = node.offsetWidth / 2
  const x = event.clientX, y = event.clientY
  node.style.transform = translate(x - half, y - half)
  image.style.width = box.width * 2.5 + 'px'
  image.style.height = box.height * 2.5 + 'px'
  image.style.transform = translate(half - (x - box.left) * 2.5, half - (y - box.top) * 2.5)
}

function translate(x, y) {
  return 'translate(' + x + 'px,' + y + 'px)'
}

function openViewer(gallery, photo, slides, reveal, signal) {
  dismiss()
  const photos = [...gallery.querySelectorAll('[data-zoom-image]')]
  const direction = gallery.matches(':dir(rtl)') ? -1 : 1
  const labels = gallery.dataset
  const modal = document.createElement('dialog')
  modal.className = 'zoom'
  modal.setAttribute('aria-label', labels.zoom)
  const rail = document.createElement('div')
  rail.className = 'media-track'
  for (const link of photos) {
    const frame = document.createElement('figure')
    frame.inert = true
    frame.style.setProperty('--ratio', link.style.getPropertyValue('--ratio') || 1)
    rail.append(frame)
  }
  const bar = document.createElement('div')
  bar.className = 'zoom-bar'
  const button = (action, text, label, run) => {
    const node = document.createElement('button')
    node.type = 'button'
    node.setAttribute('data-zoom-' + action, '')
    node.setAttribute('aria-label', label)
    node.title = label
    node.textContent = text
    node.onclick = run
    bar.append(node)
    return node
  }
  let current = photos.indexOf(photo)
  let frame, image, scale = 1, x = 0, y = 0
  const prev = button('previous', direction > 0 ? '‹' : '›', labels.previous, () => show(current - 1))
  const minus = button('out', '−', labels.reduce, () => zoom(scale / 1.5))
  const reset = button('reset', '100%', labels.reset, () => zoom(1))
  const plus = button('in', '+', labels.zoom, () => zoom(scale * 1.5))
  const next = button('next', direction > 0 ? '›' : '‹', labels.next, () => show(current + 1))
  const close = button('close', '×', labels.close, () => modal.close())
  close.autofocus = true
  prev.hidden = next.hidden = photos.length === 1
  modal.append(rail, bar)
  gallery.append(modal)
  modal.showModal()

  function show(index) {
    if (!photos[index]) return
    if (frame) {
      frame.inert = true
      frame.classList.remove('enlarged')
      frame.replaceChildren()
    }
    current = index
    frame = rail.children[index]
    frame.inert = false
    image = detail(photos[index].querySelector('img'))
    frame.append(image)
    rail.scrollLeft = direction * index * rail.clientWidth
    prev.disabled = index === 0
    next.disabled = index === photos.length - 1
    zoom(1)
  }

  // Keep the source point under the old centroid at the new centroid.
  // Limit translation using the fitted photo, excluding any letterbox.
  function zoom(value, anchorX = 0, anchorY = 0, dx = 0, dy = 0) {
    const amount = Math.min(5, Math.max(1, value))
    const clamp = (position, overflow) => {
      const edge = Math.max(0, overflow / 2)
      return Math.min(edge, Math.max(-edge, position))
    }
    x = clamp(anchorX + dx + (x - anchorX) * amount / scale, image.offsetWidth * amount - rail.clientWidth)
    y = clamp(anchorY + dy + (y - anchorY) * amount / scale, image.offsetHeight * amount - rail.clientHeight)
    scale = amount
    image.style.transform = translate(x, y) + ' scale(' + scale + ')'
    frame.classList.toggle('enlarged', scale > 1)
    minus.disabled = scale === 1
    plus.disabled = scale === 5
    const percent = Math.round(scale * 100) + '%'
    if (reset.textContent !== percent) {
      reset.textContent = percent
      reset.setAttribute('aria-label', labels.reset + ' · ' + percent)
    }
  }

  const point = event => {
    const rect = rail.getBoundingClientRect()
    return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 }
  }
  rail.addEventListener('wheel', event => {
    event.preventDefault()
    const anchor = point(event)
    const delta = event.deltaY * (event.deltaMode ? 16 : 1)
    zoom(scale * Math.exp(-delta * .002), anchor.x, anchor.y)
  }, { passive: false })

  const pointers = new Map()
  let start, lastTap
  function gesture() {
    const [a, b] = pointers.values()
    if (!b) return { ...a, distance: 1 }
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)) }
  }
  rail.onpointerdown = event => {
    if (event.button || pointers.size >= 2) return
    rail.setPointerCapture(event.pointerId)
    const position = point(event)
    pointers.set(event.pointerId, position)
    start = pointers.size === 1 ? { ...position, scale } : null
  }
  rail.onpointermove = event => {
    if (!pointers.has(event.pointerId)) return
    const before = gesture()
    pointers.set(event.pointerId, point(event))
    const after = gesture()
    if (pointers.size === 2 || scale > 1) {
      zoom(scale * after.distance / before.distance, before.x, before.y, after.x - before.x, after.y - before.y)
    }
  }
  rail.onpointercancel = rail.onlostpointercapture = event => {
    if (pointers.delete(event.pointerId)) start = lastTap = null
  }
  rail.onpointerup = event => {
    if (!pointers.delete(event.pointerId)) return
    if (!start) { lastTap = null; return }
    const end = point(event)
    const dx = end.x - start.x, dy = end.y - start.y
    if (Math.hypot(dx, dy) > 9) {
      lastTap = null
      if (start.scale === 1 && Math.abs(dx) > Math.max(40, Math.abs(dy))) show(current - Math.sign(dx) * direction)
      return
    }
    const double = lastTap && event.timeStamp - lastTap.time < 350 &&
      Math.hypot(end.x - lastTap.x, end.y - lastTap.y) < 30
    if (event.pointerType === 'mouse' ? !double : double) zoom(scale > 1 ? 1 : 2.5, end.x, end.y)
    lastTap = double ? null : { ...end, time: event.timeStamp }
  }

  modal.onkeydown = event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key
    const a = Number(key === 'ArrowRight') - Number(key === 'ArrowLeft')
    const b = Number(key === 'ArrowDown') - Number(key === 'ArrowUp')
    if (key === '+' || key === '=') plus.click()
    else if (key === '-') minus.click()
    else if (key === '0') reset.click()
    else if (key === 'PageUp') prev.click()
    else if (key === 'PageDown') next.click()
    else if (scale > 1 && (a || b)) zoom(scale, 0, 0, -a * 64, -b * 64)
    else if (a) show(current + a * direction)
    else return
    event.preventDefault()
  }
  show(current)
  const resize = new ResizeObserver(() => {
    rail.scrollLeft = direction * current * rail.clientWidth
    zoom(scale)
  })
  resize.observe(rail)
  const stop = () => resize.disconnect()
  signal.addEventListener('abort', stop, { once: true })
  modal.onclose = () => {
    stop()
    signal.removeEventListener('abort', stop)
    modal.remove()
    if (signal.aborted) return
    const link = photos[current]
    reveal(slides.indexOf(link.parentElement))
    link.focus({ preventScroll: true })
  }
}
