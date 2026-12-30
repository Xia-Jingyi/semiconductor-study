import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {answerQuestion,initialProgress} from '../web/src/course.ts'
import {prerequisites} from '../web/src/prerequisites.ts'
import {figureHref,readingTarget} from '../web/src/review-concepts.ts'

const require=createRequire(new URL('../web/package.json',import.meta.url))
const {outputFiles}=require('esbuild').buildSync({
  entryPoints:[fileURLToPath(new URL('../web/src/learning-path.ts',import.meta.url))],
  bundle:true,write:false,platform:'node',format:'cjs'
})
const mod={exports:{}}
new Function('module','require',outputFiles[0].text)(mod,require)
const {learningPath}=mod.exports
const chapters=Array.from({length:11},(_,i)=>JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const ids=chapters.flatMap(c=>c.sections.map(s=>s.id))
assert.equal(ids.length,72)
assert.deepEqual(Object.keys(prerequisites),ids)
for(const [i,id] of ids.entries()){
  const deps=prerequisites[id]
  if(i)assert(deps.length)
  for(const parent of deps)assert(ids.slice(0,i).includes(parent))
}
const c=chapters[7],q=c.quiz.find(q=>q.sectionId==='ch08-s6')
const wrong=(q.answerIndex+1)%4
const start=Date.UTC(2026,11,30,8)
const topics=Object.fromEntries(chapters.flatMap(c=>c.sections.map(s=>[s.id,{c,questions:c.quiz.filter(q=>q.sectionId===s.id)}])))
const run=p=>learningPath(chapters,p,start)
const blank={...initialProgress,resume:8}
const mark=(p,id,count=Infinity,correct=true)=>{
  const {c,questions}=topics[id]
  return questions.slice(0,count).reduce((state,q)=>answerQuestion(state,c,q,
    correct?q.answerIndex:(q.answerIndex+1)%q.options.length,false,start),p)
}
const complete=(p,chaptersToComplete)=>chaptersToComplete.flatMap(c=>c.sections).reduce((state,s)=>mark(state,s.id),p)

const partial=mark(initialProgress,'ch01-s1',1)
const partialPath=run(partial)
const first=partialPath.sections[0]
assert.deepEqual([first.tried,first.total,first.coverage,first.mastery,first.sampleThin,first.status],
  [1,4,25,100,true,'partial'])
assert.equal(partialPath.weak,undefined)
assert.equal(run(mark(partial,'ch01-s2',1,false)).prior,undefined)

const foundation=['ch08-s5','ch07-s6','ch03-s5']
assert.deepEqual(prerequisites[q.sectionId],foundation)
const weakEight=mark(mark(blank,foundation[0],1),q.sectionId,1,false)
const priorWeak=run(mark(weakEight,foundation[2],1,false))
assert.equal(priorWeak.weak.id,q.sectionId)
assert.equal(priorWeak.prior.id,foundation[2])
assert.equal(priorWeak.queue[0].href,'#/ch03?section=ch03-s5&from=ch08-s6')
const priorNew=run(mark(weakEight,foundation[2]))
assert.equal(priorNew.prior.id,foundation[1])
assert.equal(run(mark(mark(weakEight,foundation[2]),foundation[1],1)).prior,undefined)
const duePlan=learningPath(chapters,mark(weakEight,foundation[2],1,false),start+86400000)
assert.deepEqual(duePlan.queue.map(i=>i.group),['due','prereq','weak','next'])
const queuedSections=duePlan.queue.flatMap(i=>i.sectionId?[i.sectionId]:[])
assert.equal(new Set(queuedSections).size,queuedSections.length)
assert.equal(duePlan.dueTotal,2)

const nearby=mark(mark(blank,'ch01-s1',3),'ch08-s1')
assert.equal(run(nearby).next.id,'ch08-s2')
assert.equal(run(complete(nearby,chapters.slice(7,8))).next.id,'ch09-s1')
assert.equal(run(complete(nearby,chapters.slice(7))).next.id,'ch01-s1')
const independent=mark(initialProgress,'ch09-s1',1)
const hint=answerQuestion(independent,c,q,q.answerIndex,true,start+1,true)
assert.equal(run(hint).anchorChapterNumber,9)
assert.equal(run({...hint,resume:8}).anchorChapterNumber,8)
assert.equal(run({...hint,resume:99,learningLog:undefined}).anchorChapterNumber,9)
assert.equal(run({...independent,learningLog:{version:1,events:[
  ...independent.learningLog.events,
  {kind:'lesson-quiz',time:start+2,questionId:'unknown-q',option:0,correct:true},
]}}).anchorChapterNumber,9)
const attemptOrder=mark(independent,'ch03-s1',1)
assert.equal(run(attemptOrder).anchorChapterNumber,3) // Equal timestamps favor the latest recorded event.
assert.equal(run({...attemptOrder,learningLog:undefined}).anchorChapterNumber,9)

const fresh=run(initialProgress)
assert.equal(fresh.anchorChapterNumber,1)
assert.equal(fresh.dueTotal,0)
assert.equal(fresh.weak,undefined)
assert.equal(fresh.prior,undefined)
assert.equal(fresh.next.id,'ch01-s1')
assert(fresh.sections.every(s=>s.coverage===0&&s.mastery===null&&s.status==='unstarted'))
const allCorrect=run(complete(initialProgress,chapters))
assert.equal(allCorrect.next,undefined)
assert.equal(allCorrect.weak,undefined)
assert.equal(allCorrect.prior,undefined)
assert.equal(allCorrect.dueTotal,0)
assert(allCorrect.sections.every(s=>s.status==='solid'))
assert.deepEqual(allCorrect.queue.map(i=>i.href),['#/bcd?cases=open'])
const allWrong=run(mark(mark(blank,'ch01-s3',Infinity,false),'ch01-s2',Infinity,false))
assert.deepEqual([allWrong.weak.id,allWrong.weak.coverage,allWrong.weak.mastery,allWrong.weak.missed,allWrong.weak.status],
  ['ch01-s2',100,0,topics['ch01-s2'].questions.length,'weak'])
const hintOnly=run(answerQuestion(initialProgress,c,q,q.answerIndex,true,start,true))
assert.equal(hintOnly.anchorChapterNumber,8)
const hinted=hintOnly.sections.find(s=>s.id===q.sectionId)
assert.deepEqual([hinted.tried,hinted.coverage,hinted.mastery,hinted.status],[0,0,null,'unstarted'])
const legacy={...initialProgress,mistakes:{'ch08-q1':true}}
const old=run(legacy)
assert.deepEqual([old.weak.id,old.weak.missed,old.dueTotal,old.weak.mastery,old.weak.status],['ch08-s1',1,1,0,'weak'])
const incomplete=learningPath([null,c,null],mark(blank,q.sectionId,1,false),start)
assert.equal(incomplete.anchorChapterNumber,8)
assert.equal(incomplete.prior.id,foundation[0])
assert.equal(learningPath([null],initialProgress,start).sections.length,0)
const zero=learningPath([{...c,quiz:[]}],initialProgress,start).sections[0]
assert.deepEqual([zero.total,zero.tried,zero.coverage,zero.mastery,zero.status],[0,0,0,null,'unstarted'])

const link=figureHref('ch03-s5','ch08-s6')
assert.equal(link,'#/ch03?section=ch03-s5&from=ch08-s6')
assert.deepEqual(readingTarget(link.slice(1)),{chapterPath:'/ch03',sectionId:'ch03-s5',fromSectionId:'ch08-s6'})
for(const invalid of ['../x','ch03-s5','ch3-s5','ch08-s6x','ch08-s6\n']){
  assert.equal(figureHref('ch03-s5',invalid),'#/ch03?section=ch03-s5')
  assert.equal(readingTarget('/ch03?section=ch03-s5&from='+encodeURIComponent(invalid)).fromSectionId,undefined)
}

const fixedWrong=answerQuestion(blank,c,q,wrong,false,start)
const firstReview=fixedWrong.history[q.id].due
const recovering=answerQuestion(fixedWrong,c,q,q.answerIndex,true,firstReview)
const recoveryPath=learningPath(chapters,recovering,firstReview)
assert.equal(recovering.history[q.id].streak,1)
assert.deepEqual([recoveryPath.weak.credit,recoveryPath.weak.mastery,recoveryPath.weak.missed],[0.5,50,0])
assert.equal(recoveryPath.queue.find(item=>item.group==='weak').badge,'待巩固错题')
const secondReview=recovering.history[q.id].due
const graduated=answerQuestion(recovering,c,q,q.answerIndex,true,secondReview)
const graduatePath=learningPath(chapters,graduated,secondReview)
const graduateSection=graduatePath.sections.find(s=>s.id===q.sectionId)
assert.equal(graduated.mistakes[q.id],undefined)
assert.deepEqual([graduateSection.credit,graduateSection.mastery,graduateSection.due,graduateSection.status],[1,100,0,'partial'])

let p=answerQuestion({...initialProgress,reviewPlan:'fsrs'},c,q,wrong,false,start)
const history=()=>p.history[q.id]
const due=history().due
assert(due>start)
const plan=learningPath(chapters,p,due)
assert.equal(plan.weak.id,q.sectionId)
assert(prerequisites[q.sectionId].includes(plan.prior.id))
assert.equal(plan.dueTotal,1)
assert.equal(plan.weak.mastery,0)
assert.equal(answerQuestion(p,c,q,q.answerIndex,true,due-1).history[q.id].due,due)
assert.deepEqual(answerQuestion(p,c,q,q.answerIndex,true,due,true).history,p.history)
for(let i=1;i<=4;i++){
  const t=history().due
  p=answerQuestion(JSON.parse(JSON.stringify(p)),c,q,q.answerIndex,true,t)
  assert.equal(history().memory.reps,i+1)
  assert(history().due>t && p.mistakes[q.id])
}
assert.equal(learningPath(chapters,p,start).sections.find(s=>s.id===q.sectionId).mastery,100)
for (const now of [history().due, history().due + 1]) {
  const duePlan = learningPath(chapters,p,now)
  const section = duePlan.sections.find(s=>s.id===q.sectionId)
  assert.equal(section.due,1)
  assert.equal(section.missed,0)
  assert.notEqual(section.status,'weak')
  assert.equal(duePlan.prior,undefined)
  assert.ok(duePlan.queue.some(item=>item.group==='due'))
  assert.ok(duePlan.queue.every(item=>item.group!=='prereq'))
}
p=answerQuestion(p,c,q,wrong,true,history().due)
assert.equal(history().memory.lapses,1)
assert.equal(history().streak,0)
assert.equal(p.attempts[c.id].score,0)
console.log('72 topics, acyclic dependencies, P61 learning path and FSRS persistence passed')
