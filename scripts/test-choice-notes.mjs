import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(new URL('../web/package.json', import.meta.url))
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { outputFiles } = require('esbuild').buildSync({
  entryPoints:[fileURLToPath(new URL('../web/src/QuizCard.tsx',import.meta.url))],
  bundle:true, write:false, platform:'node', format:'cjs', jsx:'automatic', packages:'external', loader:{'.css':'empty'},
})
const mod = {exports:{}}
new Function('module','require',outputFiles[0].text)(mod,require)
let count = 0
const fixedLabel = /(?:正确答案|答案(?:是|为|选)?|(?:正确|错误)?选项|^选)\s*[:：]?\s*[ABCD](?![a-z0-9])/i
for (const sample of ['答案是 A。', '选项 B 错误', '答案： A', '正确选项 C。']) {
  assert(fixedLabel.test(sample), sample)
}
for (const sample of ['答案是 CMOS 制程', '选项 BCD 工艺', '采用 D 型扩散模型']) {
  assert(!fixedLabel.test(sample), sample)
}
for(let n=1;n<=11;n++) {
  const path = '../content/ch'+String(n).padStart(2,'0')+'.json'
  for(const q of JSON.parse(readFileSync(new URL(path,import.meta.url))).quiz) {
    const render = selected => renderToStaticMarkup(createElement(mod.exports.QuizCard,{q,selected}))
    const blank = render(undefined)
    assert(!blank.includes('other-choices') && !blank.includes('class="feedback"'))
    assert(!fixedLabel.test(q.explanation),q.id)
    assert.equal(q.optionNotes.length,q.options.length,q.id)
    assert.equal(new Set(q.optionNotes).size,4,q.id)
    assert.equal(q.optionNotes[q.answerIndex],'',q.id)
    for(const [i,note] of q.optionNotes.entries()) {
      const html=render(i)
      const answer=html.match(/class="correct"><span>([A-D])/)[1]
      assert(html.includes('正确选项 '+answer),q.id)
      if(i===q.answerIndex){ assert(!html.includes('choice-reason')); continue }
      const selected=html.match(/class="incorrect"><span>([A-D])/)[1]
      assert(note.trim().length>=6,q.id)
      assert(!fixedLabel.test(note),q.id)
      const escaped=renderToStaticMarkup(createElement('b',null,note)).slice(3,-4)
      assert(html.includes('你选了 '+selected+'　</b>'+escaped),q.id)
      count++
    }
  }
}
assert.equal(count,936)
console.log('312 shuffled quizzes and 936 choice explanations passed')
