import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { halfFocus, labs } from '../web/src/calculations.ts'
import { citesPage } from '../web/src/book-pages.ts'

const sections = new Map()
for (let i = 1; i <= 11; i++) {
  const c = JSON.parse(readFileSync(new URL('../content/ch' + String(i).padStart(2,'0') + '.json', import.meta.url)))
  for (const s of c.sections) {
    sections.set(s.id, s)
    assert.ok(Array.from({length:575}, (_, j) => j + 1).some(page => citesPage(s.deepDive.bookRef, page)), s.id)
  }
}
for (const [id, lab] of Object.entries(labs)) {
  assert(sections.has(id))
  for (const v of [lab.min, lab.start, lab.max]) {
    assert.doesNotMatch(JSON.stringify(lab.evaluate(v)), /NaN|Infinity/)
  }
}
const output = (id, value) => Object.values(labs[id].evaluate(value))
const source = id => sections.get(id).deepDive
assert.equal(output('ch04-s2',6)[1], '18.48 MΩ·cm')
assert.equal(output('ch04-s2',12)[1], '9.24 MΩ·cm')
assert.ok(source('ch04-s2').content.includes('3.59\\times 10^{-3}'))
assert.equal(halfFocus(13.5,0.6),18.75)
assert.equal(halfFocus(13.5,0.3),75)
assert.match(source('ch05-s3').content,/18\.75/)
assert.doesNotMatch(source('ch05-s3').content,/9\.4/)
const rows = source('ch05-s6').content.split('\n').filter(line => /^\| \d/.test(line))
assert.equal(rows.length,7)
for (const row of rows) {
  const [,pitch,na,,result] = row.split('|').slice(1).map(Number)
  assert.equal(Number((pitch*na/386).toFixed(3)),result)
}
assert.equal(output('ch05-s4',25)[1],'30 nm')
assert.equal(output('ch05-s4',40)[2],'已开口')
assert.deepEqual(output('ch07-s4',3),['3.755 × 10⁻⁹ cm²','6.95 h','4.34 × 10¹³ cm⁻²'])
assert.equal(output('ch07-s4',1.5)[1],'1.74 h')
for (const text of [source('ch07-s4').content, sections.get('ch07-s4').engineering]) {
  assert.ok(text.includes('4\\times 10^{17}'))
  assert.ok(!text.includes('4\\times 10^{16}'))
}
assert.equal(output('ch10-s2',850)[1],'20.0%')
assert.equal(output('ch11-s6',2)[1],'25.0%')
assert.ok(citesPage(source('ch04-s5').bookRef,107))
assert.ok(!citesPage(source('ch04-s5').bookRef,4))
assert.ok(citesPage(source('ch05-s1').bookRef,215))
assert.ok(!citesPage(source('ch05-s1').bookRef,156))
console.log('6 calculation labs, textbook corrections and printed page references passed')
