// All identifiers, routes and readings are synthetic. No fab inputs.
const stations = {
  刻蚀: ['ETCH-02 / Ch-A', 'ETCH-02 / Ch-B'],
  抛光: ['CMP-01 / Head-3', 'CMP-01 / Head-4'],
  清洗: ['WET-03 / Robot-Arm-1', 'WET-03 / Robot-Arm-2'],
  光刻: ['LITHO-01 / Reticle-M1-RevB', 'LITHO-01 / Reticle-M1-RevA'],
  注入: ['IMP-02 / Beam-Angle', 'IMP-02 / Beam-Ref'],
  沉积: ['CVD-04 / Ch-D', 'CVD-04 / Ch-C'],
  电镀: ['PLATE-01 / Cell-1', 'PLATE-01 / Cell-2'],
  退火: ['RTA-01 / Zone-1', 'RTA-01 / Zone-2'],
}
type Station = keyof typeof stations
type Choice = [text: string, feedback: string]
type Scenario = {
  id: string; title: string; shape: Choice; route: Station[]; target: string
  inline: string; control: string; wat: string; scale: [number, number, number, number]
  signal: (x: number, y: number, r: number) => number
  exclude: string; pending: string; split: Choice; trap: Choice; alternatives: Choice[]
  sectionLinks: string[]; studioLab: string
}

