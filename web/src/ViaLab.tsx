import { useState } from 'react'
import { compareOpening, stages } from './via'
import './via-lab.css'

export default function ViaLab({ sectionId }: { sectionId: string }) {
  const initial = stages.findIndex(s => s.id === sectionId)
  const [index, setIndex] = useState(initial)
  const [w, setWidth] = useState(50)
  if (initial < 0) return null
  const stage = stages[index]
  const { aspect, angle, trench, hole, resistance } = compareOpening(w)
  const result = [
    `深宽比 ${aspect.toFixed(2)}，可见半角 ${angle.toFixed(1)}°`,
    `直达通量占比 · 长槽 ${(100 * trench).toFixed(2)}% / 圆孔 ${(100 * hole).toFixed(2)}%`,
    `面积 ${w * w} nm²，理想接触电阻 ${Math.round(resistance)} Ω`,
  ][index]
  return <section className="via-lab" aria-label="开口尺寸对照实验">
    <small>尺寸对照实验 · {index + 1}/3 · {stage.source}</small>
    <h3>{stage.title}</h3>
    <p>{stage.prompt}</p>
    <svg viewBox="0 0 340 156" role="img" aria-label={stage.title + result} fill="currentColor" fontSize="14" textAnchor="middle">
      {index === 0 && <>
        <path d={`M35 30 H${170-w/2} V130 h${w} V30 H305 V145 H35Z`} opacity=".16"/>
        <path d={`M${170-w/2} 30 L170 130 L${170+w/2} 30`} fill="var(--accent)" fillOpacity=".18" stroke="var(--accent)" strokeWidth="2"/>
        <path d="M170 30V130" stroke="currentColor" strokeDasharray="3 3"/>
        <text x="170" y="21">W = {w} nm</text><text x="83" y="84">100 nm</text>
        <text x="256" y="84">θ = {angle.toFixed(1)}°</text>
      </>}
      {index === 1 && [trench,hole].map((fraction,i) => <g key={i} transform={`translate(0 ${i*74})`}>
        {i ? <circle cx="44" cy="40" r={w/4}/> : <rect x="10" y={40-w/4} width="68" height={w/2}/>}
        <text x="94" y="31" textAnchor="start">{i ? '圆孔' : '长槽'} · {(fraction*100).toFixed(2)}%</text>
        <rect x="94" y="43" width="230" height="14" opacity=".12"/>
        <rect x="94" y="43" width={230*fraction} height="14" fill="var(--accent)"/>
      </g>)}
      {index === 2 && [50,w].map((size,i) => <g key={i} transform={`translate(${85+170*i} 63)`}>
        <rect x={-size/2} y={-size/2} width={size} height={size} fill={i?'var(--accent)':'currentColor'}/>
        <text y="77">{size} nm · {Math.round(compareOpening(size).resistance)} Ω</text>
      </g>)}
    </svg>
    <label>{index === 2 ? '接触边长' : '开口宽度'} <output>{w} nm</output>
      <input aria-label={index === 2 ? '接触边长 (nm)' : '开口宽度 (nm)'} type="range" min="25" max="100" step="5" value={w} onChange={e => setWidth(Number(e.target.value))}/>
    </label>
    <p className="via-result" aria-live="polite">{result}</p>
    <details key={index}><summary>查看推导与适用条件</summary><p>{stage.explain}</p></details>
    <nav aria-label="保留尺寸切换实验">
      {['刻蚀','沉积','接触'].map((name,i) => <button key={name} aria-pressed={index===i} onClick={() => setIndex(i)}>{name}</button>)}
      <button onClick={() => { setWidth(50); setIndex(initial) }}>重置</button>
    </nav>
  </section>
}
