import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chapterId, initialProgress, answerQuestion } from '../web/src/course.ts'
import { figureConcepts, conceptFor, figureHref, readingTarget, getReviewItems, questionFigure, figureForQuestion } from '../web/src/review-concepts.ts'

const chapters = Array.from({length:11}, (_, i) =>
  JSON.parse(readFileSync(new URL('../content/' + chapterId(i+1) + '.json', import.meta.url), 'utf8')))
// The original 100 have individually curated diagram links.
const originalCounts = [8,10,8,8,11,9,10,9,9,8,10]
const allQuestions = chapters.flatMap((c,i) => c.quiz.filter(q => Number(q.id.split('-q')[1]) <= originalCounts[i]))
assert.equal(allQuestions.length,100)
const sections = figureConcepts.flatMap(c => c.sections)

// 图索引覆盖 72 节（含第 1 章入门互动图、第 5 章与第 2/6 章器件互动图、第 7/8 章掺杂互动图、第 3/4/10 章工艺互动图），动态计数与清单一致
assert.equal(new Set(sections).size, 72)
assert.equal(figureConcepts.reduce((n, c) => n + c.sections.length, 0), 72)
assert.equal(sections.filter(id => id.startsWith('ch05-')).length, 8)
assert.equal(new Set(figureConcepts.map(c => c.id)).size, figureConcepts.length)
for (const id of sections) {
  const c = chapters.find(c => c.id === id.split('-s')[0])
  assert(c.sections.some(s => s.id === id), id)
  assert.deepEqual(readingTarget(figureHref(id).slice(1)), {chapterPath:'/'+c.id, sectionId:id})
  assert(conceptFor(id))
}
assert.equal(conceptFor('ch10-s6'), conceptFor('ch11-s5'))
// 新增 7 节实际对应 10 题（ch09-s1、ch09-s3 各两题），加上其他 46 题
const pilotSections = ['ch09-s1','ch09-s2','ch09-s3','ch09-s5','ch11-s1','ch11-s3','ch11-s7']
const pilotQuestions = allQuestions.filter(q => pilotSections.includes(q.sectionId)).length
assert.equal(pilotQuestions, 10)
// 新增 8 节器件互动图对应 12 题（ch02-s2/s4/s6 与 ch06-s2 各两题，ch02-s7 与 ch06-s3/s5/s7 各一题）
const deviceSections = ['ch02-s2','ch02-s4','ch02-s6','ch02-s7','ch06-s2','ch06-s3','ch06-s5','ch06-s7']
const deviceQuestions = allQuestions.filter(q => deviceSections.includes(q.sectionId)).length
assert.equal(deviceQuestions, 12)
// 新增 7 节掺杂互动图对应 14 题（ch07-s3/s5/s6 与 ch08-s1/s2/s5/s6）
const dopingSections = ['ch07-s3','ch07-s5','ch07-s6','ch08-s1','ch08-s2','ch08-s5','ch08-s6']
const dopingQuestions = allQuestions.filter(q => dopingSections.includes(q.sectionId)).length
assert.equal(dopingQuestions, 14)
// 新增 8 节工艺互动图对应 12 题（ch03-s2 两题、ch04-s3 三题、ch10-s2 两题，其余各一题）
const fabSections = ['ch03-s2','ch03-s5','ch03-s6','ch04-s2','ch04-s3','ch04-s4','ch10-s2','ch10-s4']
const fabQuestions = allQuestions.filter(q => fabSections.includes(q.sectionId)).length
assert.equal(fabQuestions, 12)
// 新增 4 节入门互动图对应 6 题（ch01-s2 三题，其余各一题）
const introSections = ['ch01-s1','ch01-s2','ch01-s4','ch01-s5']
const introQuestions = allQuestions.filter(q => introSections.includes(q.sectionId)).length
assert.equal(introQuestions, 6)
assert.equal(allQuestions.filter(q => sections.includes(q.sectionId)).length, 46 + pilotQuestions + deviceQuestions + dopingQuestions + fabQuestions + introQuestions)

// 老复习记录逻辑保持不变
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

// ID 有效性：映射的题 ID 与图节 ID 都必须真实存在
const questionIds = new Set(allQuestions.map(q => q.id))
const figureSectionIds = new Set(sections)
for (const [qid, sid] of Object.entries(questionFigure)) {
  assert(questionIds.has(qid), 'unknown question id: ' + qid)
  assert(figureSectionIds.has(sid), 'unknown figure section: ' + sid)
  assert(conceptFor(sid), 'no concept for section: ' + sid)
  assert.equal(figureForQuestion(qid), sid)
}

