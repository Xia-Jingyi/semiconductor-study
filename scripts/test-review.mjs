import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { answerQuestion, initialProgress, chapterId } from '../web/src/course.ts'

import { dueRound } from '../web/src/review-concepts.ts'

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
const ids = new Set()
for (let n = 1; n <= 11; n++) {
  const c = JSON.parse(readFileSync(new URL('../content/' + chapterId(n) + '.json', import.meta.url)))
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
assert.equal(ids.size, 300)
console.log(ids.size, 'questions passed')
