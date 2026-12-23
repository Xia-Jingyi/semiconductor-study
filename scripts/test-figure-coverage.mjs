// 纯文本核查：课程 JSON 与图解源文件，均不执行 TS/TSX。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8')
const json = p => JSON.parse(read(p))

// 取对象字面量正文：跳过字符串里的花括号，避免被 {hkl} 这类文本带偏。
function objectBody(text, marker) {
  const at = text.indexOf(marker)
  assert.ok(at >= 0, 'marker not found: ' + marker)
  const eq = text.indexOf('=', at + marker.length)
  assert.ok(eq >= 0, 'assignment not found: ' + marker)
  // 类型注解里也可能有花括号，所以从等号之后找第一个 { 或 [（figureConcepts 是数组）。
  const open = Math.min(...['{', '['].map(c => text.indexOf(c, eq)).filter(i => i >= 0))
  assert.ok(Number.isFinite(open), 'literal not found: ' + marker)
  const pair = text[open] === '{' ? '}' : ']'
  let depth = 0, quote = '', escaped = false, close = -1
  for (let i = open; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue }
    if (ch === text[open]) depth++
    else if (ch === pair) { depth--; if (depth === 0) { close = i; break } }
  }
  assert.ok(close > open, 'unbalanced literal: ' + marker)
  return text.slice(open + 1, close)
}

