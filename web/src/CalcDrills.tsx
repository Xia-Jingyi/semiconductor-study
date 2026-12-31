import { useState } from 'react'
import { drills, drillGroups, type DrillId } from './drill-catalog'
import { generateDrill, gradeDrill } from './calc-drills'
import './calc-drills.css'

export default function CalcDrills({ drillId }: { drillId: string | null }) {
  const active = drills.find(d => d.id === drillId) ?? drills[0]
  const [score, setScore] = useState({ total: 0, correct: 0 })
  const choose = (id: DrillId) => { location.hash = '#/review?mode=drills&drill=' + id }
  return <section className="drills" aria-label="动态计算训练">
    <div className="drill-row">
      <strong>本轮 · 已答 {score.total} · 一次答对 {score.correct}</strong>
      <small>离开训练后清零</small>
    </div>
    <div className="drill-row" role="group" aria-label="工艺分组">
      {drillGroups.map(group => <button key={group} aria-pressed={active.group === group}
        onClick={() => group !== active.group && choose(drills.find(d => d.group === group)!.id)}>{group}</button>)}
    </div>
    <div className="drill-row" role="group" aria-label="题型">
      {drills.filter(d => d.group === active.group).map(d => <button key={d.id} aria-pressed={active.id === d.id}
        onClick={() => choose(d.id)}>{d.title}</button>)}
    </div>
    <Round key={active.id} id={active.id} record={ok => setScore(s => ({ total: s.total + 1, correct: s.correct + Number(ok) }))}/>
  </section>
}

function Round({ id, record }: { id: DrillId, record: (ok: boolean) => void }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2 ** 32))
  return <article data-drill={id}>
    <div className="drill-row">
      <h2>{drills.find(d => d.id === id)!.title}</h2>
      <button onClick={() => setSeed(s => s + 1)}>换新数值</button>
    </div>
    <Exercise key={seed} item={generateDrill(id, seed)} record={record}/>
  </article>
}

function Exercise({ item, record }: { item: ReturnType<typeof generateDrill>, record: (ok: boolean) => void }) {
  const [input, setInput] = useState('')
  const [hint, setHint] = useState(0)
  const [feedback, setFeedback] = useState<ReturnType<typeof gradeDrill>>()
  const [attempted, setAttempted] = useState(false)
  const [chapter, section] = item.sectionId.split('-s')
  return <>
    <p>{item.prompt}</p>
    <dl>{item.givens.map(([name, value, unit]) => <div key={name}>
      <dt>{name}</dt><dd>{value} <small>{unit}</small></dd>
    </div>)}</dl>
    <form onSubmit={event => {
      event.preventDefault()
      const grade = gradeDrill(input, item)
      if (grade.valid && !attempted) {
        record(grade.ok)
        setAttempted(true)
      }
      setFeedback(grade)
    }}>
      <div className="drill-row">
        <input aria-label="计算结果" inputMode="decimal" autoComplete="off" value={input}
          placeholder="输入数值" onChange={event => {
            setInput(event.target.value)
            if (feedback && !feedback.valid) setFeedback(undefined)
          }}/>
        <span>{item.unit}</span>
        <button className="primary">提交答案</button>
      </div>
      <small>建议保留 {item.decimals} 位小数 · 允许相对偏差 1.5%</small>
    </form>
    <div aria-live="polite">
      {feedback && (feedback.valid
        ? <strong>{feedback.ok ? '答对了' : '超出容差'} · 提交值 {feedback.value} · 偏差 {feedback.relErrorPct.toFixed(2)}%</strong>
        : <p>请输入有效数字，检查数值范围，单位无需填写。</p>)}
    </div>
    {attempted ? <div className="drill-solution">
      <h3>分步推导</h3>
      <ol>{item.solution.map(step => <li key={step}>{step}</li>)}</ol>
      <div className="drill-row">
        <a href={'#/' + chapter + '?section=' + item.sectionId}>回看教材 {Number(chapter.slice(2))}.{section} 节</a>
        <a href={'#/studio?lab=' + item.studioLab}>去工艺实验室</a>
      </div>
    </div> : <>
      {hint >= 1 && <p>{item.formulaHint}</p>}
      {hint === 2 && <p>{item.stepHint}</p>}
      {hint < 2 && <button onClick={() => setHint(hint + 1)}>{hint ? '代入步骤' : '公式与单位'}</button>}
    </>}
  </>
}
