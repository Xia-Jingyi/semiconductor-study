import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { triage, triageModules } from '../web/src/triage.ts'
import { chains, incidents } from '../web/src/engineering.ts'
import { experiments } from '../web/src/process-studio.ts'
import { conceptFor } from '../web/src/review-concepts.ts'

const chapters = Array.from({length:11}, (_,i) => JSON.parse(readFileSync(
  new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const sections = chapters.flatMap(c=>c.sections)
const ids = new Set(sections.map(s=>s.id))
assert.equal(ids.size,72)
for (const s of sections) assert(s.keyTakeaways.length>=3 && s.keyTakeaways.every(t=>t.trim()),s.id)
const target = chapters.slice(6,10).flatMap(c=>c.sections)
assert.equal(target.length,24)
for (const s of target) assert(s.intuition.trim().length>=220,s.id)

assert.equal(triage.length,12)
assert.equal(new Set(triage.map(t=>t.title)).size,12)
assert.deepEqual(new Set(triage.map(t=>t.module)),new Set(triageModules))
assert.equal(new Set(triage.map(t=>t.id)).size,12)
for (const t of triage) {
  assert(t.id && t.studioLab && t.caseLink,t.title)
  assert(t.symptom.includes('Inline') && t.symptom.includes('WAT') && t.firstChecks.trim() && t.mechanisms.length,t.title)
  for (const id of t.mechanisms) assert(ids.has(id) && conceptFor(id),id)
  if (t.studioLab) assert(experiments.some(l=>l.id===t.studioLab),t.title)
  if (t.caseLink) {
    assert.match(t.caseLink,/^#\/bcd\?(?:chain=[\w-]+&)?case=[\w-]+$/)
    const params = new URLSearchParams(t.caseLink.split('?')[1])
    const id = params.get('case')
    assert(incidents.some(c=>c.id===id),t.title)
    if (params.has('chain')) assert(chains.find(c=>c.id===params.get('chain'))?.stages.some(s=>s.caseId===id),t.title)
  }
}

const questions = chapters.flatMap(c=>c.quiz)
const legacy = questions.filter(q=>!q.figureSectionId)
assert.equal(legacy.length,300)
// Freeze the P66 storage keys and answer indices in chapter order.
const keys = legacy.map(({id,sectionId,answerIndex})=>[id,sectionId,answerIndex])
assert.equal(createHash('sha256').update(JSON.stringify(keys)).digest('hex'),
  '8a230b163ec3adc35234175cc5fc8b1311a539fd85a6ffef526d9b5200021ff7')
const frames = questions.filter(q=>q.figureSectionId)
assert.equal(frames.length,24)
assert.equal(new Set(frames.map(q=>q.sectionId)).size,24)
// Preserve all original question bodies as well as the P66 key digest.
const original = chapters.flatMap((c,i)=>c.quiz.slice(0,[25,29,27,25,36,31,29,25,26,25,34][i]))
assert.equal(original.length,312)
assert.equal(createHash('sha256').update(JSON.stringify(original)).digest('hex'),
  'cf4cb50c07b4d68177f34e9cb16868c49cf43880ae7501af2a8c1ebbe4329f29')
const require = createRequire(new URL('../web/package.json',import.meta.url))
const {createElement} = require('react')
const {renderToStaticMarkup} = require('react-dom/server')
const {outputFiles} = require('esbuild').buildSync({
  stdin:{
    contents:"export {LithographyFrame} from './LithographyFigures'; export {QuizCard} from './QuizCard'; export {ProcessFrame} from './ProcessFigures'",
    resolveDir:fileURLToPath(new URL('../web/src/',import.meta.url))
  },
  bundle:true, write:false, platform:'node', format:'cjs', jsx:'automatic',
  packages:'external', loader:{'.css':'empty'}
})
const mod = {exports:{}}
new Function('module','require',outputFiles[0].text)(mod,require)
const captions = {
  'ch02-s2':['热衬氧圆化拐角','青线: 衬氧'],
  'ch02-s4':['侧墙掩蔽','Halo 抑穿通'],
  'ch04-s3':['同号排斥','氧化底切'],
  'ch05-s3':['光斑展宽'],
  'ch05-s7':['去除芯模'],
  'ch07-s3':['表面下降','有限源无外部补充'],
  'ch07-s5':['硅侧表面耗尽','吸硼'],
  'ch08-s2':['沟道拖尾','深穿透'],
  'ch08-s5':['替位杂质已电激活','EOR 缺陷'],
  'ch08-s6':['热预算大','TED 结深外扩'],
  'ch09-s1':['横向 = 纵向','各向同性湿蚀'],
  'ch10-s2':['口部悬垂变厚','传质扩散限制'],
  'ch10-s4':['占满全部表面位点','自限制饱和'],
  'ch10-s5':['比较相同槽形与顶部参考厚度'],
  'ch11-s6':['空洞','堆积'],
  'ch06-s5':['体积膨胀顶起','边缘被顶起','横向氧化伴随'],
  'ch07-s4':['浅结被烤深','深阱须排在最前端'],
  'ch09-s4':['残膜','停层露出'],
  'ch09-s6':['标线标记线内高度差'],
  'ch10-s6':['顶部先封口','自下而上填充','开口缩小','填充前沿上升'],
  'ch11-s3':['TaN/Ta 阻挡层 + ECP 一次填铜','阻挡层防铜扩散，电镀一次填满通孔与沟槽'],
  'ch11-s5':['青线：种子层 · 蓝色：电镀铜'],
}
const forbidden = [...Object.values(captions).flat(),'停层有损耗','青线：种子层','已封口','一次填铜','电镀一次填满']
const renderFrame = (id,step,quiz) => renderToStaticMarkup(createElement(id.startsWith('ch05-') ? mod.exports.LithographyFrame : mod.exports.ProcessFrame,{id,step,quiz,caption:'教学剖面'}))
for (const [id,labels] of Object.entries(captions)) {
  const q = frames.find(item=>item.sectionId===id)
  assert(q,id)
  const lesson = renderFrame(id,q.figureFrame,false)
  for (const label of labels) assert(lesson.includes(label),id+' missing lesson caption '+label)
}
assert(renderFrame('ch09-s4',2,false).includes('停层有损耗'))
assert(!renderFrame('ch09-s4',2,true).includes('停层有损耗'))
for (const q of frames) {
  assert.equal(q.kind,'读图')
  assert.equal(q.figureSectionId,q.sectionId)
  assert(ids.has(q.sectionId) && !q.bars && Number.isInteger(q.figureFrame) && q.figureFrame>=0,q.id)
  assert.doesNotMatch([q.question,...q.options,...q.optionNotes,q.explanation].join(' '),/\b[A-D]\b/)
  const lengths = q.options.map(o=>o.length)
  assert(Math.max(...lengths)-Math.min(...lengths)<=2,q.id)
  const html = renderToStaticMarkup(createElement(mod.exports.QuizCard,{q}))
  const svg = html.match(/<svg\b.*?<\/svg>/s)?.[0]
  assert(svg && /<(rect|path)\b/.test(svg) && svg.includes('第 '+(q.figureFrame+1)+' 帧'),q.id)
  const lesson = renderFrame(q.sectionId,q.figureFrame,false)
  assert(lesson.includes('<svg') && /<(text|title)\b/.test(lesson),q.id)
  if (!original.includes(q)) {
    assert(!/<title|<desc/.test(svg), q.id)
    const labels = [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m=>m[1])
    assert.deepEqual(labels,q.sectionId==='ch04-s3' ? Array(8).fill('−') : [],q.id)
  }
  for (const word of forbidden) assert(!svg.includes(word),q.id+' leaked '+word)
  if (q.sectionId==='ch09-s4') assert(svg.includes('A · 窄孔') && svg.includes('B · 宽沟'))
  if (q.sectionId==='ch10-s6') assert(svg.includes('左槽') && svg.includes('右槽'))
  if (q.sectionId==='ch06-s5') assert(svg.includes('Si₃N₄') && svg.includes('场氧'))
  if (q.sectionId==='ch11-s3') assert(svg.includes('M1') && svg.includes('阻挡层'))
  assert(html.indexOf('</legend>')<html.indexOf(svg) && html.indexOf(svg)<html.indexOf('class="options"'),q.id)
  assert.doesNotMatch(html,/NaN|Infinity|正确选项|class="feedback"|viz-caption|<details|浅结被烤深|深阱须排在最前端/)
  for (const t of [q.explanation,...q.optionNotes.filter(Boolean)]) assert(!html.includes(t),q.id)
  for (const option of q.options) assert(!svg.includes(option),q.id)
}
console.log('72 takeaways, 24 introductions, 12 triage routes, 300 legacy keys and 24 rendered frames passed')
