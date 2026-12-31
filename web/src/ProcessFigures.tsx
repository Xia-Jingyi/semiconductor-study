import { ExpansionDiagram, expansionLegends } from './ProcessFigureExpansion'
import { expansionScenes } from './process-figure-scenes'
import { FoundationDiagram, foundationScenes, foundationLegends } from './FoundationFigures'
import { pilotScenes, PilotDiagram } from './PilotFigures'
import { fabProcessScenes, FabProcessDiagram } from './FabProcessFigures'
import { introScenes, IntroDiagram } from './IntroFigures'
import { deviceScenes, DeviceDiagram } from './DeviceFigures'
import { dopingScenes, DopingDiagram } from './DopingFigures'
import { useState, type ComponentType } from 'react'
import { changeFigureFrame, etchDepths, filmDepth, figureEvidence, hasKeyhole, type FigureStudy } from './figure-study'
import { materials } from './materials'
import MaterialLegend from './MaterialLegend'

const scenes = {
  'ch02-s1': {title:'CMOS 全栈剖面', labels:['FEOL','接触层','BEOL'], notes:['NMOS 在 P 型区，PMOS 在 N 阱，STI 隔开有源区。','接触孔把源漏端接到第一层金属。','层间 Via 连接两层金属；它不直接接硅。'], q:'从源漏到 M2，先经过接触孔还是层间 Via？', a:'先经过接触孔到 M1，再经层间 Via 到 M2。'},
  'ch09-s4': {title:'同一时刻：窄孔与宽沟', labels:['端点前','清除窗口','继续刻蚀'], notes:['相同初始膜厚；本示例中窄孔刻得更慢。','宽沟已露出停层，窄孔底还有残膜。','窄孔清除后，有限选择比可能使宽沟停层变薄。这里只示意一种图形依赖趋势。'], q:'在清除窗口测哪两处，才能区分残膜和停层消耗？', a:'测窄孔底的目标膜残厚、宽沟底的停层残厚；两处不能用同一个端点信号代替。'},
  'ch10-s6': {title:'沟槽填充：夹空洞还是从底部填满？', labels:['起始','生长','结束'], notes:['两边初始沟槽同宽同深。','左边开口逐渐收窄，右边底部填充前沿向上。','左边先封口，把空腔困在内部。右边是铜电镀超填的几何示意，不保证实际无空洞。'], q:'哪个过程在底部未满前失去敞开通道？', a:'左边。沟口提前闭合，内部封存 Keyhole 空洞。'},
  'ch11-s2': {title:'金属与硅接触：掺杂怎样改变势垒？', labels:['较轻掺杂','较重掺杂'], notes:['同一界面材料的定性比较：耗尽区较宽，隧穿较弱。','重掺杂使耗尽区变窄，隧穿更容易；这里不假定势垒高度降低。'], q:'切到较重掺杂时，图上改变的是势垒高度还是宽度？', a:'宽度。界面高度在这张对照图中保持不变；图不代表实测势垒或接触电阻。'},
}
// Only render the registered frame. Lesson notes, answers and controls stay outside quizzes.
export function ProcessFrame({id, step, caption, quiz = true}:DiagramProps & {quiz?:boolean}) {
  if (!Number.isInteger(step) || step < 0) return null
  const scene = scenes[id as Id]
  if (scene?.labels[step]) return <Diagram id={id as Id} step={step} caption={caption} quiz={quiz}/>
  const props = {id, step, caption, quiz}
  if (expansionScenes[id]?.stages[step]) return <ExpansionDiagram {...props}/>
  if (deviceScenes[id]?.stages[step]) return <DeviceDiagram {...props}/>
  if (dopingScenes[id]?.stages[step]) return <DopingDiagram {...props}/>
  if (fabProcessScenes[id]?.stages[step]) return <FabProcessDiagram {...props}/>
  if (pilotScenes[id]?.stages[step]) return <PilotDiagram {...props}/>
  return null
}

type Id = keyof typeof scenes
type MaterialKey = keyof typeof materials
type LegendSpec = { keys: MaterialKey[]; labels?: Partial<Record<MaterialKey, string>> }
type LegendSource = LegendSpec | LegendSpec[] | undefined
const sceneLegends: Record<Id, LegendSpec | LegendSpec[]> = {
  'ch02-s1': {
    keys: ['si', 'accent', 'doped', 'gate', 'dielectric', 'plug', 'metal'],
    labels: { si: '硅衬底', accent: 'N 阱', doped: '源漏', gate: '栅', dielectric: 'STI', plug: '接触孔', metal: '金属互连' },
  },
  'ch09-s4': {
    keys: ['si', 'dielectric', 'accent'],
    labels: { si: '刻蚀开口', dielectric: '目标膜', accent: '停层' },
  },
  'ch10-s6': [
    { keys: ['si', 'dielectric'], labels: { si: '沟槽', dielectric: '介质层' } },
    { keys: ['si', 'dielectric', 'metal'], labels: { si: '沟槽', dielectric: '介质层', metal: '电镀金属' } },
    { keys: ['si', 'dielectric', 'metal', 'defect'], labels: { si: '沟槽', dielectric: '介质层', metal: '电镀金属', defect: '空洞' } },
  ],
  'ch11-s2': {
    keys: ['si', 'dielectric', 'metal', 'doped'],
    labels: { si: '硅衬底', dielectric: '介质层', metal: '金属接触', doped: '掺杂硅' },
  },
}
const legendAt = (legend: LegendSource, step: number) => Array.isArray(legend)
  ? legend[Math.min(Math.max(step, 0), legend.length - 1)]
  : legend

