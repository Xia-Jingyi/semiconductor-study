import { useEffect, useState } from 'react'
import type {Chapter,Progress} from './course'
import {figureHref} from './review-concepts'
import {prerequisites} from './prerequisites'
import { compareWeakness, learningPath, type SectionProgress } from './learning-path'
import './pathway.css'

function metrics(s: SectionProgress) {
  return `覆盖 ${s.coverage}% · ${s.mastery === null ? '未测' : `已练表现 ${s.mastery}%`}`
    + (s.sampleThin ? ` · 样本偏少（仅练 ${s.tried}/${s.total} 题）` : '')
}

export default function Pathway({chapters,progress}:{chapters:(Chapter|null)[],progress:Progress}){
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const tick=setInterval(()=>setNow(Date.now()),60000)
    return ()=>clearInterval(tick)
  },[])
  const {sections,weak,next,queue}=learningPath(chapters,progress,now)
  const [choice,select]=useState('')
  const current=sections.find(s=>s.id===choice)??weak??next??sections[0]
  if(!current)return null
  const prereqIds=new Set(prerequisites[current.id]??[])
  const nextIds=new Set(sections.filter(s=>prerequisites[s.id]?.includes(current.id)).map(s=>s.id))
  const chapterRows=chapters.flatMap(c=>{
    if(!c)return []
    const items=sections.filter(s=>s.chapterNumber===c.number)
    return items.length?[{chapter:c,items}]:[]
  })
  const events=(progress.learningLog?.events??[]).filter(e=>e.kind!=='hint-practice' && e.time<=now)
  const days=Array.from({length:7},(_,i)=>{
    const d=new Date(now)
    d.setDate(d.getDate()+i-6)
    const attempts=events.filter(e=>new Date(e.time).toDateString()===d.toDateString())
    return {label:(d.getMonth()+1)+'/'+d.getDate(),count:attempts.length}
  })
  const related=(items:typeof sections)=>items.length?items.map(s=><button key={s.id} onClick={()=>select(s.id)}>{s.title}<small>{metrics(s)}</small></button>):<small>暂无关联小节</small>
  return <section className="pathway">
    <div className="path-today">
      <div><h2>今日学习</h2><small>按当前记录推荐</small></div>
      <div className="path-queue">
        {queue.map(item=>{
          const section=sections.find(s=>s.id===item.sectionId)
          return <a key={item.group} href={item.href} data-group={item.group}>
            <b className="path-badge">{item.badge}</b>{item.title}
            <small>{item.reason}</small>
            {section&&<small className="path-metrics">{metrics(section)}</small>}
          </a>
        })}
      </div>
      <div className="path-days"><small>近 7 天独立作答 · 最近 500 条记录内，不含提示练习</small>
        <div>{days.map(d=><span key={d.label}><b style={{borderBottomWidth:Math.min(24,d.count*3)+2,opacity:d.count?1:.55}}>{d.count}</b>{d.label}</span>)}</div>
      </div>
    </div>
    <details><summary>知识关系与练习进度　·　已练 {sections.filter(s=>s.tried).length} / {sections.length} 节</summary>
      <div className="path-matrix" role="region" aria-label="11 章 72 节掌握度热力矩阵">
        <div className="pm-legend" aria-hidden="true">
          <span><i className="is-unstarted"/>未开始</span>
          <span><i className="is-weak"/>薄弱</span>
          <span><i className="is-partial"/>已练部分</span>
          <span><i className="is-solid"/>稳固</span>
          <span className="pm-legend-rel"><i className="rel-prereq"/>先修</span>
          <span className="pm-legend-rel"><i className="rel-next"/>后续</span>
        </div>
        <div className="pm-rows">
          {chapterRows.map(({chapter,items})=><div className="pm-row" key={chapter.id}>
            <span className="pm-ch" title={`第 ${chapter.number} 章：${chapter.title}`}>Ch{String(chapter.number).padStart(2,'0')}</span>
            <div className="pm-cells">
              {items.map(s=>{
                const code=`${s.chapterNumber}.${s.id.split('-s')[1]}`
                const rel=s.id===current.id?' is-current':prereqIds.has(s.id)?' is-prereq':nextIds.has(s.id)?' is-next':''
                return <button
                  key={s.id}
                  type="button"
                  className={`pm-cell is-${s.status}${rel}`}
                  aria-pressed={s.id===current.id}
                  aria-label={`${s.title}：${metrics(s)}`}
                  title={`${s.title}\n${metrics(s)}`}
                  onClick={()=>select(s.id)}
                >{code}</button>
              })}
            </div>
          </div>)}
        </div>
      </div>
      <select aria-label="选择知识点" value={current.id} onChange={e=>select(e.target.value)}>
        {sections.map(s=><option value={s.id} key={s.id}>{s.title}</option>)}
      </select>
      <div className="path-map">
        <div><strong>建议先学</strong>{related(sections.filter(s=>prereqIds.has(s.id)))}</div>
        <div><strong>当前小节</strong><a href={figureHref(current.id)}>{current.title} →<small>{metrics(current)}</small></a></div>
        <div><strong>后续应用</strong>{related(sections.filter(s=>nextIds.has(s.id)))}</div>
      </div>
      <small>覆盖率按本节题数计算，已练表现按独立答过的题估算。已纠正的错题计满分，仍在错题池的题按连续答对次数计半分或满分，尚未纠正计 0 分。提示练习不计分。</small>
    </details>
    <details><summary>阶段报告 · 逐章查看首次答对率与复习进展</summary>
      <small>首次答对率仅统计有首次作答记录的题。到期复习统计最近 500 条学习记录中的独立作答。</small>
      <div className="path-report">{chapters.map(c=>{
        if(!c)return null
        const group=sections.filter(s=>s.chapterNumber===c.number)
        const first=c.quiz.flatMap(q=>progress.history?.[q.id]?[progress.history[q.id].firstCorrect]:[])
        const reviews=events.filter(e=>e.kind==='due-review'&&e.questionId.startsWith(c.id+'-'))
        const ranked=group.sort((a,b)=>compareWeakness(a,b)||a.coverage-b.coverage)
        const target=ranked.find(s=>s.status==='weak')??ranked.find(s=>s.coverage<100&&s.total>0)??ranked[0]
        if(!target)return null
        const action=target.status==='weak'?'巩固':target.coverage<100&&target.total>0?'继续':'复盘'
        return <a key={c.id} href={figureHref(target.id)}>
          <strong>第 {c.number} 章　{c.title}</strong>
          <progress max={c.quiz.length||1} value={group.reduce((n,s)=>n+s.tried,0)} aria-label="章节已练题数"/>
          <span>首次答对 {first.length?Math.round(first.filter(Boolean).length/first.length*100)+'%（'+first.length+' 题）':'暂无记录'}</span>
          <span>到期答对 {reviews.length?reviews.filter(e=>e.correct).length+' / '+reviews.length+' 次':'暂无记录'}</span>
          <small>{action} {target.title} →</small>
        </a>
      })}</div>
    </details>
  </section>
}
