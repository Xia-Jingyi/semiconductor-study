import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {answerQuestion,initialProgress} from '../web/src/course.ts'
import {prerequisites} from '../web/src/prerequisites.ts'

const require=createRequire(new URL('../web/package.json',import.meta.url))
const {outputFiles}=require('esbuild').buildSync({
  entryPoints:[fileURLToPath(new URL('../web/src/Pathway.tsx',import.meta.url))],
  bundle:true,write:false,platform:'node',format:'cjs',packages:'external',loader:{'.css':'empty'}
})
const mod={exports:{}}
new Function('module','require',outputFiles[0].text)(mod,require)
const {learningPath}=mod.exports
const chapters=Array.from({length:11},(_,i)=>JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const ids=chapters.flatMap(c=>c.sections.map(s=>s.id))
assert.deepEqual(Object.keys(prerequisites),ids)
for(const [i,id] of ids.entries()){
  const deps=prerequisites[id]
  if(i)assert(deps.length)
  for(const parent of deps)assert(ids.slice(0,i).includes(parent))
}
const c=chapters[7],q=c.quiz.find(q=>q.sectionId==='ch08-s6')
const wrong=(q.answerIndex+1)%4
const start=Date.now()
let p=answerQuestion({...initialProgress,reviewPlan:'fsrs'},c,q,wrong,false,start)
const history=()=>p.history[q.id]
const due=history().due
assert(due>start)
const plan=learningPath(chapters,p,due)
assert.equal(plan.weak.id,q.sectionId)
assert(prerequisites[q.sectionId].includes(plan.prior.id))
assert.equal(plan.due,1)
assert.equal(plan.weak.score,0)
assert.equal(answerQuestion(p,c,q,q.answerIndex,true,due-1).history[q.id].due,due)
assert.deepEqual(answerQuestion(p,c,q,q.answerIndex,true,due,true).history,p.history)
for(let i=1;i<=4;i++){
  const t=history().due
  p=answerQuestion(JSON.parse(JSON.stringify(p)),c,q,q.answerIndex,true,t)
  assert.equal(history().memory.reps,i+1)
  assert(history().due>t && p.mistakes[q.id])
}
assert(learningPath(chapters,p).sections.find(s=>s.id===q.sectionId).score>0)
p=answerQuestion(p,c,q,wrong,true,history().due)
assert.equal(history().memory.lapses,1)
assert.equal(history().streak,0)
assert.equal(p.attempts[c.id].score,0)
console.log('72 topics, acyclic dependencies, daily plan and FSRS persistence passed')
