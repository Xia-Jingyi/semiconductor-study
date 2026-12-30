import { useMemo, useState } from "react"
import FigureZoom from './FigureZoom'
import { LithographyFrame } from './LithographyFigures'
import { ProcessFrame } from './ProcessFigures'
import { reasons } from './focus'
import type { Progress, Question } from './course'

// Keep each question's shuffled options stable while moving between tabs.
const orders = new WeakMap<Question, number[]>()

export function QuizCard({ q, selected, onAnswer }: { q: Question; selected?: number; onAnswer: (option: number) => void }) {
  const order = useMemo(() => {
    const existing = orders.get(q)
    if (existing) return existing
    const indices = q.options.map((_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indices[i], indices[j]] = [indices[j], indices[i]]
    }
    orders.set(q, indices)
    return indices
  }, [q])
  const letter = (i: number) => String.fromCharCode(65 + order.indexOf(i))
  const remaining = order.filter(i => i !== selected && q.optionNotes?.[i])
  const Frame = q.figureSectionId?.startsWith('ch05-') ? LithographyFrame : ProcessFrame
  return <fieldset className="quiz-card">
    <legend>{q.kind && <small className="question-kind">{q.kind}</small>}{q.question}</legend>
    {q.figureSectionId && q.figureFrame !== undefined &&
      <div className="quiz-frame" data-section={q.figureSectionId} data-frame={q.figureFrame}>
        <FigureZoom><Frame id={q.figureSectionId} step={q.figureFrame} caption={`教学剖面 · 第 ${q.figureFrame + 1} 帧`}/></FigureZoom>
      </div>}
    {q.bars && <figure className="question-bars">
      <figcaption>教学数据{q.bars.unit && ' · '+q.bars.unit}</figcaption>
      {q.bars.values.map((v,i)=><div key={i}>
        <span>{q.bars!.labels[i]}</span>
        <span className="bar-track"><i style={{width:100*v/(Math.max(...q.bars!.values)||1)+'%'}} /></span>
        <strong>{v}</strong>
      </div>)}
    </figure>}
    <div className="options">{order.map((i, position) => <button key={i} type="button" disabled={selected !== undefined} aria-pressed={selected === i}
      className={selected !== undefined && i === q.answerIndex ? 'correct' : selected === i ? 'incorrect' : ''}
      onClick={() => onAnswer(i)}><span>{String.fromCharCode(65 + position)}</span>{q.options[i]}</button>)}</div>
    {selected !== undefined && <div className="feedback" role="status">
      <strong>{selected === q.answerIndex ? '回答正确' : '答错了'} · 正确选项 {letter(q.answerIndex)}</strong>
      {q.optionNotes?.[selected] && <p className="choice-reason">
        <b>你选了 {letter(selected)}　</b>{q.optionNotes[selected]}
      </p>}
      <p>{q.explanation}</p>
      {remaining.length > 0 && <details className="other-choices">
        <summary>其他选项为什么不对？</summary>
        {remaining.map(i => <p key={i}><b>{letter(i)}　</b>{q.optionNotes?.[i]}</p>)}
      </details>}
    </div>}
  </fieldset>
}


export type CauseProps = {
  progress: Progress
  onCause: (id: string, reason: string) => void
}

export function CausePicker({id, progress, onCause}: CauseProps & {id: string}) {
  if (!progress.mistakes[id]) return null
  return <label className="cause-picker">我的错因
    <select value={progress.causes?.[id] ?? ''} onChange={e=>onCause(id, e.target.value)}>
      <option value="">未标记</option>
      {reasons.map(r=><option key={r}>{r}</option>)}
    </select>
  </label>
}

export function SectionQuestions({questions, answers, onAnswer, progress, onCause}: CauseProps & {
  questions: Question[]; answers?: Record<string,number>; onAnswer: (q:Question, option:number)=>void
}) {
  const [index,setIndex] = useState(()=>Math.max(0, questions.findIndex(q=>answers?.[q.id]===undefined)))
  const q = questions[index]
  if (!q) return null
  const done = questions.filter(x=>answers?.[x.id]!==undefined).length
  return <div className="question-set">
    <div className="question-tabs" role="group" aria-label="选择本节练习">
      <strong>原创练习 · 已答 {done}/{questions.length}</strong>
      {questions.map((item,i)=>{
        const selected = answers?.[item.id]
        const state = selected===undefined ? '' : selected===item.answerIndex ? '✓' : '×'
        return <button type="button" key={item.id} aria-pressed={i===index}
          aria-label={'第'+(i+1)+'题 · '+(item.kind)+' · '+(!state?'未答':state==='✓'?'正确':'错误')}
          onClick={()=>setIndex(i)}>{i+1} {item.kind}{state}</button>
      })}
    </div>
    <QuizCard key={q.id} q={q} selected={answers?.[q.id]} onAnswer={i=>onAnswer(q,i)}/>
    {answers?.[q.id]!==undefined && answers[q.id]!==q.answerIndex &&
      <CausePicker id={q.id} progress={progress} onCause={onCause}/>}
    {answers?.[q.id]!==undefined && done<questions.length && <button className="quiet"
      onClick={e=>{
        const root = e.currentTarget.parentElement
        const next = questions.findIndex((x,i)=>i>index && answers?.[x.id]===undefined)
        setIndex(next<0 ? questions.findIndex(x=>answers?.[x.id]===undefined) : next)
        requestAnimationFrame(()=>root?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus())
      }}>下一道未答题 →</button>}
  </div>
}
