import { type ReactNode, useEffect, useRef, useState } from 'react'
import { materials } from './materials'
import MaterialLegend from './MaterialLegend'

type Ink = keyof typeof materials
type Drawing = ReturnType<typeof tools>
type Frame = { label: string; caption: string; draw: (p: Drawing) => void }
type MaterialKey = keyof typeof materials
type LegendSpec = { keys: MaterialKey[]; labels?: Partial<Record<MaterialKey, string>> }

function tools(ctx: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, ink: Ink) {
    ctx.fillStyle = materials[ink]
    ctx.fillRect(x, y, w, h)
  }
  function line(points: [number, number][], ink: Ink, width = 2) {
    ctx.beginPath()
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
    ctx.strokeStyle = materials[ink]
    ctx.lineWidth = width
    ctx.stroke()
  }
  function text(value: string, x: number, y: number, ink?: Ink) {
    ctx.fillStyle = ink ? materials[ink] : materials.white
    ctx.font = '600 14px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(value, x, y)
  }
  return drawingTools(box, line, text)
}

function drawingTools(box: (x:number,y:number,w:number,h:number,ink:Ink)=>void,
  line: (points:[number,number][],ink:Ink,width?:number)=>void,
  text: (value:string,x:number,y:number,ink?:Ink)=>void) {
  function wafer(y = 151) {
    box(20, y, 320, 34, 'si')
    text('晶圆', 180, y + 22)
  }
  function slots(xs: number[], y: number, w: number, h: number, ink: Ink) {
    xs.forEach(x => box(x, y, w, h, ink))
  }
  return { box, line, text, wafer, slots }
}

const sides = [20, 228]
const mandrels = [80, 180, 280]
const spacers = mandrels.flatMap(x => [x - 15, x + 35])

function expose(p: Drawing, developed: boolean) {
  p.wafer()
  p.box(20, 133, 320, 18, 'dielectric')
  p.slots(developed ? sides : [20], 104, developed ? 112 : 320, 29, 'resist')
  p.slots(sides, 45, 112, 12, 'mask')
  if (!developed) [145, 168, 192, 215].forEach(x => p.line([[x, 60], [x, 106]], 'light'))
  p.text(developed ? '正胶开口' : '透光区', 180, developed ? 96 : 33)
}

function projection(p: Drawing, scanning: boolean) {
  p.wafer()
  p.box(20, 151, 320, 8, 'resist')
  if (scanning) {
    p.slots([45, 205], 42, 110, 15, 'mask')
    p.text('掩模', 180, 29)
    p.line([[64, 57], [115, 99], [147, 150]], 'light')
    p.line([[296, 57], [245, 99], [213, 150]], 'light')
    p.box(101, 92, 158, 14, 'water')
    p.text('投影光学', 180, 84, 'water')
  } else {
    p.slots([45, 205], 136, 110, 15, 'mask')
    p.line([[177, 48], [177, 151]], 'light')
    p.text('接触版贴近光刻胶', 180, 116)
  }
}

function focus(p: Drawing, defocused: boolean) {
  p.line([[78, 38], [180, 123], [223, 159]], 'light')
  p.line([[282, 38], [180, 123], [137, 159]], 'light')
  p.wafer(defocused ? 158 : 123)
  p.text('最佳焦点', 180, 104)
  p.text(defocused ? '离焦，光斑展宽' : '晶圆表面与焦面重合', 180, 25)
  p.box(defocused ? 138 : 176, defocused ? 155 : 120, defocused ? 84 : 8, 5, 'defect')
}

function resist(p: Drawing, positive: boolean) {
  p.wafer()
  p.box(20, 133, 320, 18, 'dielectric')
  p.slots(positive ? sides : [132], 101, positive ? 112 : 96, 32, 'resist')
  p.box(132, 43, 96, 6, 'light')
  p.text('同一个曝光区', 180, 30)
  p.line([[180, 52], [180, 87]], 'light')
  p.text(positive ? '显影后开口' : '显影后保留', 180, 96)
}

