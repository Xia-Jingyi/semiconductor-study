import { useEffect, useMemo, useRef, useState } from 'react'
import type { Chapter, Progress } from './course'
import { buildSources, modes, overlaps, recall, recommend, retrieve, trace, tutorPrompt, type TutorMode } from './tutor'
import { figureHref } from './review-concepts'
import { Prose } from './IllustratedProse'
import { drills } from './number-practice'
import './tutor.css'

function selection() {
  try {
    const draft = JSON.parse(sessionStorage.getItem('silicon-tutor-selection') ?? 'null')
    if (typeof draft?.text === 'string') {
      return {text:draft.text.slice(0,300), id:typeof draft.sectionId==='string' ? draft.sectionId : ''}
    }
  } catch { /* Storage may be disabled. */ }
  return {text:'',id:''}
}

type Props = {chapters:(Chapter|null)[], progress:Progress, onStudy?:(prompt:string)=>void}
export default function CourseTutor({chapters,progress,onStudy}:Props) {
  const [seed] = useState(selection)
  const [query,setQuery] = useState(seed.text)
  const [mode,setMode] = useState<TutorMode>('explain')
  const [chosen,setChosen] = useState('')
  const [answer,setAnswer] = useState('')
  const [notice,setNotice] = useState('')
  const [step,setStep] = useState(0)
  const [now,setNow] = useState(Date.now)
  const preview = useRef<HTMLTextAreaElement>(null)
  const index = useMemo(()=>buildSources(chapters),[chapters])
  const plan = useMemo(()=>recommend(index,chapters,progress,now),[index,chapters,progress,now])
  const start = query.trim() ? (query===seed.text ? seed.id : undefined) : plan.id
  const results = useMemo(()=>retrieve(index,query,start),[index,query,start])
  const source = results.find(s=>s.id===chosen) ?? results[0]
  const prompt = source && tutorPrompt(source,mode,query,answer)
  const drill = source && drills[source.id.split('-')[0]]
  const ready = mode!=='critique' || !!answer.trim()
  const showEvidence = mode!=='guide' || step===3
  useEffect(()=>{
    try { sessionStorage.removeItem('silicon-tutor-selection') } catch { /* optional */ }
    const refresh = () => setNow(Date.now())
    const tick = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(tick)
      document.removeEventListener('visibilitychange', refresh)
    }
  },[])
  useEffect(()=>setNotice(''),[prompt])

  function search(text:string) {
    setQuery(text)
    setChosen('')
    setStep(0)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setNotice('已复制。粘贴到你选用的 AI 对话中即可提问。')
    } catch {
      if (preview.current) {
        const box = preview.current.closest('details')
        if (box) box.open = true
        preview.current.focus()
        preview.current.select()
      }
      setNotice('浏览器未允许自动复制。请手动复制选中的文字。')
    }
  }

  return <section className="course-tutor">
    <h1>课程导师</h1>
    <p>先从课程里找依据，再选一种练习方式。查找和自查在本机进行。</p>
    <label>问题、知识点或原书式号
      <input type="search" value={query} maxLength={300} onChange={e=>search(e.target.value)}
        placeholder="例如 TED 为什么使浅结变深？"/>
    </label>
    <div className="tutor-actions">
      {['瞬态增强扩散 TED','电迁移','式 11.23'].map(t=><button type="button" key={t} className="quiet" onClick={()=>search(t)}>{t}</button>)}
      <button type="button" className="quiet" onClick={()=>search('')}>我的推荐</button>
    </div>
    {!source ? <p role="status">当前教材与本地索引中未找到匹配内容。可换用工艺术语、完整式号或章节号（如第 8.6 节），也可以<a href="#/atlas">查阅索引</a>。</p> :
      <div className="tutor-layout">
        <aside>
          <h2>{query.trim() ? '相关课程' : plan.count ? '优先巩固' : '推荐起点'}</h2>
          {!query.trim() && <p>{plan.count ? '本节有 '+plan.count+' 道题待复习。' : '从最近阅读或尚未完成的章节开始。'}</p>}
          {results.map(s=><button key={s.id} type="button" className="tutor-result" aria-pressed={s.id===source.id}
            onClick={()=>{setChosen(s.id);setStep(0)}}>
            {s.title}<small>{s.reference}</small>
          </button>)}
          <p className="muted">页码按预印本书页标注。式号用于定位相关内容，课程未逐式收录原文。</p>
        </aside>
        <article className="tutor-workspace">
          <div className="tutor-actions" role="group" aria-label="导师模式">
            {(Object.keys(modes) as TutorMode[]).map(m=><button key={m} type="button" className="quiet"
              aria-pressed={mode===m} onClick={()=>{setMode(m);setStep(0)}}>{modes[m]}</button>)}
          </div>
          <h2>{source.title}</h2>
          {source.section && <a href={figureHref(source.id)}>回到对应小节 →</a>}
          {mode==='guide' && <div className="tutor-coach">
            <b>{step===3 ? '回看依据' : '第 '+(step+1)+' 问'}</b>
            <p>{[recall(source),'这里能控制的量有哪些？只改变一个量，你预计结果向哪个方向变化？','还有哪种机理能产生相似现象？用什么对照或量测能排除它？','对照下方要点，补充你的假设和验证方法。'][step]}</p>
            <button type="button" className="quiet" onClick={()=>setStep((step+1)%4)}>{['下一问','下一问','对照课程要点','重新追问'][step]}</button>
          </div>}
          {showEvidence && <div key={source.id}>
            {source.points.length>0 && <details open={mode!=='critique'}>
              <summary>课程要点</summary>
              {source.points.slice(0,3).map(p=><Prose key={p} text={p}/>)}
            </details>}
            {source.formulas.length>0 && <details open={mode==='derive'||source.formulas.length===1}>
              <summary>相关式号 · {source.formulas.length}</summary>
              {source.formulas.map(e=><p key={e[0]}>{trace(e)}</p>)}
            </details>}
            {mode==='derive' && <>
              <p>先写出要推导的公式、已知条件与单位。若本节有多条公式，请直接搜索目标式号。</p>
              {drill && <details>
                <summary>本章独立算例 · {drill[0]}</summary>
                <p>{drill[1]}</p><p>{drill[4]}</p>
                <details><summary>查看计算过程</summary><p>{drill[5]}</p></details>
              </details>}
            </>}
          </div>}
          {mode==='critique' && <p>批改题目　{query.trim() || recall(source)}</p>}
          <label>{mode==='critique' ? '你的解答（必填）' : '我的思路或补充条件'}
            <textarea rows={4} value={answer} maxLength={3000} placeholder="仅填写脱敏内容。切换问题时会保留草稿，离开本页后清空。"
              onChange={e=>setAnswer(e.target.value)}/>
          </label>
          {answer && <button type="button" className="quiet" onClick={()=>setAnswer('')}>清空草稿</button>}
          {mode==='critique' && <fieldset className="tutor-checks" key={source.id}>
            <legend>提交前自查</legend>
            {source.points.length>0 && !!answer.trim() && <div>
              <p>与上方课程要点相同的词片段（仅供核对，未判断正误）</p>
              {overlaps(source,answer).map((words,i)=>
                <p key={i}>要点 {i+1}　{words.join('、') || '未找到相同片段'}</p>)}
            </div>}
            {['结论有明确条件','说明了物理机制','有数据或公式支持','给出了验证方案'].map(t=><label key={t}><input type="checkbox"/> {t}</label>)}
          </fieldset>}
          <details>
            <summary>预览给 AI 的问题与材料</summary>
            <textarea readOnly ref={preview} value={prompt} rows={9} aria-label="给 AI 的提示"/>
          </details>
          <p className="muted">AI 讲解与批改需在{onStudy ? '工作台或其他' : '你选用的'} AI 对话中发送。材料含当前问题、草稿和课程摘记，发送前请检查。</p>
          <div className="tutor-actions">
            {onStudy && <button type="button" className="primary" disabled={!ready} onClick={()=>onStudy(prompt)}>带到工作台确认</button>}
            <button type="button" className="quiet" disabled={!ready} onClick={copy}>复制导师提示</button>
          </div>
          <p role="status">{notice}</p>
        </article>
      </div>}
  </section>
}
