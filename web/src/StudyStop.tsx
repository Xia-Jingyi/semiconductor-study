import { useState } from 'react'
import { stops } from './study-stops'

function Drawing({ id, x }: { id: string, x: number }) {
  const curve = (fn: (u:number) => number) => Array.from({length:101}, (_,i) => (32+2.5*i)+','+(127-90*fn(i/100))).join(' ')
  const logistic = (u:number) => 1 / (1 + Math.exp(14 * (u - .5)))
  const angle = x * Math.PI / 180
  switch (id) {
    case 'ch05-s8': return <>
      <rect x="60" y="34" width="180" height="90" fill="none" stroke="#93c5fd" strokeDasharray="5 3" />
      <rect x="74" y="34" width="180" height="90" fill="none" stroke="#fdba74" strokeWidth="2" />
      {Array.from({length:x}, (_, i) => <circle key={i} cx={74+180*((i*.618034+.3)%1)} cy={34+90*((i*.754878+.2)%1)} r="1.4" fill="#fdba74" />)}
      <text x="160" y="19">固定右移 · 点数示意</text>
      <text x="160" y="147">均值 ± 标准差 ≈ {Math.round(x-Math.sqrt(x))} 至 {Math.round(x+Math.sqrt(x))}</text>
    </>
    case 'ch06-s6': return <>
      <path d="M32 24V127H296" fill="none" stroke="#cbd5e1"/>
      <text x="24" y="17">C</text><text x="298" y="144">V</text>
      <polyline points={curve(logistic)} stroke="#93c5fd" strokeDasharray="5 3" fill="none" strokeWidth="2"/>
      <polyline points={curve(u=>logistic(u+x/200))} stroke="#fdba74" fill="none" strokeWidth="3"/>
      <text x="171" y="19">虚线为初始高频曲线</text>
      <text x="160" y="147">p 型衬底 · 电压跨度 2 V</text>
    </>
    case 'ch07-s6': return <>
      <text x="160" y="23">两条路径对相对扩散系数的贡献</text>
      <rect x="32" y="56" width={2.56*x} height="32" fill="#93c5fd"/>
      <rect x={32+2.56*x} y="56" width={.16*(100-x)} height="32" fill="#fdba74"/>
      <path d="M96 37V100" stroke="white" strokeDasharray="4 2"/>
      <text x="96" y="115">平衡值 1</text>
      <text x="160" y="141">蓝 · 间隙　橙 · 空位</text>
    </>
    case 'ch08-s6': return <>
      <path d="M32 26V127H290" fill="none" stroke="#cbd5e1"/>
      <polyline points={curve(u=>Math.exp(-5*u))} fill="none" stroke="#93c5fd" strokeWidth="3"/>
      <polyline points={curve(u=>1-Math.exp(-5*u))} fill="none" stroke="#fdba74" strokeWidth="3"/>
      <path d={'M'+(32+x/2)+' 28v99'} stroke="white" strokeDasharray="4 3"/>
      <text x="160" y="18">蓝 · 瞬时剩余　橙 · 累计占比</text>
      <text x="160" y="146">时间 / 缺陷寿命　0 → 5</text>
    </>
    case 'ch09-s3': return <>
      <path d="M25 124H292 M108 18V124" stroke="#cbd5e1" strokeDasharray="4 3" fill="none"/>
      <text x="70" y="30">法线</text>
      <path d={'M108 124v'+(-92*Math.cos(angle))+'h'+92*Math.sin(angle)} stroke="#93c5fd" fill="none" strokeWidth="3"/>
      <g transform={'rotate('+x+' 108 124)'} fill="#fdba74">
        <path d="M106 32H110V110H115L108 124L101 110H106Z"/>
      </g>
      <text x="231" y="46">入射角 {x}°</text>
      <text x="160" y="145">橙色箭头指向表面</text>
    </>
    default: return <>
      <rect x="30" y="32" width="260" height="94" fill="#475569"/>
      <rect x="60" y="32" width="200" height="94" fill="#93c5fd"/>
      <rect x={60+10*x} y="32" width={200-20*x} height="94" fill="#fdba74"/>
      <text x="160" y="21">固定槽宽 20 nm</text>
      <text x="160" y="84" fill="#172033">Cu</text>
      <text x="160" y="146">蓝 · 阻挡层　橙 · 铜芯</text>
    </>
  }
}

export default function StudyStop({ id }: { id:string }) {
  const stop = stops[id]
  const [value,setValue] = useState(stop.start)
  return <>
    <section className="study-stop" aria-label={stop.prompt}>
      <h4>读图实验</h4>
      <p>{stop.prompt}</p>
      <svg viewBox="0 0 320 156" fill="white" fontSize="12" textAnchor="middle" role="img" aria-label={stop.result(value)}>
        <Drawing id={id} x={value}/>
      </svg>
      <label>{stop.control}　{value}{stop.unit}
        <input type="range" min={stop.min} max={stop.max} value={value} onChange={e=>setValue(e.target.valueAsNumber)} />
      </label>
      <output>{stop.result(value)}</output>
      <button className="quiet" onClick={()=>setValue(stop.start)}>恢复初值</button>
    </section>
    <h3 tabIndex={-1} className="topic" id={id+'-part2'}>下篇 · {stop.second}</h3>
  </>
}
