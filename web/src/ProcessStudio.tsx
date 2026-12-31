import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { experiments, splitDelta, windowGrid, type Pair } from './process-studio'
import { materials as m } from './materials'
import MaterialLegend from './MaterialLegend'
import RealPhoto from './RealPhoto'
import VisualEvidence from './VisualEvidence'
import { figureHref } from './review-concepts'
import './process-studio.css'

type Experiment = typeof experiments[number]
const format = (v:number) => String(Number(v.toFixed(3)))

function LabeledLine({y, label}: {y:number; label:string}) {
  return <>
    <path d={`M16 ${y}H304`} stroke={m.white} strokeDasharray="4 3" />
    <rect x="16" y={y-11} width={label.length*13+12} height="22" rx="4" fill={m.dark} />
    <text x="22" y={y+4} fill={m.white}>{label}</text>
  </>
}

function Profile({diffuse, values:[a,b], result:[x,y]}: {diffuse:boolean; values:Pair; result:Pair}) {
  // Plot log concentration against depth, clamping only the displayed range.
  const depth = diffuse ? 2.5 : 260
  const peak = diffuse ? x*1e17 : y*1e18
  const center = diffuse ? 0 : x
  const variance = diffuse ? 2*a*60*b*1e-5 : (0.2*x)**2
  const trace = Array.from({length:241}, (_,i)=>{
    const z = i*depth/240
    const log = Math.log10(peak) - ((z-center)**2/(2*variance))*Math.LOG10E
    return `${i?'L':'M'}${46+i} ${142-20*Math.max(0,log-14)}`
  }).join(' ')
  const mark = 46+240*(diffuse?y:x)/depth
  return <>
    <rect x="46" y="22" width="240" height="120" fill={m.si}/>
    {[15,17,19].map((power,i)=><g key={power}>
      <path d={`M46 ${122-40*i}H286`} stroke={m.white} opacity=".55" strokeDasharray="3 4"/>
      <text x="39" y={126-40*i} textAnchor="end" fill={m.white}>{['10¹⁵','10¹⁷','10¹⁹'][i]}</text>
    </g>)}
    <path d={trace+' L286 142H46Z'} fill={m.doped} opacity=".15" />
    <path d={trace} fill="none" stroke={m.doped} strokeWidth="3" />
    <path d={`M${mark} 23V142`} stroke={m.light} strokeWidth="1.5" strokeDasharray="4 3"/>
    <text x={mark} y="16" textAnchor="middle" fill={m.light}>{diffuse?'结深':'Rp'}</text>
    <text x="46" y="160" fill={m.white}>0</text>
    <text x="286" y="160" textAnchor="end" fill={m.white}>{depth} {diffuse?'μm':'nm'}</text>
    <text x="166" y="160" textAnchor="middle" fill={m.white}>深度 →</text>
    <text x="5" y="16" fill={m.white}>cm⁻³</text>
  </>
}