function immersion(p: Drawing, wet: boolean) {
  p.wafer()
  p.box(30, 39, 300, 37, 'mask')
  p.text('末端物镜', 180, 63)
  if (wet) p.box(30, 76, 300, 75, 'water')
  p.line([[wet ? 70 : 122, 76], [180, 151], [wet ? 290 : 238, 76]], 'light', 3)
  p.text(wet ? '超纯水' : '空气', 80, 135)
}

function phase(p: Drawing, shifted: boolean) {
  p.box(32, 42, 128, 22, 'mask')
  p.box(200, 42, 128, 22, 'mask')
  p.text('0°', 96, 33)
  p.text(shifted ? '180°' : '0°', 264, 33)
  p.text('两侧光在图形边界相遇', 180, 91)
  p.line([[115, 69], [172, 113]], 'light')
  p.line([[245, 69], [188, 113]], 'light')
  p.line([[28, 181], [328, 181]], 'mask')
  p.line(shifted ? [[38, 137], [125, 140], [180, 174], [235, 140], [322, 137]]
    : [[38, 152], [125, 148], [180, 130], [235, 148], [322, 152]], 'light', 3)
  p.text('相对光强', 75, 119)
}

function sadp(p: Drawing, step: number) {
  p.wafer()
  p.box(20, 134, 320, 17, 'dielectric')
  if (step < 2) p.slots(mandrels, 76, 35, 58, 'resist')
  if (step > 0) p.slots(spacers, 100, 15, 34, 'accent')
  p.text(step === 2 ? '芯模移除，侧墙留下' : step === 1 ? '各向异性刻蚀后留下侧墙' : '三条芯模定义起始节距', 180, 49)
}

function contacts(p: Drawing, mode: number) {
  const columns = [66, 132, 198, 264]
  p.box(20, 36, 320, 142, 'si')
  columns.forEach((x, i) => [58, 105, 152].forEach((y, j) => {
    p.line([[x - 13, y], [x + 13, y]], 'mask', 1)
    p.line([[x, y - 13], [x, y + 13]], 'mask', 1)
    if (mode === 1 && i === 2 && j === 1) {
      p.text('×', x, y + 5, 'defect')
    } else {
      p.box(x - 7 + (mode === 2 ? 13 : 0), y - 7, 14, 14, 'accent')
    }
  }))
  p.text('十字代表设计中心，方块代表显影开口', 180, 20)
}

