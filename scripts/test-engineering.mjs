import assert from 'node:assert/strict'
import { incidents, matchesResult, validEngineeringProgress } from '../web/src/engineering.ts'

const answers = [
  ((252-168)-(200-164))/2, 54*100*200/(96*180),
  ((84-22)-(60-20))*1000/200, ((707-685)+(714-692)+(727-705))/3,
  (112-100)-(110-130), Math.log(800/200)/Math.log(2),
  Math.max(...[100-98,99-101,104-100].map(Math.abs)),
]
assert.equal(incidents.length, answers.length)
assert.equal(new Set(incidents.map(i=>i.id)).size, 7)
for(const [i,c] of incidents.entries()) {
  assert(c.table.every(row=>row.length===c.table[0].length))
  assert.equal(c.calculation.expected,answers[i])
  assert(matchesResult(answers[i].toFixed(1), c.calculation.expected))
  for(const invalid of ['','   ','Infinity','NaN','1e4',String(answers[i]+0.1)]) {
    assert(!matchesResult(invalid, c.calculation.expected))
  }
  for(const decision of [c.diagnosis,c.validation]) {
    assert.equal(new Set(decision.choices).size,3)
    assert(decision.choices[decision.correct])
    assert(decision.feedback.every(s=>s.length>8))
  }
  for(const step of [1,2,3]) assert(validEngineeringProgress({[c.id]:step}))
}
for(const invalid of [null,0,[],{unknown:1},{via:0},{via:4},{via:'2'},{via:1.5}]) assert(!validEngineeringProgress(invalid))
console.log('7 engineering cases, 21 steps, progress validation passed')
