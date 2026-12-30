import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const require = createRequire(new URL('../web/package.json', import.meta.url))
const build = require('esbuild').buildSync({
  stdin:{contents:`export * from './tutor';export {equations} from './equations';export {default as Tutor} from './CourseTutor'`,
    resolveDir:fileURLToPath(new URL('../web/src/', import.meta.url)),loader:'tsx'},
  bundle:true, write:false, platform:'node',format:'cjs',jsx:'automatic',
  loader:{'.css':'empty'},external:['react','react/*'],
})
const mod={exports:{}}
new Function('require','module','exports',build.outputFiles[0].text)(require,mod,mod.exports)
const { Tutor, equations, overlaps, buildSources, recommend, retrieve, tutorPrompt, modes } = mod.exports
const chapters = Array.from({length:11}, (_,i) =>
  JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json', import.meta.url))))
const progress = {completed:[],mistakes:{},resume:5}
const index = buildSources(chapters)
assert.equal(index.length,72)
assert.equal(recommend(index,chapters,progress).id,'ch05-s1')
progress.mistakes[chapters[7].quiz[0].id] = true
assert.equal(recommend(index,chapters,progress).id,chapters[7].quiz[0].sectionId)
const tracked = chapters[7].quiz[0]
const stable = {...progress, reviewPlan:'fsrs',
  history:{[tracked.id]:{due:1000, streak:3, tries:4, firstCorrect:false}}}
assert.deepEqual(recommend(index,chapters,stable,999),{id:'ch05-s1',count:0})
assert.deepEqual(recommend(index,chapters,stable,1000),{id:tracked.sectionId,count:1})
assert.equal(retrieve(index,'瞬态增强扩散 TED')[0].id,'ch08-s6')
assert.equal(retrieve(index,'电迁移')[0].id,'ch11-s6')
assert.equal(retrieve(index,'没有任何有效内容','ch08-s4')[0].id,'ch08-s4')
assert.deepEqual(retrieve(index,'式 99.999'),[])
assert.deepEqual(retrieve(index,'xyzzy'),[])
assert.equal(retrieve(index,'0.5 μm 电迁移')[0].id,'ch11-s6')
const em=retrieve(index,'电迁移')[0]
assert(overlaps(em,em.points[0])[0].length>0)
assert.deepEqual(overlaps(em,'zzzzz').flat(),[])
assert.equal(equations.length,395)
for(const [id,page,title,section] of equations) {
  const [hit] = retrieve(index,'式 '+id)
  assert.equal(hit.formulas[0][0],id)
  assert.equal(hit.id,section||id)
  assert(hit.reference.includes('p.'+page))
  for(const mode of Object.keys(modes)) {
    const prompt=tutorPrompt(hit,mode,'test-query','test-answer')
    for(const piece of [id,title,'test-query','test-answer']) assert(prompt.includes(piece))
    assert(!prompt.includes('mistakes'))
  }
}
const render=(extra={})=>require('react-dom/server').renderToStaticMarkup(
  require('react').createElement(Tutor,{chapters,progress,...extra}))
assert(render().includes('复制导师提示'))
assert(!render().includes('带到工作台确认'))
assert(render({onStudy:()=>assert.fail('unexpected handoff')}).includes('带到工作台确认'))
console.log('Tutor search, recommendations, 395 references, prompt modes and offline SSR passed')