const scenes: Record<string, { title: string; frames: Frame[]; recall: [string, string] }> = {
  'ch05-s1': { title: '从曝光到开口', frames: [
    { label: '曝光', caption: '光穿过中间开口，改变下方光刻胶的溶解性。', draw: p => expose(p, false) },
    { label: '显影', caption: '正胶中间被洗去，下方氧化层露出来，供后续刻蚀。', draw: p => expose(p, true) },
  ], recall: ['显影后已经刻掉氧化层了吗？', '还没有。显影只打开光刻胶窗口，氧化层留给下一步刻蚀。'] },
  'ch05-s2': { title: '掩模和晶圆怎样分开？', frames: [
    { label: '接触曝光', caption: '掩模直接贴着紫色的光刻胶。光穿过开口照到胶上，图形按原尺寸转印。', draw: p => projection(p, false) },
    { label: '缩小投影', caption: '掩模位于独立的物面，中间的光学系统把图形缩小成像到晶圆上。', draw: p => projection(p, true) },
  ], recall: ['哪种方式能通过投影倍率缩小图形？', '缩小投影。掩模和晶圆彼此分离，倍率由投影光学决定。'] },
  'ch05-s3': { title: '同一个光斑，晶圆放在哪里？', frames: [
    { label: '在焦面', caption: '晶圆表面在最佳焦点附近，图中光斑最窄。', draw: p => focus(p, false) },
    { label: '偏离焦面', caption: '晶圆面沿光轴偏离后，光斑展宽。下一张的实验会算出可以容许的焦点偏差。', draw: p => focus(p, true) },
  ], recall: ['分辨率达标，就能保证整片晶圆都清晰吗？', '还要看焦深能否覆盖晶圆上各位置的对焦偏差。'] },
  'ch05-s4': { title: '同一块掩模，显影图形反转', frames: [
    { label: '用正胶', caption: '中间曝光区在显影时溶解，露出氧化层。', draw: p => resist(p, true) },
    { label: '用负胶', caption: '中间曝光区显影后保留，两侧未曝光区被移除。', draw: p => resist(p, false) },
  ], recall: ['CAR 里的“放大”放大的是什么？', '光生酸在曝光后烘烤中催化多次反应，放大的是化学响应。'] },
  'ch05-s5': { title: '物镜与晶圆间换成水', frames: [
    { label: '干式 ArF', caption: '末端物镜与晶圆之间是空气，空气的折射率约为 1。', draw: p => immersion(p, false) },
    { label: '浸没式 ArF', caption: '间隙填入超纯水，较高的折射率允许系统设计出更大的 NA。光锥只作示意。', draw: p => immersion(p, true) },
  ], recall: ['浸没式为什么能印得更细？', '系统可获得更大的 NA。这里讨论的光源仍是 193 nm ArF。'] },
  'ch05-s6': { title: '相移怎样压暗图形边界？', frames: [
    { label: '同相', caption: '两个邻近开口的光在边界重叠。图中只示意边界附近的相对光强。', draw: p => phase(p, false) },
    { label: '相差 180°', caption: '两束光在重叠区近似相消，形成更深的光强谷，帮助区分邻近图形。', draw: p => phase(p, true) },
  ], recall: ['相移掩模改变的是波长还是相位？', '相位。利用干涉压暗边界，增强邻近图形的区分度。'] },
  'ch05-s7': { title: '三条芯模怎样变成六条侧墙？', frames: [
    { label: '做芯模', caption: '先做较疏的芯模，每条芯模提供左右两条边。', draw: p => sadp(p, 0) },
    { label: '留侧墙', caption: '共形沉积后做各向异性刻蚀，主要留下两侧材料。', draw: p => sadp(p, 1) },
    { label: '去芯模', caption: '选择性去除芯模，保留两侧侧墙，再用它们转移图形。', draw: p => sadp(p, 2) },
  ], recall: ['侧墙的间距一定均匀吗？', '芯模宽度、间距与侧墙厚度需配合。两类相邻间距不相等时会产生 pitch walking。'] },
  'ch05-s8': { title: '漏印孔和套刻偏差怎么区分？', frames: [
    { label: '正常开口', caption: '显影开口与设计中心对齐。', draw: p => contacts(p, 0) },
    { label: '随机漏印', caption: '局部少一个孔。EUV 随机失效还可表现为桥接等缺陷。', draw: p => contacts(p, 1) },
    { label: '套刻偏差', caption: '这里用整组向右偏移演示套刻问题。量测时要比较当前层与参考层。', draw: p => contacts(p, 2) },
  ], recall: ['只看到个别漏孔，要先归因于套刻吗？', '先看缺陷的空间分布，并与套刻量测结果对照。一个漏孔本身不足以确定原因。'] },
}

// Replay the lesson's drawing commands as scalable paths, without instructional captions.
export function LithographyFrame({id, step, caption, quiz = true}:{quiz?:boolean; id:string; step:number; caption:string}) {
  const frame = scenes[id]?.frames[step]
  if (!frame) return null
  const marks: ReactNode[] = []
  frame.draw(drawingTools(
    (x,y,w,h,ink) => marks.push(<rect key={marks.length} x={x} y={y} width={w} height={h} fill={materials[ink]}/>),
    (points,ink,width=2) => marks.push(<polyline key={marks.length} points={points.join(' ')} fill="none" stroke={materials[ink]} strokeWidth={width}/>),
    () => {}
  ))
  return <svg viewBox="0 0 360 200" role="img" aria-label={caption} style={{display:'block',width:'100%',height:'auto',borderRadius:8,background:materials.dark}}>{!quiz && <title>{frame.caption}</title>}{marks}</svg>
}