function SectionDrawing({id, values, result}: {id:string; values:Pair; result:Pair}) {
  const [a,b] = values
  const [x,y] = result
  switch(id){
    case 'litho': {
      const offset=b*0.34
      const width=a*27
      return <>
        <rect x="16" y="131" width="288" height="32" fill={m.si}/>
        {[95,160,225].map(center=><g key={center}>
          <path d={`M${center-width} 15H${center+width}L${center} ${110-offset}Z`} fill={m.light} opacity=".68"/>
          <path d={`M${center-width} 15L${center} ${110-offset}l${width*offset/(95-offset)} ${offset} M${center+width} 15L${center} ${110-offset}l${-width*offset/(95-offset)} ${offset}`} stroke={m.light} fill="none" />
          <circle cx={center} cy={110-offset} r="3" fill={m.light}/>
        </g>)}
        <path d="M16 110H304" stroke={m.white} strokeDasharray="3 4"/>
        <text x="21" y="103" fill={m.white}>胶面</text>
        {[0,1,2,3].map(i=><rect key={i} x={49+i*65} width="27" y="110" height="21" fill={m.resist}/>)}
        {(x>80 || y<0) && <rect x="49" y="122" width="222" height="9" fill={m.resist}/>}
        <text x="160" y="151" textAnchor="middle" fill={m.white}>{x>80?'分辨不足':y<0?'离焦超限':'可分辨'}</text>
      </>
    }
    case 'oxide': {
      const bottom=92+y*0.32
      const top=bottom-x*0.32
      return <>
        <rect x="16" y={bottom} width="288" height={168-bottom} fill={m.si}/>
        <rect x="16" y={top} width="288" height={bottom-top} fill={m.dielectric}/>
        <text x="160" y={top-7} textAnchor="middle" fill={m.white}>SiO₂</text>
        <LabeledLine y={92} label="原硅表面"/>
        <path d={`M251 ${top}h15m-7 0v${x*0.32}m-8 0h15`} stroke={m.dark} strokeWidth="2"/>
        <text x="160" y="161" fill={m.white} textAnchor="middle">Si</text>
      </>
    }
    case 'diffusion':
    case 'implant':
      return <Profile diffuse={id==='diffusion'} values={values} result={result}/>
    case 'etch':
      return <>{[0,1].map(i=><g key={i} transform={`translate(${i*150+16} 0)`}>
        <text x="69" y="16" fill={m.white} textAnchor="middle">{i?'厚区 120 nm':'薄区 100 nm'}</text>
        <rect width="138" y="121" height="42" fill={m.si}/>
        <rect width="138" y={i?40:54} height={i?81:67} fill={m.dielectric}/>
        <rect width="138" y={i?26:40} height="14" fill={m.mask}/>
        <rect x="35" width="68" y="23" height={98+(i?Math.max(0,a-20)/b*3-x*0.675:y*3)} fill={m.dark}/>
        <path d="M3 121H135" stroke={m.white} strokeDasharray="4 3"/>
      </g>)}</>
    case 'film': {
      const left=160-x/2
      const right=160+x/2
      const side=0.6*Math.min(a,40)
      return <>
        <path d="M16 62H120V144H200V62H304V167H16Z" fill={m.dielectric}/>
        <path d={`M16 62V${62-a}H${left}V62L${120+side} 95V${144-y}H${200-side}V95L${right} 62V${62-a}H304V62H200V144H120V62Z`} fill={m.metal}/>
        {!x && <text x="210" y="106" fill={m.white}>孔口封闭</text>}
        <path d="M120 144H200" stroke={m.dark}/>
      </>
    }
    case 'cmp':
      return <>
        <path d="M16 54H76V156H244V54H304V168H16Z" fill={m.dielectric}/>
        <path d={`M76 54 Q160 ${54+1.5*y} 244 54V156H76Z`} fill={m.metal}/>
        <rect x="16" y={54-x} width="288" height={x} fill={m.metal}/>
        <LabeledLine y={54} label="场区"/>
        <text x="160" y="153" textAnchor="middle" fill={m.dark}>Cu</text>
      </>
    default:
      return <>
        <rect x="16" y="31" width="288" height="137" fill={m.dielectric}/>
        <rect x={160-a*1.5} y="31" width={a*3} height="120" fill={m.plug}/>
        <rect x={160-a*1.5+3*b} y="31" width={(a-2*b)*3} height={(40-b)*3} fill={m.metal}/>
        <text x="160" y="23" textAnchor="middle" fill={m.white}>槽宽 {format(a)} nm</text>
        <text x="160" y="93" textAnchor="middle" fill={m.dark} fontSize="9">Cu</text>
      </>
  }
}

