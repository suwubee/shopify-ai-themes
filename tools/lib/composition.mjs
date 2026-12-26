const resources = new Set(['product', 'product_list', 'collection', 'collection_list', 'article', 'article_list',
  'blog', 'page', 'link_list', 'metaobject', 'metaobject_list'])

export function checkHost(file, config, staticSections, fail) {
  const children = config.blocks ?? []
  const app = children.find(block => block.type === '@app')
  const theme = children.some(block => block.type === '@theme')
  if (theme && children.some(block => block.name || block.settings)) fail('mixed-blocks', file, 'Cannot mix theme and local blocks')
  if (app) {
    if ('limit' in app) fail('app-limit', file, 'App blocks cannot have a limit')
    if (staticSections.has(file) || config.enabled_on?.groups) fail('app-host', file, 'Apps need a template host')
    const seen = new Set()
    for (const { type } of config.settings ?? []) {
      if (!resources.has(type)) continue
      if (seen.has(type)) fail('app-resource', file, 'Only one ' + type + ' setting per app host')
      seen.add(type)
    }
  }
  if (file === 'sections/_blocks.liquid' && (!theme || !app || !config.presets?.length ||
    config.enabled_on || config.disabled_on || config.templates)) {
    fail('generated-host', file, 'Generated blocks need an unrestricted theme and app host with presets')
  }
}

export function checkValues(file, values, fields, fail) {
  for (const [id, value] of Object.entries(values ?? {})) {
    const field = fields?.find(f => f.id === id)
    if (!field) {
      fail('setting-undefined', file, 'Unknown setting ' + id)
      continue
    }
    if (field.type === 'liquid' && Buffer.byteLength(String(value)) > 50 * 1024) fail('liquid-size', file, id)
    if (field.type === 'select' && !field.options?.some(o => o.value === value)) fail('select', file, 'Invalid choice for ' + id)
    if (field.type === 'checkbox' && typeof value !== 'boolean') fail('checkbox', file, id)
    if (field.type === 'range' && !(typeof value === 'number' && value >= field.min && value <= field.max &&
      Math.abs((value - field.min) / field.step - Math.round((value - field.min) / field.step)) < 1e-6)) fail('range', file, id)
  }
}

export function composition(file, doc, configs, fail) {
  const group = file.startsWith('sections/')
  const page = group ? doc.type : file.split('/').pop().split('.')[0]
  const scope = group ? 'groups' : 'templates'
  let total = 0
  function order(items, keys) {
    const dynamic = Object.keys(items).filter(id => !items[id].static)
    if (!Array.isArray(keys) || [...keys].sort().join('|') !== dynamic.sort().join('|')) {
      fail('order', file, 'Order must list each dynamic item once')
    }
  }
  function visit(entry, id, level, parent) {
    if (!/^[\w-]+$/.test(id)) fail('instance-id', file, id)
    if (entry.name?.length > 100) fail('instance-name', file, id)
    if (level > 8) {
      fail('depth', file, 'More than eight block levels')
      return
    }
    const type = entry.type
    const app = type?.startsWith('shopify://apps/')
    const kind = level ? 'blocks' : 'sections'
    const component = kind + '/' + type + '.liquid'
    const allowed = parent?.blocks ?? []
    if (level && !allowed.some(b => b.type === (app ? '@app' : type) ||
      (!app && b.type === '@theme' && !type.startsWith('_')))) fail('placement', file, 'Child not allowed: ' + type)
    if (level && !entry.static) total++
    if (level && app) return
    const config = configs.get(component)
    if (!config) {
      fail('missing-' + kind, file, 'Missing ' + component)
      return
    }
    if (!level) {
      const matches = rules => rules?.[scope]?.some(v => v === '*' || v === page)
      if ((config.enabled_on && !matches(config.enabled_on)) || matches(config.disabled_on)) fail('placement', file, type)
      if (group && config.blocks?.some(b => b.type === '@app')) fail('app-host', file, type)
    }
    checkValues(file, entry.settings, config.settings, fail)
    const blocks = entry.blocks ?? {}
    order(blocks, entry.block_order ?? [])
    for (const [key, value] of Object.entries(blocks)) visit(value, key, level + 1, config)
  }
  const sections = Object.entries(doc.sections ?? {})
  if (sections.length > 25) fail('section-count', file, 'More than 25 sections')
  order(doc.sections ?? {}, doc.order)
  for (const [id, section] of sections) {
    const before = total
    visit(section, id, 0)
    const limit = configs.get('sections/' + section.type + '.liquid')?.max_blocks ?? 50
    if (total - before > Math.min(limit, 50)) fail('block-count', file, id + ' exceeds dynamic block limit')
  }
  if (total > 1250) fail('total-blocks', file, 'More than 1,250 dynamic blocks')
}
