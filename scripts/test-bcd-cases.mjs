import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bcdCases, chooseEvidence } from '../web/src/bcd-cases.ts'

assert.deepEqual(Object.keys(bcdCases), ['ch02','ch05','ch08','ch09','ch10','ch11'])
const supported = new Set()
for (const [chapter,item] of Object.entries(bcdCases)) {
  const c = JSON.parse(readFileSync(new URL('../content/' + chapter + '.json', import.meta.url), 'utf8'))
  assert.equal(c.id,chapter)
  assert.equal(item.options.filter(o=>o.supported).length,1)
  assert(item.options.every(o=>o.label && o.feedback))
  const right = item.options.findIndex(o=>o.supported)
  supported.add(right)
  assert.equal(chooseEvidence(item,null),undefined)
  assert.equal(chooseEvidence(item,-1),undefined)
  assert.equal(chooseEvidence(item,3),undefined)
  assert.equal(chooseEvidence(item,NaN),undefined)
  assert.equal(chooseEvidence(item,right)?.supported,true)
  assert(!chooseEvidence(item,(right+1)%3)?.supported)
  assert(item.observations.every(row => row.length === item.measures.length))
  assert(item.observationNote && item.sampling && item.split && item.acceptance && item.limitation && item.sources.length && item.sources.every(link=>link.startsWith('#/') ? c.sections.some(s=>link==='#/'+chapter+'?section='+s.id) : new URL(link).protocol==='https:'))
}
assert.equal(supported.size,3)
const etch = bcdCases.ch09
const passing = ([remnant,stop,cd]) => remnant<=1 && stop<=3 && Math.abs(cd)<=2
const columns = [1,2,3].map(i=>etch.observations.map(row=>row[i].replaceAll('−','-').split('/').map(Number)))
assert.deepEqual(columns.map(col=>col.map(passing)), [
  [false,false,false,false],
  [false,true,true,true],
  [true,true,true,false],
])
assert.equal(columns.some(rows => rows.every(passing)),false)
const kelvin = bcdCases.ch11.observations.map(row => row[2].split('／').map(Number))
assert.equal(kelvin[1][0] > kelvin[0][0]*2, true)
assert(Math.abs(kelvin[1][1]-kelvin[0][1])<=1)
console.log('six synthetic BCD cases, recommendation, teaching window and controls passed')
