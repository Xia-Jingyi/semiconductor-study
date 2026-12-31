import { useState } from 'react'
import { readLocal, writeLocal } from './course'
import { chains, decisionOrder, formatCaseSummary, incidents, matchesResult, validEngineeringProgress, type Incident } from './engineering'
import './engineering.css'

function CopySummary({item}: {item:Incident}) {
  const [status,setStatus] = useState<'ready'|'pending'|'done'|'manual'>('ready')
  async function copy() {
    setStatus('pending')
    try {
      await navigator.clipboard.writeText(formatCaseSummary(item))
      setStatus('done')
    } catch {
      setStatus('manual')
    }
  }
  return <div>
    <button className="quiet" disabled={status==='pending'} onClick={copy}>复制排查纪要</button>
    <span role="status">{status==='done'?' 已复制':status==='manual'?' 剪贴板不可用，请手动复制下方纪要。':''}</span>
    {status==='manual' && <textarea aria-label="排查纪要" readOnly rows={8} className="eng-summary"
      onFocus={e=>e.target.select()} value={formatCaseSummary(item)}/>}
  </div>
}

function Worksheet({incident, completed, record, next, nextLabel}: {
  incident: Incident
  completed: number
  record: (count: number) => void
  next?: () => void
  nextLabel: string
}) {
  const [step, setStep] = useState(completed)
  const [value, setValue] = useState('')
  const [choice, setChoice] = useState<number>()
  const [checked, setChecked] = useState(false)
  const {calculation, diagnosis, validation} = incident
  const decision = step === 1 ? 'diagnosis' : 'validation'
  const task = incident[decision]
  const correct = step === 0 ? matchesResult(value, calculation) : task.correct === choice
  function advance(to: number) {
    setStep(to)
    setChoice(undefined)
    setValue('')
    setChecked(false)
  }
  const locked = checked && correct
  return <article className="eng-sheet" data-case={incident.id}>
    <section>
      <h2>{incident.title}</h2>
      <p>{incident.scope}</p>
      <p className="eng-work">{incident.source}</p>
      <div className="table-scroll" role="region" aria-label={incident.title + '量测表'} tabIndex={0}>
        <table aria-label={incident.title + '合成量测记录'}>
          <thead><tr>{incident.table[0].map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead>
          <tbody>{incident.table.slice(1).map(([label,...cells]) =>
            <tr key={label}><th scope="row">{label}</th>{cells.map((v,i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
    <section>
      <ol aria-label="分析步骤">{['计算','诊断','验证'].map((title,i) =>
        <li key={title} aria-current={step === i ? 'step' : undefined}>{step > i ? '✓' : i+1} {title}</li>)}</ol>
      {step === 3 ? <>
        <h3>参考答案与证据复盘</h3>
        <dl className="eng-evidence">
          <dt>计算（{calculation.unit}）</dt><dd>{calculation.solution}</dd>
          <dt>诊断</dt><dd>{diagnosis.choices[diagnosis.correct]}。{diagnosis.feedback[diagnosis.correct]}</dd>
          <dt>验证方案</dt><dd>{validation.choices[validation.correct]}。{validation.feedback[validation.correct]}</dd>
          <dt>可排除因素</dt><dd>{incident.ruledOut}</dd>
          <dt>不能排除因素</dt><dd>{incident.notRuledOut}</dd>
          <dt>下一步验证</dt><dd>{incident.nextValidation}</dd>
        </dl>
        <CopySummary item={incident}/>
        <button className="quiet" onClick={() => advance(0)}>重新分析</button>{' '}
        {next && <button className="primary" onClick={next}>{nextLabel} →</button>}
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
              <input type="text" required inputMode="decimal" placeholder={`保留 ${calculation.precision} 位小数`} value={value} disabled={locked}
                onChange={e => {setValue(e.target.value); setChecked(false)}}/>
              {calculation.unit}
            </span>
          </label>
          <details><summary>计算提示</summary><p>{calculation.hint}</p></details>
        </> : <fieldset disabled={locked}>
          <legend>{task.prompt}</legend>
          {decisionOrder(incident, decision).map(i => <label key={i}>
            <input type="radio" required name="eng-choice" value={i} checked={choice===i}
              onChange={() => { setChoice(i); setChecked(false) }}/>{task.choices[i]}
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

export default function EngineeringCases({chainId, caseId, openCases}: {caseId: string | null; chainId: string | null; openCases: boolean}) {
  const chain = chains.find(c => c.id === chainId)
  const [progress, setProgress] = useState(() => {
    const saved = readLocal<unknown>('engineering', {})
    return validEngineeringProgress(saved) ? saved : {} as Record<string,number>
  })
  const caseIds = chain ? chain.stages.map(stage => stage.caseId) : incidents.map(c => c.id)
  const requestedCase = caseId && caseIds.includes(caseId) ? caseId : null
  const [selected, setSelected] = useState(() => requestedCase ?? caseIds.find(id => progress[id] !== 3) ?? caseIds[0])
  const [showWorksheet, setShowWorksheet] = useState(!!chain || openCases || !!requestedCase)
  const item = incidents.find(c => c.id === selected)!
  const done = incidents.filter(c => progress[c.id] === 3).length
  const stage = chain?.stages.find(s => s.caseId === selected)
  const nextPending = chain && caseIds.find(id => progress[id] !== 3)
  const next = chain ? nextPending : caseIds[caseIds.indexOf(selected) + 1]
  return <section className="engineering" aria-labelledby="engineering-title">
    <h2 id="engineering-title">工程实战</h2>
    <nav aria-label="工程实战模式">
      <a href="#/bcd?cases=open" aria-current={!chain && openCases ? 'page' : undefined}>独立案例 · {done} / {incidents.length}</a>
      {chains.map(c => <a key={c.id} href={`#/bcd?chain=${c.id}`} aria-current={chain === c ? 'page' : undefined}>{c.title}</a>)}
    </nav>
    {chain && <p className="eng-progress" role="status">
      已完成 {caseIds.filter(id => progress[id] === 3).length} / {caseIds.length} 环。
      {nextPending ? `下一步 · ${incidents.find(c => c.id === nextPending)?.title}` : '追踪链已完成，可回看各环复盘。'}
    </p>}
    <nav aria-label={chain ? '选择追踪环节' : '选择工程案例'}>
      {caseIds.map(id => <button key={id} aria-pressed={showWorksheet && selected === id} onClick={() => {
        setSelected(id)
        setShowWorksheet(true)
      }}>
        {chain?.stages.find(s => s.caseId === id)?.stage ?? incidents.find(c => c.id === id)?.topic}{' '}
        <small>{progress[id] === 3 ? '✓' : (progress[id] ?? 0)+'/3'}</small>
      </button>)}
    </nav>
    {showWorksheet && <>
      {stage && <p className="eng-handoff"><strong>{stage.stage}</strong>　{stage.handoff}{' '}
        {stage.lab && <a href={`#/studio?lab=${stage.lab.id}`}>查看{stage.lab.name}模型 →</a>}
      </p>}
      <Worksheet key={item.id} incident={item} completed={progress[item.id] ?? 0} record={count => {
        const updated = {...progress, [item.id]: count}
        setProgress(updated)
        writeLocal('engineering', updated)
      }} next={next ? () => setSelected(next) : undefined} nextLabel={chain ? '继续追踪' : '下一案例'}/>
    </>}
  </section>
}
