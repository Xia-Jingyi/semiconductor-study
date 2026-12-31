import { useState } from 'react'
import { commonalityStats, formatWaferSummary, generateWaferDies, pearsonCorrelation,
  waferCase, waferCases, waferStepOrder, waferSteps } from './wafer-map'
import './wafer-map.css'

type Item = typeof waferCases[number]

export default function WaferMapLab({id}: {id?: string | null}) {
  const item = waferCase(id)
  const [done,setDone] = useState<string[]>([])
  const [round,setRound] = useState(0)
  return <section className="field-guide wm">
    <a className="back" href="#/bcd">← BCD 专题</a>
    <strong className="wm-badge">教学合成数据</strong>
    <h1>晶圆图与机台共因沙盘</h1>
    <p>65 nm BCD · 从单片图样追到批次履历，再设计对照验证。完成记录仅保留在当前沙盘。</p>
    <nav aria-label="切换案例">{waferCases.map((c,i)=>
      <a key={c.id} href={'#/bcd?guide=wafermap&wafer='+c.id} aria-current={item===c?'page':undefined}>
        {i+1} · {c.title} {done.includes(c.id)&&'✓'}
      </a>)}</nav>
    <Analysis key={item.id+round} item={item} complete={()=>{
      if (!done.includes(item.id)) setDone([...done,item.id])
    }} restart={()=>setRound(round+1)}/>
  </section>
}

