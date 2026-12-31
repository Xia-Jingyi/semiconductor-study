import type { materials } from './materials'

type Dial = [name: string, unit: string, min: number, max: number, step: number]
export type Pair = [number, number]
const schematic = {kind: 'schematic', note: '参数插值，非时间演化或实测剖面。'} as const
const model = {kind: 'model', note: '教学模型推算，非 TCAD 或产线窗口。'} as const

type Experiment = {
  id: string
  name: string
  section: string
  caseId: string
  chainId: string
  photo: {sectionId?: string; note: string}
  legend: (keyof typeof materials)[]
  prompt: string
  dials: [Dial, Dial]
  base: Pair
  fault: Pair
  model: (a:number, b:number) => Pair
  readings: [string, string]
  rule: string
  pass: (x:number,y:number) => boolean
  hint: string
  math: string
}

// All limits and calibration constants are synthetic teaching examples.
const models: Experiment[] = [
  {
    id:'litho', caseId:'wat', chainId:'feol-integration-chain', name:'光刻', section:'ch05-s3', legend:['light','resist','si'],
    photo:{sectionId:'ch05-s2', note:'i 线步进机外观参考。上方实验使用 193 nm 光波长做模型推算。'},
    prompt:'收小光锥能容忍更多离焦，但还能分清相邻线条吗？',
    dials:[['数值孔径 NA','',0.65,1.35,0.05],['离焦量','nm',0,140,5]],
    base:[1,40], fault:[1.3,85],
    model:(na,z)=>[0.35*193/na,0.5*193/na**2-z],
    readings:['分辨下限 · nm','剩余焦深裕量 · nm'],
    rule:'分辨下限 ≤ 80 nm，焦深裕量 ≥ 0 nm',
    pass:(r,m)=>r<=80 && m>=0,
    hint:'先把离焦降到 40 nm，再逐步减小 NA，找出仍能分开 80 nm 线条的最小滑块档位。',
    math:'R = 0.35λ / NA，裕量 = 0.5λ / NA² − |离焦量|。固定 λ = 193 nm，NA 超过 1 时假设采用浸没系统。胶图形仅示意通过或失分辨的两种情形，不能据此量取线宽。',
  },
  {
    id:'oxide', caseId:'device', chainId:'feol-integration-chain', name:'热氧化', section:'ch06-s3', legend:['dielectric','si'],
    photo:{note:'本实验暂无热氧化授权实拍。'},
    prompt:'氧化层增厚时，原来的硅表面去了哪里？',
    dials:[['氧化时间','min',10,180,5],['抛物线常数 B','μm²/h',0.02,0.08,0.005]],
    base:[60,0.04], fault:[130,0.06],
    model:(t,b)=>{
      const x=1000*(Math.sqrt(0.01+b*t/60)-0.1)
      return [x,x/2.2]
    },
    readings:['氧化层 · nm','耗硅 · nm'],
    rule:'氧化层 100–150 nm',
    pass:x=>x>=100 && x<=150,
    hint:'追踪原表面虚线。长出的氧化层一部分在虚线上方，一部分占据原先的硅。',
    math:'平面 Deal–Grove 模型 x² + Ax = Bt，A = 0.20 μm，初始厚度取零。体积比取 2.2。单独调 B 只做灵敏度分析，忽略薄氧初期偏差和应力。',
  },
  {
    id:'diffusion', caseId:'doe', chainId:'feol-integration-chain', name:'扩散', section:'ch07-s3', legend:['doped','si'],
    photo:{note:'本实验暂无扩散浓度剖面的授权图像。'},
    prompt:'总剂量不变，推进时间翻倍，峰值和结深会怎样变化？',
    dials:[['推进时间','min',10,120,5],['扩散系数 D','×10⁻¹³ cm²/s',0.5,3,0.1]],
    base:[40,1.5], fault:[100,2.5],
    model:(t,d)=>{
      const dt=d*1e-13*t*60
      const peak=1e13/Math.sqrt(Math.PI*dt)
      return [peak/1e17,2e4*Math.sqrt(dt*Math.log(peak/1e15))]
    },
    readings:['峰值 · 10¹⁷ cm⁻³','结深 · μm'],
    rule:'结深 0.7–1.1 μm',
    pass:(_,j)=>j>=0.7 && j<=1.1,
    hint:'把时间减半，D 加倍。若两次 Dt 相同，理想模型中的剖面就会重合。',
    math:'有限源半高斯 C(x) = Q exp(−x²/4Dt) / √(πDt)，Q = 10¹³ cm⁻²。与背景浓度 10¹⁵ cm⁻³ 相交处为结深。假设半无限硅、无表面损失、扩散系数恒定。',
  },
  {
    id:'implant', caseId:'wat', chainId:'feol-integration-chain', name:'离子注入', section:'ch08-s3', legend:['doped','si'],
    photo:{note:'本实验暂无离子注入浓度剖面的授权图像。'},
    prompt:'提高能量把峰推深，剂量相同时峰值还会保持不变吗？',
    dials:[['注入能量','keV',20,80,5],['面剂量','×10¹³ cm⁻²',1,5,0.5]],
    base:[40,2], fault:[75,1],
    model:(e,q)=>[2*e,q*1e13/(Math.sqrt(2*Math.PI)*0.4*e*1e-7)/1e18],
    readings:['投影射程 · nm','峰值 · 10¹⁸ cm⁻³'],
    rule:'射程 65–95 nm，峰值 ≥ 3 × 10¹⁸ cm⁻³',
    pass:(r,c)=>r>=65 && r<=95 && c>=3,
    hint:'先调能量把峰位移到目标区，再用剂量调峰高。这里显示化学浓度，电激活需要另外验证。',
    math:'全空间高斯近似，峰值 = Q / (√(2π)σ)。假设 Rp = 2E nm、σ = 0.2Rp，E 取 keV 数值。这个假设只为演示，未指定真实离子种类，未计沟道尾和退火。',
  },
  {
    id:'etch', caseId:'via', chainId:'beol-yield-chain', name:'刻蚀', section:'ch09-s1', legend:['mask','dielectric','si'],
    photo:{sectionId:'ch09-s3', note:'硅干法深刻蚀形貌参考，与模型中的薄区、厚区数据独立。'},
    prompt:'不同位置膜厚不一，如何既清掉厚区又保护薄区下方的硅？',
    dials:[['相对薄区的过刻','%',0,50,5],['膜对硅选择比','',5,40,1]],
    base:[20,20], fault:[35,7],
    model:(o,s)=>[Math.max(0,20-o),o/s],
    readings:['厚区残膜 · nm','薄区硅损失 · nm'],
    rule:'厚区残膜为零，薄区硅损失 ≤ 2 nm',
    pass:(h,l)=>h===0 && l<=2,
    hint:'左侧薄区先露硅，右侧厚区还剩 20 nm。选择比过低时，仅改变时间可能找不到窗口。',
    math:'同片两处初始膜厚分别为 100、120 nm。刻蚀量 = 100 nm × (1 + 过刻比例)，硅损失 = 薄区超出量 / 选择比。假设恒速、垂直刻蚀，硅损失在图中放大显示。',
  },
  {
    id:'film', caseId:'via', chainId:'beol-yield-chain', name:'沉积', section:'ch10-s5', legend:['metal','dielectric'],
    photo:{sectionId:'ch06-s7', note:'实拍呈现纳米线周围的介质叠层。孔口与底部厚度由上方填孔模型计算。'},
    prompt:'孔口先封闭时，孔底获得的膜厚够吗？',
    dials:[['顶部膜厚','nm',5,50,1],['底部覆盖率','%',10,100,5]],
    base:[25,80], fault:[45,30],
    model:(t,c)=>[Math.max(0,80-2*t),Math.min(40,t)*c/100],
    readings:['孔口余宽 · nm','孔底膜厚 · nm'],
    rule:'孔口余宽 ≥ 10 nm，孔底膜厚 ≥ 15 nm',
    pass:(w,b)=>w>=10 && b>=15,
    hint:'先提高底部覆盖率，再降低顶部膜厚。观察孔口闭合后孔底膜厚是否还会增加。',
    math:'初始孔宽 80 nm。假设顶部每增厚 1 nm，孔口两侧各向内推进 1 nm，封口后停止向孔底输运。仅作几何估算，侧壁轮廓示意。',
  },
  {
    id:'cmp', caseId:'beol', chainId:'beol-yield-chain', name:'CMP', section:'ch09-s6', legend:['metal','dielectric'],
    photo:{note:'本实验暂无 CMP 凹陷截面的授权实拍。'},
    prompt:'继续抛光能清掉残铜，也可能让宽线中心下陷。何时停？',
    dials:[['抛光时间','s',30,90,1],['清场后中心相对去除率','nm/s',0.5,3,0.1]],
    base:[55,1], fault:[75,2],
    model:(t,r)=>[Math.max(0,100-2*t),Math.max(0,t-50)*r],
    readings:['场区残铜 · nm','中心凹陷 · nm'],
    rule:'场区残铜为零，中心凹陷 ≤ 10 nm',
    pass:(c,d)=>c===0 && d<=10,
    hint:'先找到场区铜刚清除的时刻，再尝试额外抛光 5 秒，观察中心凹陷如何随相对去除率变化。',
    math:'初始过填铜 100 nm，以 2 nm/s 清场。清场后 Dishing = (时间 − 50 s) × 铜中心相对介质的去除率。忽略晶圆内差异、局部密度和整体侵蚀。',
  },
  {
    id:'wire', caseId:'reliability', chainId:'beol-yield-chain', name:'互连', section:'ch11-s1', legend:['metal','dielectric','plug'],
    photo:{sectionId:'ch01-s1', note:'裸片顶视图用于观察互连纹理。上方铜线截面与电阻为教学图示和推算。'},
    prompt:'槽宽收窄时，固定厚度的衬层会额外吃掉多少导电截面？',
    dials:[['槽宽','nm',16,60,2],['衬层厚度','nm',1,6,0.5]],
    base:[40,2], fault:[20,4],
    model:(w,t)=>{
      const area=(w-2*t)*(40-t)
      return [area,20000/area]
    },
    readings:['铜截面 · nm²','单线电阻 · Ω'],
    rule:'单线电阻 ≤ 20 Ω',
    pass:(_,r)=>r<=20,
    hint:'铜的有效宽度要减去两侧的衬层，厚度只扣底部。减薄衬层还需独立验证阻挡性能。',
    math:'截面积 S = (宽 − 2t)(40 − t)，R = ρL/S。固定槽高 40 nm，线长 1 μm，ρ 取 2 × 10⁻⁸ Ω·m。忽略衬层导电及窄线散射，电阻仅为示例。',
  },
]

export const experiments = models.map(lab => ({
  ...lab,
  visuals: {schematic, model, graphic: lab.legend.includes('doped') ? 'model' : 'schematic'},
}))

export function windowGrid(lab: Experiment, steps = 20) {
  if (!Number.isInteger(steps) || steps < 1) throw new RangeError('采样步数必须为正整数')
  const [[,,aMin,aMax],[,,bMin,bMax]] = lab.dials
  const cells = Array.from({length: steps * steps}, (_, i) => {
    const a = aMin + (i % steps + .5) / steps * (aMax - aMin)
    const b = bMin + (Math.floor(i / steps) + .5) / steps * (bMax - bMin)
    return {a, b, pass: lab.pass(...lab.model(a,b))}
  })
  return {cells, steps, passRatio: cells.filter(c => c.pass).length / cells.length}
}

export function splitDelta(lab: Experiment, a: number, b: number) {
  const ref = lab.model(...lab.base)
  return lab.model(a,b).map((value,i) => {
    const delta = value - ref[i]
    return {value, delta, absolute: Math.abs(delta), percent: ref[i] === 0 ? null : delta / ref[i] * 100}
  })
}
