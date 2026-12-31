import { materials } from './materials'
const { si, dielectric, metal, gate, doped, accent, defect, white } = materials
const dark = materials.dark
const rect = (x:number,y:number,w:number,h:number,fill:string) => <rect x={x} y={y} width={w} height={h} fill={fill}/>
const txt = (x:number,y:number,value:string,fill:string=white) => <text x={x} y={y} fill={fill} textAnchor="middle" fontSize="13">{value}</text>
const path = (d:string,stroke:string=white,dash?:string) => <path d={d} stroke={stroke} strokeWidth="2" strokeDasharray={dash} fill="none"/>
const dots = (xs:number[], ys:number[], r:number, fill:string) => xs.flatMap(x => ys.map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill}/>))

type MaterialKey = keyof typeof materials
type LegendSpec = { keys: MaterialKey[]; labels?: Partial<Record<MaterialKey, string>> }
export const expansionLegends: Record<string, LegendSpec | LegendSpec[]> = {
  'ch06-s6': { keys: ['gate', 'dielectric', 'si'], labels: { gate: '栅', dielectric: 'SiO₂', si: 'Si' } },
  'ch08-s3': { keys: ['si', 'dielectric'], labels: { si: '硅衬底', dielectric: '掩模' } },
  'ch09-s6': { keys: ['metal', 'dielectric'], labels: { metal: '铜线', dielectric: '介质' } },
  'ch10-s5': { keys: ['si', 'dielectric', 'metal'], labels: { si: '沟槽', dielectric: '介质层', metal: '沉积膜' } },
  'ch11-s5': { keys: ['si', 'dielectric', 'accent', 'metal'], labels: { si: '沟槽', dielectric: '介质', accent: '种子层', metal: '电镀铜' } },
  'ch11-s6': [
    { keys: ['si', 'metal'], labels: { si: '衬底', metal: '铜线' } },
    { keys: ['si', 'metal', 'defect'], labels: { si: '衬底', metal: '铜线', defect: '空洞' } },
  ],
  'ch06-s1': [
    { keys: ['si', 'dielectric'], labels: { si: 'Si 衬底', dielectric: 'SiO₂ 氧化层' } },
    { keys: ['si', 'dielectric'], labels: { si: 'Ge 衬底', dielectric: 'GeO₂' } },
    { keys: ['si', 'dielectric'], labels: { si: 'GaAs 衬底', dielectric: '混合氧化物' } },
  ],
  'ch06-s4': [
    { keys: ['si', 'dielectric'], labels: { si: 'Si (100) 衬底', dielectric: '氧层' } },
    { keys: ['si', 'dielectric'], labels: { si: 'Si (100) 衬底', dielectric: '侧壁 / 底面氧层' } },
    { keys: ['si', 'doped', 'dielectric'], labels: { si: 'Si (100) 衬底', doped: 'N⁺ 重掺区', dielectric: '氧层' } },
    { keys: ['si', 'dielectric'], labels: { si: 'Si (100) 衬底', dielectric: '氧层' } },
  ],
  'ch07-s1': [
    { keys: ['si', 'doped', 'gate', 'dielectric'], labels: { si: '硅衬底', doped: '源漏延伸区', gate: '栅', dielectric: '栅氧' } },
    { keys: ['si', 'doped', 'gate', 'dielectric'], labels: { si: '硅衬底', doped: '源漏区', gate: '栅', dielectric: '栅氧' } },
    { keys: ['si', 'doped', 'gate', 'dielectric'], labels: { si: '硅衬底', doped: '源漏区', gate: '栅', dielectric: '栅氧' } },
  ],
  'ch10-s1': [
    { keys: ['si', 'dielectric'], labels: { si: '硅衬底', dielectric: '沉积膜' } },
    { keys: ['si', 'dielectric'], labels: { si: '硅衬底', dielectric: '沉积膜' } },
    { keys: ['si', 'dielectric', 'defect'], labels: { si: '硅衬底', dielectric: '沉积膜', defect: '空洞' } },
    { keys: ['si', 'dielectric'], labels: { si: '硅衬底', dielectric: '填充膜' } },
  ],
  'ch10-s3': [
    { keys: ['si', 'doped'], labels: { si: '硅衬底', doped: '同质外延层' } },
    { keys: ['si', 'doped'], labels: { si: '硅衬底', doped: 'SiGe 外延层' } },
    { keys: ['si', 'doped'], labels: { si: '硅衬底', doped: '松弛外延层' } },
  ],
  'ch11-s4': [
    { keys: ['dielectric', 'metal', 'accent'], labels: { dielectric: '致密 SiO₂', metal: '铜 Cu', accent: '盖层' } },
    { keys: ['dielectric', 'metal', 'accent'], labels: { dielectric: '多孔 ULK', metal: '铜 Cu', accent: '盖层' } },
    { keys: ['dielectric', 'metal', 'accent', 'defect'], labels: { dielectric: '多孔 ULK', metal: '铜 Cu', accent: '盖层', defect: '吸湿孔隙' } },
  ],
}