const frameLegends: Record<string, LegendSpec[]> = {
  'ch05-s1': [
    { keys: ['si', 'dielectric', 'resist', 'mask'], labels: { si: '晶圆', dielectric: '氧化层', resist: '光刻胶', mask: '掩模' } },
    { keys: ['si', 'dielectric', 'resist', 'mask'], labels: { si: '晶圆', dielectric: '氧化层', resist: '光刻胶', mask: '掩模' } },
  ],
  'ch05-s2': [
    { keys: ['si', 'resist', 'mask'], labels: { si: '晶圆', resist: '光刻胶', mask: '掩模' } },
    { keys: ['si', 'resist', 'mask', 'water'], labels: { si: '晶圆', resist: '光刻胶', mask: '掩模', water: '投影光学' } },
  ],
  'ch05-s3': [
    { keys: ['si'], labels: { si: '晶圆' } },
    { keys: ['si'], labels: { si: '晶圆' } },
  ],
  'ch05-s4': [
    { keys: ['si', 'dielectric', 'resist'], labels: { si: '晶圆', dielectric: '氧化层', resist: '光刻胶' } },
    { keys: ['si', 'dielectric', 'resist'], labels: { si: '晶圆', dielectric: '氧化层', resist: '光刻胶' } },
  ],
  'ch05-s5': [
    { keys: ['si', 'mask'], labels: { si: '晶圆', mask: '末端物镜' } },
    { keys: ['si', 'mask', 'water'], labels: { si: '晶圆', mask: '末端物镜', water: '超纯水' } },
  ],
  'ch05-s6': [
    { keys: ['mask'], labels: { mask: '掩模' } },
    { keys: ['mask'], labels: { mask: '掩模' } },
  ],
  'ch05-s7': [
    { keys: ['si', 'dielectric', 'resist'], labels: { si: '晶圆', dielectric: '氧化层', resist: '芯模' } },
    { keys: ['si', 'dielectric', 'resist', 'accent'], labels: { si: '晶圆', dielectric: '氧化层', resist: '芯模', accent: '侧墙' } },
    { keys: ['si', 'dielectric', 'accent'], labels: { si: '晶圆', dielectric: '氧化层', accent: '侧墙' } },
  ],
  'ch05-s8': [
    { keys: ['si', 'mask', 'accent'], labels: { si: '晶圆', mask: '设计中心', accent: '显影开口' } },
    { keys: ['si', 'mask', 'accent'], labels: { si: '晶圆', mask: '设计中心', accent: '显影开口' } },
    { keys: ['si', 'mask', 'accent'], labels: { si: '晶圆', mask: '设计中心', accent: '显影开口' } },
  ],
}

export default function LithographyFigures({ sectionId }: { sectionId: string }) {
  const [index, setIndex] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = scenes[sectionId]
  const frame = scene?.frames[index]
  const legend = frameLegends[sectionId]?.[index]

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || !frame) return
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.clearRect(0, 0, 360, 198)
    frame.draw(tools(ctx))
  }, [frame])

  if (!frame) return null
  return <div className="viz-card litho-figure">
    <h3>{scene.title}</h3>
    <div className="viz-toggle-row" role="group" aria-label="切换图解">
      {scene.frames.map(({ label }, i) => <button type="button" className={`pill ${i === index ? 'on' : ''}`}
        key={label} aria-pressed={i === index} onClick={() => setIndex(i)}>{label}</button>)}
    </div>
    <canvas ref={canvas} width={720} height={396} role="img" aria-label={frame.label + '。' + frame.caption} />
    <MaterialLegend keys={legend?.keys ?? []} labels={legend?.labels} />
    <p className="viz-caption" aria-live="polite">{frame.caption}</p>
    <details className="deep"><summary>{scene.recall[0]}</summary><p>{scene.recall[1]}</p></details>
  </div>
}
