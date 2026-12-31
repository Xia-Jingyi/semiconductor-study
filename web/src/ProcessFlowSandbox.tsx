import { useState } from 'react'
import { flows, simulate } from './process-flow'
import { flowHref } from './flow-catalog'
import { materials as m } from './materials'
import './process-flow.css'

type Profile = ReturnType<typeof simulate>['profile']

function Copper({p, i}: {p: Extract<Profile, {kind:'cu'}>, i: number}) {
  const floor = 32 + p.depth * .39
  const b = p.barrier * .39
  // 同一截面上的沟槽和下方通孔。抛物线截面的平均损失为控制点下移量的 1/3。
  const trench = (inset: number) => `V${floor-inset} H${103+inset} V138 H${137-inset} V${floor-inset} H${180-inset} V32`
  const top = 32 - 19 * p.fill
  const loss = (p.net - p.height) * .39
  const copper = '#ed9859'
  return <>
    <path fill={m.dielectric} d={`M8 32 H60 ${trench(0)} H232 V138 H8Z`}/>
    <rect x="78" y="138" width="84" height="9" fill={copper}/>
    {i > 0 && <path fill={m.si} d={`M60 32 ${trench(0)} H${180-b} V${floor-b} H${137-b} V138 H${103+b} V${floor-b} H${60+b} V32Z`}/>}
    {i === 1 && <path fill="none" stroke={copper} strokeWidth="2" d={`M${60+b} 32 ${trench(b)}`}/>}
    {i >= 2 && <>
      <path fill={copper} d={`M${60+b} 32 ${trench(b)} ` + (i === 2
        ? `H232 V${top} H8 V32Z` : `Q120 ${32+3*loss} ${60+b} 32Z`)}/>
      {p.voidRate > 0 && <ellipse fill={m.dark} cx="120" cy={32 + p.net * .39 * .71}
        rx={p.voidRate * 68} ry={p.net * .39 * .2}/>}
    </>}
    <path d="M8 32H232" stroke={m.white} strokeDasharray="3 4" fill="none"/>
  </>
}

function Junction({p, i}: {p: Extract<Profile, {kind:'si'}>, i: number}) {
  const tox = p.oxide * 3
  const depth = (i === 1 ? p.initial : p.depth) * 1.25
  const contact = p.quality * 32
  return <>
    <rect x="8" y="64" width="224" height="83" fill={m.si}/>
    <rect x={i ? 84 : 8} y={64-tox} width={i ? 72 : 224} height={tox} fill={m.dielectric}/>
    {i > 0 && <>
      <rect x="84" y={32-tox} width="72" height="32" fill={m.gate}/>
      {[50,190].map(x => <g key={x}>
        <rect x={x-38} y="64" width="76" height={depth} rx="5" fill={m.doped} opacity={i === 1 ? .48 : .5 + p.activation/2}/>
        {i > 1 && <path d={`M${x-36} ${64+p.initial*1.25}h72`} stroke={m.dark} strokeDasharray="4 3"/>}
        {i === 3 && <>
          <rect x={x-14} y="12" width="28" height="49" fill={m.plug}/>
          <rect x={x-contact/2} y="60" width={contact} height="8" fill={m.metal}/>
        </>}
      </g>)}
    </>}
  </>
}

function captions(p: Profile) {
  return p.kind === 'cu'
    ? [`沟槽深 ${p.depth} nm`, `净宽 × 深 ${p.width} × ${p.net} nm`,
      `空洞折损 ${(100*p.voidRate).toFixed(1)}%`, `有效截面 ${p.area.toFixed(0)} nm²`]
    : [`栅氧厚 ${p.oxide.toFixed(1)} nm`, `初始结深 ${p.initial.toFixed(1)} nm`,
      `激活率 ${(100*p.activation).toFixed(1)}%`, `接触电阻 ${p.contact.toFixed(1)} Ω·μm`]
}

export default function ProcessFlowSandbox({flowId}: {flowId: string | null}) {
  const flow = flows.find(f => f.id === flowId) ?? flows[0]
  const [values, setValues] = useState(flow.por)
  const { profile, metrics, driver } = simulate(flow, values)
  const notes = captions(profile)
  return <div className="pf" data-flow={flow.id}>
    <nav className="ps-modes" aria-label="选择串联工艺流">
      {flows.map(f => <button key={f.id} aria-pressed={f === flow}
        onClick={() => { if (f !== flow) location.hash = flowHref(f.id) }}>{f.title}</button>)}
    </nav>
    <div className="pf-row"><b>剖面 · 教学示意</b><b>WAT · 模型推算</b>参数和窗口均为教学假设，仅用于比较趋势。</div>
    <div className="pf-row">
      <button onClick={() => setValues(flow.por)}>恢复 POR</button>
      {flow.presets.map(([label, preset]) => <button key={label}
        aria-pressed={preset.every((v,i) => v === values[i])} onClick={() => setValues(preset)}>{label}</button>)}
    </div>
    <div className="pf-grid">
      {flow.stages.map(([name, section, dial, unit, min, max, step], i) => <article key={name}>
        <strong>S{i+1}　{name}</strong>
        <svg viewBox="0 0 240 156" role="img" aria-label={name + '，' + notes[i]}>
          {profile.kind === 'cu' ? <Copper p={profile} i={i}/> : <Junction p={profile} i={i}/>}
        </svg>
        <small>{notes[i]}</small>
        <label>{dial} <b>{values[i].toFixed(step === 1 ? 0 : step === .1 ? 1 : 2)} {unit}</b>
          <input type="range" min={min} max={max} step={step} value={values[i]}
            onChange={e => {
              const next: typeof values = [...values]
              next[i] = e.currentTarget.valueAsNumber
              setValues(next)
            }}/>
        </label>
        <footer><a href={'#/' + section.split('-')[0] + '?section=' + section}>教材 §{section.slice(2).replace('-s','.')}</a>
          <span>→ {i < 3 ? 'S' + (i+2) : 'WAT'}</span></footer>
      </article>)}
    </div>
    <p>{profile.kind === 'cu'
      ? '橙色为铜，虚线为介质表面。深窄槽更难填满，空洞与过抛压缩导电截面，薄阻挡还会削弱 EM 寿命。'
      : '绿色为源漏，虚线为退火前结深。升温提高激活率、降低方阻，同时推深结深，加剧 DIBL。薄栅氧会增加漏电风险。蓝条宽度示意接触品质。'}</p>
    <h2>最终 WAT 与可靠性 · 模型推算</h2>
    <div className="pf-grid" aria-live="polite">
      {metrics.map(({label, unit, value, delta, pass, low, high}) => <article key={label} data-pass={pass}>
        <strong>{label}</strong>
        <output>{value.toFixed(2)} {unit}</output>
        <small>目标窗 {low} – {high} {unit}</small>
        <footer><b>{pass ? '合格' : '失窗'}</b> Δ POR {delta > 0 ? '+' : ''}{delta.toFixed(1)}%</footer>
      </article>)}
    </div>
    <div className="pf-row pf-driver">
      <strong>Top Driver · {driver < 0 ? 'POR 无偏差' : 'S' + (driver+1) + ' ' + flow.stages[driver][0]}</strong>
      <small>按偏离 POR 占滑块量程的比例排序</small>
      <a href={flow.caseLink}>分析关联工程案例 →</a>
    </div>
  </div>
}