export function ExpansionDiagram({id, step, caption, quiz}:{quiz?:boolean; id:string; step:number; caption:string}) {
  const svg = {display:'block',width:'100%',height:'auto',background:dark,borderRadius:8}
  let drawing
  switch(id) {
    case 'ch06-s6': drawing = <>
      {rect(26,27,308,23,gate)}{rect(26,50,308,84,dielectric)}{rect(26,134,308,31,si)}
      {txt(180,43,'栅', dark)}{txt(58,68,'SiO₂', dark)}{txt(50,154,'Si')}
      {path('M26 134 H334')}
      {txt(69,120,'＋ Qf', dark)}{txt(154,92,'± Qot', dark)}
      {txt(254,step===1?118:76,'＋ Qm', dark)}
      {step===1 && path('M286 80 V114 l-4 -6 M286 114 l4 -6', dark,'4 2')}
      {[117,170,213].slice(0,step===2?1:3).map(x=><circle key={x} cx={x} cy="134" r="5" fill={defect} stroke={dark}/>)}
      {txt(167,156,'● Qit：Si / SiO₂ 界面',defect)}
    </>; break
    case 'ch07-s2': {
      const steep='M57 44 C106 44 143 64 172 102 C200 140 237 151 312 152'
      const shallow='M57 75 C106 86 142 94 172 102 C206 111 243 122 312 130'
      const flat='M57 102 H312'
      drawing = <>
        {path('M47 33 V156 H324')}{txt(61,16,'浓度 C(x)')}{txt(316,183,'入硅深度 x')}
        {path('M172 40 V156',white,'4 4')}{txt(172,178,'x₀')}
        {path(step===0?steep:step===1?shallow:flat,accent)}
        {path(step===1?steep:shallow,defect,'7 3')}
        {txt(62,step===0?36:step===1?67:95,'A',accent)}
        {txt(88,step===1?36:68,'B',defect)}
        <circle cx="172" cy="102" r="5" fill={white}/>
        {path('M198 30 H310 l-8 -5 M310 30 l-8 5')}
        {txt(256,21,step===2?'B 净通量':'净通量方向：A、B')}
      </>
      break
    }
    case 'ch08-s3': {
      const points = step ? [[139,92],[144,119],[172,95],[185,122],[211,103],[230,125],[121,114],[206,81]] : [[164,94],[179,112],[197,97],[217,123],[246,105]]
      drawing = <>
        {rect(27,61,306,108,si)}{rect(27,35,129,26,dielectric)}{rect(278,35,55,26,dielectric)}
        {txt(91,53,'掩模', dark)}{txt(221,25,'开口：离子自上进入')}
        {step ? path('M176 36 V77 Q156 97 139 92 M200 35 V76 Q175 102 144 119',accent) : path('M164 36 V94 M179 42 V112 M197 38 V97',accent)}
        {path('M156 61 V168',white,'4 4')}{txt(91,153,'掩模下的硅')}
        {points.map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill={defect}/>)}
        {txt(254,153,'● 离子停留位置',defect)}
      </>
      break
    }
    case 'ch08-s4': {
      const division = step ? 67 : 193
      drawing = <>
        {txt(180,46,'同一图例：该段离子损失的能量')}
        {rect(28,70,division,51,dielectric)}{rect(28+division,70,304-division,51,metal)}
        {txt(28+division/2,99,'核', dark)}{txt((360+division)/2,99,'电子', dark)}
        {txt(96,151,'原子核反冲',dielectric)}{txt(265,151,'电子激发／电离',metal)}
        {txt(180,174,'示意占比，不是阻止本领或缺陷密度量测值')}
      </>
      break
    }
    case 'ch09-s6': {
      const arrayTop = step === 2 ? 107 : 87
      const copperBottom = 147
      const copperWidth = 36
      const copperStarts = [105, 157, 209]
      const dielectricSpans = copperStarts.map((x, i) => [i === 0 ? 88 : copperStarts[i - 1] + copperWidth, x])
      dielectricSpans.push([copperStarts[copperStarts.length - 1] + copperWidth, 272])
      drawing = <>
        {rect(28,87,60,74,dielectric)}{rect(272,87,60,74,dielectric)}
        {rect(88,copperBottom,184,161-copperBottom,dielectric)}
        {dielectricSpans.map(([left, right]) => (
          <rect key={left} x={left} y={arrayTop} width={right-left} height={copperBottom-arrayTop} fill={dielectric}/>
        ))}
        {copperStarts.map(x => {
          const right = x + copperWidth
          const top = step === 1 ? `Q ${x + copperWidth / 2} 117 ${right} ${arrayTop}` : `H ${right}`
          return <path key={x} d={`M ${x} ${arrayTop} ${top} V ${copperBottom} H ${x} Z`} fill={metal}/>
        })}
        {path('M27 87 H333',white,'4 4')}{txt(58,73,'场区')}{txt(303,73,'场区')}{txt(180,58,'铜线阵列')}
        {step===1&&path('M123 89 V102',defect)}
        {step===2&&path('M260 89 V105',defect)}
        {!quiz && txt(180,181,step===1?'标线标记线内高度差':step===2?'标线标记阵列相对场区的下沉':'虚线是外侧场区高度')}
      </>
      break
    }
    case 'ch10-s5': drawing = <>
      {rect(24,56,312,104,dielectric)}{rect(120,56,120,83,si)}
      {rect(24,47,96,9,metal)}{rect(240,47,96,9,metal)}
      {rect(120,56,step?12:3,step?55:77,metal)}{rect(step?228:237,56,step?12:3,step?55:77,metal)}
      {rect(120,step?135:126,120,step?4:13,metal)}
      {step?path('M143 20 L178 52 m-12 -3 l12 3 l-3 -10 M214 19 L230 48 m-9 -4 l9 4 v-10',accent):path('M160 20 V70 l-5 -8 M160 70 l5 -8 M202 20 V70 l-5 -8 M202 70 l5 -8',accent)}
      {txt(69,39,'顶部参考')}{txt(87,122,'侧壁', dark)}{txt(180,154,'底部', dark)}
      {!quiz && txt(180,180,'比较相同槽形与顶部参考厚度')}
    </>; break
    case 'ch11-s5': drawing = <>
      {rect(24,66,312,99,dielectric)}{rect(121,66,118,78,si)}
      {path('M24 64 H119 V145 H241 V64 H335',accent)}
      {rect(25,step===2?56:61,94,step===2?8:3,metal)}{rect(241,step===2?56:61,94,step===2?8:3,metal)}
      {rect(121,[130,96,56][step],118,[14,48,88][step],metal)}
      {step===2&&<path d="M108 56 Q176 14 252 56 Z" fill={metal}/>}
      {step===2?txt(179,38,'局部凸起'):path('M181 113 V85 l-5 7 M181 85 l5 7')}
      {txt(54,50,'场区')}{txt(299,50,'场区')}{!quiz && txt(181,176,'青线：种子层 · 蓝色：电镀铜')}
    </>; break
    case 'ch11-s6': drawing = <>
      {rect(29,88,302,53,si)}{rect(40,102,280,23,metal)}
      {path('M80 38 H282 l-8 -5 M282 38 l-8 5',accent)}
      {txt(180,29,step?'电子及铜原子净输运（示意）':'电子漂移',accent)}
      {path('M282 69 H80 l8 -5 M80 69 l8 5',white)}
      {txt(180,60,'常规电流')}
      {step===1&&<><path d="M45 102 H80 Q78 120 57 123 H45 Z" fill={defect}/><path d="M286 102 Q304 75 319 102 Z" fill={metal}/>{!quiz && txt(66,97,'空洞',defect)}{!quiz && txt(297,96,'堆积')}</>}
      {txt(77,162,'阴极（−）')}{txt(287,162,'阳极（＋）')}
    </>; break
    case 'ch06-s1': drawing = <>
      {rect(26,112,308,50,si)}{txt(180,140,step===1?'Ge 衬底':'Si 衬底')}
      {step===0 && <>{rect(26,56,308,56,dielectric)}{txt(180,88,'SiO₂（无定形，致密）',dark)}{path('M26 112 H334',accent)}</>}
      {step===1 && <>{rect(26,56,64,56,dielectric)}{rect(130,56,60,56,dielectric)}{rect(240,56,94,56,dielectric)}
        {txt(160,88,'GeO₂',dark)}{path('M110 56 V112',white,'4 3')}{path('M215 56 V112',white,'4 3')}{path('M26 112 H334',defect)}</>}
      {step===2 && <>{rect(26,56,308,56,dielectric)}{dots([55,90,130,240,280,310],[70,100],3.5,defect)}
        {txt(180,88,'混合氧化物 + 陷阱',dark)}{path('M26 112 H334',defect)}</>}
      {txt(180,24,step===0?'氧化剂 O₂ / H₂O · 热氧化 800–1200°C':step===1?'湿法清洗：GeO₂ 溶于水':'GaAs：氧化层成分杂乱、陷阱多')}
      {txt(180,44,step===0?'κ≈3.9 · Eg≈9 eV · 界面 Dit 低':step===1?'变量：氧化层溶解度（不是迁移率）':'变量：界面态密度 Dit / 副产 CO↑',step===0?accent:defect)}
      {txt(180,180,step===0?'水中稳定、含氟液可刻蚀；可用作栅介质与掩蔽层':step===1?'绝缘层被溶掉 → 无法做 MOS 栅介质':'SiC 能长 SiO₂，但 Dit 高且副产 CO↑')}
    </>; break
    case 'ch06-s4': drawing = <>
      {txt(180,24,'变量：x_o（氧层厚度）、B/A、B、P')}
      {txt(180,44,step===0?'B/A=(B/A)₁₀₀ 基准 · B 不变':step===1?'侧壁 B/A 变大 → 氧层更厚，B 不变':step===2?'变量 V*/V*i↑ → B/A↑（B 不变）':'亨利定律 C*∝P → B∝P，B/A 亦升',step===0?white:accent)}
      {step===0 && <>{rect(26,132,308,30,si)}{rect(26,102,308,30,dielectric)}
        {txt(180,120,'x_o 基准厚度',dark)}{txt(180,152,'Si (100) 轻掺衬底')}
        {txt(180,180,'同温度、同时间、1 atm 的对照基准')}</>}
      {step===1 && <>{rect(26,100,308,62,si)}{rect(154,100,72,42,dark)}
        {rect(140,100,14,42,dielectric)}{rect(226,100,14,42,dielectric)}{rect(140,142,100,10,dielectric)}
        {txt(70,130,'Si (100)')}{txt(147,94,'(110)',defect)}{txt(233,94,'(110)',defect)}
        {txt(180,70,'侧壁氧层比底面厚（示意）')}
        {txt(180,180,'晶向影响 B/A；底面 (100) 侧壁 (110)')}</>}
      {step===2 && <>{rect(26,132,308,30,si)}{rect(140,132,80,30,doped)}
        {rect(26,102,114,30,dielectric)}{rect(254,102,80,30,dielectric)}{rect(140,72,80,60,dielectric)}
        {txt(80,120,'轻掺区',dark)}{txt(294,120,'轻掺区',dark)}{txt(180,100,'N⁺ 区氧层更厚',dark)}
        {txt(180,152,'N⁺：V*/V*i↑')}{txt(180,180,'低温薄氧下可快 3–4×；B 不变')}</>}
      {step===3 && <>{rect(26,132,308,30,si)}{rect(26,82,308,50,dielectric)}
        {[60,120,180,240,300].map(x => path(`M${x} 52 V78 l-4 -6 M${x} 78 l4 -6`,metal))}
        {txt(180,110,'x_o 显著更厚（较低温）',dark)}{txt(180,152,'Si (100)')}
        {txt(180,180,'省热预算；B 与 B/A 同步随 P 上升')}</>}
    </>; break
    case 'ch07-s1': {
      const gateStack = <>{rect(150,60,60,14,gate)}{rect(150,74,60,4,dielectric)}{txt(180,71,'栅',dark)}</>
      drawing = <>
        {rect(26,90,308,72,si)}
        {step===0 && <>{rect(40,90,100,16,doped)}{rect(220,90,100,16,doped)}
          {path('M40 106 H140',white,'4 3')}{path('M220 106 H320',white,'4 3')}
          {txt(90,84,'延伸区')}{txt(270,84,'延伸区')}{txt(180,124,'x_j 浅')}</>}
        {step===1 && <>{rect(30,90,118,52,doped)}{rect(212,90,118,52,doped)}
          {txt(90,120,'x_j 大',dark)}{txt(270,120,'x_j 大',dark)}
          {path('M148 118 Q180 134 212 118',defect)}{txt(180,150,'DIBL 漏电通道',defect)}</>}
        {step===2 && <>{rect(40,90,100,24,doped)}{rect(220,90,100,24,doped)}
          {dots([60,85,110,240,265,295],[100,110],3.5,defect)}
          {txt(90,84,'延伸区')}{txt(270,84,'延伸区')}{txt(180,132,'● As₄V 团簇（电中性）',defect)}</>}
        {gateStack}
        {txt(180,24,'变量：结深 x_j、激活浓度 n、片电阻 ρ_s')}
        {txt(180,44,step===0?'x_j 小 → 抑 DIBL；n 高 → ρ_s 低':step===1?'x_j 过大 → 漏极电场隔沟道拉扯源极':'C_chem ≫ n：团簇失活 → ρ_s 仍高',step===0?accent:defect)}
        {txt(180,180,step===0?'目标：极浅结 + 逼近电学固溶度':step===1?'关不严、疯狂漏电，短沟道失控':'电学固溶度 ≈ 2×10²⁰ cm⁻³')}
      </>
      break
    }
    case 'ch07-s4': {
      const box = (x:number,c:string,a:string,b:string) => <>
        {rect(x,70,90,56,c)}{txt(x+45,94,a,dark)}{txt(x+45,114,b,dark)}
      </>
      const arrows = <>{path('M116 98 H135 l-6 -4 M135 98 l-6 4',white)}{path('M225 98 H244 l-6 -4 M244 98 l-6 4',white)}</>
      drawing = <>
        {txt(180,24,'变量：(Dt)_eff=∑D_i t_i、x_j、C_chem、ρ_s、n')}
        {!quiz && step!==3 && txt(180,44,step===0?'D_i∝exp(−E_A/k_BT)：高温步独大':step===1?'先高温后低温：深阱在前，浅结在后':step===2?'倒序：浅结之后又遇高温长时步骤':'SIMS / 四探针 / SRP 交叉核对',step===2?defect:accent)}
        {step===0 && <>{path('M26 68 V170',white)}
          {rect(26,72,300,22,dielectric)}{rect(26,108,70,22,metal)}{rect(26,144,20,22,accent)}
          {txt(176,88,'1100°C × 6.95 h（深阱推进）',dark)}{txt(215,124,'950°C × 5.5 s（预沉积）')}
          {txt(218,160,'400°C × 30 min（金属退火）')}{txt(180,180,'低温步对体扩散贡献近零')}</>}
        {step===1 && <>{box(26,dielectric,'① 深阱','1100°C')}{box(135,accent,'② 超浅源漏','RTA 秒级')}{box(244,metal,'③ 金属退火','400°C')}{arrows}
          {txt(180,140,'浅结形貌：x_j 极浅',accent)}{rect(26,146,308,20,si)}{rect(120,146,120,6,accent)}
          {txt(180,180,'后续无高温步骤 → 浅结不被推深')}</>}
        {step===2 && <>{box(26,accent,'① 超浅源漏','RTA 秒级')}{box(135,dielectric,'② 深阱','1100°C')}{box(244,metal,'③ 金属退火','400°C')}{arrows}
          {!quiz && txt(180,140,'浅结被烤深：x_j 明显变宽',defect)}{rect(26,146,308,20,si)}{rect(120,146,120,16,defect)}
          {!quiz && txt(180,180,'DIBL 失控；深阱须排在最前端')}</>}
        {step===3 && <>{rect(26,60,100,96,si)}{rect(135,60,90,96,si)}{rect(234,60,100,96,si)}
          {path('M40 70 V146 H116',white)}{path('M248 70 V146 H324',white)}
          {path('M42 78 C60 90 66 120 114 144',accent)}{path('M250 82 C270 100 276 124 322 140',metal)}
          {txt(76,56,'SIMS：C_chem(x)')}{txt(284,56,'SRP：n(x)')}
          {txt(180,90,'四探针')}{txt(180,114,'ρ_s',metal)}{txt(180,136,'单点积分值')}
          {txt(180,180,'SIMS、四探针、SRP 三者互补定因')}</>}
      </>
      break
    }
    case 'ch10-s1': {
      const trench = (top:number,side:number,bottom:number) => <>
        {rect(26,60,308,102,si)}{rect(140,60,80,90,dark)}
        {rect(26,60-top,114,top,dielectric)}{rect(220,60-top,114,top,dielectric)}
        {rect(140,60,side,90,dielectric)}{rect(220-side,60,side,90,dielectric)}
        {rect(140,150-bottom,80,bottom,dielectric)}
      </>
      drawing = <>
        {txt(180,24,'变量：t_top、S_side、S_bottom、AR=H/W')}
        {txt(180,44,step===0?'t_top=t_side=t_bottom → S≈1（共形）':step===1?'t_bottom≪t_top → S_bottom≪1':step===2?'等厚也会沟口先封死 → Keyhole':'沟槽内部实心、无接缝（无空洞填充）',step===1||step===2?defect:accent)}
        {step===0 && <>{trench(10,10,10)}{txt(70,84,'t_top')}
          {txt(180,100,'t_side = t_top')}{txt(180,130,'t_bottom = t_top')}
          {txt(180,180,'S_side=S_bottom≈1，沟槽仍敞开')}</>}
        {step===1 && <>{trench(12,5,2)}{txt(180,100,'S_bottom ≪ 1',defect)}{txt(180,130,'侧壁最薄处')}
          {txt(180,180,'WIWNU 与台阶覆盖率是两个尺度')}</>}
        {step===2 && <>{rect(26,60,308,102,si)}{rect(140,60,80,90,dark)}
          {rect(26,48,114,12,dielectric)}{rect(220,48,114,12,dielectric)}
          {rect(140,60,80,12,dielectric)}{rect(140,60,12,90,dielectric)}{rect(208,60,12,90,dielectric)}
          {rect(140,138,80,12,dielectric)}{rect(152,72,56,66,defect)}{txt(180,112,'空洞',dark)}
          {txt(180,180,'共形包覆 ≠ 无空洞填充')}</>}
        {step===3 && <>{rect(26,60,308,102,si)}{rect(140,60,80,90,dielectric)}
          {rect(26,48,114,12,dielectric)}{rect(220,48,114,12,dielectric)}{txt(180,110,'实心',dark)}
          {txt(180,180,'低黏附 / 正梯形 / 自底向上填充')}</>}
      </>
      break
    }
    case 'ch10-s3': {
      const xs = (from:number,stepX:number,n:number) => Array.from({length:n},(_,i) => from+i*stepX)
      const subDots = (xs:number[]) => dots(xs,[104,126,148],3,white)
      drawing = <>
        {txt(180,24,'变量：a_s、a_f、f、ε_∥、h、h_c')}
        {txt(180,44,step===0?'a_f=a_s → f=0，无弹性应变':step===1?'h<h_c：相干应变 ε_∥，晶格仍对齐':'h>h_c：失配位错带来漏电风险',step===2?defect:accent)}
        {rect(26,90,308,72,si)}{subDots(step===2?xs(44,24,12).filter(x => x<140||x>220):xs(44,24,12))}
        {step===0 && <>{rect(26,50,308,40,doped)}{dots(xs(44,24,12),[62,80],3,dark)}
          {txt(180,180,'相同晶格模板：吸附原子沿台阶逐层生长')}</>}
        {step===1 && <>{rect(26,50,308,40,doped)}{dots(xs(44,24,12),[62,80],3,dark)}
          {path('M28 70 H50 l-6 -4 M50 70 l-6 4',accent)}{path('M332 70 H310 l6 -4 M310 70 l6 4',accent)}
          {txt(180,180,'a_s=0.543、a_f=0.566 nm，f≈4.2%')}</>}
        {step===2 && <>{rect(26,48,308,42,doped)}{dots(xs(45,25,12),[58,76],3,dark)}
          {path('M180 92 V72 l-5 5 M180 72 l5 5',defect)}{txt(180,116,'失配位错 → 漏电',defect)}
          {txt(180,180,'Ge 含量与厚度须受控；ELO 拦位错')}</>}
        {path('M26 90 H334',white)}
      </>
      break
    }
    case 'ch11-s4': {
      const holes = [[50,100],[150,82],[180,82],[210,95],[160,120],[195,130],[225,115],[310,105]]
      drawing = <>
        {txt(180,24,'变量：k、C=kε₀A/d、E（杨氏模量）、k_eff')}
        {txt(180,44,step===0?'致密 SiO₂：k=3.9，C 基线，E 高':step===1?'孔隙率↑ → N↓ → k↓，同时 E 骤降':'水 k≈80：吸湿让 k_eff 与漏电反弹',step===2?defect:accent)}
        {rect(26,70,308,80,dielectric)}
        {step>0 && holes.map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" fill={step===2?defect:dark}/>)}
        {rect(70,70,60,80,metal)}{rect(230,70,60,80,metal)}{rect(26,62,308,8,accent)}
        {txt(100,112,'Cu',dark)}{txt(260,112,'Cu',dark)}
        {txt(180,112,step===0?'SiO₂ k=3.9':step===1?'ULK k≈2.2':'k 反弹',dark)}
        {step===1 && <>{path('M340 48 V64 l-4 -6 M340 64 l4 -6',metal)}
          {path('M48 150 L56 130 L48 110',defect)}</>}
        {step===2 && path('M40 48 V60 l-4 -6 M40 60 l4 -6',metal)}
        {txt(180,180,step===0?'盖层 k≈7 使 k_eff 高于标称 k':step===1?'低 k 只降 C，不改变铜的体电阻率':'孔隙填充 / 低损伤刻蚀 / 空气隙 k≈1')}
      </>
      break
    }
    default: return null
  }
  return <svg viewBox="0 0 360 190" role="img" aria-label={caption} style={svg}>{drawing}</svg>
}
