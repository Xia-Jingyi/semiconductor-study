import { useState } from 'react'
import { readLocal, writeLocal } from './course'
import { incidents, matchesResult, validEngineeringProgress, type Incident } from './engineering'
import './engineering.css'

function Worksheet({incident, completed, record, next}: {
  incident: Incident
  completed: number
  record: (count: number) => void
  next?: () => void
}) {
  const [step, setStep] = useState(completed)
  const [value, setValue] = useState('')
  const [choice, setChoice] = useState<number>()
  const [checked, setChecked] = useState(false)
  const {calculation, diagnosis, validation} = incident
  const task = step === 1 ? diagnosis : validation
  const correct = step === 0 ? matchesResult(value, calculation.expected) : task.correct === choice
  function advance(to: number) {
    setStep(to)
    setChoice(undefined)
    setValue('')
    setChecked(false)
  }
  const locked = checked && correct
  return <article className="eng-sheet">
    <section>
      <h2>{incident.title}</h2>
      <p>{incident.scope}</p>
      <table aria-label={incident.title + '合成量测记录'}>
        <thead><tr>{incident.table[0].map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead>
        <tbody>{incident.table.slice(1).map(([label,...cells]) =>
          <tr key={label}><th scope="row">{label}</th>{cells.map((v,i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
      </table>
    </section>
    <section>
      <ol aria-label="分析步骤">{['计算','诊断','验证'].map((title,i) =>
        <li key={title} aria-current={step === i ? 'step' : undefined}>{step > i ? '✓' : i+1} {title}</li>)}</ol>
      {step === 3 ? <>
        <h3>案例复盘</h3>
        <p>{calculation.solution}</p>
        <p>{diagnosis.feedback[diagnosis.correct]}</p>
        <p>{validation.feedback[validation.correct]}</p>
        <p className="eng-feedback">{incident.limits}</p>
        <button className="quiet" onClick={() => advance(0)}>重新分析</button>{' '}
        {next && <button className="primary" onClick={next}>下一案例 →</button>}
      </> : <form onSubmit={e => {
        e.preventDefault()
        if (locked) return
        setChecked(true)
        if (correct && step+1 > completed) record(step+1)
      }}>
        {step > 0 && <p className="eng-work">{calculation.solution}</p>}
        {step === 2 && <p className="eng-work">{diagnosis.feedback[diagnosis.correct]}</p>}
        {step === 0 ? <>
          <label>{calculation.prompt}
            <span className="eng-entry">
              <input type="text" required inputMode="decimal" placeholder="保留一位小数" value={value} disabled={locked}
                onChange={e => {setValue(e.target.value); setChecked(false)}}/>
              {calculation.unit}
            </span>
          </label>
          <details><summary>计算提示</summary><p>{calculation.hint}</p></details>
        </> : <fieldset disabled={locked}>
          <legend>{task.prompt}</legend>
          {task.choices.map((v,i) => <label key={v}>
            <input type="radio" required name="eng-choice" checked={choice===i}
              onChange={() => { setChoice(i); setChecked(false) }}/>{v}
          </label>)}
        </fieldset>}
        {checked && <p className="eng-feedback" role="status">
          <b>{correct ? '判断成立' : '再核对一下'}　</b>
          {step === 0 ? correct ? calculation.solution : calculation.hint : choice !== undefined && task.feedback[choice]}
        </p>}
        {locked ? <button type="button" key="advance" className="primary" onClick={() => advance(step+1)}>
          {['进入诊断','选择验证方案','查看复盘'][step]} →
        </button> : <button type="submit" key="check" className="primary">核对{['计算','诊断','验证'][step]}</button>}
      </form>}
    </section>
  </article>
}

export default function EngineeringCases() {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(() => {
    const saved = readLocal<unknown>('engineering', {})
    return validEngineeringProgress(saved) ? saved : {} as Record<string,number>
  })
  const [index, setIndex] = useState(() => Math.max(0, incidents.findIndex(c => progress[c.id] !== 3)))
  const item = incidents[index]
  const done = incidents.filter(c => progress[c.id] === 3).length
  return <details className="engineering" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>工程实战 · 7 个异常案例　已完成 {done} / {incidents.length}</summary>
    {open && <><p>使用合成教学数据，按步骤单独保存进度。可展开已完成的案例复盘，复练保留通过记录。</p>
    <nav aria-label="选择工程案例">
      {incidents.map((c,i) => <button key={c.id} aria-pressed={index === i} onClick={() => setIndex(i)}>
        {c.topic} <small>{progress[c.id] === 3 ? '✓' : (progress[c.id] ?? 0)+'/3'}</small>
      </button>)}
    </nav>
    <Worksheet key={item.id} incident={item} completed={progress[item.id] ?? 0} record={count => {
      const updated = {...progress, [item.id]: count}
      setProgress(updated)
      writeLocal('engineering', updated)
    }} next={index+1 < incidents.length ? () => setIndex(index+1) : undefined}/>
    </>}
  </details>
}
