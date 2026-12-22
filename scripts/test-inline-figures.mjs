// 内存打包并静态渲染第 9、11 章逐节插图与 7 节互动图，校验 SVG 与帧间几何差异。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(new URL('../web/package.json', import.meta.url))
const esbuild = require('esbuild')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const entry = `export { default as Inline09 } from './Inline09'
export { default as Inline11 } from './Inline11'
export { pilotScenes, PilotDiagram } from './PilotFigures'`
const built = esbuild.buildSync({
  stdin: { contents: entry, resolveDir: fileURLToPath(new URL('../web/src/', import.meta.url)), loader: 'tsx', sourcefile: 'inline-figures.tsx' },
  bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic',
  external: ['react', 'react/*'],
})
const mod = { exports: {} }
new Function('require', 'module', 'exports', built.outputFiles[0].text)(require, mod, mod.exports)
const { Inline09, Inline11, pilotScenes, PilotDiagram } = mod.exports
const inline = { ch09: Inline09, ch11: Inline11 }

const json = name => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'))
const sections = [json('ch09'), json('ch11')].flatMap(c => c.sections)
assert.equal(sections.length, 13, '两章合计 13 节')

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
    figures.add(html)
  }
}
assert.equal(figures.size, 26, '13 节 × 2 应为独立插图')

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
console.log('13 sections × 2 inline SVGs (figcaption + aria-label), 7 pilot scenes × ≥3 distinct frames, no NaN/Infinity')
