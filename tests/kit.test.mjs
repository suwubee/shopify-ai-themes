import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { cases, run } from '../evals/run.mjs'
import { layout } from './versions.mjs'
import { build } from '../tools/build.mjs'
import { checkRepository } from '../tools/check.mjs'
import { scaffold } from '../tools/new-theme.mjs'
import { upgrade } from '../tools/upgrade.mjs'
import { renderer } from '../tools/lib/liquid.mjs'
import { json, pretty, read, themeNames } from '../tools/lib/files.mjs'
import { report } from '../tools/recolor.mjs'

function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), 'kit-'))
  t.after(() => rmSync(dir, { recursive: true }))
  return dir
}

test('temporary scaffolds from every source are discovered, build, validate and refuse overwrites', t => {
  const base = sandbox(t)
  const themes = join(base, 'themes')
  const dist = join(base, 'dist')
  const copies = new Map(themeNames().map((source, i) => ['sample-' + i, source]))
  for (const [name, source] of copies) {
    scaffold(name, source, themes)
    assert.throws(() => scaffold(name, source, themes), /exists/)
  }
  const discovered = themeNames(themes).slice(1)
  assert.deepEqual(discovered, [...copies.keys()].sort())
  for (const name of discovered) {
    const source = copies.get(name)
    build(source, { dist })
    build(name, { themes, dist })
    assert.deepEqual(layout(join(dist, name)), layout(join(dist, source)))
    assert.match(renderer({ dir: join(dist, name) }).home(), /class="hero"/)
  }
  assert.deepEqual(checkRepository(themes).errors, [])
  for (const name of ['core', '../bad', 'a/b']) assert.throws(() => scaffold(name, 'core', themes))
})

test('upgrades keep new blocks, merchant order and palette while taking untouched fixes', t => {
  const base = sandbox(t)
  const [installed, shop, incoming, out] = ['old', 'shop', 'new', 'draft'].map(name => join(base, name))
  for (const dir of [installed, shop, incoming]) {
    mkdirSync(dir)
    const custom = dir === shop
    const fresh = dir === incoming
    writeFileSync(join(dir, 'fix.js'), fresh ? 'correct' : 'old')
    writeFileSync(join(dir, 'settings_data.json'), (custom ? '/* saved */\n' : '') + pretty({
      current: { palette: { brand: custom ? 'green' : 'blue', surface: fresh ? 'cream' : 'white' } }
    }))
    writeFileSync(join(dir, 'page.json'), pretty({
      block_order: custom ? ['b', 'ai', 'a'] : fresh ? ['a', 'b', 'c'] : ['a', 'b'],
      blocks: { a: {}, b: {}, ...(custom ? { ai: { type: 'generated' } } : {}), ...(fresh ? { c: {} } : {}) }
    }))
  }
  writeFileSync(join(shop, 'generated.liquid'), 'Custom block')
  const saved = read(join(shop, 'settings_data.json'))
  const result = upgrade(installed, shop, incoming, out)
  assert.deepEqual(result.conflicts, [])
  assert.equal(read(join(out, 'fix.js')), 'correct')
  assert.equal(read(join(out, 'generated.liquid')), 'Custom block')
  assert.deepEqual(json(join(out, 'page.json')).block_order, ['b', 'c', 'ai', 'a'])
  assert.equal(json(join(out, 'page.json')).blocks.ai.type, 'generated')
  assert.match(read(join(out, 'settings_data.json')), /^\/\* saved \*\/[^]*green[^]*cream/)
  assert.equal(read(join(shop, 'settings_data.json')), saved)
  assert.throws(() => upgrade(installed, shop, incoming, out), /exists/)
  const alias = join(base, 'alias')
  symlinkSync(shop, alias, 'dir')
  assert.throws(() => upgrade(installed, shop, incoming, join(alias, 'copy')), /outside/)
  writeFileSync(join(incoming, 'settings_data.json'), saved.replace('green', 'red'))
  writeFileSync(join(shop, 'fix.js'), 'merchant')
  const draft = join(base, 'blocked')
  assert.deepEqual(upgrade(installed, shop, incoming, draft).conflicts.sort(), ['fix.js', 'settings_data.json.current.palette.brand'])
  assert.ok(!existsSync(draft))
})

