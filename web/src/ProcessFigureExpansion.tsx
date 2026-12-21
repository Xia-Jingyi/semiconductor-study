const palette = { si:'#405679', dielectric:'#eab86b', metal:'#60b9e9', accent:'#57ddc2', defect:'#ff8f8e', white:'#f3f6fb' } as const
const { si, dielectric, metal, accent, defect, white } = palette
const rect = (x:number,y:number,w:number,h:number,fill:string) => <rect x={x} y={y} width={w} height={h} fill={fill}/>
const txt = (x:number,y:number,value:string,fill:string=white) => <text x={x} y={y} fill={fill} textAnchor="middle" fontSize="13">{value}</text>
const path = (d:string,stroke:string=white,dash?:string) => <path d={d} stroke={stroke} strokeWidth="2" strokeDasharray={dash} fill="none"/>

export function ExpansionDiagram({id, step, caption}:{id:string; step:number; caption:string}) {
  const svg = {display:'block',width:'100%',height:'auto',background:'#182238',borderRadius:8}
  let drawing
  switch(id) {
    case 'ch06-s6': drawing = <>
      {rect(26,27,308,23,metal)}{rect(26,50,308,84,dielectric)}{rect(26,134,308,31,si)}
      {txt(180,43,'栅', '#182238')}{txt(58,68,'SiO₂','#182238')}{txt(50,154,'Si')}
      {path('M26 134 H334')}
      {txt(69,120,'＋ Qf','#182238')}{txt(154,92,'± Qot','#182238')}
      {txt(254,step===1?118:76,'＋ Qm','#182238')}
      {step===1 && path('M286 80 V114 l-4 -6 M286 114 l4 -6','#182238','4 2')}
      {[117,170,213].slice(0,step===2?1:3).map(x=><circle key={x} cx={x} cy="134" r="5" fill={defect} stroke="#182238"/>)}
      {txt(167,156,'● Qit：Si / SiO₂ 界面',defect)}
    </>; break
    case 'ch07-s2': {
      const steep='M57 44 C106 44 143 64 172 102 C200 140 237 151 312 152'
      const shallow='M57 75 C106 86 142 94 172 102 C206 111 243 122 312 130'
      const flat='M57 102 H312'
      drawing = <>
        {path('M47 33 V156 H324')}{txt(61,23,'浓度 C(x)')}{txt(316,183,'入硅深度 x')}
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
        {txt(91,53,'掩模','#182238')}{txt(221,25,'开口：离子自上进入')}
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
        {txt(28+division/2,99,'核','#182238')}{txt((360+division)/2,99,'电子','#182238')}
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
        {txt(180,181,step===1?'标线标记线内高度差':step===2?'标线标记阵列相对场区的下沉':'虚线是外侧场区高度')}
      </>
      break
    }
    case 'ch10-s5': drawing = <>
      {rect(24,56,312,104,dielectric)}{rect(120,56,120,83,si)}
      {rect(24,47,96,9,metal)}{rect(240,47,96,9,metal)}
      {rect(120,56,step?12:3,step?55:77,metal)}{rect(step?228:237,56,step?12:3,step?55:77,metal)}
      {rect(120,step?135:126,120,step?4:13,metal)}
      {step?path('M143 20 L178 52 m-12 -3 l12 3 l-3 -10 M214 19 L230 48 m-9 -4 l9 4 v-10',accent):path('M160 20 V70 l-5 -8 M160 70 l5 -8 M202 20 V70 l-5 -8 M202 70 l5 -8',accent)}
      {txt(69,39,'顶部参考')}{txt(87,122,'侧壁','#182238')}{txt(180,154,'底部','#182238')}
      {txt(180,180,'比较相同槽形与顶部参考厚度')}
    </>; break
    case 'ch11-s5': drawing = <>
      {rect(24,66,312,99,dielectric)}{rect(121,66,118,78,si)}
      {path('M24 64 H119 V145 H241 V64 H335',accent)}
      {rect(25,step===2?56:61,94,step===2?8:3,metal)}{rect(241,step===2?56:61,94,step===2?8:3,metal)}
      {rect(121,[130,96,56][step],118,[14,48,88][step],metal)}
      {step===2&&<path d="M108 56 Q176 14 252 56 Z" fill={metal}/>}
      {step===2?txt(179,38,'局部凸起'):path('M181 113 V85 l-5 7 M181 85 l5 7')}
      {txt(54,50,'场区')}{txt(299,50,'场区')}{txt(181,176,'青线：种子层 · 蓝色：电镀铜')}
    </>; break
    case 'ch11-s6': drawing = <>
      {rect(29,88,302,53,si)}{rect(40,102,280,23,metal)}
      {path('M80 38 H282 l-8 -5 M282 38 l-8 5',accent)}
      {txt(180,29,step?'电子及铜原子净输运（示意）':'电子漂移',accent)}
      {path('M282 69 H80 l8 -5 M80 69 l8 5',white)}
      {txt(180,60,'常规电流')}
      {step===1&&<><path d="M45 102 H80 Q78 120 57 123 H45 Z" fill={defect}/><path d="M286 102 Q304 75 319 102 Z" fill={metal}/>{txt(66,97,'空洞',defect)}{txt(297,96,'堆积')}</>}
      {txt(77,162,'阴极（−）')}{txt(287,162,'阳极（＋）')}
    </>; break
    default: return null
  }
  return <svg viewBox="0 0 360 190" role="img" aria-label={caption} style={svg}>{drawing}</svg>
}
