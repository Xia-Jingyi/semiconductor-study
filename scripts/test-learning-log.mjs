import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { answerQuestion, initialProgress, readProgress, writeProgress } from '../web/src/course.ts'

const chapter = JSON.parse(readFileSync(new URL('../content/ch09.json', import.meta.url), 'utf8'))
const q = chapter.quiz.find(q => q.sectionId === 'ch09-s4')
const correct = q.answerIndex, wrong = (correct + 1) % q.options.length, day = 86400000
const legacy = {...initialProgress, mistakes:{[q.id]:true}, attempts:{[chapter.id]:{answers:{[q.id]:wrong},score:0}}}

const data = new Map([['silicon-progress',JSON.stringify(legacy)]])
globalThis.localStorage = { getItem: key => data.get(key) ?? null, setItem: (key,value) => data.set(key,value) }
const imported = readProgress()
assert.deepEqual(imported.attempts, legacy.attempts)
assert.equal(imported.learningLog, undefined)
assert.equal(imported.history, undefined)
writeProgress(imported)
assert.equal(data.get('silicon-learning-events'), undefined)
assert.deepEqual(JSON.parse(data.get('silicon-progress')), legacy)

const newWrong = answerQuestion(imported, chapter, q, wrong, false, 0)
assert.deepEqual(newWrong.learningLog.events.map(e => e.kind), ['lesson-quiz'])
const early = answerQuestion(newWrong, chapter, q, correct, true, day-1)
assert.equal(early.learningLog.events.at(-1).kind, 'early-practice')
assert.equal(early.history[q.id].streak, 0)
const exact = answerQuestion(early, chapter, q, correct, true, day)
assert.equal(exact.learningLog.events.at(-1).kind, 'due-review')
assert.equal(exact.history[q.id].streak, 1)
const hinted = answerQuestion(exact, chapter, q, wrong, true, day*2, true)
assert.equal(hinted.learningLog.events.at(-1).kind, 'hint-practice')
assert.deepEqual(hinted.history, exact.history)
assert.deepEqual(hinted.attempts, exact.attempts)
assert.deepEqual(hinted.mistakes, exact.mistakes)
writeProgress(hinted)
assert.equal(JSON.parse(data.get('silicon-progress')).learningLog, undefined)
assert.equal(readProgress().learningLog.version, 1)
assert.deepEqual(readProgress().learningLog, hinted.learningLog)

data.set('silicon-learning-events', JSON.stringify({version:2,events:[]}))
const future = answerQuestion(readProgress(),chapter,q,wrong,false,0)
writeProgress(future)
assert.equal(JSON.parse(data.get('silicon-learning-events')).version, 2)
data.set('silicon-learning-events', '{bad json')
assert.equal(readProgress().learningLog, undefined)

const backedStore = globalThis.localStorage
globalThis.localStorage = {
  getItem: backedStore.getItem,
  setItem: (key,value) => {
    if (key==='silicon-learning-events') throw new Error('simulated quota for new log')
    backedStore.setItem(key,value)
  },
}
const afterQuota = answerQuestion(hinted,chapter,q,correct,false,0)
assert.doesNotThrow(() => writeProgress(afterQuota))
assert.equal(afterQuota.attempts[chapter.id].score, 1)
assert.equal(JSON.parse(data.get('silicon-progress')).attempts[chapter.id].score, 1)
console.log('legacy progress, versioned quiz/review/hint log, due boundary and independent storage passed')
