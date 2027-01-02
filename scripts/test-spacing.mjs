import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { answerQuestion, chapterId, initialProgress, isActiveMistake, rateFsrsReview, readProgress, resetChapterAttempt, reviewIntervals, writeProgress } from '../web/src/course.ts'
import { focusGroups } from '../web/src/focus.ts'

const day = 86400000
const chapter = JSON.parse(readFileSync(new URL('../content/ch01.json', import.meta.url), 'utf8'))
const q = chapter.quiz[0]
const right = q.answerIndex
const wrong = (right + 1) % q.options.length
const review = (p, time, option = right, afterHint = false) => answerQuestion(p, chapter, q, option, true, time, afterHint)
const lesson = (p, time, option = right) => answerQuestion(p, chapter, q, option, false, time)
const state = p => p.history[q.id]

// 计划与间隔表
assert.deepEqual(reviewIntervals(initialProgress), [1, 3])
assert.deepEqual(reviewIntervals({ ...initialProgress, reviewPlan: 'short' }), [1, 3])
const long = { ...initialProgress, reviewPlan: 'long' }
assert.deepEqual(reviewIntervals(long), [1, 3, 7, 14, 30])
assert.deepEqual(reviewIntervals({ ...initialProgress, reviewPlan: 'legacy' }), [1, 3])
assert(Object.isFrozen(reviewIntervals(long)))

// 默认 short：1 / 3 天两次，边界与毕业后行为
const missed = lesson(initialProgress, 0, wrong)
assert.equal(missed.mistakes[q.id], true)
assert.deepEqual(state(missed), { due: day, streak: 0, tries: 1, firstCorrect: false })
assert.equal(missed.attempts[chapter.id].score, 0)
assert.equal(missed.learningLog.events.at(-1).kind, 'lesson-quiz')

const earlyShort = review(missed, day - 1)
assert.equal(state(earlyShort).streak, 0)
assert.equal(state(earlyShort).due, day)
assert.equal(earlyShort.mistakes[q.id], true)
assert.equal(earlyShort.learningLog.events.at(-1).kind, 'early-practice')
assert.equal(earlyShort.attempts[chapter.id].score, 0)

const once = review(earlyShort, day)
assert.equal(state(once).streak, 1)
assert.equal(state(once).due, 4 * day)
assert.equal(state(once).tries, 3)
assert.equal(once.mistakes[q.id], true)
assert.equal(once.learningLog.events.at(-1).kind, 'due-review')

const beforeSecond = review(once, 4 * day - 1)
assert.equal(state(beforeSecond).streak, 1)
assert.equal(state(beforeSecond).due, 4 * day)
assert.equal(beforeSecond.mistakes[q.id], true)

const done = review(beforeSecond, 4 * day)
assert.equal(state(done).streak, 2)
assert.equal(state(done).due, 4 * day)
assert.equal(state(done).tries, 5)
assert.equal(state(done).firstCorrect, false)
assert.equal(done.mistakes[q.id], undefined)
assert.equal(done.attempts[chapter.id].score, 0)

const afterGraduation = review(done, 10 * day)
assert.equal(state(afterGraduation).streak, 2)
assert.equal(state(afterGraduation).due, 4 * day)
assert.equal(state(afterGraduation).tries, 6)
assert.equal(afterGraduation.mistakes[q.id], undefined)

const esMissed = lesson({ ...initialProgress, reviewPlan: 'short' }, 0, wrong)
const esOnce = review(review(esMissed, day - 1), day)
const esEarly = review(esOnce, 4 * day - 1)
const explicitShort = review(esEarly, 4 * day)
assert.deepEqual(explicitShort.history, done.history)
assert.deepEqual(explicitShort.mistakes, done.mistakes)
assert.deepEqual(explicitShort.attempts, done.attempts)
assert.deepEqual(explicitShort.learningLog.events.map(e => e.kind), done.learningLog.events.map(e => e.kind))

