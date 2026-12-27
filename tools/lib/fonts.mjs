import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './files.mjs'

const families = new Map(['Instrument Sans', 'Inter', 'Figtree', 'DM Sans', 'Nunito', 'Fraunces', 'Newsreader', 'Young Serif']
  .map(name => [name.toLowerCase().replaceAll(' ', '_'), name]))
const path = file => join(root, 'node_modules/@fontsource', file.split('-latin-')[0], 'files', file)

export function font(handle, optional = false) {
  const [, key, style, weight] = String(handle).match(/^([a-z_]+)_([in])(\d)$/) ?? []
  const family = families.get(key)
  const italic = style === 'i'
  const file = family && key.replaceAll('_', '-') + '-latin-' + weight + '00-' + (italic ? 'italic' : 'normal') + '.woff2'
  if (!file || !existsSync(path(file))) {
    if (optional) return null
    console.warn('Preview font unavailable, using Instrument Sans for', handle)
    return font('instrument_sans_n4', true)
  }
  return { 'system?': false, family, handle, weight: Number(weight) * 100, style: italic ? 'italic' : 'normal',
    fallback_families: ['Newsreader', 'Fraunces', 'Young Serif'].includes(family) ? 'serif' : 'sans-serif', file }
}

export function fontFile(file) {
  if (!/^[a-z-]+-latin-\d00-(normal|italic)\.woff2$/.test(file) || !existsSync(path(file))) return
  return readFileSync(path(file))
}

export const fontFilters = {
  font_modify: (face, property, value) => {
    if (property === 'weight' && value === 'bold') return font(face.handle.replace(/\d$/, '7'), true)
    if (property === 'style' && value === 'italic') return font(face.handle.replace(/n(\d)$/, 'i$1'), true)
    throw Error('Unsupported font modification')
  },
  font_url: face => '/fonts/' + face.file,
  font_face: (face, ...args) => `@font-face{font-family:"${face.family}";font-weight:${face.weight};font-style:${face.style};font-display:${Object.fromEntries(args).font_display};src:url("/fonts/${face.file}") format("woff2")}`
}
