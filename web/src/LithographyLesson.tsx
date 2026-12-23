import { useState } from 'react'

import { halfFocus } from './calculations'

const wavelength = 193
const baselineNA = 0.75
const resolutionLimit = 65
const focusLimit = 80

function metrics(na: number) {
  return { resolution: 0.35 * wavelength / na, focus: halfFocus(wavelength, na) }
}

const baseline = metrics(baselineNA)
const predictions = [
  '可分辨线宽变小，焦深也变小',
  '可分辨线宽变小，焦深变大',
  '可分辨线宽和焦深都不变',
]
const checks = [
  ['做焦距–曝光矩阵（FEM），并查看晶圆面形和调平记录', '缺陷与晶圆位置相关时，可将面形、调平残差和缺陷位置叠图。用 FEM 找出 CD 合格的焦距与曝光剂量窗口，再和实际焦点偏差对照。'],
  ['只看套刻（Overlay）偏差', 'Overlay 能检查层间位置偏差。要判断粗糙或模糊是否来自失焦，还需要观察焦点变化对图形和 CD 的影响。'],
  ['统一增加曝光剂量', '剂量会改变 CD。先做 FEM，确认各位置能否同时满足焦距与剂量窗口，再决定是否调整设定。'],
]

export default function LithographyLesson() {
  const [prediction, setPrediction] = useState<number>()
  const [na, setNa] = useState(baselineNA)
  const [caseOpen, setCaseOpen] = useState(false)
  const [check, setCheck] = useState<number>()
  const { resolution, focus } = metrics(na)
  const inWindow = resolution <= resolutionLimit && focus >= focusLimit

  return <section className="viz-card litho-lesson" aria-label="光刻焦深实验">
    <h2>线宽够细，焦深还够吗？</h2>
    <p>固定 193 nm 光源。先预测，再调 NA，最后判断一批晶圆为什么局部成像变差。</p>
    <fieldset className="quiz-card" disabled={prediction !== undefined}>
      <legend>先预测。增大 NA 会怎样？</legend>
      <div className="options">{predictions.map((label, index) =>
        <button type="button" key={label} aria-pressed={prediction === index} onClick={() => setPrediction(index)}>{label}</button>
      )}</div>
    </fieldset>
    {prediction !== undefined && <>
      <p className="viz-caption" role="status">{prediction === 0 ? '预测正确。' : '看看两项数值怎样变化。'}可分辨线宽随 1/NA 缩小，焦深随 1/NA² 缩小。</p>
      <h3>把两个指标调进窗口</h3>
      <p>目标线宽 ≤ {resolutionLimit} nm。晶圆局部焦点可能偏离最佳焦面 ±{focusLimit} nm，焦深至少要覆盖这一偏差。</p>
      <label className="litho-range">
        <span>数值孔径 NA <strong>{na.toFixed(2)}</strong></span>
        <input type="range" min="0.75" max="1.35" step="0.05" value={na} onChange={event => {
          setNa(Number(event.target.value))
          setCaseOpen(false)
          setCheck(undefined)
        }} />
      </label>
      <div className="viz-metrics">
        <div><span>可分辨线宽 · 起点 {baseline.resolution.toFixed(1)} nm</span><strong>{resolution.toFixed(1)} nm</strong></div>
        <div><span>单侧焦深 · 起点 {baseline.focus.toFixed(1)} nm</span><strong>±{focus.toFixed(1)} nm</strong></div>
      </div>
      <p className="viz-caption" role="status">{inWindow ? '两个指标都达标。' :
        resolution > resolutionLimit ? '线宽仍偏大。试着提高 NA，同时留意焦深。' : '线宽已达标，焦深不足。试着略微降低 NA。'}</p>
      <p className="muted">教学估算采用 k₁ = 0.35、k₂ = 0.5。实际工艺窗口需通过量测确认。</p>
      {!caseOpen && <button className="primary" type="button" disabled={!inWindow} onClick={() => setCaseOpen(true)}>用这个设定分析异常</button>}
    </>}
    {caseOpen && <>
      <fieldset className="quiz-card">
        <legend>显影后，晶圆部分区域线条变模糊。你会优先怎样验证失焦假设？</legend>
        <div className="options">{checks.map(([label], index) =>
          <button type="button" key={label} aria-pressed={check === index} onClick={() => setCheck(index)}>{label}</button>
        )}</div>
      </fieldset>
      {check !== undefined && <p className="viz-caption" role="status">{checks[check][1]}</p>}
      {check === 0 && <p><strong>实验完成。</strong>继续做随堂自测，检验你能否独立判断 NA 的变化。</p>}
    </>}
  </section>
}