// long：1 / 3 / 7 / 14 / 30 天五次到期答对才毕业
const intervals = reviewIntervals(long)
let p = lesson(long, 0, wrong)
assert.equal(state(p).due, day)
const originalAttempts = p.attempts
let due = 0
for (let i = 0; i < intervals.length; i++) {
  due += intervals[i] * day
  const early = review(p, due - 1)
  assert.equal(state(early).streak, i)
  assert.equal(state(early).due, due)
  assert.equal(early.mistakes[q.id], true)
  p = review(early, due)
  assert.equal(state(p).streak, i + 1)
  assert.equal(state(p).tries, (i + 1) * 2 + 1)
  assert.equal(p.learningLog.events.at(-1).kind, 'due-review')
  assert.deepEqual(p.attempts, originalAttempts)
  if (i < intervals.length - 1) {
    assert.equal(p.mistakes[q.id], true)
    assert.equal(state(p).due, due + intervals[i + 1] * day)
  } else {
    assert.equal(p.mistakes[q.id], undefined)
    assert.equal(state(p).due, due)
  }
}
assert.deepEqual(state(p), { due: 55 * day, streak: 5, tries: 11, firstCorrect: false })

// 失败重置：到期答错与提前答错都清零 streak 并重新排 1 天
let fail = review(review(lesson(long, 0, wrong), day), 4 * day)
assert.equal(state(fail).streak, 2)
assert.equal(state(fail).due, 11 * day)
const failed = review(fail, 11 * day, wrong)
assert.equal(failed.mistakes[q.id], true)
assert.deepEqual(state(failed), { due: 12 * day, streak: 0, tries: 4, firstCorrect: false })
assert.equal(failed.learningLog.events.at(-1).kind, 'due-review')
assert.equal(failed.learningLog.events.at(-1).correct, false)
assert.equal(state(review(failed, 12 * day - 1)).streak, 0)
assert.deepEqual(state(review(review(failed, 12 * day - 1), 12 * day)), { due: 15 * day, streak: 1, tries: 6, firstCorrect: false })

const earlyFail = review(fail, 5 * day, wrong)
assert.equal(earlyFail.mistakes[q.id], true)
assert.equal(state(earlyFail).streak, 0)
assert.equal(state(earlyFail).due, 6 * day)
assert.equal(earlyFail.learningLog.events.at(-1).kind, 'early-practice')

const firstRight = lesson(long, 0, right)
assert.equal(state(firstRight).firstCorrect, true)
assert.equal(state(firstRight).due, 0)
const laterWrong = lesson(firstRight, 10, wrong)
assert.equal(state(laterWrong).firstCorrect, true)
assert.equal(state(laterWrong).due, 10 + day)
assert.equal(laterWrong.attempts[chapter.id].score, 0)

// 切换计划：保留已排 due 与 streak，下一次到期答对按新计划判定
const sOnce = review(lesson(initialProgress, 0, wrong), day)
const toLong = { ...sOnce, reviewPlan: 'long' }
assert.equal(state(toLong).due, state(sOnce).due)
assert.equal(state(toLong).streak, state(sOnce).streak)
assert.equal(state(review(toLong, 4 * day - 1)).streak, 1)
let sw = review(toLong, 4 * day)
assert.equal(state(sw).streak, 2)
assert.equal(state(sw).due, 11 * day)
assert.equal(sw.mistakes[q.id], true)
sw = review(sw, 11 * day)
assert.equal(state(sw).streak, 3)
assert.equal(state(sw).due, 25 * day)
sw = review(sw, 25 * day)
assert.equal(state(sw).streak, 4)
assert.equal(state(sw).due, 55 * day)
sw = review(sw, 55 * day)
assert.equal(state(sw).streak, 5)
assert.equal(sw.mistakes[q.id], undefined)

const lOnce = review(lesson(long, 0, wrong), day)
assert.equal(state(lOnce).streak, 1)
assert.equal(state(lOnce).due, 4 * day)
const toShort = { ...lOnce, reviewPlan: 'short' }
assert.equal(state(toShort).due, 4 * day)
assert.equal(state(toShort).streak, 1)
const graduated = review(toShort, 4 * day)
assert.equal(state(graduated).streak, 2)
assert.equal(state(graduated).due, 4 * day)
assert.equal(graduated.mistakes[q.id], undefined)

const switchFail = review(toShort, 4 * day, wrong)
assert.equal(state(switchFail).streak, 0)
assert.equal(state(switchFail).due, 5 * day)

// 提前练习与非复习作答不改变排程；非复习作答仍更新成绩
const dueLesson = answerQuestion(sOnce, chapter, q, right, false, 4 * day)
assert.equal(state(dueLesson).streak, 1)
assert.equal(state(dueLesson).due, 4 * day)
assert.equal(state(dueLesson).tries, 3)
assert.equal(dueLesson.learningLog.events.at(-1).kind, 'lesson-quiz')
assert.equal(dueLesson.attempts[chapter.id].score, 1)

