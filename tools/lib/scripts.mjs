import { parse } from 'acorn'

function walk(node, visit) {
  if (!node?.type) return
  visit(node)
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(item => walk(item, visit))
    else if (value?.type) walk(value, visit)
  }
}

function name(node) {
  if (node?.type === 'MemberExpression') return node.computed ? node.property.value : node.property.name
  return node?.name
}

const htmlFields = new Set(['innerHTML', 'outerHTML', 'srcdoc'])
const urlFields = new Set(['href', 'src', 'action', 'location', 'pathname', 'formAction', 'sections_url'])

// Storefront paths originate in Liquid. Queries belong to URL.searchParams.
// Section responses are parsed in inert documents and adopted as nodes, so
// the theme needs no direct HTML assignment, even for section rendering.
export function checkScript(file, source, fail) {
  let tree
  try {
    tree = parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true })
  } catch (error) {
    return fail('script-syntax', file, error.message)
  }
  const variables = new Map()
  const sinks = []
  walk(tree, node => {
    const error = (rule, text) => fail(rule, file, 'Line ' + node.loc.start.line + ' — ' + text)
    function field(key, value) {
      if (htmlFields.has(key)) error('script-html', 'Use parsed Shopify section nodes')
      if (urlFields.has(key)) sinks.push([value, error])
    }
    if (node.type === 'Property') field(node.key.name ?? node.key.value, node.value)
    const assignment = node.type === 'AssignmentExpression'
    const value = assignment ? (node.operator === '+=' ? node : node.right) : node.init
    const target = assignment ? node.left : node.id
    if ((assignment || node.type === 'VariableDeclarator') && value) {
      if (target.type === 'Identifier') {
        if (!variables.has(target.name)) variables.set(target.name, [])
        variables.get(target.name).push(value)
      }
      field(name(target), value)
    }
    if (node.type === 'NewExpression' || node.type === 'CallExpression') {
      const callee = name(node.callee)
      if (['fetch', 'Request', 'URL', 'assign', 'replace', 'open'].includes(callee) &&
          !(['assign', 'replace'].includes(callee) && name(node.callee.object) !== 'location')) {
        sinks.push([node.arguments[0], error])
      }
      if (['pushState', 'replaceState'].includes(callee)) sinks.push([node.arguments[2], error])
      if (['setAttribute', 'append', 'set'].includes(callee)) field(node.arguments[0]?.value, node.arguments[1])
      if (['insertAdjacentHTML', 'write', 'writeln', 'setHTMLUnsafe'].includes(callee)) error('script-html', 'Use parsed Shopify section nodes')
    }
  })
  function constructed(node, seen = new Set()) {
    if (!node || seen.has(node)) return false
    seen.add(node)
    if (node.type === 'Identifier') return variables.get(node.name)?.some(value => constructed(value, seen))
    if (node.type === 'LogicalExpression') return constructed(node.left, seen) || constructed(node.right, seen)
    if (node.type === 'AssignmentExpression') return node.operator === '+=' || constructed(node.right, seen)
    if (node.type === 'ConditionalExpression') return constructed(node.consequent, seen) || constructed(node.alternate, seen)
    return node.type === 'TemplateLiteral' || node.type === 'Literal' && typeof node.value === 'string' ||
      node.type === 'BinaryExpression' && node.operator === '+' ||
      node.type === 'CallExpression' && ['concat', 'join'].includes(name(node.callee))
  }
  for (const [value, error] of sinks) {
    if (constructed(value)) error('script-url', 'Use a Liquid route or link with URL.searchParams')
  }
}
