import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildStudyPrompt, changeFigureFrame, etchDepths, figureEvidence, filmDepth, hasKeyhole } from '../web/src/figure-study.ts'

const fixture = (chapter, id) => {
  const c = JSON.parse(readFileSync(new URL('../content/' + chapter + '.json', import.meta.url), 'utf8'))
  const section = c.sections.find(s => s.id === id)
  assert.ok(section, id)
  return [c, section]
}
const etch = fixture('ch09', 'ch09-s4')
const fill = fixture('ch10', 'ch10-s6')
const generic = fixture('ch02', 'ch02-s1')
const oldFrame = { step: 1, answer: 'B 有残膜，A 已露出停层。' }
assert.equal(changeFigureFrame(oldFrame, 1), oldFrame)
assert.deepEqual(changeFigureFrame(oldFrame, 2), { step: 2, answer: '' })
assert.equal(filmDepth, 75)
assert.deepEqual(etchDepths.map(row => row[1]), [57, 75])
assert.match(figureEvidence('ch09-s4', 1), /A（左，窄孔）移除深度 57；B（右，宽沟）移除深度 75/)
assert.match(figureEvidence('ch09-s4', 2), /A（左，窄孔）移除深度 75；B（右，宽沟）移除深度 84/)
assert.deepEqual([0, 1, 2].map(hasKeyhole), [false, false, true])
assert.match(figureEvidence('ch10-s6', 2), /A（左）上缘金属连成一条，下面画有一块与外界不连通的阴影区域；B（右）/)
assert.doesNotMatch(figureEvidence('ch10-s6', 1), /不连通/)
assert.equal(figureEvidence('ch02-s1', 0), '')
const figure = { title: '窄孔与宽沟', frame: '清除窗口', question: '按图判断 A、B。', evidence: figureEvidence('ch09-s4', 1), answer: oldFrame.answer }
const prompt = buildStudyPrompt(...etch, figure)
for (const expected of [figure.frame, figure.question, figure.evidence, JSON.stringify(oldFrame.answer)]) assert.ok(prompt.includes(expected))
assert.match(prompt, /按本次证据映射/)
const swapped = 'A（右，宽沟）移除深度 75；B（左，窄孔）移除深度 57。'
const swappedPrompt = buildStudyPrompt(...etch, { ...figure, evidence: swapped })
assert.ok(swappedPrompt.includes(swapped))
assert.ok(!swappedPrompt.includes(figure.evidence))
const empty = buildStudyPrompt(...etch, { ...figure, evidence: '', answer: '' })
assert.match(empty, /图证：未提供，无法据此判断。/)
assert.match(empty, /指出缺什么，不猜/)
assert.match(empty, /未作答/)
const missingWithAnswer = buildStudyPrompt(...etch, { ...figure, evidence: ' ', answer: oldFrame.answer })
assert.match(missingWithAnswer, /只请求补图或提供等价图证/)
assert.match(missingWithAnswer, /不点评、不判卷、不推断/)
assert.doesNotMatch(missingWithAnswer, /指出一处具体正确或错误判断|先提上面的读图题/)
const fillAnswer = '口封住了，所以里面已经填满。'
const feedback = buildStudyPrompt(...fill, { title: '沟槽填充', frame: '结束', question: 'A、B 是否填满？', evidence: figureEvidence('ch10-s6', 2), answer: fillAnswer })
assert.ok(feedback.includes(fillAnswer))
assert.match(feedback, /不连通的阴影区域/)
assert.doesNotMatch(feedback, /内部空洞|先问一道应用题/)
const old = buildStudyPrompt(...generic)
assert.match(old, /先问一道应用题/)
assert.doesNotMatch(old, /图证：|学生答案/)
console.log('figure-study drafts and frame state passed (no model calls)')