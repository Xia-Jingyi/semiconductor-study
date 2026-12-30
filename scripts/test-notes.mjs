import assert from 'node:assert/strict'
import { collectNotes, notesMarkdown } from '../web/src/notes.ts'

const chapters = [2,1].map(number => ({
  number, id:'ch0'+number, title:'工艺 <A> #'+number,
  sections:[1,2,10].map(n => ({ id:'ch0'+number+'-s'+n, title:'节 ['+n+']' }))
}))
const values = {
  'silicon-note-ch01-s1':' \n ',
  'silicon-note-ch01-s10':'\n# 标题\r\n```\n<script>',
  'silicon-note-ch01-s2':'第二节',
  'silicon-note-ch01-practice':'章末',
  'silicon-practice-ch01':JSON.stringify('应用练习'),
  'silicon-note-ch02':'概览',
  'silicon-practice-ch02':'broken',
}
const notes = collectNotes([null,...chapters],key => values[key])
assert.deepEqual(notes.map(n => n.id),['ch01-s2','ch01-s10','ch01-practice','ch01-practice','ch02'])
assert.equal(notes[3].text,'应用练习')
assert(notes[3].practice)
assert.equal(collectNotes(chapters,() => { throw Error() }).length,0)
assert.equal(collectNotes(chapters,k => k.startsWith('silicon-practice') ? '"  "' : '').length,0)
const md = notesMarkdown(notes, '2026-12-31')
assert(md.includes('导出日期：2026-12-31'))
assert(md.includes('## 第 1 章 · 工艺 \\<A\\> \\#1'))
assert(md.includes('### 节 \\[10\\]'))
assert(md.includes('````\n\n# 标题\n```\n<script>\n````'))
assert.equal(md.match(/^## /gm).length,2)
assert(md.indexOf('第二节') < md.indexOf('工程应用练习'))
console.log('Notes passed: storage formats, ordering, whitespace, headings and literal blocks')
