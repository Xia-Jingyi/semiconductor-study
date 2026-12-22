// 内存打包并静态渲染第 2、3、4、6、7、8、9、10、11 章逐节插图与真实 IllustratedProse，另校验 7+8+7+8 节互动图 SVG 与帧间几何差异。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(new URL('../web/package.json', import.meta.url))
const esbuild = require('esbuild')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const entry = `export { IllustratedProse, Prose } from './IllustratedProse'
export { default as Inline02 } from './Inline02'
export { default as Inline03 } from './Inline03'
export { default as Inline04 } from './Inline04'
export { default as Inline06 } from './Inline06'
export { default as Inline07 } from './Inline07'
export { default as Inline08 } from './Inline08'
export { default as Inline09 } from './Inline09'
export { default as Inline10 } from './Inline10'
export { default as Inline11 } from './Inline11'
export { pilotScenes, PilotDiagram } from './PilotFigures'
export { fabProcessScenes, FabProcessDiagram } from './FabProcessFigures'
export { deviceScenes, DeviceDiagram } from './DeviceFigures'
export { dopingScenes, DopingDiagram } from './DopingFigures'`
const built = esbuild.buildSync({
  stdin: { contents: entry, resolveDir: fileURLToPath(new URL('../web/src/', import.meta.url)), loader: 'tsx', sourcefile: 'inline-figures.tsx' },
  bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic',
  loader: { '.css': 'empty' },
  external: ['react', 'react/*'],
})
const mod = { exports: {} }
new Function('require', 'module', 'exports', built.outputFiles[0].text)(require, mod, mod.exports)
const { IllustratedProse, Prose, Inline02, Inline03, Inline04, Inline06, Inline07, Inline08, Inline09, Inline10, Inline11, pilotScenes, PilotDiagram, fabProcessScenes, FabProcessDiagram, deviceScenes, DeviceDiagram, dopingScenes, DopingDiagram } = mod.exports
const inline = { ch02: Inline02, ch03: Inline03, ch04: Inline04, ch06: Inline06, ch07: Inline07, ch08: Inline08, ch09: Inline09, ch10: Inline10, ch11: Inline11 }

const json = name => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'))
const sections = [json('ch02'), json('ch03'), json('ch04'), json('ch06'), json('ch07'), json('ch08'), json('ch09'), json('ch10'), json('ch11')].flatMap(c => c.sections)
assert.equal(sections.length, 58, '九章合计 58 节')

function render(Component, props) {
  assert.equal(typeof Component, 'function')
  const html = renderToStaticMarkup(React.createElement(Component, props))
  assert.ok(!/\b(?:NaN|Infinity)\b/.test(html), `含 NaN/Infinity: ${JSON.stringify(props)}`)
  const svgs = html.match(/<svg\b[\s\S]*?<\/svg>/g) ?? []
  assert.equal(svgs.length, 1, `应恰好一个 SVG: ${JSON.stringify(props)}`)
  const tag = svgs[0].match(/^<svg\b[^>]*>/)[0]
  assert.match(tag, /\brole="img"/, 'SVG 缺少 role="img"')
  assert.match(tag, /\baria-label="[^"]+"/, 'SVG 缺少 aria-label')
  return { svg: svgs[0], html }
}

// 去掉 <text> 与 aria-*，仅按图形几何比较，避免仅靠图名/标签区分。
const geometry = svg => svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, '').replace(/\saria-[\w-]+="[^"]*"/g, '')

const compact = html => html.replace(/\s+/g, '')

// 提取所有外层 <div class="prose"> 的内容（保留内部嵌套 div），用于拼合对照。
function proseBodies(html) {
  const open = '<div class="prose">'
  const bodies = []
  for (let at = html.indexOf(open); at >= 0; at = html.indexOf(open, at)) {
    const start = at + open.length
    let pos = start, depth = 1, end = -1
    while (depth > 0) {
      const nextOpen = html.indexOf('<div', pos)
      const nextClose = html.indexOf('</div>', pos)
      assert(nextClose >= 0, 'unbalanced <div>')
      if (nextOpen >= 0 && nextOpen < nextClose) { depth++; pos = nextOpen + 4 }
      else { depth--; end = nextClose; pos = nextClose + 6 }
    }
    bodies.push(html.slice(start, end))
    at = pos
  }
  assert(bodies.length > 0, '缺少 .prose 外层容器')
  return bodies
}