// 提示后练习只记事件，不改 mistakes / history / attempts / score
const hintCorrect = review(sOnce, 4 * day, right, true)
assert.equal(hintCorrect.mistakes[q.id], true)
assert.deepEqual(hintCorrect.history, sOnce.history)
assert.deepEqual(hintCorrect.attempts, sOnce.attempts)
assert.equal(hintCorrect.learningLog.events.at(-1).kind, 'hint-practice')
assert.equal(hintCorrect.learningLog.events.at(-1).correct, true)

const hintWrong = review(sOnce, 4 * day, wrong, true)
assert.deepEqual(hintWrong.history, sOnce.history)
assert.equal(hintWrong.learningLog.events.at(-1).correct, false)

const hintLesson = answerQuestion(sOnce, chapter, q, right, false, 4 * day, true)
assert.deepEqual(hintLesson.history, sOnce.history)
assert.deepEqual(hintLesson.attempts, sOnce.attempts)
assert.equal(hintLesson.learningLog.events.at(-1).kind, 'hint-practice')

const oldEvents = Array.from({ length: 500 }, (_, i) => ({ kind: 'lesson-quiz', time: i, questionId: q.id, option: wrong, correct: false }))
const capped = answerQuestion({ ...sOnce, learningLog: { version: 1, events: oldEvents } }, chapter, q, right, false, 5 * day, true)
assert.equal(capped.learningLog.events.length, 500)
assert.equal(capped.learningLog.events[0].time, 1)
assert.equal(capped.learningLog.events.at(-1).kind, 'hint-practice')

// 旧存档兼容：无 reviewPlan 字段时按 short 读写与复习
const store = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => store.has(key) ? store.get(key) : null,
    setItem: (key, value) => store.set(key, String(value)),
  },
})
store.set('silicon-progress', JSON.stringify({
  completed: ['ch01'], attempts: {}, mistakes: { [q.id]: true }, resume: 1,
  history: { [q.id]: { due: day, streak: 0, tries: 1, firstCorrect: false } },
}))
const loaded = readProgress()
assert.equal(loaded.reviewPlan, undefined)
assert.deepEqual(reviewIntervals(loaded), [1, 3])
assert.equal(state(review(loaded, day)).streak, 1)
assert.equal(state(review(loaded, day)).due, 4 * day)

const planned = { ...review(loaded, day), reviewPlan: 'long' }
writeProgress(planned)
const persisted = JSON.parse(store.get('silicon-progress'))
assert.equal(persisted.reviewPlan, 'long')
assert.equal(persisted.learningLog, undefined)
assert.equal(readProgress().reviewPlan, 'long')
assert.equal(JSON.parse(store.get('silicon-learning-events')).version, 1)

// 全量 324 题默认模式回归：与旧 1 / 3 天两次规则完全一致
let count = 0
for (let n = 1; n <= 11; n++) {
  const ch = JSON.parse(readFileSync(new URL('../content/' + chapterId(n) + '.json', import.meta.url), 'utf8'))
  for (const question of ch.quiz) {
    const ans = (prog, time, option = question.answerIndex) => answerQuestion(prog, ch, question, option, true, time)
    const w = (question.answerIndex + 1) % question.options.length
    const m = answerQuestion(initialProgress, ch, question, w, false, 0)
    assert.equal(ans(m, day - 1).history[question.id].streak, 0)
    const o = ans(m, day)
    assert.equal(o.history[question.id].streak, 1)
    assert.equal(o.history[question.id].due, 4 * day)
    assert.equal(ans(o, 4 * day - 1).history[question.id].streak, 1)
    const d = ans(o, 4 * day)
    assert.equal(d.mistakes[question.id], undefined)
    assert.equal(d.history[question.id].streak, 2)
    count++
  }
}
assert.equal(count, 324)
const fromFixed = { ...sOnce, reviewPlan: 'fsrs' }
const seeded = review(fromFixed, state(fromFixed).due)
const unseeded = review({ ...fromFixed, history: { [q.id]: { ...state(fromFixed), streak: 0 } } }, state(fromFixed).due)
assert.equal(state(fromFixed).due, 4 * day)
assert.ok(state(seeded).memory.reps > state(unseeded).memory.reps)
assert.ok(state(seeded).memory.stability > state(unseeded).memory.stability)
assert.equal(state(seeded).streak, 2)
assert.equal(isActiveMistake(seeded, q.id, state(seeded).due - 1), false)
assert.equal(focusGroups([chapter], seeded, state(seeded).due - 1).length, 0)
assert.equal(focusGroups([chapter], seeded, state(seeded).due)[0].count, 1)
assert.equal(seeded.mistakes[q.id], true)
assert.equal(review(seeded, state(fromFixed).due), seeded)