function Frame({lab,values,reference=false}: {lab:Experiment; values:Pair; reference?:boolean}) {
  const result = lab.model(...values)
  const pass = lab.pass(...result)
  const profile = lab.visuals.graphic === 'model'
  return <figure className="ps-frame">
    <figcaption><strong>{reference?'参考组':'实验组'}</strong><span data-pass={pass}>{pass?'在教学窗口内':'超出教学窗口'}</span></figcaption>
    <p className="ps-graphic-label"><VisualEvidence kind={profile ? 'model' : 'schematic'}/> {profile ? '浓度剖面' : '工艺剖面'}</p>
    <svg viewBox="0 0 320 180" role="img" aria-label={lab.name+(profile?'模型浓度曲线':'教学示意剖面')}>
      <SectionDrawing id={lab.id} values={values} result={result}/>
    </svg>
    <p className="ps-readings-label"><VisualEvidence kind={lab.visuals.model.kind}/> 读数</p>
    <dl>{lab.readings.map((r,i)=><div key={r}><dt>{r}</dt><dd>{format(result[i])}</dd></div>)}</dl>
  </figure>
}

type Point = {id:string; values:Pair}
const slots = ['S1','S2','S3']
const signed = (n:number) => (Number(format(n)) > 0 ? '+' : '') + format(n)

function WindowPlot({lab,points,change}: {lab:Experiment; points:Point[]; change:(v:Pair)=>void}) {
  const {cells,steps,passRatio} = useMemo(()=>windowGrid(lab),[lab])
  const axis = lab.dials.map(([label,unit,min,max]) => `${label} · ${min}–${max} ${unit}`)
  function position(value:number, i:number) {
    const [,,min,max] = lab.dials[i]
    return (value-min)/(max-min)
  }
  function snap(fraction:number, i:number) {
    const [,,min,max,step] = lab.dials[i]
    return Number((min + Math.round(Math.max(0,Math.min(1,fraction))*(max-min)/step)*step).toFixed(6))
  }
  // Keep labels in separate lanes even when several runs share one coordinate.
  const markers = points.map(({id,values:[a,b]}) => ({
    id, x:position(a,0)*300, y:(1-position(b,1))*160,
  })).sort((a,b)=>a.x-b.x)
  return <section className="ps-window">
    <strong><VisualEvidence kind="model"/> 合格窗占比 {(passRatio*100).toFixed(2)}%</strong>
    <p>↑ {axis[1]}</p>
    <svg viewBox="0 0 300 160" role="img" aria-label="二维工艺窗口，绿色为合格区域" onClick={e=>{
      const r = e.currentTarget.getBoundingClientRect()
      if (!r.width || !r.height) return
      change([snap((e.clientX-r.left)/r.width,0),snap((r.bottom-e.clientY)/r.height,1)])
    }}>
      {cells.map(({pass},i)=><rect key={i} x={i%steps*300/steps} y={160-(1+Math.floor(i/steps))*160/steps}
        width={300/steps} height={160/steps} data-pass={pass}/>)}
      {markers.map(({id,x,y},i)=>{
        const label = 30+(i+.5)*240/markers.length
        return <g key={id} data-point={id}>
          <path d={`M${x} ${y}L${label} -8`} stroke="currentColor" strokeDasharray="3 2"/>
          <circle cx={x} cy={y} r="4" fill={id==='CUR'?'var(--accent)':'var(--ink)'} stroke="var(--paper)"/>
          <text x={label} y="-11" textAnchor="middle" fill="currentColor">{id}</text>
        </g>
      })}
    </svg>
    <p>→ {axis[0]}</p>
    <small>绿色为合格区（{steps} × {steps} 格中心采样）。点击图内按滑块步长取近值，或用方向键微调滑块。CUR 表示实验终点，实际判定以模型读数为准。</small>
  </section>
}

