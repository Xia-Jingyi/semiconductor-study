import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { parseFlowchart, renderFlowchart } from '../web/src/flowchart.ts'

const totals = { diagrams:0, nodes:0, edges:0, groups:0, labels:0, dashed:0, decisions:0, lr:0 }
for (let i = 1; i <= 11; i++) {
  const chapter = JSON.parse(readFileSync(new URL('../content/ch'+String(i).padStart(2,'0')+'.json', import.meta.url)))
  for (const {code} of [chapter.overviewDiagram, ...chapter.sections.map(s => s.diagram).filter(Boolean)]) {
    const {nodes, edges, groups, horizontal} = parseFlowchart(code)
    const labels = edges.filter(e => e.label)
    totals.diagrams++
    totals.nodes += nodes.length
    totals.edges += edges.length
    totals.groups += groups.length
    totals.labels += labels.length
    totals.dashed += edges.filter(e => e.dashed).length
    totals.decisions += nodes.filter(n => n.decision).length
    totals.lr += Number(horizontal)
    const strings = [...code.matchAll(/"([^"]+)"/g)].map(m => m[1])
    assert.deepEqual([...nodes,...groups,...labels].map(v => v.label).sort(), strings.sort())
    assert.equal(edges.length, code.replace(/"[^"]+"/g,'').match(/-->|-\.->|\.->| & /g).length)
    for (const width of [250, 720, Infinity]) {
      const svg = renderFlowchart(code,width)
      assert.equal(svg, renderFlowchart(code,width))
      assert.match(svg, /viewBox="0 0 [1-9]\d* [1-9]\d*"/)
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|(?:width|height|x|y)="-/)
      assert.equal(svg.match(/<polyline /g).length,edges.length)
      assert.equal(svg.match(/class="flow-(node|decision)"/g).length,nodes.length)
      assert.equal(svg.match(/class="flow-label"/g)?.length ?? 0,labels.length)
      const visible = [...svg.matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(m => m[1]).join('')
        .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
      for (const s of strings) assert(visible.includes(s),s)
    }
  }
}
assert.deepEqual(totals,{diagrams:54,nodes:425,edges:390,groups:10,labels:68,dashed:6,decisions:24,lr:14})
assert.throws(() => parseFlowchart('flowchart TD\nA --> B'))
assert.doesNotMatch(renderFlowchart('flowchart TD\nA["<script>&"] --> B["x"]'), /<script>/)
if (process.argv.includes('--dist')) {
  const dir = new URL('../web/dist/assets/',import.meta.url)
  const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest',dir)))
  assert.equal(manifest.name,'硅芯片制造 · 半导体工艺学习平台')
  assert.equal(manifest.short_name,'硅工艺课')
  for (const name of readdirSync(dir)) {
    assert.doesNotMatch(name,/mermaid|cynefin|cytoscape|dagre|flowDiagram/i)
    if (name.endsWith('.js')) assert(statSync(new URL(name,dir)).size <= 500000, name)
  }
}
console.log('Flowcharts passed', totals)
