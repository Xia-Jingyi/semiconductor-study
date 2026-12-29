import { useState } from 'react'
import { interaction, splitLot } from './bcd-lab'
import './bcd-lab.css'

const signed = (x: number) => x > 0 ? '+' + x : String(x)

export function SplitLotLab() {
  const [n, setN] = useState(0)
  const [checked, setChecked] = useState(false)
  const { lots, meanA, meanB, pooled, within } = splitLot(n)
  return <section className="bcd-lab" aria-labelledby="split-title">
    <h2 id="split-title">把八片晶圆重新分组</h2>
    <p>合成练习 · 每批 4 片，清洗 A、B 各用 4 片。片上数字为接触链电阻指数，越低越好。为看清批次影响，忽略随机波动。</p>
    <div className="lab-columns">
      <div>
        <div className="lab-alloc" role="group" aria-label="L1 分给 B 的片数">
          <span>L1 分给 B</span>
          {[0,1,2,3,4].map(k => <button type="button" key={k} aria-pressed={n === k}
            onClick={() => { setN(k); setChecked(false) }}>{k}</button>)}
        </div>
        {lots.map((lot,i) => <div key={i} className="lab-lot">
          <strong>L{i+1}</strong>
          {lot.map(({condition,value},j) => <span key={j} data-group={condition}>{condition}<b>{value}</b></span>)}
        </div>)}
        <small>圆片按分组展示，实际加工顺序需在批内随机化。</small>
      </div>
      <div>
        <p>忽略来料批次，A 均值 {meanA}，B 均值 {meanB}。</p>
        <p className="lab-values" aria-live="polite">合并 B−A　{signed(pooled)}<br/>
          {within.map((v,i) => <span key={i}>L{i+1} 内　{v === null ? '缺对照' : signed(v)}</span>)}
        </p>
        <p>怎样分片能让两批都有对照，且合并差值等于批内差值？</p>
        <button type="button" className="quiet" onClick={() => setChecked(true)}>核对分组</button>
        {checked && <p role="status">{within[0] === null
          ? '批次与清洗条件完全重合。两批各交换一片的清洗条件，再看批内差值。'
          : pooled === within[0]
            ? '分组正确。A、B 都各有一半来自 L2，批次偏移抵消。试试把 L1 分给 B 的片数改为 1，观察合并差值反号。'
            : `两批内 B 都低 6，但 B 组中 L2 占 ${(4-n)*25}%，A 组中 L2 占 ${n*25}%。让两组的批次构成一致再比较。`}</p>}
      </div>
    </div>
  </section>
}

export function InteractionLab() {
  const [value, setValue] = useState(115)
  const [checked, setChecked] = useState(false)
  const { base, experiment, d0, d1, average, contrast } = interaction(value)
  const y = (v: number) => 22 + (120 - v) * 1.8
  return <section className="bcd-lab" aria-labelledby="doe-title">
    <h2 id="doe-title">让两条响应线平行</h2>
    <p>合成练习 · 固定三个组合，只改“实验填充＋清洗 B”的电阻指数。试着让两种填充下的清洗效果相同。</p>
    <div className="lab-columns">
      <div>
        <svg viewBox="0 0 310 195" role="img" aria-label={`清洗 A 到 B 的电阻指数，基线填充 ${base.join(' 到 ')}，实验填充 ${experiment.join(' 到 ')}`}>
          {[40,60,80,100,120].map(v => <g key={v}>
            <path d={`M38 ${y(v)}H285`} stroke="var(--edge)" />
            <text x="31" y={y(v)+4} textAnchor="end">{v}</text>
          </g>)}
          {[base,experiment].map((pair,i) => <g key={i} stroke={i ? 'var(--lab-blue)' : 'var(--accent)'}>
            <line x1="65" y1={y(pair[0])} x2="255" y2={y(pair[1])} strokeWidth="3" strokeDasharray={i ? '6 4' : undefined} />
            {pair.map((v,j) => i
              ? <rect key={j} x={60+j*190} y={y(v)-5} width="10" height="10" fill="none" strokeWidth="2"/>
              : <circle key={j} cx={65+j*190} cy={y(v)} r="4" fill="var(--accent)"/>)}
          </g>)}
          <text x="65" y="188" textAnchor="middle">清洗 A</text>
          <text x="255" y="188" textAnchor="middle">清洗 B</text>
        </svg>
        <label>实验填充＋清洗 B　<strong>{value}</strong>
          <input type="range" min={45} max={120} step={5} value={value}
            onChange={e => { setValue(e.target.valueAsNumber); setChecked(false) }}/>
        </label>
      </div>
      <div>
        <div className="lab-values" aria-live="polite">
          <p>● 实线 · 基线填充　{base.join(' → ')}（{signed(d0)}）</p>
          <p>□ 虚线 · 实验填充　{experiment.join(' → ')}（{signed(d1)}）</p>
          <p>清洗平均变化　{signed(average)}</p>
          <p>差值之差　{signed(d1)} − ({signed(d0)}) = {signed(contrast)}</p>
        </div>
        <button type="button" className="quiet" onClick={() => setChecked(true)}>核对曲线</button>
        {checked && <p role="status">{contrast === 0
          ? '两条线平行。两种填充下从 A 换到 B 都下降 30，差值之差为 0。'
          : average === 0 ? '平均变化为 0，分开看却一降一升。把实验组的终点往下移，让它也下降 30。'
          : `两条线斜率不同。实验组的终点还需${contrast > 0 ? '降低' : '提高'} ${Math.abs(contrast)}，才能与基线组平行。`}</p>}
        <small>单点差值只能描述这组数据。检验交互作用还需独立重复和误差估计。</small>
      </div>
    </div>
  </section>
}
