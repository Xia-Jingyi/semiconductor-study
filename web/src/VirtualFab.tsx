import { useEffect, useState } from 'react'
import FabDiagram from './FabDiagram'
import MaterialLegend from './MaterialLegend'
import { readLocal, writeLocal } from './course'
import { figureHref } from './review-concepts'
import { fabSteps, isFabStepIndex } from './fab-steps'
import './virtual-fab.css'

const STORE_KEY = 'virtual-fab-step'
const LAST = fabSteps.length - 1

export default function VirtualFab() {
  const [step, setStep] = useState<number>(() => {
    const saved = readLocal<unknown>(STORE_KEY, 0)
    return isFabStepIndex(saved) ? saved : 0
  })
  const [compare, setCompare] = useState(false)
  const [faultOpen, setFaultOpen] = useState(false)

  useEffect(() => { if (isFabStepIndex(step)) writeLocal(STORE_KEY, step) }, [step])

  function selectStep(next: number) {
    const safe = Math.min(LAST, Math.max(0, Math.trunc(next)))
    if (!isFabStepIndex(safe)) return
    setStep(safe)
    setCompare(false)
    setFaultOpen(false)
  }

  const current = fabSteps[step]
  const shown = compare ? Math.max(0, step - 1) : step
  const shownStep = fabSteps[shown]
  const sec = current.sectionId.split('-s')
  const secLabel = `${Number(sec[0].slice(2))}.${sec[1]} 节`

  return (
    <section className="vfab" aria-label="虚拟晶圆：简化平面 NMOS 十步流程">
      <header className="vfab-head">
        <div className="vfab-head-copy">
          <h2 className="vfab-title">十步造出一只平面 NMOS</h2>
          <p className="vfab-note">教学剖面示意，尺寸与层数不按比例。</p>
        </div>
        <span className="vfab-progress" aria-hidden="true">{String(step + 1).padStart(2, '0')}<small> / {String(fabSteps.length).padStart(2, '0')}</small></span>
      </header>

      <div className="vfab-layout">
        <div className="vfab-visual">
          <div className="vfab-status" role="status" aria-live="polite">
            <strong>当前展示：第 {shown + 1} 步 · {shownStep.title}</strong>
            {compare && <span>正在对比第 {shown + 1} 步与第 {step + 1} 步</span>}
          </div>
          <div className="vfab-diagram"><FabDiagram step={step} compare={compare} /></div>
          <div className="vfab-legend-wrap">
            <MaterialLegend keys={shownStep.legendKeys} labels={{ plug: '钨塞', gate: '多晶硅栅', metal: '金属线' }} />
          </div>
        </div>

        <div className="vfab-side">
          <div className="vfab-controls">
            <label className="vfab-picker">
              <span>跳转步骤</span>
              <select aria-label="选择工艺步骤" value={step} onChange={e => selectStep(Number(e.target.value))}>
                {fabSteps.map(s => <option key={s.step} value={s.step}>{s.step + 1} · {s.title}</option>)}
              </select>
            </label>
            <div className="vfab-buttons">
              <button type="button" className="vfab-btn" disabled={step === 0} onClick={() => selectStep(step - 1)}>← 上一步</button>
              <button type="button" className="vfab-btn" disabled={step === LAST} onClick={() => selectStep(step + 1)}>下一步 →</button>
              <button type="button" className={`vfab-btn vfab-btn-toggle ${compare ? 'is-on' : ''}`}
                aria-pressed={compare} disabled={step === 0} onClick={() => setCompare(c => !c)}>
                {compare ? '退出对比' : '对比上一步'}
              </button>
            </div>
          </div>

          <article className="vfab-info" aria-labelledby="vfab-info-title">
            <h3 id="vfab-info-title">{current.title}</h3>
            <p className="vfab-field"><span>本次变化</span>{current.change}</p>
            <p className="vfab-field"><span>工艺目的</span>{current.purpose}</p>
            <div className="vfab-fault">
              <p className="vfab-q">故障思考题：{current.fault.question}</p>
              <details open={faultOpen} onToggle={e => setFaultOpen(e.currentTarget.open)}>
                <summary>展开看参考答案</summary>
                <p className="vfab-a">参考答案：{current.fault.answer}</p>
              </details>
            </div>
            <a className="vfab-link" href={figureHref(current.sectionId)}>回原文：{secLabel} →</a>
          </article>
        </div>
      </div>
    </section>
  )
}
