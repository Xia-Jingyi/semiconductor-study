import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(new URL('../web/package.json', import.meta.url))
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { outputFiles } = require('esbuild').buildSync({
  entryPoints:[fileURLToPath(new URL('../web/src/QuizCard.tsx',import.meta.url))],
  bundle:true, write:false, platform:'node', format:'cjs', jsx:'automatic', packages:'external',
})
const mod = {exports:{}}
new Function('module','require',outputFiles[0].text)(mod,require)
let count = 0
for(let n=1;n<=11;n++) {
  const path = '../content/ch'+String(n).padStart(2,'0')+'.json'
  for(const q of JSON.parse(readFileSync(new URL(path,import.meta.url))).quiz) {
    const render = selected => renderToStaticMarkup(createElement(mod.exports.QuizCard,{q,selected}))
    const blank = render(undefined)
    assert(!blank.includes('other-choices') && !blank.includes('class="feedback"'))
    assert(!/(?:答案是|选项|答案选|^选) *[ABCD][。 ]/.test(q.explanation),q.id)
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
      const escaped=renderToStaticMarkup(createElement('b',null,note)).slice(3,-4)
      assert(html.includes('你选了 '+selected+'　</b>'+escaped),q.id)
      count++
    }
  }
}
assert.equal(count,900)
console.log('300 shuffled quizzes and 900 choice explanations passed')
