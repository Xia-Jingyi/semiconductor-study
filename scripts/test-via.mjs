import assert from 'node:assert/strict'
import { lookupTopics } from '../web/src/book-topics.ts'
import { compareOpening, stages } from '../web/src/via.ts'

for (const [i, query] of ['§ 9.9.4', 'PDF 515', 'p.537'].entries()) {
  const result = lookupTopics(query)
  assert.ok(result.matches.some(t => t[3].includes(stages[i].id)))
  assert.equal(result.nearest, i === 2)
}
assert.equal(lookupTopics('9.9.8').matches[0][0], '9.9.10')
assert.deepEqual(lookupTopics('§９．９．'), lookupTopics('9.9'))
assert.equal(lookupTopics('§9').matches.length, lookupTopics('', '9').matches.length)
for (const q of ['PDF 12','576','0','§9.9.9']) assert.equal(lookupTopics(q).matches.length,0)
assert.equal(lookupTopics('537','ch09-s4').matches.length,0)
assert.equal(Math.round(compareOpening(25).resistance),1600)
assert.equal(compareOpening(50).resistance / compareOpening(25).resistance,0.25)
for (let w=25; w<=100; w+=5) {
  const v = compareOpening(w)
  assert.ok(v.trench > v.hole && v.trench < 1)
  assert.ok(Math.abs(v.hole - 1/(1+4*v.aspect**2)) < 1e-12)
  assert.ok(v.angle > compareOpening(w-5).angle)
}
console.log('via models & textbook lookup passed')