function Diagram({id, step, caption, quiz}:{quiz?:boolean; id:Id; step:number; caption:string}) {
  const box=(x:number,y:number,w:number,h:number,c:keyof typeof materials,o=1)=><rect x={x} y={y} width={w} height={h} fill={materials[c]} opacity={o}/>
  const label=(x:number,y:number,t:string,c:keyof typeof materials='white')=><text x={x} y={y} fill={materials[c]} textAnchor="middle" fontSize="13">{t}</text>
  const line=(d:string,c:keyof typeof materials)=><path d={d} stroke={materials[c]} strokeWidth="2" fill="none"/>
  const opacity=(i:number)=>step===i?1:.4
  return <svg viewBox="0 0 360 190" role="img" aria-label={caption} style={{display:'block',width:'100%',height:'auto',background:materials.dark,borderRadius:8}}>
    {id==='ch02-s1' && <>
      {box(28,133,304,41,'si',opacity(0))}{box(185,133,139,29,'accent',opacity(0))}
      {box(166,126,19,24,'dielectric',opacity(0))}
      {[55,110,215,270].map(x=><rect key={x} x={x} y={126} width={22} height={12} fill={materials.doped} opacity={opacity(0)}/>)}
      {box(84,108,17,18,'gate',opacity(0))}{box(244,108,17,18,'gate',opacity(0))}
      {box(114,82,12,44,'plug',opacity(1))}{box(218,82,12,44,'plug',opacity(1))}
      {box(98,72,82,10,'metal',opacity(2))}{box(206,72,51,10,'metal',opacity(2))}
      {box(146,44,12,28,'metal',opacity(2))}{box(125,34,103,10,'metal',opacity(2))}
      {label(90,154,'NMOS')}{label(256,154,'PMOS / N 阱')}{label(174,121,'STI')}
      {label(61,99,'接触孔')}{label(151,64,'Via')}{label(63,82,'M1')}{label(254,44,'M2')}
    </>}
    {id==='ch09-s4' && <>
      {[25,195].map((x,i)=>{
        const w=i===0?30:78, mid=x+70, d=etchDepths[i][step]
        return <g key={x}>{label(mid,25,i===0?'A · 窄孔':'B · 宽沟')}{box(x,53,140,97,'accent')}
          {box(x,53,140,filmDepth,'dielectric')}{box(mid-w/2,53,w,d,'si')}
          {!quiz && label(mid,171,d<filmDepth?'残膜':d>filmDepth?'停层有损耗':'停层露出',d>filmDepth?'defect':'white')}</g>
      })}
    </>}
    {id==='ch10-s6' && <>
      {[25,195].map((x,i)=><g key={x}>
        {label(x+70,25,quiz ? (i===0?'左槽':'右槽') : (i===0?'A · 顶部先封口':'B · 自下而上填充'))}
        {box(x,49,140,100,'dielectric')}{box(x+34,49,72,82,'si')}
        {step>0&&(i===0?<>{box(x+34,49,step===1?24:72,12,'metal')}{box(x+89,49,17,12,'metal')}{box(x+34,61,9,70,'metal')}{box(x+97,61,9,70,'metal')}{box(x+34,123,72,8,'metal')}</>:box(x+34,step===1?96:49,72,step===1?35:82,'metal'))}
        {i===0&&hasKeyhole(step)&&<>{box(x+44,64,52,55,'defect')}{label(x+70,96,'空洞','si')}</>}
        {!quiz && label(x+70,171,step===0?'同一初始沟槽':i===0?(step===1?'开口缩小':'已封口，内部空洞'):step===1?'填充前沿上升':'填满')}
      </g>)}
    </>}
    {id==='ch11-s2' && <>
      {label(88,26,'接触孔剖面')}{label(269,26,'n 型硅能带示意')}
      {box(22,51,130,70,'dielectric')}{box(22,121,130,40,'si')}{box(70,51,34,70,'metal')}{box(59,122,56,14,'doped')}
      {line('M87 63 V116 l-5 -8 M87 116 l5 -8','white')}
      {label(87,153,step?'较重掺杂':'较轻掺杂')}
      {line('M192 45 V151 H339','white')}{line('M192 112 H339','accent')}
      {line(step?'M206 64 Q220 102 238 102 H335':'M206 64 Q251 102 300 102 H335','metal')}
      {line(step?'M206 130 H238':'M206 130 H300','defect')}
      {label(step?225:255,149,'耗尽区','defect')}{label(320,95,'Ec','metal')}{label(320,127,'Ef','accent')}
    </>}
  </svg>
}

