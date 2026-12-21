import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fabSteps, isFabStepIndex } from '../web/src/fab-steps.ts'
import { materials } from '../web/src/materials.ts'
import { figureHref, readingTarget } from '../web/src/review-concepts.ts'

const titles = [
  'P型硅衬底', 'STI隔离', '栅介质和多晶硅栅', '自对准n+源漏与退火', '层间介质覆盖平坦化',
  '源漏接触孔刻蚀', '钨塞填充CMP', 'M1金属连线', '层间介质和Via开孔', 'Via填充和M2',
]
const sectionIds = [
  'ch02-s1', 'ch02-s2', 'ch02-s3', 'ch08-s5', 'ch09-s6',
  'ch09-s4', 'ch11-s2', 'ch11-s3', 'ch11-s4', 'ch11-s5',
]
const keys = ['si', 'dielectric', 'gate', 'doped', 'plug', 'metal']

// 数据：材料键、步骤清单、章节与标题。
for (const key of keys) assert(key in materials, `materials missing ${key}`)
assert.equal(fabSteps.length, 10)
assert.deepEqual(fabSteps.map(s => s.step), titles.map((_, i) => i))
assert.deepEqual(fabSteps.map(s => s.title), titles)
assert.deepEqual(fabSteps.map(s => s.sectionId), sectionIds)
assert.equal(new Set(sectionIds).size, 10)

for (const [i, step] of fabSteps.entries()) {
  assert(step.change.trim() && step.purpose.trim(), `step ${i} description`)
  assert(step.fault.question.trim() && step.fault.answer.trim(), `step ${i} fault thinking`)
  assert.notEqual(step.fault.question.trim(), step.fault.answer.trim())

  // 回原文深链：章节存在、小节唯一、链接可被路由解析。
  const chapterFile = step.sectionId.split('-s')[0]
  const chapter = JSON.parse(readFileSync(new URL(`../content/${chapterFile}.json`, import.meta.url), 'utf8'))
  assert.equal(chapter.id, chapterFile, step.sectionId)
  assert.equal(chapter.sections.filter(s => s.id === step.sectionId).length, 1, step.sectionId)
  const href = figureHref(step.sectionId)
  assert.equal(href, `#/${chapterFile}?section=${step.sectionId}`, step.sectionId)
  assert.deepEqual(readingTarget(href.slice(1)), { chapterPath: `/${chapterFile}`, sectionId: step.sectionId })

  // 图例随显示步累加：始终是规范顺序的前缀、不重复、不回退。
  assert.deepEqual(step.legendKeys, keys.slice(0, step.legendKeys.length), `step ${i} legend`)
  assert.equal(new Set(step.legendKeys).size, step.legendKeys.length, `step ${i} legend`)
  assert(step.legendKeys.every(k => keys.includes(k)), `step ${i} legend key`)
  if (i > 0) assert(step.legendKeys.length >= fabSteps[i - 1].legendKeys.length, `step ${i} legend grows`)
}
assert.deepEqual(fabSteps[0].legendKeys, ['si'])
assert.deepEqual(fabSteps.at(-1).legendKeys, keys)
assert.equal(fabSteps.filter(s => s.legendKeys.includes('plug')).length, 4)
assert.equal(fabSteps.filter(s => s.legendKeys.includes('metal')).length, 3)

// 故障思考题与参考答案：逐步不雷同（上文已断言），且跨步均不重复。
const questions = fabSteps.map(s => s.fault.question.trim())
const answers = fabSteps.map(s => s.fault.answer.trim())
assert.equal(new Set(questions).size, fabSteps.length, 'fault questions must be unique')
assert.equal(new Set(answers).size, fabSteps.length, 'fault answers must be unique')
assert.equal(new Set([...questions, ...answers]).size, fabSteps.length * 2, 'question must differ from every answer')

// 图例颜色：所有实际使用的键都有有效颜色，六种材料颜色互不相同。
const usedKeys = [...new Set(fabSteps.flatMap(s => s.legendKeys))]
assert.deepEqual(usedKeys, keys, 'legend uses exactly the six canonical keys')
for (const key of usedKeys) {
  assert.equal(typeof materials[key], 'string', `legend color missing: ${key}`)
  assert.match(materials[key], /^#[0-9a-fA-F]{3,8}$/, `legend color invalid: ${key}`)
}
assert.equal(new Set(keys.map(k => materials[k])).size, keys.length, 'six legend colors must be distinct')

// 记住步骤时的取值校验（readLocal 可能返回任意 JSON 值）。
for (const value of [0, 3, 9]) assert(isFabStepIndex(value), `valid ${value}`)
for (const value of [-1, 10, 1.5, NaN, Infinity, '3', null, undefined, {}, []]) assert(!isFabStepIndex(value), `invalid ${String(value)}`)

console.log('10 virtual-fab steps, unique fault Q/A, legend colors, deep links and step validation passed')
