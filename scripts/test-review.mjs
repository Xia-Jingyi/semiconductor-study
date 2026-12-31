import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { drawTest } from "../web/src/focus.ts"
import { recordSelfTest, answerQuestion, initialProgress, chapterId } from '../web/src/course.ts'

import { courseRoute, dueRound } from '../web/src/review-concepts.ts'

const empty = new Set()
const batch = Array.from({length:9}, (_,i) => ({
  q:{id:String(i)}, due:i>0, answeredHere:i===0,
}))
const first = dueRound(batch,10,empty,empty)
assert.deepEqual(first.cards.map(i=>i.q.id),['1','2','3','4','5'])
const answered = new Set(first.cards.map(i=>i.q.id))
for(const item of first.cards) { item.due=false; item.answeredHere=true }
assert.equal(dueRound(batch,10,answered,empty).done,5)
assert.deepEqual(dueRound(batch,10,empty,empty).cards.map(i=>i.q.id),['6','7','8'])
batch[1].due=true // hint did not advance the schedule
assert.deepEqual(dueRound(batch,10,empty,new Set(['1'])).cards.map(i=>i.q.id),['6','7','8','1'])
assert.equal(dueRound(batch,15,answered,empty).cards.length,7)
assert.equal(dueRound(batch,0,answered,empty).cards.length,8)

const day = 86400000
const chapters = []
const ids = new Set()
for (let n = 1; n <= 11; n++) {
  const c = JSON.parse(readFileSync(new URL('../content/' + chapterId(n) + '.json', import.meta.url)))
  chapters.push(c)
  for (const q of c.quiz) {
    assert.equal(c.sections.filter(s => s.id === q.sectionId).length, 1, q.id)
    assert(!ids.has(q.id))
    ids.add(q.id)
    const right = q.answerIndex
    const wrong = (right + 1) % q.options.length
    const review = (p, time, option = right) => answerQuestion(p, c, q, option, true, time)
    const missed = answerQuestion(initialProgress, c, q, wrong, false, 0)
    assert(missed.mistakes[q.id])
    assert(answerQuestion(missed, c, q, right).mistakes[q.id])
    assert.equal(review(missed, day - 1).history[q.id].streak, 0)
    const once = review(missed, day)
    assert.equal(once.history[q.id].streak, 1)
    assert(review(once, 4 * day - 1).mistakes[q.id])
    assert.equal(review(once, 4 * day, wrong).history[q.id].streak, 0)
    const done = review(once, 4 * day)
    assert(!done.mistakes[q.id])
    assert.equal(done.attempts[c.id].score, 0)
    assert.equal(done.history[q.id].firstCorrect, false)
    assert.equal(review({...missed, history: undefined}, day).history[q.id].streak, 1)
  }
}
assert.equal(ids.size, 324)
for (const id of ['ch01','ch08','ch09','ch10','ch11']) {
  assert.equal(courseRoute('/review?chapter='+id).initialChapter,id)
}
for (const id of ['', 'ch00','ch1','ch12','CH08','ch08x','ch08%20']) {
  assert.equal(courseRoute('/review?chapter='+id).initialChapter,undefined)
}
for (const [scope,count] of Object.entries({all:324,feol:236,beol:88,frames:24})) {
  const expected = chapters.flatMap(c => c.quiz.filter(q =>
    scope==='all' || (scope==='feol' && c.number<=8) || (scope==='beol' && c.number>=9) ||
    (scope==='frames' && q.figureSectionId))).map(q=>q.id)
  assert.equal(expected.length,count)
  // Force each possible first draw, including the last eligible question.
  const seen = new Set()
  for (let i=0;i<count;i++) {
    const rows = drawTest(chapters,scope,()=>(i+.5)/count)
    assert.equal(rows.length,10)
    assert.equal(new Set(rows.map(({q})=>q.id)).size,10)
    for (const {q} of rows) assert(expected.includes(q.id))
    seen.add(rows[0].q.id)
  }
  assert.deepEqual(seen,new Set(expected))
}
const c = chapters[7], q = c.quiz[0]
const firstTry = answerQuestion(initialProgress,c,q,q.answerIndex)
for (const progress of [initialProgress,firstTry]) {
  const snapshot = structuredClone(progress.attempts)
  const missed = recordSelfTest(progress,c,q,(q.answerIndex+1)%4)
  assert(missed.mistakes[q.id])
  assert.deepEqual(missed.attempts,snapshot)
  assert.equal(missed.history[q.id].firstCorrect,progress===firstTry)
  assert.equal(recordSelfTest(progress,c,q,q.answerIndex),progress)
}
console.log(ids.size, 'questions passed')
