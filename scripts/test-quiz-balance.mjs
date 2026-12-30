import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { bcdCases } from '../web/src/bcd-cases.ts'
import { modules } from '../web/src/bcd-course.ts'
import { optionOrder } from '../web/src/engineering.ts'

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8')
const chapters = Array.from({length:11},(_,i)=>JSON.parse(read('content/ch'+String(i+1).padStart(2,'0')+'.json')))
const notes = new Set()
const fixed = /(?:^|[。！？])\s*[A-D]\s*[.、．:：]|(?:答案(?:是|为|选)?|选项|^选)\s*[:：]?\s*[ABCD](?![a-z0-9])|[ABCD]\s*选项/i
const questions = chapters.flatMap(c=>c.quiz)
assert.equal(questions.length,312)
for (const q of questions) {
  assert(['概念','计算','诊断','读图'].includes(q.kind),q.id)
  assert.equal(q.optionNotes.length,4,q.id)
  assert.equal(q.optionNotes[q.answerIndex],'',q.id)
  for (const [i,note] of q.optionNotes.entries()) {
    if (i===q.answerIndex) continue
    assert(note.trim() && !fixed.test(note) && !notes.has(note.trim()),q.id+note)
    notes.add(note.trim())
  }
}
assert.equal(notes.size,936)

function lengths(rows) {
  let long=0,short=0,extreme=0
  for (const {options,answerIndex} of rows) {
    const sizes = options.map(o=>o.length)
    const [answer] = sizes.splice(answerIndex,1)
    const second = Math.max(...sizes)
    if (answer>second) long++
    if (answer<Math.min(...sizes)) short++
    if (answer>=second+4 && answer>=1.5*sizes.reduce((a,b)=>a+b,0)/sizes.length) extreme++
  }
  return {total:rows.length,long,short,extreme}
}
const verbal = q=>q.kind==='概念'||q.kind==='诊断'
const all = lengths(questions.filter(verbal))
console.log('Quiz balance',all)
assert.equal(all.total,184)
assert.equal(all.extreme,0)
assert(all.long/all.total<=.28)
assert(all.long/all.short>=.75 && all.long/all.short<=1.5)
for (const chapter of chapters) {
  const {long,total} = lengths(chapter.quiz.filter(verbal))
  assert(long/total<=.35,chapter.id)
}

// Preserve the original verbal gate and check the expanded bank independently.
const bank = lengths(questions)
const direct = lengths(questions.filter(q=>q.figureSectionId))
console.log('Entire bank',bank,'Direct frames',direct)
assert.equal(bank.extreme,0)
assert(bank.long/bank.total<=.28 && bank.long/bank.short>=.75 && bank.long/bank.short<=1.5)
for (const chapter of chapters) {
  const {long,total} = lengths(chapter.quiz)
  assert(long/total<=.35,chapter.id)
}
assert.deepEqual(direct,{total:12,long:0,short:0,extreme:0})

// Exercise the real JSX for every unit, selecting it via the existing completion list.
const require = createRequire(new URL('../web/package.json',import.meta.url))
const {createElement} = require('react')
const {renderToStaticMarkup} = require('react-dom/server')
const {outputFiles} = require('esbuild').buildSync({
  entryPoints:[fileURLToPath(new URL('../web/src/BcdCourse.tsx',import.meta.url))],
  bundle:true, write:false, platform:'node', format:'cjs', jsx:'automatic',
  packages:'external', loader:{'.css':'empty'}
})
const mod = {exports:{}}
const done = []
const storage = {getItem:key=>key==='silicon-bcd-units' ? JSON.stringify(done) : null}
new Function('module','require','localStorage',outputFiles[0].text)(mod,require,storage)
const rendered = modules.map(unit=>{
  const html = renderToStaticMarkup(createElement(mod.exports.default,{chainId:null, caseId:null, openCases:false}))
  assert(html.includes('<h2>'+unit.title+'</h2>'))
  done.push(unit.id)
  return html
})

function checkOrder(rows, component, seed) {
  const positions = new Set()
  for (const row of rows) {
    const order = optionOrder(seed(row.id),row.options)
    assert.deepEqual(order,optionOrder(seed(row.id),[...row.options]))
    assert.deepEqual([...order].sort(),[0,1,2])
    const html = rendered.find(page=>page.includes('name="'+row.id+'"') || page.includes('<h2>'+row.title+'</h2>'))
    let cursor = -1
    for (const i of order) {
      const label = renderToStaticMarkup(createElement('b',null,row.options[i])).slice(3,-4)
      const offset = html.indexOf(label)
      assert(offset>cursor,row.id+' rendered order')
      cursor = offset
    }
    positions.add(order.indexOf(row.answerIndex))
    assert(!fixed.test(row.reason) && !/\b[A-D]\b/.test(row.reason),row.id)
  }
  assert.equal(positions.size,3,component)
  const stats = lengths(rows)
  console.log(component,stats)
  return stats
}
const practice = checkOrder(Object.values(bcdCases).map(c=>({
  id:c.id, options:c.options.map(o=>o.label), answerIndex:c.options.findIndex(o=>o.supported),
  reason:c.options.map(o=>o.feedback).join('\n')
})), 'BcdPractice',id=>'choice:'+id)
const course = checkOrder(modules.map(m=>({...m,answerIndex:m.correct})), 'BcdCourse',id=>id+':course')
assert.equal(practice.total,6)
assert(practice.long<=2)
assert.equal(practice.extreme,0)
assert.equal(course.total,8)
assert(course.long<=3 && course.short>=1)
assert.equal(course.extreme,0)