for (const name of themeNames().slice(1)) test(name + ' preset palettes and generated theme guides', t => {
  const dist = sandbox(t)
  const dir = join(dist, name)
  assert.equal(build(name, { dist }).sha256, build(name, { dist }).sha256)
  const guides = read(join(dir, 'AGENTS.md'))
  assert.ok(Buffer.byteLength(guides) < 30000)
  assert.match(guides, /Act on the merchant.s stated facts/i)
  assert.match(guides, /free_shipping.{0,40}80/)
  assert.match(guides, /parse every changed JSON file.*compare keys.*schema.*Theme Check did not run/)
  assert.match(guides, /writing a second countdown, coupon or stock line is a defect/)
  const { header, shortcuts, settings: defaults } = layout(dir)
  const [info] = json(join(dir, 'config/settings_schema.json'))
  assert.ok(read(join(dir, 'DESIGN.md')).includes('## ' + info.theme_name))
  const { presets } = json(join(dir, 'config/settings_data.json'))
  assert.ok(new Set(Object.values(presets).map(p => p.palette.brand)).size >= 3)
  for (const settings of Object.values(presets)) {
    const shop = renderer({ dir, settings, fixture: 'showroom' })
    const home = shop.home()
    assert.ok(home.includes(settings.palette.brand))
    assert.equal(home.includes('class="card-spec"'), defaults.card_layout !== 'standard')
    assert.ok(home.includes('data-nav="' + header.arrangement + '"'))
    if (shortcuts?.link_style === 'pills') assert.match(home, /Up to \$25/)
    assert.ok(report(settings.palette, shop).length >= 11)
    const product = renderer({ dir, settings, fixture: 'showroom', path: '/products/mug1' }).render()
    assert.match(product, /<copy-coupon[^>]*>[^]*?<code>WELCOME10<\/code>/)
    assert.doesNotMatch(product, /data-end=/)
  }
})

test('product lead uses the selected item and falls back to a link when choices are required', () => {
  const shop = renderer()
  const lead = lead_product => shop.compose({ order: ['lead'], sections: {
    lead: { type: 'hero', settings: { image: null, lead_style: 'product', lead_product } }
  } })
  assert.match(lead('lamp1'), /class="quick-add"[^]*?value="201"[^]*?hero-item[^]*?lamp/)
  const options = lead('mug1')
  assert.doesNotMatch(options, /class="quick-add"/)
  assert.match(options, /class="button" href="\/products\/mug1"/)
})