export const waferCases: Scenario[] = [
  {
    id:'edge-ring-etch', title:'M1 线阻偏高', shape:['外缘连续环带','Edge-Ring · 高阻沿整圈外缘集中，内区平稳。'],
    route:['抛光','刻蚀','电镀','清洗'], target:'ETCH-02 / Ch-B',
    inline:'Trench Depth (nm)', control:'CMP 去除量 (nm)', wat:'M1 Rs (mΩ/□)', scale:[220,-45,85,24],
    signal:(_,__,r)=>r>=4 ? r/5 : r/25,
    exclude:'CMP 单独主导（去除量无同步趋势，抛光头未富集）', pending:'边缘等离子体与夹持环状态',
    split:['固定抛光，跨腔比槽深','同批配对分刻蚀腔，固定 CMP，径向复测槽深和 Rs，检查浅槽是否对应高阻。'],
    trap:['只换抛光头比去除量','槽深在抛光前已分化，单换抛光头漏掉上游变量。'],
    alternatives:[['同步换腔并调整抛光压力','两因素一起改，无法归因。'],['仅抽中心点测刻蚀槽深','会漏掉边缘异常。']],
    sectionLinks:['ch09-s2','ch11-s3'], studioLab:'etch',
  },
  {
    id:'center-donut-cmp', title:'M2 线阻偏高', shape:['中心及内圈聚集','Center / Donut · 中心偏高，周围内环最强，外缘恢复。'],
    route:['刻蚀','电镀','抛光','清洗'], target:'CMP-01 / Head-3',
    inline:'Post-CMP 厚度 (nm)', control:'曝光焦距偏移 (nm)', wat:'M2 Rs (mΩ/□)', scale:[260,-64,72,25],
    signal:(_,__,r)=>r<=2.5 ? .74+.26*Math.sin(r*.8) : .1,
    exclude:'单一刻蚀腔异常', pending:'图形密度与抛光头压力分布耦合',
    split:['同版换头比残厚与线阻','同版同来料配对分抛光头，按图形密度分层，复测中心凹陷、残厚和 Rs。'],
    trap:['先调曝光焦距再看线阻','焦距与线阻缺少同步变化，也未控制抛光头。'],
    alternatives:[['只按电镀槽比较中心线阻','没有分开抛光头影响。'],['跨版比对不同头的残厚','图形密度与抛光头混杂。']],
    sectionLinks:['ch09-s6','ch11-s3'], studioLab:'cmp',
  },
  {
    id:'scratch-handler', title:'跨 die 开路', shape:['窄弧跨格连片','Scratch · 缺陷与开路沿一条弧线跨过相邻 die。'],
    route:['清洗','抛光','刻蚀','电镀'], target:'WET-03 / Robot-Arm-2',
    inline:'Defect Map 缺陷数', control:'抛光去除量 (nm)', wat:'Open 开路数', scale:[0,9,0,6],
    signal:(x,y)=>Math.abs(y-(x*x/4-2))<=.55 ? 1-.07*Math.abs(x) : 0,
    exclude:'全片刻蚀配方整体漂移', pending:'机械臂接触或夹带颗粒造成划伤',
    split:['固定配方，换臂查划痕','保持配方，配对分传片臂，对齐传片前后 Defect Map 与 WAT Open，检查接触轨迹。'],
    trap:['调整湿洗时间压低开路','弧形轨迹指向传片动作，改配方会混入新变量。'],
    alternatives:[['只在传片后抽查缺陷数','缺少传片前的同点对照。'],['更换机械臂并缩短清洗','两个变量一起改变，无法单独验证传片。']],
    sectionLinks:['ch11-s4','ch11-s1'], studioLab:'wire',
  },
  {
    id:'repeater-litho', title:'M1 局部失效', shape:['等间距阵列热点','Reticle Repeater · 每个 3×3 Shot 的中心坐标重复异常。'],
    route:['刻蚀','光刻','电镀','清洗'], target:'LITHO-01 / Reticle-M1-RevB',
    inline:'显影后 CD (nm)', control:'电镀厚度 (nm)', wat:'M1 Rs (mΩ/□)', scale:[100,-28,83,30],
    signal:(x,y)=>x%3===0 && y%3===0 ? 1 : 0,
    exclude:'单个刻蚀或电镀腔室主导', pending:'掩模版热点与曝光窗口交互',
    split:['换版对齐场内坐标复测','分掩模版版本，保持曝光条件，按 Shot 相对坐标叠图，核对显影后热点是否跟版。'],
    trap:['切换电镀槽后比全片均值','均值掩盖场内重复，电镀也晚于显影。'],
    alternatives:[['只叠加晶圆绝对坐标','需要按曝光场原点对齐才能判断场内复现。'],['换版同时扩大曝光窗口','曝光条件与版次混杂。']],
    sectionLinks:['ch05-s2','ch05-s6'], studioLab:'litho',
  },
  {
    id:'radial-implant', title:'阈值电压漂移', shape:['沿半径逐级渐变','Radial Gradient · 从中心到外缘 Vt 逐级升高，内区也有梯度。'],
    route:['退火','光刻','注入','清洗'], target:'IMP-02 / Beam-Angle',
    inline:'注入剂量偏差 (%)', control:'显影后 CD (nm)', wat:'Vt (mV)', scale:[-2,4,480,72],
    signal:(_,__,r)=>r/5,
    exclude:'仅由光刻 CD 漂移解释', pending:'束流角偏斜与退火边缘温区叠加',
    split:['束角与温区做配对交叉','同批配对做束角 × 退火边缘温区双因素 Split，比较各组径向 Vt 斜率及交互。'],
    trap:['同步改束角和退火温区','两项同时变化且缺少交叉组，无法拆分贡献。'],
    alternatives:[['固定束角仅比较退火均值','均值丢失径向信息，也看不到交互。'],['按注入机合并不同温区','会隐藏退火贡献。']],
    sectionLinks:['ch08-s3','ch08-s5'], studioLab:'implant',
  },
  {
    id:'half-wafer-cvd', title:'Via 阻高与空洞', shape:['单侧半片偏移','Half-Wafer · 沿直径两侧出现明显阶跃。'],
    route:['沉积','刻蚀','抛光','清洗'], target:'CVD-04 / Ch-C',
    inline:'孔底膜厚 (nm)', control:'刻蚀深度 (nm)', wat:'Via Rc (Ω)', scale:[45,-19,12,9],
    signal:x=>x>0 ? .75+.05*x : .1,
    exclude:'单一刻蚀腔造成的深度差', pending:'喷淋头不均或放片偏心导致局部覆盖不足',
    split:['旋片换腔比膜厚与孔阻','跨腔配对并交叉旋转放片方向，按设备与 Notch 坐标比膜厚、空洞截面和 Rc。'],
    trap:['仅加深通孔后复测孔阻','深度无对应趋势，无法区分设备方向和晶圆方向。'],
    alternatives:[['不旋片仅比两侧截面','无法判断半片特征是否跟随设备坐标。'],['同方向换腔只比平均膜厚','全片均值可能掩盖两侧差异。']],
    sectionLinks:['ch10-s6','ch11-s2'], studioLab:'film',
  },
]

export const waferCase = (id?: string | null) => waferCases.find(c=>c.id===id) ?? waferCases[0]

