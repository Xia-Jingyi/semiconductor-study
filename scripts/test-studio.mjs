import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { experiments } from '../web/src/process-studio.ts'

assert.equal(experiments.length,8)
assert.equal(new Set(experiments.map(l => l.id)).size,8)
assert.equal(new Set(experiments.map(l => l.photo).filter(Boolean)).size,5)
const models = {}
let samples = 0
for(const lab of experiments){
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
console.log('8 process labs, 5 photo references, section links and '+samples+' dial combinations passed')
