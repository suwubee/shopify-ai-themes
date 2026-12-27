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

if (!customElements.get('gift-recipient')) customElements.define('gift-recipient', GiftRecipient)