function SplitTable({lab,points,change,save,remove}: {
  lab:Experiment; points:Point[]; change:(v:Pair)=>void; save:()=>void; remove:(id?:string)=>void
}) {
  const count = points.length-2
  return <section className="ps-splits">
    <h3>Split 对比 · 相对 REF 的 Δ</h3>
    <div className="ps-presets">
      <button type="button" disabled={count===3} onClick={save}>记录为 Split</button>
      <button type="button" disabled={!count} onClick={()=>remove()}>清空快照</button>
    </div>
    <p role="status">{count===3?'已满 3 组，请先删除旧组。':'最多记录 3 组终点。'}切换实验或离开即清空。点行回放，参考值为零时百分比记作 —。</p>
    <div className="table-scroll" role="region" aria-label="Split 读数对比" tabIndex={0}>
      <table>
        <thead><tr><th>组别</th>
          {lab.dials.map(([name,unit])=><th key={name}>{name} {unit}</th>)}
          {lab.readings.map(name=><th key={name}>{name}<br/>Δ（变化率）</th>)}
          <th>判定</th><th>操作</th>
        </tr></thead>
        <tbody>{points.map(({id,values})=>{
          const readings = splitDelta(lab,...values)
          return <tr key={id} onClick={()=>change(values)}>
            <th scope="row"><button type="button" aria-label={'回放 '+id}>{id}</button></th>
            {values.map((v,i)=><td key={i}>{format(v)}</td>)}
            {readings.map(({value,delta,percent},i)=><td key={i}>{format(value)}<br/>
              <small>{signed(delta)}（{percent===null?'—':signed(percent)+'%'}）</small></td>)}
            <td>{lab.pass(readings[0].value,readings[1].value)?'合格':'失窗'}</td>
            <td>{slots.includes(id) && <button type="button" aria-label={'删除 '+id} onClick={e=>{e.stopPropagation();remove(id)}}>删除</button>}</td>
          </tr>
        })}</tbody>
      </table>
    </div>
  </section>
}