function Analysis({item,complete,restart}: {item:Item;complete:()=>void;restart:()=>void}) {
  const dies=generateWaferDies(item.id)
  const groups=commonalityStats(item.id)
  const [station,setStation]=useState(0)
  const [selected,setSelected]=useState(()=>dies.findIndex(d=>d.row===5 && d.col===5))
  const [param,setParam]=useState(0)
  const [step,setStep]=useState(0)
  const [pick,setPick]=useState<number>()
  const [copy,setCopy]=useState('')
  const [hovered,setHovered]=useState<number | null>(null)
  const active=hovered ?? selected
  const die=dies[active]
  const control=param!==waferCases.indexOf(item)%2
  const metric=control ? item.control : item.inline
  const key=control ? 'controlVal' : 'inlineVal'
  const points=dies.map(d=>({x:d[key],y:d.watVal}))
  const question=waferSteps(item)[step]
  const passed=pick===question?.correct && pick!==undefined
  const summary=question ? '' : formatWaferSummary(item)
  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary)
      setCopy('已复制')
    } catch { setCopy('请手动复制') }
  }
  return <div className="wm-grid">
    <article>
      <h2>01 · WAT 晶圆图</h2>
      <svg className="wm-map" onMouseLeave={()=>setHovered(null)} viewBox="-122 -122 244 258" aria-label="点击晶粒读数">
        <circle r="114" fill="none" stroke="currentColor"/>
        {dies.map((d,i)=><rect key={i} x={20*d.col-109} y={20*d.row-109} width="18" height="18" rx="3"
          fill={d.fail?'#e26130':'#139c99'} fillOpacity={Math.min(1,.5+.5*(d.watVal-item.scale[2])/item.scale[3])}
          stroke={i===selected?'currentColor':'none'} strokeWidth="2.5" role="button"
          aria-label={'行 '+d.row+' 列 '+d.col} tabIndex={selected===i?0:-1}
          onMouseEnter={()=>setHovered(i)} onFocus={()=>setSelected(i)} onClick={()=>setSelected(i)}
          onKeyDown={e=>{
            if (e.key==='Enter' || e.key===' ') {
              e.preventDefault()
              setSelected(i)
              return
            }
            const delta: Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-11,ArrowDown:11}
            const next=dies.findIndex(p=>11*p.row+p.col===11*d.row+d.col+delta[e.key])
            if (next>=0) {
              e.preventDefault()
              setHovered(null)
              setSelected(next)
              e.currentTarget.ownerSVGElement?.querySelectorAll('rect')[next].focus()
            }
          }}/>)}
        <path d="M-6 115 L0 109 L6 115Z" fill="currentColor"/>
        <text y="130" textAnchor="middle" fontSize="11" fill="currentColor">Notch ↓</text>
      </svg>
      <small><b style={{color:'#139c99'}}>■</b> 合格　<b style={{color:'#e26130'}}>■</b> 异常 {dies.filter(d=>d.fail).length}/{dies.length} · 同色越深值越高<br/>异常线 ≥ {+(item.scale[2]+.65*item.scale[3]).toFixed(2)}（{item.wat}）</small>
      <output>行列 ({die.row}, {die.col}) · {die.fail?'异常':'合格'}<br/>{metric}　{die[key]}<br/>{item.wat}　{die.watVal}</output>
    </article>
    <article>
      <h2>02 · 机台共因</h2>
      <p>同批 24 片，异常 6 片。切站对比各路径的异常比例，基线为 25%。</p>
      <div className="wm-tabs">{groups.map((g,i)=><button key={g.station} aria-pressed={station===i}
        onClick={()=>setStation(i)}>{g.station}</button>)}</div>
      {groups[station].chambers.map(c=><div className="wm-bar" key={c.name}>
        {c.name}<br/><b>{c.abnormal}/{c.total} · {(100*c.rate).toFixed(1)}%</b>
        <div><div style={{width:c.rate*100+'%'}}/></div>
      </div>)}
    </article>
    <article>
      <h2>03 · Inline ↔ WAT</h2>
      <div className="wm-tabs">{['候选参数 A','候选参数 B'].map((label,i)=>
        <button key={label} aria-pressed={param===i} onClick={()=>setParam(i)}>{label}</button>)}</div>
      <Scatter points={points} selected={selected} xLabel={metric} yLabel={item.wat}/>
      <output>Pearson r = {pearsonCorrelation(points).toFixed(3)}</output>
      <small>每点对应一个 die，重合点叠加。相关性不能单独证明因果。</small>
    </article>
    <article className="wm-steps">
      {question ? <>
        <h2>第 {step+1} / 3 步 · {question.prompt}</h2>
        <div className="wm-choices">{waferStepOrder(item.id,step,question.choices.length).map(i=>
          <button key={step+'-'+i} aria-pressed={pick===i} disabled={passed} onClick={()=>setPick(i)}>
            {question.choices[i][0]}</button>)}</div>
        <div role="status">{pick!==undefined && <p>{passed?'判断正确':'再试一次'} · {question.choices[pick][1]}</p>}</div>
        {passed && <button onClick={()=>{
          if (step===2) complete()
          setStep(step+1)
          setPick(undefined)
        }}>{step===2?'查看复盘':'下一步'}</button>}
      </> : <div className="wm-review">
        <h2>排查复盘</h2>
        <p>{summary}</p>
        {item.sectionLinks.map(id=><a key={id} href={'#/'+id.split('-')[0]+'?section='+id}>教材 §{id.slice(2).replace('-s','.')}</a>)}
        <a href={'#/studio?lab='+item.studioLab}>对照实验室 →</a>
        <button onClick={copySummary}>复制排查纪要</button> <span role="status">{copy}</span>
        {copy==='请手动复制' && <textarea readOnly aria-label="排查纪要" rows={8} value={summary} onFocus={e=>e.target.select()}/>}
      </div>}
      <button className="wm-reset" onClick={restart}>重新分析</button>
    </article>
  </div>
}

function Scatter({points,selected,xLabel,yLabel}: {
  points:{x:number;y:number}[]; selected:number; xLabel:string; yLabel:string
}) {
  const xs=points.map(p=>p.x), ys=points.map(p=>p.y)
  const left=Math.min(...xs), right=Math.max(...xs), bottom=Math.min(...ys), top=Math.max(...ys)
  return <svg viewBox="0 0 260 210" role="img" aria-label={xLabel+' 与 '+yLabel+' 散点图'} fill="currentColor" fontSize="11">
    <text x="8" y="15">↑ {yLabel}</text>
    <path d="M50 25V164H250" stroke="currentColor" fill="none"/>
    <text x="46" y="38" textAnchor="end">{top}</text><text x="46" y="158" textAnchor="end">{bottom}</text>
    <text x="60" y="180" textAnchor="middle">{left}</text><text x="235" y="180" textAnchor="middle">{right}</text>
    <text x="145" y="202" textAnchor="middle">{xLabel} →</text>
    {points.map((p,i)=><circle key={i} cx={60+175*(p.x-left)/(right-left||1)} cy={154-120*(p.y-bottom)/(top-bottom||1)}
      r={i===selected?5:3} stroke={i===selected?'currentColor':'none'} fill="var(--accent)" fillOpacity=".55"/>)}
  </svg>
}