const figures = new Set()
for (const section of sections) {
  const Inline = inline[section.id.slice(0, 4)]
  assert(Inline, `缺少逐节插图组件: ${section.id}`)
  for (const kind of ['engineering', 'deepDive']) {
    const body = kind === 'engineering' ? section.engineering : section.deepDive?.content
    assert.equal(typeof body, 'string', `${section.id}/${kind} 缺少正文`)
    const { html } = render(Inline, { id: section.id, kind })
    assert.equal((html.match(/<figcaption\b/g) ?? []).length, 1, `${section.id}/${kind} 缺 figcaption`)
    assert.match(html, /<figcaption\b[^>]*>[^<]+/, `${section.id}/${kind} figcaption 为空`)
    figures.add(geometry(html.replace(/<figcaption[\s\S]*?<\/figcaption>/g, '')))

    // 渲染真实 IllustratedProse：两种正文均恰好一幅图，去掉 figure 后与 Prose 原文一致。
    const illustrated = renderToStaticMarkup(React.createElement(IllustratedProse, { text: body, sectionId: section.id, kind }))
    assert.equal((illustrated.match(/<figure\b/g) ?? []).length, 1, `${section.id}/${kind} IllustratedProse 应恰好一幅图`)
    // KaTeX 也会输出 SVG，直接核对已单独校验过的整幅插图。
    assert.ok(illustrated.includes(html), `${section.id}/${kind} 插图与章节或栏目不符`)
    const reference = renderToStaticMarkup(React.createElement(Prose, { text: body }))
    const withoutFigure = illustrated.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g, '')
    assert.equal(compact(proseBodies(withoutFigure).join('')), compact(proseBodies(reference).join('')),
      `${section.id}/${kind} 去掉插图后与 Prose 渲染不一致`)
  }
}
assert.equal(figures.size, 116, '58 节 × 2 应为独立插图')

assert.equal(Object.keys(pilotScenes).length, 7, '互动图应覆盖 7 节')
for (const [id, scene] of Object.entries(pilotScenes)) {
  assert.ok(sections.some(s => s.id === id), `未知互动图小节: ${id}`)
  assert.ok(scene.stages.length >= 3, `${id} 至少 3 帧`)
  const frames = new Set()
  for (let step = 0; step < scene.stages.length; step++) {
    const { svg } = render(PilotDiagram, { id, step, caption: scene.stages[step].label })
    const geom = geometry(svg)
    assert.ok(!frames.has(geom), `${id} step ${step} 图形与先前帧相同`)
    frames.add(geom)
  }
}
assert.equal(Object.keys(fabProcessScenes).length, 8, '工艺互动图应覆盖 8 节')
for (const [id, scene] of Object.entries(fabProcessScenes)) {
  assert.ok(sections.some(s => s.id === id), `未知工艺互动图小节: ${id}`)
  assert.ok(scene.stages.length >= 3, `${id} 至少 3 帧`)
  const frames = new Set()
  for (let step = 0; step < scene.stages.length; step++) {
    const { svg } = render(FabProcessDiagram, { id, step, caption: scene.stages[step].label })
    const geom = geometry(svg)
    assert.ok(!frames.has(geom), `${id} step ${step} 图形与先前帧相同`)
    frames.add(geom)
  }
}
assert.equal(Object.keys(deviceScenes).length, 8, '器件互动图应覆盖 8 节')
for (const [id, scene] of Object.entries(deviceScenes)) {
  assert.ok(sections.some(s => s.id === id), `未知器件互动图小节: ${id}`)
  assert.ok(scene.stages.length >= 3, `${id} 至少 3 帧`)
  const frames = new Set()
  for (let step = 0; step < scene.stages.length; step++) {
    const { svg } = render(DeviceDiagram, { id, step, caption: scene.stages[step].label })
    const geom = geometry(svg)
    assert.ok(!frames.has(geom), `${id} step ${step} 图形与先前帧相同`)
    frames.add(geom)
  }
}
assert.equal(Object.keys(dopingScenes).length, 7, '掺杂互动图应覆盖 7 节')
for (const [id, scene] of Object.entries(dopingScenes)) {
  assert.ok(sections.some(s => s.id === id), `未知掺杂互动图小节: ${id}`)
  assert.ok(scene.stages.length >= 3, `${id} 至少 3 帧`)
  const frames = new Set()
  for (let step = 0; step < scene.stages.length; step++) {
    const { svg } = render(DopingDiagram, { id, step, caption: scene.stages[step].label })
    const geom = geometry(svg)
    assert.ok(!frames.has(geom), `${id} step ${step} 图形与先前帧相同`)
    frames.add(geom)
  }
}
console.log('58 sections × 2 inline SVGs (figcaption + aria-label), IllustratedProse == Prose without figure, 7 pilot + 8 fab + 8 device + 7 doping scenes × ≥3 distinct frames, no NaN/Infinity')
