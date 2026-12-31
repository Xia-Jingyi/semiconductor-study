import assert from 'node:assert/strict'
import { chains, decisionOrder, formatCaseSummary, incidents, matchesResult, validEngineeringProgress } from '../web/src/engineering.ts'
import { experiments } from '../web/src/process-studio.ts'

const answers = [
  ((252-168)-(200-164))/2, 54*100*200/(96*180),
  ((84-22)-(60-20))*1000/200, ((707-685)+(714-692)+(727-705))/3,
  (112-100)-(110-130), Math.log(800/200)/Math.log(2),
  Math.max(...[100-98,99-101,104-100].map(Math.abs)),
]
assert.equal(incidents.length, answers.length)
assert.deepEqual(incidents.map(i=>i.id), ['device','beol','via','wat','doe','reliability','transfer'])
const chain = chains.find(c => c.id === 'beol-yield-chain')
assert.deepEqual(chain.stages.map(s => s.caseId), ['beol','via','reliability','transfer'])
assert.equal(chains.length, 2)
const feol = chains.find(c => c.id === 'feol-integration-chain')
assert.deepEqual(feol.stages.map(s => s.caseId), ['wat','device','doe','transfer'])
assert.deepEqual(feol.stages.map(s => s.lab?.id), ['implant','oxide','diffusion',undefined])
const stages = chains.flatMap(c => c.stages)
assert.deepEqual(new Set(stages.map(s => s.caseId)), new Set(incidents.map(i => i.id)))
for (const stage of stages) {
  assert(incidents.some(c => c.id === stage.caseId))
  assert(stage.stage.trim() && stage.handoff.trim())
  if (stage.lab) assert(experiments.some(lab => lab.id === stage.lab.id && lab.name === stage.lab.name))
}
const positions = [0,0,0]
const longest = {diagnosis:0, validation:0}
const originalAnswers = [[1,0],[2,1],[0,2],[1,2],[0,1],[2,0],[1,0]]
for(const [i,c] of incidents.entries()) {
  assert(c.table.every(row=>row.length===c.table[0].length))
  assert.match(c.source, /教学合成数据/)
  for (const field of ['ruledOut','notRuledOut','nextValidation']) assert(c[field].trim(), c.id + ' ' + field)
  assert.equal(c.calculation.expected,answers[i])
  assert(Number.isInteger(c.calculation.precision) && c.calculation.precision >= 0)
  assert(c.calculation.unit.trim())
  assert(c.calculation.solution.includes(c.calculation.unit))
  assert(matchesResult(answers[i].toFixed(c.calculation.precision), c.calculation))
  for(const invalid of ['','   ','Infinity','NaN','1e4',String(answers[i]+2)]) {
    assert(!matchesResult(invalid, c.calculation))
  }
  for (const [j,step] of ['diagnosis','validation'].entries()) {
    const decision = c[step]
    assert.equal(new Set(decision.choices).size,3)
    assert.equal(decision.correct,originalAnswers[i][j])
    assert(decision.feedback.every(s=>s.length>8))
    assert([...decision.choices, ...decision.feedback].every(s=>!/(?:选项\s*[A-D]\b|^\s*[A-D]\s*[.．、:：])/iu.test(s)), c.id + ' ' + step)
    const correctText = decision.choices[decision.correct]
    if (decision.choices.every((text, index) => index === decision.correct || correctText.length > text.length)) longest[step]++
    const order = decisionOrder(c, step)
    assert.deepEqual(order, decisionOrder(structuredClone(c), step))
    assert.deepEqual([...order].sort(), [0,1,2])
    const correctPosition = order.map(index => decision.choices[index]).indexOf(correctText)
    assert.equal(order[correctPosition],decision.correct)
    positions[correctPosition]++
  }
  for(const step of [1,2,3]) assert(validEngineeringProgress({[c.id]:step}))
}
assert(positions.every(count => count > 0 && count <= 7))
assert((longest.diagnosis + longest.validation) / 14 <= 0.4, JSON.stringify(longest))
assert(longest.validation <= 3)
for (const [id, accepted, rejected] of [
  ['device', ['24'], ['2','26']],
  ['beol', ['62.3','62.5','62.64','62.7'], ['62','62.29','62.71','63']],
  ['via', ['108.9','111.1'], ['108.89','111.11','120','200','310']],
  ['wat', ['22'], ['20','727']],
  ['doe', ['32'], ['4','12','20']],
  ['reliability', ['1.99','2.01'], ['1.989','2.011','2.05','2.74']],
  ['transfer', ['3.95','4.05'], ['2','3','3.949','4.051','117']],
]) {
  const calculation = incidents.find(c=>c.id===id).calculation
  for (const input of accepted) assert(matchesResult(input, calculation), id + ' ' + input)
  for (const input of rejected) assert(!matchesResult(input, calculation), id + ' ' + input)
}
for(const invalid of [null,0,[],{unknown:1},{via:0},{via:4},{via:'2'},{via:1.5}]) assert(!validEngineeringProgress(invalid))
console.log(`7 engineering cases, 8 chain stages, 21 steps, correct positions ${positions.join('/')}, strictly longest ${longest.diagnosis + longest.validation}/14 (validation ${longest.validation}/7), tolerance and legacy progress passed`)

for (const item of incidents) {
  const text = formatCaseSummary(item)
  for (const part of [item.title,item.scope,'合成数据','量测现象',item.calculation.solution,
    item.diagnosis.choices[item.diagnosis.correct],item.validation.choices[item.validation.correct],
    '可排除因素','不能排除因素','下一步验证',item.ruledOut,item.notRuledOut,item.nextValidation]) {
    assert(text.includes(part),item.id + part)
  }
  assert.doesNotMatch(text,/(?:答案|选项|选择|正确项)\s*[：:]?\s*[ABCD]\b|^[ABCD][.、）]/m)
}
