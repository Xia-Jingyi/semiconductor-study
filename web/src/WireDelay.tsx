import { useState } from 'react'

export default function WireDelay() {
  const [prediction, predict] = useState<number>()
  const [length, setLength] = useState(2)
  const [segments, setSegments] = useState(1)
  const delay = length ** 2 / segments
  return <div className="viz-card wire-delay">
    <h3>互连实验 · 线长翻倍会怎样？</h3>
    <p>保持截面、材料和周围介质不变。单根均匀导线从 L 延长至 2L，忽略驱动电阻和负载，末端 Elmore 延迟变为原来的几倍？</p>
    {prediction === undefined ? <div className="wire-choices">
      {[1, 2, 4].map(n => <button className="quiet" key={n} onClick={() => predict(n)}>{n} 倍</button>)}
    </div> : <>
      <p role="status">{prediction === 4 ? '预测正确。' : '你选了 ' + prediction + ' 倍。'}线长翻倍时，电阻和电容都翻倍，延迟变为 4 倍。</p>
      <label>总线长　{length.toFixed(2)} L
        <input type="range" min="0.5" max="4" step="0.25" value={length} onChange={e => setLength(e.target.valueAsNumber)} />
      </label>
      <label>等长分段数　{segments}
        <input type="range" min="1" max="4" step="1" value={segments} onChange={e => setSegments(e.target.valueAsNumber)} />
      </label>
      <div className="wire-line" aria-hidden="true" style={{ width: length * 25 + '%' }}>
        {Array.from({length: segments}, (_, i) => <span key={i} />)}
      </div>
      <output>总导线延迟为基准的 <strong>{Number(delay.toFixed(3))} 倍</strong></output>
      <p>基准为长度 L 的单根线。若理想缓冲器将各段隔离，每段延迟与段长的平方成正比。共 n 段时，将各段相加得到总延迟倍率 (总线长 / L)² / n。</p>
      <p className="muted">教学模型忽略缓冲器自身延迟、输入电容和功耗，实际分段数需结合负载评估。</p>
      <button className="quiet" onClick={() => { predict(undefined); setLength(2); setSegments(1) }}>重新预测</button>
    </>}
  </div>
}
