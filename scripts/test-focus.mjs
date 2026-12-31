import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initialProgress, answerQuestion } from '../web/src/course.ts'
import { causeStats, focusGroups, reasons } from '../web/src/focus.ts'

const chapters = Array.from({length:11}, (_,i)=>JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const questions = chapters.flatMap(c => c.quiz)
assert.equal(questions.length,324)
assert.equal(new Set(questions.map(q=>q.question.trim())).size,324)
assert.equal(questions.filter(q=>q.kind).length,324)
const originalCounts = [8,10,8,8,11,9,10,9,9,8,10]
for(const [i,c] of chapters.entries()){
  const extra = c.quiz.filter(q=>Number(q.id.split('-q')[1])>originalCounts[i])
  for(const s of c.sections) assert.ok(extra.filter(q=>q.sectionId===s.id).length>=2,s.id)
  for(const k of ['读图','计算','诊断']) assert.ok(extra.filter(q=>q.kind===k).length>=3,c.id+k)
}
for(const q of questions) {
  assert.ok(['概念','读图','计算','诊断'].includes(q.kind),q.id)
  assert.equal(new Set(q.options).size,4,q.id)
  assert.ok(q.options[q.answerIndex] && q.explanation.trim(),q.id)
  assert.equal(Boolean(q.bars || q.figureSectionId),q.kind==='读图',q.id)
  if(q.bars){
    const {labels,values,unit}=q.bars
    assert.equal(labels.length,values.length,q.id)
    assert.equal(typeof unit,'string')
    assert.ok(values.length>=2 && values.length<=4 && Math.max(...values)>0,q.id)
    assert.ok(values.every(v=>Number.isFinite(v)&&v>=0),q.id)
  }
}
const c = chapters[0]
const qs = c.quiz.filter(q=>q.sectionId===c.sections[0].id)
let p = initialProgress
for(const q of qs.slice(0,2)) p=answerQuestion(p,c,q,(q.answerIndex+1)%4,false,0)
p = {...p,causes:{[qs[0].id]:reasons[1]}}
assert(causeStats([null],initialProgress).every(s=>s.count===0 && s.share===0))
assert.deepEqual(causeStats(chapters,p).map(s=>s.share),[0,.5,0,0,0,.5])
const scheduled = {...p,reviewPlan:'fsrs',history:{[qs[0].id]:{streak:1,due:100}}}
for (const now of [99,100,101]) {
  const stats = causeStats(chapters,scheduled,now)
  assert.equal(stats[1].count,Number(now>=100))
  assert.equal(stats.at(-1).count,1)
  assert.equal(stats.reduce((n,s)=>n+s.count,0),focusGroups(chapters,scheduled,now)[0].count)
}
const [group] = focusGroups(chapters,p)
assert.equal(group.count,2)
assert.equal(group.attempted,2)
assert.equal(group.causes[0].count,1)
for(const day of [1,4]) p=answerQuestion(p,c,qs[0],qs[0].answerIndex,true,day*86400000)
assert.equal(focusGroups(chapters,p)[0].count,1)
assert.deepEqual(focusGroups(chapters,p)[0].causes,[])
assert.deepEqual(causeStats(chapters,p).map(s=>s.count),[0,0,0,0,0,1])
console.log('Focused review and 324 questions passed',Object.fromEntries(['读图','计算','诊断','概念'].map(k=>[k,questions.filter(q=>q.kind===k).length])))
