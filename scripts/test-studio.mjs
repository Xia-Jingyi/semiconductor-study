import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { experiments, splitDelta, windowGrid } from '../web/src/process-studio.ts'

import { chains } from '../web/src/engineering.ts'

assert.equal(experiments.length,8)
assert.deepEqual(Object.fromEntries(experiments.map(l => [l.id,[l.section,l.caseId]])), {
  litho:['ch05-s3','wat'], oxide:['ch06-s3','device'], diffusion:['ch07-s3','doe'],
  implant:['ch08-s3','wat'], etch:['ch09-s1','via'], cmp:['ch09-s6','beol'],
  film:['ch10-s5','via'], wire:['ch11-s1','reliability']
})
for (const lab of experiments) {
  const chain = chains.find(c => c.id === lab.chainId)
  assert(chain.stages.some(s => s.caseId === lab.caseId), lab.id)
}
for (const chain of chains) for (const stage of chain.stages) {
  if (stage.lab) assert(experiments.some(l => l.id === stage.lab.id && l.caseId === stage.caseId && l.chainId === chain.id))
}
assert.equal(new Set(experiments.map(l => l.id)).size,8)
const photos = {litho:'ch05-s2', etch:'ch09-s3', film:'ch06-s7', wire:'ch01-s1'}
const models = {}
let samples = 0
for(const lab of experiments){
  assert.equal(lab.photo.sectionId, photos[lab.id])
  assert(lab.photo.note.trim())
  assert.equal(lab.visuals.schematic.kind, 'schematic')
  assert.match(lab.visuals.schematic.note, /参数插值，非时间演化或实测剖面/)
  assert.equal(lab.visuals.model.kind, 'model')
  assert.match(lab.visuals.model.note, /非 TCAD 或产线窗口/)
  assert.equal(lab.visuals.graphic, ['diffusion','implant'].includes(lab.id) ? 'model' : 'schematic')
  const chapter = lab.section.split('-')[0]
  const data = JSON.parse(readFileSync(new URL('../content/'+chapter+'.json', import.meta.url)))
  assert(data.sections.some(s => s.id === lab.section))
  models[lab.id] = lab.model
  assert(lab.pass(...lab.model(...lab.base)),lab.id)
  assert(!lab.pass(...lab.model(...lab.fault)),lab.id)
  const values = lab.dials.map(([, , min,max,step],i)=>{
    const list = Array.from({length:Math.round((max-min)/step)+1},(_,j)=>Number((min+step*j).toFixed(6)))
    assert(list.includes(lab.base[i]) && list.includes(lab.fault[i]),lab.id)
    return list
  })
  for(const a of values[0]) for(const b of values[1]){
    assert(lab.model(a,b).every(Number.isFinite),lab.id)
    samples++
  }
}
assert.deepEqual(models.etch(20,10),[0,2])
assert.deepEqual(models.etch(0,20),[20,0])
assert.deepEqual(models.film(50,50),[0,20])
assert.deepEqual(models.cmp(50,1),[0,0])
assert.deepEqual(models.cmp(60,2),[0,20])
assert.equal(models.wire(40,2)[0],36*38)
assert.equal(models.litho(1,40)[1],56.5)
assert.deepEqual(models.diffusion(40,1.5),models.diffusion(20,3))
assert.equal(models.implant(20,2)[1],2*models.implant(40,2)[1])
const [x,y]=models.oxide(60,0.04)
assert(Math.abs(x*x+200*x-40000)<1e-8 && x/y===2.2)
assert.match(experiments.find(lab=>lab.id==='oxide').photo.note, /暂无热氧化授权实拍/)
console.log('8 process labs with evidence metadata, 4 photo references, section links and '+samples+' dial combinations passed')

for (const lab of experiments) {
  const {cells,passRatio} = windowGrid(lab,20)
  assert.equal(cells.length,400)
  assert.equal(new Set(cells.map(c=>c.a+','+c.b)).size,400)
  assert(passRatio>0 && passRatio<1,lab.id)
  assert.equal(passRatio,cells.filter(c=>c.pass).length/400)
  for (const {a,b,pass} of cells) {
    const result = lab.model(a,b)
    assert([a,b,...result].every(Number.isFinite))
    assert.equal(typeof pass,'boolean')
    assert.equal(pass,lab.pass(...result))
  }
  const ref = lab.model(...lab.base)
  for (const pair of [lab.base,lab.fault]) {
    const readings = lab.model(...pair)
    splitDelta(lab,...pair).forEach(({value,delta,absolute,percent},i)=>{
      assert.equal(value,readings[i])
      assert.equal(delta,value-ref[i])
      assert.equal(absolute,Math.abs(delta))
      assert.equal(percent,ref[i]===0 ? null : delta/ref[i]*100)
    })
  }
  console.log(lab.id,(100*passRatio).toFixed(2)+'%')
}
assert.equal(splitDelta(experiments.find(l=>l.id==='cmp'),30,1)[0].percent,null)
