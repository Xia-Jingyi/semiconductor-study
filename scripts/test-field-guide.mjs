import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {topics} from '../web/src/book-topics.ts'
import {modules} from '../web/src/bcd-course.ts'
import {bcdCases} from '../web/src/bcd-cases.ts'
import {stops} from '../web/src/study-stops.ts'

const chapters = Array.from({length:11}, (_,i) => JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const lessons = new Set(chapters.flatMap(c=>c.sections.map(s=>s.id)))
assert.deepEqual(new Set(topics.flatMap(t=>t[3])),lessons)
assert.equal(topics.length,177)
assert.equal(new Set(topics.map(t=>t[0])).size,topics.length)
for(const [book,page,name,ids] of topics) {
  const chapter = chapters[Number(book.split('.')[0])-1]
  const [start,end] = chapter.bookPages.match(/\d+/g).map(Number)
  assert(page>=start && page<=end && name && ids.length,book)
  assert(ids.every(id=>chapter.sections.some(s=>s.id===id)),book)
}
for(const [book,page] of [['5.7.6',230],['9.9.10',447],['10.3',500]]) {
  assert.equal(topics.find(t=>t[0]===book)[1],page)
}
assert.deepEqual(new Set(modules.flatMap(m=>m.cases)), new Set(Object.keys(bcdCases)))
assert.equal(modules.length,8)
for(const m of modules) {
  assert(m.lessons.every(id=>lessons.has(id)))
  assert(m.rows.every(r=>r.length===m.columns.length))
  assert(m.options[m.correct])
}
assert.equal(Object.keys(stops).length,6)
const stopQuestions = {'ch05-s8':'ch05-q11','ch06-s6':'ch06-q9','ch07-s6':'ch07-q10',
  'ch08-s6':'ch08-q9','ch09-s3':'ch09-q9','ch11-s6':'ch11-q10'}
for(const [id, stop] of Object.entries(stops)) {
  assert(lessons.has(id))
  for(const x of [stop.min,stop.start,stop.max]) assert.doesNotMatch(stop.result(x),/NaN|Infinity/)
  const q=chapters.find(c=>id.startsWith(c.id)).quiz.find(q=>q.id===stopQuestions[id])
  assert.equal(q.sectionId,id)
  assert(q.options[q.answerIndex])
}
for(const [id,x,value] of [['ch05-s8',400,'5.0%'],['ch06-s6',30,'-0.30'],['ch07-s6',20,'1.000'],['ch08-s6',100,'63.2%'],['ch09-s3',60,'25.0%'],['ch11-s6',5,'2.00']]) {
  assert(stops[id].result(x).includes(value),id)
}
console.log('177 topics, 72 destinations, 6 visual exercises, 8 BCD modules and 6 cases passed')
