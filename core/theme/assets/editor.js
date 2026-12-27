// Loaded only in design mode. Undo only the changes made for the current selection.
let selection
let pending

function restore() {
  if (!selection) return
  for (const undo of selection.undo.reverse()) undo()
  selection = null
}

function reveal(target, detail) {
  restore()
  const undo = []
  pending = null
  selection = { target, detail, undo }
  const drawer = target.closest('dialog.drawer') || target.querySelector('dialog.drawer')
  if (drawer && !drawer.open) {
    // A modal would make the rest of the preview inert and move keyboard focus.
    drawer.setAttribute('open', '')
    undo.push(() => drawer.removeAttribute('open'))
  }
  for (let node = target; node; node = node.parentElement) {
    if (node.matches('details:not([open]):not(.film)')) {
      node.open = true
      undo.push(() => { node.open = false })
    }
    if (node.matches('.promotion')) {
      const slides = node.closest('promo-slides')
      const before = slides.position
      slides.show([...node.parentElement.children].indexOf(node))
      undo.push(() => slides.show(before))
    }
    if (node.matches('.shelf-rail .grid, .shortcuts')) {
      const before = node.scrollLeft
      undo.push(() => { node.scrollLeft = before })
    }
  }
  const visible = drawer || target
  visible.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
}

for (const type of ['block', 'section']) {
  document.addEventListener('shopify:' + type + ':select', event => reveal(event.target, event.detail))
  document.addEventListener('shopify:' + type + ':deselect', event => {
    if (event.target === selection?.target) restore()
    if (event.detail?.sectionId === pending?.sectionId) pending = null
  })
}

document.addEventListener('shopify:section:unload', event => {
  if (!selection || !event.target.contains(selection.target)) return
  pending = selection.detail
  restore()
})
document.addEventListener('shopify:section:load', event => {
  if (!pending || pending.sectionId !== event.detail?.sectionId) return
  const target = pending.blockId ? [...event.target.querySelectorAll('[data-shopify-editor-block]')].find(node =>
    JSON.parse(node.dataset.shopifyEditorBlock).id === pending.blockId) : event.target
  if (target) reveal(target, pending)
  pending = null
})
document.addEventListener('shopify:section:reorder', event => {
  if (selection && event.target.contains(selection.target)) reveal(selection.target, selection.detail)
})