// 从对象正文中提取被登记为键的小节 ID（ID 集合由源码文本解析，不硬编码清单）。
function keyedIds(text, marker) {
  return new Set([...objectBody(text, marker).matchAll(/['"](ch\d{2}-s\d+)['"]\s*:/g)].map(m => m[1]))
}
function allIds(text, marker) {
  return new Set([...objectBody(text, marker).matchAll(/ch\d{2}-s\d+/g)].map(m => m[0]))
}

// ---- 源码注册：九组互动图，合计 72 节 ----
const foundation = keyedIds(read('../web/src/FoundationFigures.tsx'), 'export const foundationScenes')
const expansion = keyedIds(read('../web/src/process-figure-scenes.ts'), 'export const expansionScenes')
const processScenes = keyedIds(read('../web/src/ProcessFigures.tsx'), 'const scenes')
const lithoScenes = keyedIds(read('../web/src/LithographyFigures.tsx'), 'const scenes: Record')
const pilotScenes = keyedIds(read('../web/src/PilotFigures.tsx'), 'export const pilotScenes')
const fabProcessScenes = keyedIds(read('../web/src/FabProcessFigures.tsx'), 'export const fabProcessScenes')
const introScenes = keyedIds(read('../web/src/IntroFigures.tsx'), 'export const introScenes')
const deviceScenes = keyedIds(read('../web/src/DeviceFigures.tsx'), 'export const deviceScenes')
const dopingScenes = keyedIds(read('../web/src/DopingFigures.tsx'), 'export const dopingScenes')

assert.equal(foundation.size, 11, 'foundationScenes 应登记 11 节')
assert.equal(expansion.size, 15, 'expansionScenes 应登记 15 节')
assert.equal(processScenes.size, 4, 'ProcessFigures 应登记 4 节')
assert.equal(lithoScenes.size, 8, 'LithographyFigures 应登记 8 节')
assert.equal(pilotScenes.size, 7, 'pilotScenes 应登记 7 节')
assert.equal(fabProcessScenes.size, 8, 'fabProcessScenes 应登记 8 节')
assert.equal(introScenes.size, 4, 'introScenes 应登记 4 节')
assert.equal(deviceScenes.size, 8, 'deviceScenes 应登记 8 节')
assert.equal(dopingScenes.size, 7, 'dopingScenes 应登记 7 节')

const registered = new Set([...foundation, ...expansion, ...processScenes, ...lithoScenes, ...pilotScenes, ...fabProcessScenes, ...introScenes, ...deviceScenes, ...dopingScenes])
assert.equal(registered.size, 72, '九组注册应互不重复，合计 72 节')
assert.equal(foundation.size + expansion.size + processScenes.size + lithoScenes.size + pilotScenes.size + fabProcessScenes.size + introScenes.size + deviceScenes.size + dopingScenes.size, registered.size)

// 与图索引（review-concepts.ts）逐项一致：集合相同，不硬编码 ID 清单。
const conceptIds = allIds(read('../web/src/review-concepts.ts'), 'export const figureConcepts')
assert.equal(conceptIds.size, 72, '图索引应覆盖 72 节')
assert.deepEqual([...registered].sort(), [...conceptIds].sort())

// ---- 课程内容：11 章 72 节，每节有 diagram 或互动图 ----
const chapters = Array.from({ length: 11 }, (_, i) => json('../content/ch' + String(i + 1).padStart(2, '0') + '.json'))
assert.equal(chapters.length, 11)
const sections = chapters.flatMap(c => c.sections)
assert.equal(sections.length, 72, '课程应有 72 节')
for (const section of sections) {
  assert.ok(section.diagram || registered.has(section.id),
    `${section.id} 既无 diagram 也未注册互动图`)
}

// 第 2、6、9、11 章逐节由互动图覆盖，不能以 mermaid 流程图替代
for (const id of pilotScenes) {
  assert.ok(id.startsWith('ch09-') || id.startsWith('ch11-'), `pilotScenes 应属于第 9 或 11 章: ${id}`)
}
for (const id of dopingScenes) {
  assert.ok(id.startsWith('ch07-') || id.startsWith('ch08-'), `dopingScenes 应属于第 7 或 8 章: ${id}`)
  assert(sections.some(s => s.id === id), `未知掺杂互动图小节: ${id}`)
}
for (const id of fabProcessScenes) {
  assert.ok(id.startsWith('ch03-') || id.startsWith('ch04-') || id.startsWith('ch10-'), `fabProcessScenes 应属于第 3、4 或 10 章: ${id}`)
  assert(sections.some(s => s.id === id), `未知工艺互动图小节: ${id}`)
}
for (const id of introScenes) {
  assert.ok(id.startsWith('ch01-'), `introScenes 应属于第 1 章: ${id}`)
  assert(sections.some(s => s.id === id), `未知入门互动图小节: ${id}`)
}
const processFiguresSource = read('../web/src/ProcessFigures.tsx')
assert.match(processFiguresSource, /\bdopingScenes\b/, 'ProcessFigures 未注册 dopingScenes')
assert.match(processFiguresSource, /\bDopingDiagram\b/, 'ProcessFigures 未接入 DopingDiagram')
assert.match(processFiguresSource, /\bfabProcessScenes\b/, 'ProcessFigures 未注册 fabProcessScenes')
assert.match(processFiguresSource, /\bFabProcessDiagram\b/, 'ProcessFigures 未接入 FabProcessDiagram')
assert.match(processFiguresSource, /\bintroScenes\b/, 'ProcessFigures 未注册 introScenes')
assert.match(processFiguresSource, /\bIntroDiagram\b/, 'ProcessFigures 未接入 IntroDiagram')
for (const chapterId of ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11']) {
  const chapter = chapters.find(c => c.id === chapterId)
  for (const section of chapter.sections) {
    assert(registered.has(section.id), `${section.id} 必须由互动图覆盖，不能用流程图替代`)
  }
}

// ---- 十一章逐节插图全覆盖：FIGURE_AFTER 与 InlineXX（含 lazy 动态导入）均逐节登记 ----
const illustrated = read('../web/src/IllustratedProse.tsx')
const figureAfter = objectBody(illustrated, 'const FIGURE_AFTER')
const afterEntries = [...figureAfter.matchAll(/['"](ch\d{2}-s\d+)['"]\s*:\s*\{\s*engineering:\s*\d+,\s*deepDive:\s*\d+\s*\}/g)].map(m => m[1])
assert.equal(afterEntries.length, 72, 'FIGURE_AFTER 应逐节覆盖 72 节')
assert.equal(new Set(afterEntries).size, 72, 'FIGURE_AFTER 小节 ID 不应重复')
const inlineComponents = objectBody(illustrated, 'const INLINE_COMPONENTS')
assert.equal([...inlineComponents.matchAll(/\bch\d{2}:/g)].length, 11, 'INLINE_COMPONENTS 应覆盖 11 章')
for (const [chapterId, component] of [['ch01', 'Inline01'], ['ch02', 'Inline02'], ['ch03', 'Inline03'], ['ch04', 'Inline04'], ['ch05', 'Inline05'], ['ch06', 'Inline06'], ['ch07', 'Inline07'], ['ch08', 'Inline08'], ['ch09', 'Inline09'], ['ch10', 'Inline10'], ['ch11', 'Inline11']]) {
  // 兼容直接组件引用与 ch01: lazy(() => import('./Inline01')) 形式，且必须精确匹配本章组件。
  const registration = new RegExp(`\\b${chapterId}:\\s*(?:${component}\\b|lazy\\(\\s*\\(\\)\\s*=>\\s*import\\(\\s*['"]?\\./${component}['"]?\\s*\\)\\s*\\))`)
  assert(registration.test(inlineComponents), `${chapterId} 未注册 ${component}`)
  const chapter = chapters.find(c => c.id === chapterId)
  assert(chapter, '缺少章节 ' + chapterId)
  const source = read(`../web/src/${component}.tsx`)
  for (const section of chapter.sections) {
    assert(afterEntries.includes(section.id), `${section.id} 缺少 FIGURE_AFTER 落点`)
    assert(source.includes(`'${section.id}'`), `${component} 缺少 ${section.id} 插图`)
  }
}

// ---- 100 题：来源小节有效、ID 唯一且编号归属本章 ----
const questionIds = new Set()
let questionCount = 0
for (const c of chapters) {
  const sectionIds = new Set(c.sections.map(s => s.id))
  for (const id of sectionIds) {
    assert.ok(c.quiz.some(q => q.sectionId === id), '小节缺少自测题 ' + id)
  }
  for (const q of c.quiz) {
    assert.ok(!questionIds.has(q.id), '重复题目 ID: ' + q.id)
    questionIds.add(q.id)
    questionCount++
    assert.ok(q.id.startsWith(c.id + '-q'), `题目 ${q.id} 编号不属于 ${c.id}`)
    assert.ok(q.sectionId && sectionIds.has(q.sectionId),
      `题目 ${q.id} 来源小节无效: ${q.sectionId}`)
  }
}
assert.equal(questionCount, 100, '课程应有 100 题')

console.log('11 chapters / 72 sections covered, 72 figure registrations match source, all 11 chapters fully interactive and illustrated (72 illustrated sections), 100 questions with valid sources and unique IDs')
