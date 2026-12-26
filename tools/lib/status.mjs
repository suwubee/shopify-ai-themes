const paths = ['theme-later', 'app-candidate', 'outside']
const providers = ['app', 'metaobject', 'checkout extension', 'customer account extension', 'mail service', 'theme later']
const text = value => typeof value === 'string' && value.trim()
const bilingual = item => text(item?.en) && text(item?.zh)

export function validEntry(m) {
  if (!text(m.slotZh)) return false
  if (['built', 'shared'].includes(m.status)) {
    return !!m.components?.length && typeof m.onByDefault === 'boolean' && bilingual(m.fill)
  }
  return [m.why, m.whyZh, m.needs, m.needsZh, m.hook].every(text) && providers.includes(m.provider)
    && m.next === paths[['later', 'app', 'outside'].indexOf(m.status)] && paths.includes(m.next)
    && ['S', 'M', 'L'].includes(m.effort) && Number.isInteger(m.priority)
}

export function validDeclined(items) {
  return Array.isArray(items) && items.length >= 12 && items.every(v => bilingual(v.name)
    && text(v.aliases) && bilingual(v.why) && bilingual(v.alternative) && ['declined', 'theme-later'].includes(v.next))
}

export function statusReport({ modules, declined }, lang) {
  const zh = lang === 'zh'
  const say = (a, b) => zh ? b : a
  const rows = Object.entries(modules)
  const live = rows.filter(([, m]) => m.components?.length && m.fill)
  const counts = ['built', 'shared', 'later', 'app', 'outside'].map(key =>
    key + ' ' + rows.filter(([, m]) => m.status === key).length)
  const out = [say('# Component status', '# 组件状态'), '',
    rows.length + ' · ' + counts.join(' · ') + say(' · Declined designs ', ' · 否决设计 ') + declined.length, '',
    say('Generated from the registry. Defaults describe core placements. Data requirements still apply. Optional placements are suggestions.',
      '由登记表生成。默认表示底座已放置，仍需满足数据条件。未启用项给出建议位置。'), '',
    say('## 1. In the theme', '## 1. 主题已支持') + ' (' + live.length + ')', '',
    say('| ID | Need | Component | Place | Default | Supply |','| 编号 | 需求 | 组件 | 位置 | 默认 | 填写或满足 |'),
    '|---|---|---|---|---|---|']
  const row = (...cells) => out.push('| ' + cells.join(' | ') + ' |')
  for (const [id, m] of live) row(id, m.name[lang], m.components.join(', '), say(m.slot, m.slotZh),
    m.onByDefault ? say('Yes', '是') : say('No', '否'), m.fill[lang])
  out.push('', say('## 2. Not in the theme yet', '## 2. 暂未实现') + ' (' + (rows.length - live.length) + ')', '',
    say('Most broadly useful first within each group. S, M and L estimate theme work only, excluding services. The cart page and drawer already accept eligible app blocks. The app supplies the service. Other hooks indicate possible placements.',
      '每组按通用价值排序。S、M、L 仅估算主题工作量，不含外部服务。购物车页和抽屉已支持兼容的应用区块，服务由应用提供。其余接入点为建议。'))
  for (const path of paths) {
    const group = rows.filter(([, m]) => m.next === path).sort(([, a], [, b]) => a.priority - b.priority)
    out.push('', '### ' + path + ' (' + group.length + ')', '',
      say('| ID | Need | Why | Requires | Provider | Hook | Effort |', '| 编号 | 需求 | 原因 | 依赖 | 提供方 | 接入点 | 工作量 |'),
      '|---|---|---|---|---|---|---|')
    for (const [id, m] of group) row(id, m.name[lang], say(m.why,m.whyZh), say(m.needs,m.needsZh),
      say(m.provider, ['应用','元对象','结账扩展','客户账户扩展','邮件服务','主题后续开发'][providers.indexOf(m.provider)]), m.hook, m.effort)
  }
  out.push('', say('## 3. Declined designs', '## 3. 否决的设计'), '',
    say('| Design | Merchant words | Why | Alternative |', '| 设计 | 商家说法 | 原因 | 替代方案 |'), '|---|---|---|---|')
  for (const v of declined) row(v.name[lang], v.aliases, v.why[lang], v.alternative[lang] + (v.next === 'theme-later' ? ' (theme-later)' : ''))
  return out.join('\n') + '\n'
}
