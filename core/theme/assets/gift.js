const copy = document.querySelector('[data-copy]')
const code = document.querySelector('.gift code')
const printCard = document.querySelector('[data-print]')
printCard.hidden = copy.hidden = false
printCard.onclick = () => window.print()
copy.onclick = async () => {
  const feedback = document.querySelector('.gift-actions + [role=status]')
  try {
    await navigator.clipboard.writeText(code.textContent.replace(/\s/g, ''))
    feedback.textContent = copy.dataset.copied
  } catch {
    window.getSelection().selectAllChildren(code)
    feedback.textContent = copy.dataset.manual
  }
}

const scan = document.querySelector('[data-qr]')
if (scan && window.QRCode) {
  new window.QRCode(scan, { text: scan.dataset.qr, width: 160, height: 160 })
  scan.removeAttribute('title')
  scan.hidden = false
}
