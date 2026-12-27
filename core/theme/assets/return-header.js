let lastY = scrollY
window.addEventListener('scroll', () => {
  const header = document.querySelector('header[data-return]')
  if (!header || Math.abs(scrollY - lastY) < 5) return
  const up = scrollY < lastY
  lastY = scrollY
  const focused = header.contains(document.activeElement)
  if (focused && header.classList.contains('returning') && scrollY > header.offsetHeight) return
  const control = document.activeElement
  const blocked = document.querySelector('dialog[open], .sheet[open] [data-dismiss]:not([hidden])')
  const show = up && scrollY > header.offsetHeight && !blocked &&
    (focused || control === document.body || control.getBoundingClientRect().top >= header.offsetHeight)
  if (show) header.parentElement.style.setProperty('--notice-offset', header.offsetHeight - header.parentElement.offsetHeight + 'px')
  header.classList.toggle('returning', show)
}, { passive: true })
window.addEventListener('hashchange', () => document.querySelector('header.returning')?.classList.remove('returning'))
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) document.querySelector('header.returning')?.classList.remove('returning')
})