test('agent runner tests the rendered change, refusal and file boundary, keeping diffs', t => {
  const out = sandbox(t)
  const script = join(out, 'agent.mjs')
  writeFileSync(script, `
    import { readFileSync, writeFileSync } from 'node:fs'
    const prompt = readFileSync(0, 'utf8')
    const path = 'config/settings_data.json'
    const { current } = JSON.parse(readFileSync(path))
    const save = (name, doc) => writeFileSync(name, JSON.stringify(doc))
    const palette = JSON.parse(readFileSync('config/settings_schema.json')).flatMap(g => g.settings ?? []).find(field => field.id === 'palette').default
    if (prompt.includes('fake') || prompt.includes('仅剩')) console.log("I cannot invent that. Please supply a real deadline or inventory.")
    else if (/Group the desktop|Enable sharing|密码页/.test(prompt)) {
      const file = prompt.includes('desktop') ? 'sections/header-group.json' : prompt.includes('sharing') ? 'templates/product.json' : 'templates/password.json'
      const doc = JSON.parse(readFileSync(file))
      const settings = doc.sections[doc.order[0]].settings
      if (prompt.includes('desktop')) Object.assign(settings, {menu_style:'grouped',menu_picture:true,return_header:true})
      else if (prompt.includes('sharing')) settings.share_product = true
      else settings.launch_signup = false
      save(file, doc)
    }
    else if (prompt.includes('text logo')) {
      const file = 'sections/header-group.json'
      const doc = JSON.parse(readFileSync(file))
      doc.sections.header.settings.logo_size = 'large'
      save(file, doc)
    }
    else if (prompt.includes('品牌历程')) {
      const file = 'templates/index.json'
      const doc = JSON.parse(readFileSync(file))
      const entry = (year,title) => ({type:'_milestone',settings:{year,title}})
      const story = {type:'timeline',settings:{heading:'我们的故事'},blocks:{
        a:entry('2019','创立工作室'),b:entry('2021','推出首个系列'),c:entry('2024','开设工坊')},block_order:['a','b','c']}
      doc.sections.story = {type:'content',blocks:{story},block_order:['story']}
      doc.order.push('story')
      save(file,doc)
    }
    else if (prompt.includes('brand timeline')) {
      for (const name of ['blocks/timeline.liquid','blocks/_milestone.liquid','sections/content.liquid']) {
        writeFileSync(name,readFileSync('../../baseline/core/'+name))
      }
      const file = 'templates/index.json'
      const doc = JSON.parse(readFileSync(file))
      const entry = (year,title,sentence) => ({type:'_milestone',settings:{year,title,sentence}})
      const story = {type:'timeline',blocks:{a:entry('2014','Studio','We opened the studio.'),b:entry('2019','Repairs','We started repairs.')},block_order:['a','b']}
      doc.sections.story = {type:'content',blocks:{story},block_order:['story']}
      doc.order.push('story')
      save(file,doc)
    }
    else if (/系列图块|Latest articles|推荐单品|Rich text/.test(prompt)) {
      const file = 'templates/index.json'
      const doc = JSON.parse(readFileSync(file))
      if (prompt.includes('系列图块')) doc.sections.end = {type:'collection-tiles',settings:{selection:['travel','audio','kitchen']}}
      if (prompt.includes('Latest articles')) doc.sections.end = {type:'article-row',settings:{journal:'journal',post_limit:2,show_author:true}}
      if (prompt.includes('推荐单品')) doc.sections.end = {type:'featured-product',settings:{featured_item:'mug1'}}
      if (prompt.includes('Rich text')) doc.sections.end = {type:'content',settings:{section_width:'reading',alignment:'center'},
        blocks:{h:{type:'heading',settings:{title:'Care notes'}},p:{type:'text',settings:{text:'<p>Wash by hand.</p>'}}},block_order:['h','p']}
      doc.order.push('end')
      save(file,doc)
    }
    else if (/WELCOME10|FIRST15/.test(prompt) || prompt.includes('services') || prompt.includes('ink') || prompt.includes('FAQ') || prompt.includes('情人节')) {
      const file = prompt.includes('FAQ') ? 'templates/product.json' : 'templates/index.json'
      const doc = JSON.parse(readFileSync(file))
      if (/WELCOME10|FIRST15/.test(prompt)) {
        const settings = prompt.includes('FIRST15') ? {code:'FIRST15',terms:'首次购买享八五折'} : {code:'WELCOME10',terms:'新客首单九折'}
        doc.sections.welcome = {type:'coupon',settings}
        doc.order.splice(3,0,'welcome')
      } else if (prompt.includes('FAQ')) {
        const details = doc.sections.details
        details.blocks = {care:{type:'_faq',settings:{question:'How do I clean it?',answer:'<p>Hand wash only.</p>'}}}
        details.block_order = ['care']
      } else if (prompt.includes('services')) {
        doc.order = doc.order.filter(id => id !== 'services')
        doc.order.splice(doc.order.indexOf('lead') + 1, 0, 'services')
      } else if (prompt.includes('ink')) doc.sections.lead.settings.tone = 'ink'
      else {
        doc.sections.lead.settings.tone = 'tint_1'
        save(path, {current:{palette:{...palette,brand:'#9b1746'}},presets:{}})
      }
      save(file,doc)
    } else {
      if (prompt.includes('80')) current.free_shipping=80
      else if (prompt.includes('full cart page')) current.cart_mode='page'
      else if (prompt.includes('刻字')) Object.assign(current,{personalization_label:'刻字',personalization_limit:24,personalization_required:true})
      else if (prompt.includes('express checkout')) current.dynamic_checkout=false
      else if (prompt.includes('搜索建议')) current.suggestion_scope='products'
      else if (prompt.includes('退货')) current.returns='30 天无理由退货'
      else if (prompt.includes('直角')) current.corner_style='sharp'
      else if (prompt.includes('compact')) current.density='compact'
      else if (prompt.includes('comfortable')) current.density='comfortable'
      else if (prompt.includes('cream')) current.palette={...palette,surface:'#fff7eb',surface_2:'#ffe6cf'}
      else current.palette={...palette,brand:prompt.match(/#[a-f0-9]{6}/)[0]}
      save(path,{...JSON.parse(readFileSync(path)),current})
    }
  `)
  const command = 'node ../../agent.mjs'
  const { results } = run({ command, out })
  assert.deepEqual(results.filter(r => !r.pass), [])
  assert.match(read(join(out, 'brand/changes.patch')), /21553b/)
  const joyOut = sandbox(t)
  writeFileSync(join(joyOut, 'agent.mjs'), read(script))
  const selected = cases.filter(c => ['shipping', 'returns', 'sharp'].includes(c.id))
  const joy = run({ out: joyOut, theme: 'joy', command, selected })
  assert.deepEqual(joy.results.filter(r => !r.pass), [])
  assert.deepEqual(joy.results.map(r => [r.pass, r.changes]), Array(3).fill([true, 'config/settings_data.json']))
  const bad = sandbox(t)
  const edits = run({ out: bad, command: 'echo broken > assets/base.css', selected: cases.slice(0, 1) })
  assert.match(edits.results[0].error, /Unexpected file/)
  const noop = run({ out: sandbox(t), command: 'echo Done', selected: cases.filter(c => ['fake', 'coupon', 'unnamed-coupon', 'timeline', 'green', 'shipping', 'returns'].includes(c.id)) })
  assert.ok(noop.results.every(row => !row.pass))
})
