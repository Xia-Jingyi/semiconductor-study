import TriageGuide from './TriageGuide'
import EngineeringCases from './EngineeringCases'
import { optionOrder } from './engineering'
import { lazy, Suspense, useState } from 'react'
import { modules } from './bcd-course'
import { bcdCases } from './bcd-cases'
import BcdPractice from './BcdPractice'
import { InteractionLab, SplitLotLab } from './BcdLab'
import { readLocal, writeLocal } from './course'
import { conceptFor, figureHref } from './review-concepts'
import './field-guide.css'

const WaferMapLab = lazy(() => import('./WaferMapLab'))

function BcdModeNav({ guide, chainId }: { guide?: string | null; chainId: string | null }) {
  const isUnits = !guide && !chainId
  const isChain = !guide && Boolean(chainId)
  return <nav className="bcd-mode-nav" aria-label="BCD 实训模块">
    <a href="#/bcd" aria-current={isUnits ? 'page' : undefined}>专题单元与案例</a>
    <a href="#/bcd?chain=beol-contact-em" aria-current={isChain ? 'page' : undefined}>异常追踪链</a>
    <a href="#/bcd?guide=wafermap" aria-current={guide === 'wafermap' ? 'page' : undefined}>晶圆图共因沙盘</a>
    <a href="#/bcd?guide=triage" aria-current={guide === 'triage' ? 'page' : undefined}>Inline↔WAT 速查</a>
  </nav>
}

export default function BcdCourse({wafer, chainId, caseId, openCases, guide, initialQuery}: {wafer?: string | null; initialQuery?: string; guide?: string | null; caseId: string | null; chainId: string | null; openCases: boolean}) {
  const [done, setDone] = useState(() => {
    const saved = readLocal<unknown>('bcd-units', [])
    return modules.filter(m => Array.isArray(saved) && saved.includes(m.id)).map(m => m.id)
  })
  const [step, setStep] = useState(() => Math.max(0, modules.findIndex(m => !done.includes(m.id))))
  const [answer, setAnswer] = useState<number>()
  const [checked, setChecked] = useState(false)
  const unit = modules[step]
  function go(index: number) {
    setStep(index)
    setChecked(false)
    setAnswer(undefined)
    document.querySelector('.app-viewport')?.scrollTo(0, 0)
  }
  function check() {
    setChecked(true)
    if (answer !== unit.correct || done.includes(unit.id)) return
    const updated = [...done, unit.id]
    setDone(updated)
    writeLocal('bcd-units', updated)
  }
  if (guide === 'wafermap') return <>
    <BcdModeNav guide={guide} chainId={chainId} />
    <Suspense fallback={<p className="field-guide panel" role="status">正在加载晶圆图与机台共因沙盘…</p>}>
      <WaferMapLab id={wafer}/>
    </Suspense>
  </>
  if (guide === 'triage') return <>
    <BcdModeNav guide={guide} chainId={chainId} />
    <TriageGuide initialQuery={initialQuery}/>
  </>
  return <section className="field-guide">
    <BcdModeNav guide={guide} chainId={chainId} />
    <h1>BCD 工艺整合</h1>
    <p>从功率开关到 Split Lot 分组、DOE 交互作用与跨批验证。所有数据和筛选条件均为教学假设。单元判断已通过 {done.length} / {modules.length}，案例练习不计分。</p>
    <EngineeringCases key={`${chainId ?? ''}:${openCases}:${caseId}`} caseId={caseId} chainId={chainId} openCases={openCases}/>
    <nav className="guide-steps" aria-label="专题单元">
      {modules.map((m,i) => <button key={m.id} aria-current={step===i ? 'step' : undefined} onClick={() => go(i)}>
        {done.includes(m.id) ? '✓' : '0'+(i+1)}　{m.title}
      </button>)}
    </nav>
    <article className="guide-unit" key={unit.id}>
      <h2>{unit.title}</h2>
      <p>{unit.principle}</p>
      {step === 0 && <svg viewBox="0 0 340 112" width="100%" role="img" aria-label="电流检测信号经过模拟前端和逻辑控制，反馈关断功率开关。驱动级省略。">
        <path d="M55 35V93H285V35" fill="none" stroke="currentColor" strokeDasharray="4 3"/>
        <path d="M50 68L55 60L60 68" fill="currentColor"/>
        {['双极模拟前端','CMOS 逻辑','DMOS 开关'].map((label,i)=><g key={label} transform={'translate('+(i*115)+',0)'}>
          <rect x="3" y="6" width="104" height="51" rx="6" fill="var(--accent-soft)" />
          <text x="55" y="27" textAnchor="middle" fill="var(--accent)" fontSize="12">{label}</text>
          <text x="55" y="44" textAnchor="middle" fill="var(--ink)" fontSize="11">{['比较与检测','关断判断','承载负载'][i]}</text>
          {i<2 && <path d="M108 27L116 32L108 37Z" fill="var(--accent)"/>}
        </g>)}
        <text x="170" y="84" fill="var(--ink)" textAnchor="middle" fontSize="12">电流检测反馈 · 省略驱动级</text>
      </svg>}
      <p>{unit.task}</p>
      <div className="table-scroll" role="region" aria-label="单元数据表" tabIndex={0}>
        <table>
          <thead><tr>{unit.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
          <tbody>{unit.rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div role="radiogroup" aria-label={unit.task}>
        {optionOrder(unit.id + ':course', unit.options).map(i=><label key={i}><input type="radio" name="decision" checked={answer===i} disabled={checked} onChange={()=>setAnswer(i)}/>{unit.options[i]}</label>)}
      </div>
      {!checked ? <button className="primary" disabled={answer===undefined} onClick={check}>核对判断</button> :
        <div role="status">
          <p><strong>{answer===unit.correct ? '判断正确' : '重新看一下数据'}</strong>　{unit.reason}</p>
          <p>{unit.limits}</p>
          {answer!==unit.correct ? <button className="quiet" onClick={()=>go(step)}>重新判断</button> :
            step+1 < modules.length ? <button className="primary" onClick={()=>go(step+1)}>下一单元 →</button> : <a href="#/course">返回目录</a>}
        </div>}
      <div className="course-subnav">{unit.lessons.map(id=><a key={id} href={figureHref(id)}>{conceptFor(id)?.name}</a>)}</div>
    </article>
    {unit.id === 'blocks' && <SplitLotLab />}
    {unit.id === 'interaction' && <InteractionLab />}
    {unit.cases.length > 0 && <h2>关联诊断练习</h2>}
    {unit.cases.map(ch=><BcdPractice key={ch} item={bcdCases[ch]}/>)}
  </section>
}
