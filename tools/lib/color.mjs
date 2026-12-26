function rgb(value) {
  if (!/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) throw Error('Expected an opaque hex colour: ' + value)
  const hex = value.length === 4 ? value.slice(1).replace(/./g, '$&$&') : value.slice(1)
  return hex.match(/../g).map(byte => Number.parseInt(byte, 16))
}

const hex = channels => '#' + channels.map(n => n.toString(16).padStart(2, '0')).join('')

export function luminance(color) {
  const [r, g, b] = rgb(color).map(channel => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export function mix(a, b, weight) {
  if (!(weight >= 0 && weight <= 100)) throw Error('Mix weight must be a percentage')
  const start = rgb(b)
  return hex(rgb(a).map((end, i) => Math.round((end * weight + start[i] * (100 - weight)) / 100)))
}

export const colorFilters = {
  color_mix: mix,
  color_to_hex: value => hex(rgb(value)),
  color_contrast: (a, b) => Math.round(contrast(a, b) * 10) / 10
}
