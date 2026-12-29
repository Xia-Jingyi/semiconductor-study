import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { initialProgress, answerQuestion, chapterId } from '../web/src/course.ts'
import { buildDeckCards } from '../web/src/reading-position.ts'

const require = createRequire(new URL('../web/package.json',import.meta.url))
const build = require('esbuild').buildSync({
  entryPoints:[fileURLToPath(new URL('../web/src/study-backup.ts',import.meta.url))],
  bundle:true, write:false, platform:'node', format:'esm',
})
const {studyBackup} = await import('data:text/javascript;base64,' + Buffer.from(build.outputFiles[0].contents).toString('base64'))
const course = Array.from({length:11}, (_,i) =>
  JSON.parse(readFileSync(new URL('../content/'+chapterId(i+1)+'.json',import.meta.url))))
const {exportText, preview} = studyBackup(course)
assert.throws(() => studyBackup([null,...course.slice(1)]))

function memory(init) {
  const records = new Map(Object.entries(init))
  return {
    getItem:k => records.get(k) ?? null,
    setItem:(k,v) => records.set(k,v),
    removeItem:k => records.delete(k),
    contents:() => Object.fromEntries(records),
  }
}
let progress = initialProgress
const chapters = {}
for (const c of course) {
  for (const q of c.quiz) progress = answerQuestion(progress, c, q, (q.answerIndex+1)%q.options.length)
  const cards = buildDeckCards(c).map(x => x.id)
  chapters[c.id] = {cardId:cards[1], sectionId:c.id+'-practice', visitedCards:cards, visitedSections:c.sections.map(s=>s.id)}
}
const {learningLog, ...p} = progress
const data = {
  'silicon-progress':JSON.stringify({...p, completed:['ch02'], causes:{'ch01-q1':'读图失误'}, reviewPlan:'long'}),
  'silicon-learning-events':JSON.stringify(learningLog),
  'silicon-reading-position':JSON.stringify({version:1, chapters}),
  'silicon-bcd-units':'["drift","tails"]',
  'silicon-virtual-fab-step':'9',
  'silicon-mastered-terms':'{"RC 延迟":true}',
  'silicon-note-ch01':'开篇',
  'silicon-note-ch11-s6':'手写 "笔记"\n第一步 <svg>',
  'silicon-note-ch11-practice':'章末',
  'silicon-practice-ch11':JSON.stringify('章末练习'),
}
const text = exportText(memory({...data, 'silicon-inbox-cfg':'private', 'other':'ignore', 'silicon-note-ch91':'ignore'}))
assert.deepEqual(JSON.parse(text).data,data)
const original = {'silicon-progress':JSON.stringify(initialProgress),'silicon-note-ch03':'旧笔记','other':'保留'}
const dest = memory(original)
const view = preview(text,dest)
assert.deepEqual(dest.contents(),original)
assert.match(view.incoming,/错题 300 道 · 笔记 4 条 · BCD 2 单元/)
view.apply()
assert.deepEqual(dest.contents(),{...data,other:'保留'})
assert.throws(view.apply,/进度有变化/)
for(const patch of [
  {'silicon-inbox-cfg':'{}'}, {'silicon-note-ch01-s99':'bad'}, {'silicon-progress':'{}'},
  {'silicon-bcd-units':'["unknown"]'}, {'silicon-virtual-fab-step':'11'},
  {'silicon-reading-position':'{"version":1,"chapters":{"ch11":{}}}'},
  {'silicon-learning-events':'{"version":1,"events":[{}]}'},
  {'silicon-progress':JSON.stringify({...initialProgress,attempts:{ch01:{score:0,answers:{'ch01-q2':9}}}})},
  {'silicon-mastered-terms':'{"__proto__":true}'}, {'silicon-practice-ch01':'7'}, {'silicon-note-ch01':false},
]) {
  const bad = JSON.parse(text)
  bad.data = {...bad.data,...patch}
  assert.throws(() => preview(JSON.stringify(bad),dest))
  assert.deepEqual(dest.contents(),{...data,other:'保留'})
}
assert.throws(() => preview('{}',dest))
assert.throws(() => preview('{',dest))
const full = memory(original)
const put = full.setItem
full.setItem = (key,value) => {
  if(key === 'silicon-note-ch11-s6') throw Error('quota')
  put(key,value)
}
assert.throws(preview(text,full).apply,/已恢复本机进度/)
assert.deepEqual(full.contents(),original)
const denied = memory({'silicon-progress':original['silicon-progress']})
denied.setItem = () => { throw Error('storage denied') }
assert.throws(preview(text,denied).apply,/已恢复本机进度/)
assert.equal(denied.getItem('silicon-progress'),original['silicon-progress'])
console.log('Study backup passed: 300 questions, positions, notes, BCD, validation, stale preview and rollback')
