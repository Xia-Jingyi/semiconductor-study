import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { answerQuestion, initialProgress, chapterId } from '../web/src/course.ts'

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
