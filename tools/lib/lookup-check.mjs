import { defaultOptions, TokenKind, Tokenizer, TokenizationError } from 'liquidjs'

const indexes = new Set(['collections', 'pages', 'blogs', 'articles', 'linklists', 'all_products', 'metaobjects'])
const pickers = new Set(['collection', 'page', 'blog', 'article', 'link_list', 'product', 'metaobject'])
const numeric = /^(?:size|length|[a-z_]+_count)$/

// Limit this check to identifiable handle lookups, resource pickers and simple
// local aliases. A page's collection and the members of a loop are real drops.
export function checkLookups(file, source, fields, fail) {
  if (!/(?:_count|size|length|slice|capture)\b/.test(source)) return
  const settings = new Set(fields?.filter(f => pickers.has(f.type)).map(f => f.id))
  const aliases = new Map()
  const captures = []
  const unstripped = new Map()
  let depth = 0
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
  function isListing(path) {
    if (path.join('.') === 'search.results') return true
    return path.length > 1 && path.at(-1) === 'products' && !['recommendations', 'predictive_search'].includes(path[0])
  }
  function inspect(tag) {
    if (tag.kind === TokenKind.HTML || tag.name === '#') return
    if (tag.name === 'liquid') {
      for (const line of tag.tokenizer.readLiquidTagTokens()) inspect(line)
      return
    }
    if (['if', 'unless', 'case', 'for'].includes(tag.name)) depth++
    if (['endif', 'endunless', 'endcase', 'endfor'].includes(tag.name)) depth--
    if (tag.name === 'capture') captures.push({ name: tag.args, rendered: false })
    if (tag.name === 'render' && captures.length) captures.at(-1).rendered = true
    if (tag.name === 'endcapture' && captures.length) {
      const { name, rendered } = captures.pop()
      if (rendered) unstripped.set(name, depth)
      else unstripped.delete(name)
    }
    // Include keys in conditions, loop sources and render arguments. Ignore literals.
    const code = (tag.args ?? tag.content).replace(/'[^']*'|"[^"]*"/g, '')
    for (const [, key] of code.matchAll(/\[\s*([\w-]+)\s*\]/g)) {
      if (unstripped.has(key)) fail('capture-key', file, 'Apply | strip to captured render ' + key + ' before lookup')
    }
    if (tag.name === 'assign' || tag.name === 'echo' || tag.kind === TokenKind.Output) {
      const assignment = tag.name === 'assign' && tag.args.match(/^([\w-]+)\s*=\s*([^]+)$/)
      const source = assignment ? assignment[2] : tag.args ?? tag.content
      const { initial, filters } = new Tokenizer(source, defaultOptions.operators).readFilteredValue()
      let path = resolve(initial.postfix[0])
      const raw = path.length === 1 && unstripped.has(path[0])
      for (const filter of filters) {
        if (filter.name === 'slice' && isListing(path)) {
          fail('drop-slice', file, 'Use for with offset and limit on ' + initial.postfix[0].getText())
        }
        // A default can itself be a resource, as in a shelf with a fallback.
        if (filter.name !== 'default') path = []
        else if (!isListing(path)) path = resolve(filter.args[0])
      }
      if (!assignment) return
      const name = assignment[1]
      if (raw && !filters.some(f => f.name === 'strip')) unstripped.set(name, depth)
      // A conditional fallback leaves the raw capture on the other branch.
      else if (unstripped.has(name) && depth <= unstripped.get(name)) unstripped.delete(name)
      if (path.length && !raw) aliases.set(name, path)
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
