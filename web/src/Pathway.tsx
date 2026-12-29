import { useEffect, useState } from 'react'
import type {Chapter,Progress} from './course'
import {figureHref} from './review-concepts'
import {prerequisites} from './prerequisites'
import './pathway.css'

export function learningPath(chapters:(Chapter|null)[],p:Progress,now=Date.now()){
  const sections=chapters.flatMap(c=>c?.sections.map(s=>{
    const questions=c.quiz.filter(q=>q.sectionId===s.id)
    let tried=0, credit=0, due=0, missed=0
    for(const q of questions){
      const h=p.history?.[q.id], a=p.attempts[c.id]?.answers[q.id]
      if(p.mistakes[q.id]){
        tried++
        if(!h?.streak) missed++
        else credit+=Math.min(1,h.streak/2)
        if((h?.due??0)<=now) due++
      }else if(h || a!==undefined){
        tried++
        if(h?.firstCorrect || h?.streak || a===q.answerIndex) credit++
      }
    }
    return {id:s.id,title:s.title,tried,due,missed,total:questions.length,score:Math.round(100*credit/questions.length)}
  })??[])
  const weak=sections.filter(s=>s.missed).sort((a,b)=>b.missed-a.missed||a.score-b.score)[0]
  const due=sections.reduce((v,s)=>v+s.due,0)
  const prior=weak && sections.filter(s=>prerequisites[weak.id]?.includes(s.id)&&s.score<70)
    .sort((a,b)=>Number(!!b.tried)-Number(!!a.tried)||a.score-b.score)[0]
  const next=sections.find(s=>s.tried<s.total&&s.id!==prior?.id&&s.id!==weak?.id)
  return {sections,weak,due,prior,next}
}

export default function Pathway({chapters,progress}:{chapters:(Chapter|null)[],progress:Progress}){
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const tick=setInterval(()=>setNow(Date.now()),60000)
    return ()=>clearInterval(tick)
  },[])
  const {sections,weak,due,prior,next}=learningPath(chapters,progress,now)
  const [choice,select]=useState('')
  const current=sections.find(s=>s.id===choice)??weak??next??sections[0]
  if(!current)return null
  const events=progress.learningLog?.events??[]
  const days=Array.from({length:7},(_,i)=>{
    const d=new Date()
    d.setDate(d.getDate()+i-6)
    const attempts=events.filter(e=>new Date(e.time).toDateString()===d.toDateString())
    return {label:(d.getMonth()+1)+'/'+d.getDate(),count:attempts.length}
  })
  const level=(s:typeof current)=>s.tried?s.score+'%':'未测'
  const related=(items:typeof sections)=>items.length?items.map(s=><button key={s.id} onClick={()=>select(s.id)}>{s.title} <b>{level(s)}</b></button>):<small>暂无关联小节</small>
  return <section className="pathway">
    <div className="path-today">
      <div><h2>今日学习</h2><small>按当前记录推荐</small></div>
      <div className="path-queue">
        {due>0&&<a href="#/review"><b>到期复习</b>{due} 道题 →</a>}
        {prior&&<a href={figureHref(prior.id)}><b>补前置</b>{prior.title} · {level(prior)}</a>}
        {weak&&<a href={figureHref(weak.id)}><b>回看错题</b>{weak.title} · {weak.missed} 题待巩固</a>}
        {next&&<a href={figureHref(next.id)}><b>继续练习</b>{next.title} · 还剩 {next.total-next.tried} 题</a>}
        {!weak&&!next&&!due&&<a href="#/bcd"><b>工程实训</b>试着独立分析一次异常 →</a>}
      </div>
      <div className="path-days"><small>近 7 天作答次数 · 最近 500 条记录</small>
        <div>{days.map(d=><span key={d.label}><b style={{borderBottomWidth:Math.min(24,d.count*3)+2,opacity:d.count?1:.55}}>{d.count}</b>{d.label}</span>)}</div>
      </div>
    </div>
    <details><summary>知识关系与掌握度　·　已练 {sections.filter(s=>s.tried).length} / {sections.length} 节</summary>
      <select aria-label="选择知识点" value={current.id} onChange={e=>select(e.target.value)}>
        {sections.map(s=><option value={s.id} key={s.id}>{level(s)}　{s.title}</option>)}
      </select>
      <div className="path-map">
        <div><strong>建议先学</strong>{related(sections.filter(s=>prerequisites[current.id]?.includes(s.id)))}</div>
        <div><strong>当前小节</strong><a href={figureHref(current.id)}>{current.title} →<br/>已练 {current.tried}/{current.total} · {level(current)}</a></div>
        <div><strong>后续应用</strong>{related(sections.filter(s=>prerequisites[s.id]?.includes(current.id)))}</div>
      </div>
      <small>掌握度按本节全部习题估算。首次答对或错题连续两次到期答对计 1 分，错题仅一次到期答对计半分，未答题和未纠正的错题计 0 分。提示练习不计分。点击关联小节可继续追溯。</small>
    </details>
    <details><summary>阶段报告 · 逐章查看首次答对率与复习进展</summary>
      <small>首次答对率仅统计有首次作答记录的题。到期复习统计最近 500 条学习记录中的独立作答。点击章节可回看优先巩固的小节。</small>
      <div className="path-report">{chapters.map(c=>{
        if(!c)return null
        const group=sections.filter(s=>s.id.startsWith(c.id+'-'))
        const first=c.quiz.flatMap(q=>progress.history?.[q.id]?[progress.history[q.id].firstCorrect]:[])
        const reviews=events.filter(e=>e.kind==='due-review'&&e.questionId.startsWith(c.id+'-'))
        const target=group.sort((a,b)=>b.missed-a.missed||a.score-b.score)[0]
        if(!target)return null
        return <a key={c.id} href={figureHref(target.id)}>
          <strong>第 {c.number} 章　{c.title}</strong>
          <progress max={c.quiz.length} value={group.reduce((n,s)=>n+s.tried,0)} aria-label="章节已练题数"/>
          <span>首次答对 {first.length?Math.round(first.filter(Boolean).length/first.length*100)+'%（'+first.length+' 题）':'暂无记录'}</span>
          <span>到期答对 {reviews.length?reviews.filter(e=>e.correct).length+' / '+reviews.length+' 次':'暂无记录'}</span>
          <small>回看 {target.title} →</small>
        </a>
      })}</div>
    </details>
  </section>
}
