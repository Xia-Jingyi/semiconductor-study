import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chapterId, initialProgress, answerQuestion } from '../web/src/course.ts'
import { figureConcepts, conceptFor, figureHref, readingTarget, getReviewItems } from '../web/src/review-concepts.ts'

const chapters = Array.from({length:11}, (_, i) =>
  JSON.parse(readFileSync(new URL('../content/' + chapterId(i+1) + '.json', import.meta.url), 'utf8')))
const sections = figureConcepts.flatMap(c => c.sections)
assert.equal(new Set(sections).size, 12)
assert.equal(new Set(figureConcepts.map(c => c.id)).size, figureConcepts.length)
for (const id of sections) {
  const c = chapters.find(c => c.id === id.split('-s')[0])
  assert(c.sections.some(s => s.id === id), id)
  assert.deepEqual(readingTarget(figureHref(id).slice(1)), {chapterPath:'/'+c.id, sectionId:id})
  assert(conceptFor(id))
}
assert.equal(conceptFor('ch10-s6'), conceptFor('ch11-s5'))
assert.equal(chapters.flatMap(c => c.quiz).filter(q => sections.includes(q.sectionId)).length, 13)
assert.deepEqual(getReviewItems(chapters, initialProgress, {}, 0), [])
const c = chapters[8], q = c.quiz.find(q => q.sectionId === 'ch09-s4')
const right = q.answerIndex, wrong = (right + 1) % q.options.length, day = 86400000
const missed = answerQuestion(initialProgress, c, q, wrong, false, 0)
assert.equal(getReviewItems(chapters, missed, {}, day-1)[0].due, false)
assert.equal(getReviewItems(chapters, missed, {}, day)[0].due, true)
const legacy = {...missed, history: undefined}
assert.equal(getReviewItems(chapters, legacy, {}, 1)[0].due, true)
const early = answerQuestion(missed, c, q, right, true, day-1)
assert.equal(early.history[q.id].streak, 0)
assert.equal(early.attempts[c.id].score, missed.attempts[c.id].score)
const once = answerQuestion(missed, c, q, right, true, day)
assert.equal(getReviewItems(chapters, once, {}, 4*day-1)[0].due, false)
const twice = answerQuestion(once, c, q, right, true, 4*day)
assert.deepEqual(getReviewItems(chapters, twice, {}, 4*day), [])
assert.equal(getReviewItems(chapters, twice, {[q.id]:right}, 4*day)[0].answeredHere, true)
assert.deepEqual(twice.attempts, missed.attempts)
console.log('12 figure review links, 13 existing questions and old review history passed')