export function generateWaferDies(caseId: string) {
  const item = waferCase(caseId)
  const [base,delta,w,gain] = item.scale
  const round = (n:number) => +n.toFixed(item.studioLab==='wire' ? 0 : 2) || 0
  const dies = []
  for (let row=0; row<11; row++) for (let col=0; col<11; col++) {
    const x=col-5, y=row-5, r=Math.hypot(x,y)
    if (r>5) continue
    const signal=item.signal(x,y,r)
    const inlineVal=round(base+delta*(signal+.04*Math.sin(17*x+9*y)))
    const watVal=round(w+gain*(signal+(item.studioLab==='implant' ? 0 : .04*Math.cos(13*x+5*y))))
    const controlVal=+(100+8*Math.sin(7*row+11*col)).toFixed(2)
    dies.push({row,col,inlineVal,watVal,controlVal,fail:watVal>=w+.65*gain,notch:y===5})
  }
  return dies
}

// Six flagged wafers. Balance each unrelated station within flagged and normal strata.
export function commonalityStats(caseId:string) {
  const {route,target}=waferCase(caseId)
  const lot=Array.from({length:24},(_,i)=>({
    abnormal:i<6,
    path:route.map((station,j)=>{
      const pair=stations[station]
      const side=pair.indexOf(target)
      if (side>=0) return pair[i<5 || i===8 ? side : 1-side]
      return pair[([0,1,3,2,4,5][(i+j)%6] + Math.floor(i/6)*(j+1))%2]
    }),
  }))
  return route.map((station,j)=>({station, chambers:stations[station].map(name=>{
    const group=lot.filter(w=>w.path[j]===name)
    const abnormal=group.filter(w=>w.abnormal).length
    return {name, abnormal,total:group.length,rate:abnormal/group.length}
  })}))
}

export function pearsonCorrelation(points: {x:number;y:number}[]) {
  if (!points.length) return 0
  const mx=points.reduce((s,p)=>s+p.x,0)/points.length
  const my=points.reduce((s,p)=>s+p.y,0)/points.length
  let xx=0, yy=0, xy=0
  for (const {x,y} of points) {
    xx+=(x-mx)**2
    yy+=(y-my)**2
    xy+=(x-mx)*(y-my)
  }
  if (!xx || !yy) return 0
  const r=xy/Math.sqrt(xx*yy)
  return Number.isFinite(r) ? Math.max(-1,Math.min(1,r)) : 0
}

export function waferStepOrder(caseId:string,stepIndex:number,count:number) {
  let seed=stepIndex+102
  for (const c of caseId) seed=Math.imul(seed^c.charCodeAt(0),16777619)
  const order=Array.from({length:count},(_,i)=>i)
  for (let i=count-1;i>0;i--) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=Math.floor(seed/2**32*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
  }
  return order
}

export function waferSteps(item:Scenario) {
  const i=waferCases.findIndex(c=>c.id===item.id)
  const others=[1,2,3].map(k=>waferCases[(i+k)%waferCases.length])
  const groups=commonalityStats(item.id)
  const candidates=groups.map(({chambers},j)=>chambers.find(c=>c.name===item.target) ?? chambers[(i+j)%2])
  return [
    {prompt:'哪个空间指纹最符合 WAT 图？', choices:[item.shape,...others.map((c):Choice=>[c.shape[0], '该模式应有以下特征，与本图不符。'+c.shape[1].split(' · ')[1]])],correct:0},
    {prompt:'按异常片占比，优先追查哪条路径？', choices:candidates.map((c,j):Choice=>[groups[j].station+' · '+c.name,
      c.name===item.target ? '异常片占比明显高于批次基线，需分组验证。' : '该组仅 '+c.abnormal+'/'+c.total+'，未超过批次基线。']),
      correct:candidates.findIndex(c=>c.name===item.target)},
    {prompt:'哪项 Split 最能验证当前假设？',choices:[item.split,item.trap,...item.alternatives],correct:0},
  ]
}

export function formatWaferSummary(item:Scenario) {
  const dies=generateWaferDies(item.id)
  const r=(key:'inlineVal'|'controlVal')=>pearsonCorrelation(dies.map(d=>({x:d[key],y:d.watVal}))).toFixed(3)
  const c=commonalityStats(item.id).flatMap(g=>g.chambers).find(c=>c.name===item.target)!
  return ['教学合成数据 · '+item.title,'空间指纹｜'+item.shape[1],
    '共因候选｜'+item.target+'（异常 '+c.abnormal+'/'+c.total+'，批次 6/24）',
    'Inline ↔ WAT｜'+item.wat+' 与 '+item.inline+' r = '+r('inlineVal')+'，与 '+item.control+' r = '+r('controlVal')+'。相关不等于因果。',
    '可排除（本案主因）｜'+item.exclude,'不能排除｜'+item.pending,'下一步 Split 验证｜'+item.split[1]].join('\n')
}