let switching = seeded
for (const reviewPlan of ['long', 'fsrs', 'short']) {
  const previous = state(switching)
  switching = { ...switching, reviewPlan }
  assert.equal(state(switching), previous)
  switching = review(switching, previous.due)
  assert.equal(state(switching).memory.reps, previous.memory.reps + 1)
}
assert.equal(switching.mistakes[q.id], undefined)
switching = review(switching, state(switching).due + day, wrong)
assert.equal(switching.mistakes[q.id], true)
assert.equal(state(switching).streak, 0)
assert.ok(state(switching).memory.lapses > 0)
switching = { ...switching, reviewPlan: 'fsrs' }
const hfTime = state(switching).due
const hintAgain = review(switching, hfTime, wrong, true)
assert.equal(state(hintAgain), state(switching))
assert.equal(review(hintAgain, hfTime, wrong, true), hintAgain)
const independent = review(hintAgain, hfTime)
assert.equal(state(independent).streak, 1)
assert.equal(independent.learningLog.events.at(-1).kind, 'due-review')
const reset = resetChapterAttempt(independent, chapter.id)
assert.equal(reset.attempts[chapter.id], undefined)
assert.equal(reset.history, independent.history)
assert.equal(reset.learningLog, independent.learningLog)
assert.equal(lesson(reset, hfTime + 1, right).attempts[chapter.id].score, 1)

const rolledBack = review(seeded, 0, wrong)
assert.ok(state(rolledBack).due > state(seeded).memory.last)
assert.equal(state(rolledBack).memory.last, state(seeded).memory.last)
const fastForward = review(rolledBack, 8.64e15)
assert.equal(state(fastForward).due, 8.64e15)
assert.ok(Number.isFinite(state(fastForward).memory.stability))
const invalidClock = lesson(initialProgress, NaN, wrong)
assert.ok(Number.isFinite(state(invalidClock).due))

// FSRS 认知负荷评分：Hard < Good < Easy 间隔单调、幂等且零新存储字段
let fsrsBase = lesson({ ...initialProgress, reviewPlan: 'fsrs' }, 0, wrong)
fsrsBase = review(fsrsBase, state(fsrsBase).due)
const preSnap = state(fsrsBase)
const dueT = preSnap.due
const goodPass = review(fsrsBase, dueT)
const ratedHard = rateFsrsReview(goodPass, q.id, preSnap, 'hard', dueT)
const ratedEasy = rateFsrsReview(goodPass, q.id, preSnap, 'easy', dueT)
const ratedBackGood = rateFsrsReview(ratedEasy, q.id, preSnap, 'good', dueT)
assert.ok(state(ratedHard).memory.days < state(goodPass).memory.days)
assert.ok(state(goodPass).memory.days < state(ratedEasy).memory.days)
assert.ok(state(ratedHard).due < state(goodPass).due)
assert.ok(state(goodPass).due < state(ratedEasy).due)
assert.deepEqual(state(ratedBackGood), state(goodPass))
assert.equal(state(ratedHard).tries, state(goodPass).tries)
assert.equal(state(ratedEasy).streak, state(goodPass).streak)
assert.equal(ratedHard.learningLog.events.length, goodPass.learningLog.events.length)
assert.deepEqual(Object.keys(state(ratedEasy)).sort(), Object.keys(state(goodPass)).sort())
assert.deepEqual(Object.keys(state(ratedEasy).memory).sort(), Object.keys(state(goodPass).memory).sort())
// 非 FSRS 计划、未在错题池或 streak=0 时 rateFsrsReview 为空操作
const nonFsrs = { ...goodPass, reviewPlan: 'short' }
assert.equal(rateFsrsReview(nonFsrs, q.id, preSnap, 'easy', dueT), nonFsrs)
const noMistake = { ...goodPass, mistakes: {} }
assert.equal(rateFsrsReview(noMistake, q.id, preSnap, 'easy', dueT), noMistake)
const resetStreak = review(goodPass, dueT + day, wrong)
assert.equal(rateFsrsReview(resetStreak, q.id, preSnap, 'easy', dueT + day), resetStreak)

console.log('spacing plans, boundaries, switch, failure, early, hint, FSRS ratings, legacy compatibility passed')
