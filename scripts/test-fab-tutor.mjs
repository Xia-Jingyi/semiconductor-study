import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fabSteps } from '../web/src/fab-steps.ts'
import { buildFabPrompt, fabEvidence } from '../web/src/fab-tutor.ts'

// FabStep 只能从 ./fab-steps 做类型导入，不应形成运行时依赖。
const tutorSource = readFileSync(new URL('../web/src/fab-tutor.ts', import.meta.url), 'utf8')
const stepImports = [...tutorSource.matchAll(/import\s+((?:(?!\bimport\b)[^;])*?)\s+from\s+['"]\.\/fab-steps['"]/g)]
assert.equal(stepImports.length, 1, 'fab-steps should be imported once')
assert.match(stepImports[0][1], /^(?:type\s*\{|\{\s*type\s+)[^}]*\bFabStep\b[^}]*\}$/, 'FabStep must be imported as type only')

// 内部 step 0-9，对应展示第 1-10 步；每帧一份非空且互不相同的图证。
assert.equal(fabSteps.length, 10)
assert.deepEqual(fabSteps.map(s => s.step), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
assert.ok(Array.isArray(fabEvidence), 'fabEvidence must be an array')
assert.equal(fabEvidence.length, fabSteps.length, 'one evidence entry per step')
for (const [i, item] of fabEvidence.entries()) {
  assert.equal(typeof item, 'string', `evidence ${i} must be a string`)
  assert.ok(item.trim(), `evidence ${i} must not be empty`)
}
assert.equal(new Set(fabEvidence).size, fabEvidence.length, 'evidence entries must be unique')

const answers = fabSteps.map(s => s.fault.answer.trim())
const encodedAnswers = answers.map(a => JSON.stringify(a))

function checkPrompt(selected, shown, answer, label) {
  assert.equal(typeof buildFabPrompt, 'function')
  const prompt = buildFabPrompt(selected, shown, answer)
  assert.equal(typeof prompt, 'string', label)
  assert.ok(prompt.includes(fabEvidence[shown.step]), `${label}: missing shown frame evidence`)
  assert.ok(prompt.includes(selected.fault.question.trim()), `${label}: missing selected question`)
  assert.ok(prompt.includes(selected.sectionId), `${label}: missing selected sectionId`)
  assert.ok(prompt.includes(String(selected.step + 1)), `${label}: missing displayed selected step`)
  assert.ok(prompt.includes(String(shown.step + 1)), `${label}: missing displayed shown step`)
  for (let j = 0; j < fabSteps.length; j++) {
    assert.ok(!prompt.includes(answers[j]), `${label}: leaked reference answer of step ${j}`)
    assert.ok(!prompt.includes(encodedAnswers[j]), `${label}: leaked encoded answer of step ${j}`)
  }
  if (answer) assert.ok(prompt.includes(JSON.stringify(answer)), `${label}: answer must be JSON-encoded`)
  return prompt
}

// 10 步正常展示与「对比上一步」：空答不夹带任何伪造/参考答案。
for (const selected of fabSteps) {
  const normal = checkPrompt(selected, selected, '', `step ${selected.step} normal empty`)
  const shown = fabSteps[Math.max(0, selected.step - 1)]
  const comparing = checkPrompt(selected, shown, '', `step ${selected.step} compare empty`)
  if (selected.step === 0) {
    assert.equal(comparing, normal, 'step 0 has no previous frame to compare')
  } else {
    assert.notEqual(comparing, normal, `step ${selected.step}: compare must show previous frame`)
    assert.ok(!comparing.includes(fabEvidence[selected.step]),
      `step ${selected.step}: compare must not include full next-frame evidence`)
  }
}

// 作答以 JSON 编码进入 prompt（含引号、反斜杠、换行），对比时仍不泄露下一帧完整图证。
const sampleAnswers = [
  '先核对衬底电阻率与掺杂规格',
  '先看"台阶覆盖率"\\再核对热预算\n最后复测结深',
]
for (const selected of fabSteps) {
  const shown = fabSteps[Math.max(0, selected.step - 1)]
  for (const answer of sampleAnswers) {
    const normal = checkPrompt(selected, selected, answer, `step ${selected.step} answered`)
    const comparing = checkPrompt(selected, shown, answer, `step ${selected.step} compare answered`)
    assert.ok(normal.includes(JSON.stringify(answer)), `step ${selected.step}: encoded answer missing`)
    if (selected.step > 0) {
      assert.ok(!comparing.includes(fabEvidence[selected.step]),
        `step ${selected.step}: answered compare must not include full next-frame evidence`)
    }
  }
}

// 对比模式（共 9 种，第 0 步无上一帧可比）不得泄漏所选步的下一帧信息：change/purpose。
// 仅保留所选步标题、问题、sectionId 与实际展示图证。
let compareModes = 0
for (const selected of fabSteps) {
  if (selected.step === 0) continue
  const shown = fabSteps[selected.step - 1]
  for (const answer of ['', sampleAnswers[0]]) {
    const prompt = buildFabPrompt(selected, shown, answer)
    assert.ok(!prompt.includes(selected.change.trim()),
      `step ${selected.step}: compare must not include selected change`)
    assert.ok(!prompt.includes(selected.purpose.trim()),
      `step ${selected.step}: compare must not include selected purpose`)
    assert.ok(prompt.includes(selected.title), `step ${selected.step}: compare must keep selected title`)
    assert.ok(prompt.includes(selected.fault.question.trim()), `step ${selected.step}: compare must keep selected question`)
    assert.ok(prompt.includes(selected.sectionId), `step ${selected.step}: compare must keep selected sectionId`)
    assert.ok(prompt.includes(fabEvidence[shown.step]), `step ${selected.step}: compare must keep shown evidence`)
  }
  compareModes++
}
assert.equal(compareModes, 9, 'there should be 9 comparison modes')

// 未对比的正常展示仍保留 change/purpose，接口行为不变。
for (const selected of fabSteps) {
  const prompt = buildFabPrompt(selected, selected, '')
  assert.ok(prompt.includes(selected.change.trim()), `step ${selected.step}: normal must include change`)
  assert.ok(prompt.includes(selected.purpose.trim()), `step ${selected.step}: normal must include purpose`)
}

// 已作答对比模式：先点评学生作答，不再要求其预测下一步变化。
for (const selected of fabSteps) {
  if (selected.step === 0) continue
  const shown = fabSteps[selected.step - 1]
  const prompt = buildFabPrompt(selected, shown, sampleAnswers[0])
  assert.ok(prompt.includes('点评'), `step ${selected.step}: answered compare must review first`)
  assert.ok(!prompt.includes('预测下一步会形成什么结构'),
    `step ${selected.step}: answered compare must not ask for prediction again`)
  assert.ok(prompt.includes('不要再次要求其预测下一步变化'),
    `step ${selected.step}: answered compare must explicitly avoid re-prediction`)
}

console.log('10 fab steps, unique frame evidence, previous-step comparison, JSON answers and no answer leakage passed')