type ExpandedSceneType = { title:string; stages:{label:string; note:string}[]; question:string; answer:string; source?:string; basis?:string }
type DiagramProps = { id:string; step:number; caption:string }
function sectionNo(id:string) {
  const [chapter, section] = id.split('-')
  return `${Number(chapter.slice(2))}.${Number(section.slice(1))}`
}

export function hasProcessFigure(id:string) {
  return Object.hasOwn(scenes,id) || Object.hasOwn(expansionScenes,id) || Object.hasOwn(foundationScenes,id) || Object.hasOwn(pilotScenes,id) || Object.hasOwn(fabProcessScenes,id) || Object.hasOwn(introScenes,id) || Object.hasOwn(deviceScenes,id) || Object.hasOwn(dopingScenes,id)
}
export default function ProcessFigures({sectionId,onStudy}:{sectionId:string; onStudy?:(figure:FigureStudy)=>void}) {
  const id = sectionId as Id
  const scene = scenes[id]
  if (scene) return <Scene key={id} id={id} scene={scene} onStudy={onStudy}/>
  if (Object.hasOwn(expansionScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={expansionScenes[sectionId]} DiagramComponent={ExpansionDiagram} legend={expansionLegends[sectionId]}/>
  if (Object.hasOwn(foundationScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={foundationScenes[sectionId]} DiagramComponent={FoundationDiagram} legend={foundationLegends[sectionId]}/>
  if (Object.hasOwn(pilotScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={pilotScenes[sectionId]} DiagramComponent={PilotDiagram}/>
  if (Object.hasOwn(fabProcessScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={fabProcessScenes[sectionId]} DiagramComponent={FabProcessDiagram}/>
  if (Object.hasOwn(introScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={introScenes[sectionId]} DiagramComponent={IntroDiagram}/>
  if (Object.hasOwn(deviceScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={deviceScenes[sectionId]} DiagramComponent={DeviceDiagram}/>
  if (Object.hasOwn(dopingScenes, sectionId))
    return <ExpandedScene key={sectionId} id={sectionId} scene={dopingScenes[sectionId]} DiagramComponent={DopingDiagram}/>
  return null
}
function ExpandedScene({id, scene, DiagramComponent, legend}:{id:string; scene:ExpandedSceneType; DiagramComponent:ComponentType<DiagramProps>; legend?:LegendSource}) {
  const [step,setStep] = useState(0)
  const stage = scene.stages[step]
  const currentLegend = legendAt(legend, step)
  const reference = scene.source
    ? <a href={scene.source} target="_blank" rel="noreferrer">原理参考</a>
    : <span>{scene.basis ?? `依据 ${sectionNo(id)} 节教材`}</span>
  return <div className="viz-card litho-figure">
    <h3>{scene.title}</h3>
    <DiagramComponent id={id} step={step} caption={stage.note}/>
    <MaterialLegend keys={currentLegend?.keys ?? []} labels={currentLegend?.labels}/>
    <div className="viz-toggle-row" role="group" aria-label={scene.title+'状态'}>
      {scene.stages.map(({label},i)=><button type="button" key={label} className={'pill'+(step===i?' on':'')} aria-pressed={step===i} onClick={()=>setStep(i)}>{label}</button>)}
    </div>
    <p className="viz-caption" aria-live="polite">{stage.note} 教学示意，非量测。 {reference}</p>
    <details className="deep"><summary>{scene.question}</summary><p>{scene.answer}</p></details>
  </div>
}
function Scene({id,scene,onStudy}:{id:Id; scene:typeof scenes[Id]; onStudy?:(figure:FigureStudy)=>void}) {
  const [{ step, answer },setFrame] = useState({ step: 0, answer: '' })
  const evidence = figureEvidence(id,step)
  const currentLegend = legendAt(sceneLegends[id], step)
  const question = id==='ch09-s4'?'根据当前截面，A、B 各自有没有残膜，停层有没有消耗？':'按当前帧判断 A、B 是否实际填满；解释表面闭合与内部填充的区别。'
  return <div className="viz-card litho-figure">
    <h3>{scene.title}</h3>
    <Diagram id={id} step={step} caption={scene.notes[step]}/>
    <MaterialLegend keys={currentLegend?.keys ?? []} labels={currentLegend?.labels}/>
    <div className="viz-toggle-row" role="group" aria-label={scene.title+'状态'}>
      {scene.labels.map((s,i)=><button type="button" key={s} className={'pill'+(step===i?' on':'')} aria-pressed={step===i} onClick={()=>setFrame(current=>changeFigureFrame(current,i))}>{s}</button>)}
    </div>
    <p className="viz-caption" aria-live="polite">{scene.notes[step]} 教学示意，非实测，非按比例。</p>
    {onStudy && evidence && <div className="deep">
      <label>{question}（选填）<textarea value={answer} onChange={e=>setFrame({ step, answer: e.target.value })} maxLength={1000} /></label>
      <button type="button" className="quiet" onClick={()=>onStudy({title:scene.title, frame:scene.labels[step],
        question,
        evidence, answer:answer.trim()})}>用当前图和答案拟 AI 练习草稿</button>
    </div>}
    <details className="deep"><summary>{scene.q}</summary><p>{scene.a}</p></details>
  </div>
}
