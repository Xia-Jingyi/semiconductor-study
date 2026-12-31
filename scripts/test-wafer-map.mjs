import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { experiments } from '../web/src/process-studio.ts'
import { waferCase, waferCases, generateWaferDies, commonalityStats, pearsonCorrelation,
  waferSteps, waferStepOrder, formatWaferSummary } from '../web/src/wafer-map.ts'

const ids=['edge-ring-etch','center-donut-cmp','scratch-handler','repeater-litho','radial-implant','half-wafer-cvd']
assert.deepEqual(waferCases.map(c=>c.id),ids)
assert.equal(waferCase('unknown'),waferCases[0])
for (const points of [[],[{x:1,y:1}],[{x:2,y:3},{x:2,y:4}],[{x:1,y:0},{x:2,y:0}]]) {
  assert.equal(pearsonCorrelation(points),0)
}
assert(Math.abs(pearsonCorrelation([{x:1,y:2},{x:2,y:1},{x:3,y:3}])-.5)<1e-12)
const positions=[0,0,0,0]
let longest=0, extreme=0, count=0
for (const c of waferCases) {
  const dies=generateWaferDies(c.id)
  assert.deepEqual(dies,generateWaferDies(c.id))
  assert.equal(dies.length,81)
  assert.equal(new Set(dies.map(d=>d.row*11+d.col)).size,dies.length)
  assert.equal(dies.filter(d=>d.notch).length,1)
  for (const d of dies) {
    assert([d.row,d.col].every(n=>Number.isInteger(n)&&n>=0&&n<=10))
    assert(Math.hypot(d.row-5,d.col-5)<=5)
    assert([d.inlineVal,d.controlVal,d.watVal].every(Number.isFinite))
    assert(![d.inlineVal,d.watVal,d.controlVal].some(n=>Object.is(n,-0)),c.id)
    const x=d.col-5,y=d.row-5,r=Math.hypot(x,y)
    assert.equal(d.fail,[r>=4,r<=2.5,Math.abs(y-x*x/4+2)<=.55,x%3===0&&y%3===0,r>=3.25,x>0][ids.indexOf(c.id)],c.id)
  }
  const groups=commonalityStats(c.id)
  assert.equal(groups.length,4)
  for (const g of groups) {
    assert.equal(g.chambers.reduce((s,a)=>s+a.total,0),24)
    assert.equal(g.chambers.reduce((s,a)=>s+a.abnormal,0),6)
    for (const a of g.chambers) assert.equal(a.rate,a.abnormal/a.total)
    if (!g.chambers.some(a=>a.name===c.target)) assert(g.chambers.every(a=>a.rate>=.2&&a.rate<=.35))
  }
  assert.deepEqual(groups.flatMap(g=>g.chambers).filter(a=>a.rate>=.8).map(a=>a.name),[c.target])
  const r=key=>pearsonCorrelation(dies.map(d=>({x:d[key],y:d.watVal})))
  assert(r('inlineVal')*Math.sign(c.scale[1])>=.8)
  assert(Math.abs(r('controlVal'))<=.25)
  const steps=waferSteps(c)
  assert(steps[1].choices[steps[1].correct][0].endsWith(c.target))
  const before=longest
  for (const [i,s] of steps.entries()) {
    count++
    assert.equal(new Set(s.choices.map(a=>a[0])).size,4)
    for (const [text,note] of s.choices) {
      assert(text && note)
      assert.doesNotMatch(text+note+s.prompt,/(?:选项|选择|答案|选|^)[A-D](?![A-Z])|\b[A-D][.、）)]/)
    }
    const order=waferStepOrder(c.id,i,4)
    assert.deepEqual(order,waferStepOrder(c.id,i,4))
    assert.deepEqual([...order].sort(),[0,1,2,3])
    const shuffled=order.map(j=>s.choices[j])
    const index=shuffled.indexOf(s.choices[s.correct])
    assert.equal(order[index],s.correct)
    positions[index]++
    const lengths=shuffled.map(a=>a[0].length)
    const [answer]=lengths.splice(index,1)
    const max=Math.max(...lengths)
    if (answer>max) longest++
    if (answer>=max+4 && answer>=1.5*lengths.reduce((a,b)=>a+b)/lengths.length) extreme++
  }
  assert(c.sectionLinks.length)
  for (const id of c.sectionLinks) {
    const chapter=JSON.parse(readFileSync(new URL('../content/'+id.split('-')[0]+'.json',import.meta.url)))
    assert(chapter.sections.some(s=>s.id===id))
  }
  assert(experiments.some(e=>e.id===c.studioLab))
  const summary=formatWaferSummary(c)
  for (const part of ['教学合成数据','空间指纹',c.target,'Inline ↔ WAT','可排除','不能排除','下一步 Split 验证']) assert(summary.includes(part))
  console.log(c.id,dies.filter(d=>d.fail).length,c.target,r('inlineVal').toFixed(3),r('controlVal').toFixed(3),longest-before)
}
assert.equal(count,18)
assert(longest/count<=.35)
assert.equal(extreme,0)
assert(positions.every(n=>n>=4&&n<=5))
console.log({count,longest,extreme,positions})