// 误匹配：位于图节但内容无关的题，不应按节误回图
// ch10-q7 在台阶覆盖图节 ch10-s5，实则讲靶中毒滞回；ch08-q3 在横向展宽图节 ch08-s3，实则讲掩模厚度与纵向射程
// ch05-q4 在 ch05-s4，但该图只画正胶/负胶，讲的是化学放大胶（CAR），不属于图意
assert.equal(conceptFor('ch10-s5')?.id, 'film-step-coverage')
assert.equal(allQuestions.find(q => q.id === 'ch10-q7').sectionId, 'ch10-s5')
assert.equal(figureForQuestion('ch10-q7'), undefined)
assert.equal(allQuestions.find(q => q.id === 'ch08-q3').sectionId, 'ch08-s3')
assert.equal(figureForQuestion('ch08-q3'), undefined)
assert.equal(allQuestions.find(q => q.id === 'ch11-q3').sectionId, 'ch11-s2')
assert.equal(figureForQuestion('ch11-q3'), undefined)
assert.equal(conceptFor('ch05-s4')?.name, '正胶与负胶')
assert.equal(allQuestions.find(q => q.id === 'ch05-q4').sectionId, 'ch05-s4')
assert.equal(figureForQuestion('ch05-q4'), undefined)

// 跨节：题目所属小节与所回图不同
for (const [qid, sid] of [['ch10-q1','ch10-s5'], ['ch03-q7','ch05-s3']]) {
  const ques = allQuestions.find(q => q.id === qid)
  assert.equal(figureForQuestion(qid), sid)
  assert.notEqual(ques.sectionId, sid)
}

// 新增 7 节互动图对应的高度相关试题
for (const [qid, sid] of [
  ['ch09-q1','ch09-s1'], ['ch09-q2','ch09-s1'], ['ch09-q3','ch09-s2'], ['ch09-q5','ch09-s3'],
  ['ch09-q7','ch09-s5'], ['ch11-q1','ch11-s1'], ['ch11-q4','ch11-s3'], ['ch11-q8','ch11-s7'],
]) {
  assert.equal(figureForQuestion(qid), sid)
  assert.equal(allQuestions.find(q => q.id === qid).sectionId, sid)
}

// 器件互动图与本轮新增的四道题
for (const [qid, sid] of [
  ['ch02-q9','ch02-s3'], ['ch02-q10','ch02-s5'], ['ch07-q9','ch07-s2'], ['ch11-q9','ch11-s6'],
  ['ch02-q2','ch02-s2'], ['ch02-q4','ch02-s4'], ['ch02-q6','ch02-s6'], ['ch02-q8','ch02-s7'],
  ['ch06-q2','ch06-s2'], ['ch06-q4','ch06-s3'], ['ch06-q6','ch06-s5'], ['ch06-q8','ch06-s7'],
]) {
  assert.equal(figureForQuestion(qid), sid)
  assert.equal(allQuestions.find(q => q.id === qid).sectionId, sid)
}

// 新增 7 节掺杂互动图对应的高度相关试题
for (const [qid, sid] of [
  ['ch07-q2','ch07-s3'], ['ch07-q5','ch07-s5'], ['ch07-q6','ch07-s6'], ['ch07-q7','ch07-s6'],
  ['ch08-q1','ch08-s1'], ['ch08-q2','ch08-s2'], ['ch08-q5','ch08-s5'], ['ch08-q6','ch08-s6'], ['ch08-q7','ch08-s6'],
]) {
  assert.equal(figureForQuestion(qid), sid)
  assert.equal(allQuestions.find(q => q.id === qid).sectionId, sid)
}

// 新增 8 节工艺互动图对应的高度相关试题
for (const [qid, sid] of [
  ['ch03-q3','ch03-s2'], ['ch03-q6','ch03-s5'], ['ch04-q2','ch04-s2'],
  ['ch04-q4','ch04-s3'], ['ch04-q6','ch04-s4'], ['ch10-q2','ch10-s2'],
  ['ch10-q3','ch10-s2'], ['ch10-q5','ch10-s4'],
]) {
  assert.equal(figureForQuestion(qid), sid)
  assert.equal(allQuestions.find(q => q.id === qid).sectionId, sid)
}

// 新增 4 节入门互动图对应的高度相关试题
for (const [qid, sid] of [
  ['ch01-q1','ch01-s1'], ['ch01-q2','ch01-s2'], ['ch01-q6','ch01-s4'],
]) {
  assert.equal(figureForQuestion(qid), sid)
  assert.equal(allQuestions.find(q => q.id === qid).sectionId, sid)
}

// 无图：无关题只回原文，不回图
for (const qid of ['ch01-q3', 'ch01-q4', 'ch01-q7', 'ch05-q1', 'ch09-q6', 'ch11-q7']) {
  assert.equal(figureForQuestion(qid), undefined)
}

console.log('72 figure sections, precise per-question mapping, mismatch/cross-section/no-figure/ID validity passed')
