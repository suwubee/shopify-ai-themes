import { defaultOptions, Tokenizer, TokenizationError } from 'liquidjs'

const indexes = new Set(['collections', 'pages', 'blogs', 'articles', 'linklists', 'all_products', 'metaobjects'])
const pickers = new Set(['collection', 'page', 'blog', 'article', 'link_list', 'product', 'metaobject'])
const numeric = /^(?:size|length|[a-z_]+_count)$/

// Limit this check to identifiable handle lookups, resource pickers and simple
// local aliases. A page's collection and the members of a loop are real drops.
export function checkLookups(file, source, fields, fail) {
  if (!/(?:_count|size|length)\b/.test(source)) return
  const settings = new Set(fields?.filter(f => pickers.has(f.type)).map(f => f.id))
  const aliases = new Map()
  function resolve(token) {
    if (!token?.props) return []
    const [root, ...keys] = token.props.map(p => p.content)
    return [...(aliases.get(root) ?? [root]), ...keys]
  }
  function isLookup(path) {
    const [root, key, id] = path
    if (root === 'shop' && key === 'metaobjects') return path.length >= 3
    if (indexes.has(root)) return path.length >= 2 && key !== 'size'
    return (root === 'section' || root === 'block') && key === 'settings' && settings.has(id)
  }
  function inspect(tag) {
    if (tag.name === 'liquid') {
      for (const line of tag.tokenizer.readLiquidTagTokens()) inspect(line)
    } else if (tag.name === 'assign') {
      const match = tag.args.match(/^([\w-]+)\s*=\s*([^]+)$/)
      if (!match) return
      const [, name, source] = match
      const { initial, filters } = new Tokenizer(source, defaultOptions.operators).readFilteredValue()
      // A default can itself be a resource, as in a shelf with a fallback.
      let path = resolve(initial.postfix[0])
      for (const filter of filters) path = filter.name === 'default' ? resolve(filter.args[0]) : []
      if (isLookup(path)) aliases.set(name, path)
      else aliases.delete(name)
    } else if (['for', 'capture'].includes(tag.name)) {
      aliases.delete(tag.args.split(/\s/)[0])
    } else if (['if', 'elsif', 'unless'].includes(tag.name)) {
      const tokens = [...tag.tokenizer.readExpressionTokens()]
      for (const [i, token] of tokens.entries()) {
        if (!['<', '<=', '>', '>='].includes(token.operator)) continue
        for (const operand of [tokens[i - 1], tokens[i + 1]]) {
          const path = resolve(operand)
          if (!numeric.test(path.at(-1)) || !isLookup(path.slice(0, -1))) continue
          fail('lookup-number', file, 'Assign ' + operand.getText() + ' with | default: 0 before comparing')
        }
      }
    }
  }
  try {
    for (const tag of new Tokenizer(source, defaultOptions.operators).readTopLevelTokens()) inspect(tag)
  } catch (error) {
    // Unsupported tag syntax belongs to Theme Check, not a suspected count issue.
    if (!(error instanceof TokenizationError)) throw error
  }
}