function ExperimentPanel({lab}: {lab:Experiment}) {
  const [values,setValues] = useState<Pair>(lab.fault)
  const [splits,setSplits] = useState<Point[]>([])
  const points = [{id:'REF',values:lab.base},{id:'CUR',values},...splits]
  function save() {
    const id = slots.find(slot=>!splits.some(p=>p.id===slot))
    if (id) setSplits([...splits,{id,values}].sort((a,b)=>a.id.localeCompare(b.id)))
  }
  const [phase,setPhase] = useState(1)
  const [playing,setPlaying] = useState(false)
  useEffect(()=>{
    if(!playing) return
    const start = performance.now()
    let frame = 0
    const advance = (now:number) => {
      const next = Math.max(0, Math.min(1,(now-start)/4200))
      setPhase(next)
      if(next<1) frame = requestAnimationFrame(advance)
      else setPlaying(false)
    }
    frame = requestAnimationFrame(advance)
    return ()=>cancelAnimationFrame(frame)
  },[playing])
  const displayed = phase === 1 ? values : lab.base.map((v,i)=>v+(values[i]-v)*phase) as Pair
  function change(next:Pair){
    setPlaying(false)
    setPhase(1)
    setValues(next)
  }
  const params = (v:Pair) => lab.dials.map(([name,unit],i)=>name+' '+format(v[i])+' '+unit).join(' · ')
  return <>
    <h2>{lab.prompt}</h2>
    <div className="ps-grid">
      <div className="ps-compare">
        <div className="ps-frames">
          <Frame lab={lab} values={lab.base} reference/>
          <Frame lab={lab} values={displayed}/>
        </div>
        {lab.visuals.graphic === 'model' && <p>
          <VisualEvidence kind={lab.visuals.model.kind}/> 曲线纵轴为对数浓度，低于 10¹⁴ cm⁻³ 的值截在底线。
        </p>}
        <MaterialLegend keys={lab.legend} labels={{plug:'衬层',doped:'掺杂浓度',si:lab.legend.includes('doped')?'硅内深度范围':'硅'}}/>
        <p>参考组　{params(lab.base)}</p>
        <p>实验组　{params(displayed)}</p>
        <div className="ps-play">
          <button type="button" onClick={()=>{
            if(playing) {
              setPlaying(false)
            } else {
              setPhase(0)
              setPlaying(true)
            }
          }}>{playing?'暂停':phase<1?'从头播放':'播放参数变化'}</button>
          <input type="range" value={Math.round(phase*100)} min="0" max="100" aria-label="从参考组过渡到实验组" onChange={e=>{setPlaying(false);setPhase(Number(e.target.value)/100)}}/>
        </div>
        <small><VisualEvidence kind={lab.visuals.schematic.kind}/> {lab.visuals.schematic.note}</small>
        <WindowPlot lab={lab} points={points} change={change}/>
      </div>
      <div className="ps-controls">
        <h3>调整实验终点</h3>
        {lab.dials.map(([name,unit,min,max,step],i)=><label key={name}>
          <span>{name}<b>{format(values[i])} {unit}</b></span>
          <input type="range" min={min} max={max} step={step} value={values[i]} aria-label={name}
            onChange={e=>{ const copy:Pair=[...values];copy[i]=Number(e.target.value);change(copy) }}/>
        </label>)}
        <div className="ps-presets">
          <button type="button" onClick={()=>change(lab.base)}>复制参考组</button>
          <button type="button" onClick={()=>change(lab.fault)}>恢复异常组</button>
        </div>
        <div className="ps-rule">
          <strong><VisualEvidence kind={lab.visuals.model.kind}/> 教学窗口</strong>
          <p>{lab.rule}</p><small>{lab.visuals.model.note}</small>
        </div>
        <p>{lab.hint}</p>
        <a href={figureHref(lab.section)}>回看教材 {Number(lab.section.slice(2,4))}.{lab.section.split('-s')[1]} 节 →</a>
        <a className="studio-link" href={`#/bcd?chain=${lab.chainId}&case=${lab.caseId}`}>去做关联工程案例 →</a>
      </div>
    </div>
    <SplitTable lab={lab} points={points} change={change} save={save}
      remove={id=>setSplits(id ? splits.filter(p=>p.id!==id) : [])}/>
    <details className="ps-notes" open><summary>推算方法与适用条件</summary><p>{lab.math}</p></details>
    {lab.photo.sectionId
      ? <RealPhoto sectionId={lab.photo.sectionId} context={lab.photo.note}/>
      : <p className="ps-photo-note">{lab.photo.note}</p>}
  </>
}

const ProcessFlowSandbox = lazy(() => import('./ProcessFlowSandbox'))

export default function ProcessStudio({params}: {params: URLSearchParams}) {
  const lab = experiments.find(item => item.id === params.get('lab')) ?? experiments[0]
  const flow = params.get('mode') === 'flow'
  const flowId = params.get('flow')
  return <section className="process-studio">
    <h1>工艺对照实验室</h1>
    <nav className="ps-modes" aria-label="实验模式">
      <button aria-pressed={!flow} onClick={() => { if (flow) location.hash = '/studio' }}>单站工艺对照（8 站）</button>
      <button aria-pressed={flow} onClick={() => { if (!flow) location.hash = '/studio?mode=flow' }}>跨工序串联工艺流（2 条）</button>
    </nav>
    {flow ? <Suspense fallback={<p>正在加载串联工艺流…</p>}>
      <ProcessFlowSandbox key={flowId} flowId={flowId}/>
    </Suspense> : <>
    <p>从异常组开始，调整两个参数，把结果带回参考窗口。所有参数和限值均为教学假设，不能用于生产放行。</p>
    <nav aria-label="选择工艺实验">
      {experiments.map(item=><button key={item.id} type="button" aria-pressed={lab===item} onClick={()=>{
        if (lab === item) return
        location.hash = '/studio?lab=' + item.id
      }}>{item.name}</button>)}
    </nav>
    <ExperimentPanel key={lab.id} lab={lab}/>
    </>}
  </section>
}
