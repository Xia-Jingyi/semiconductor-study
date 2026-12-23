import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, gate, doped, accent, white, dark, defect, resist, light, water, mask } = materials

const T = (x: number, y: number, s: string, size = 12, fill: string = white, anchor: 'start' | 'middle' | 'end' = 'middle') =>
  <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontFamily="system-ui, sans-serif">{s}</text>
const R = (x: number, y: number, w: number, h: number, fill: string, opacity = 1) =>
  <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />
const L = (x1: number, y1: number, x2: number, y2: number, stroke: string = white, width = 1.5, dash?: string) =>
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={width} strokeDasharray={dash} />
const A = (x1: number, y1: number, x2: number, y2: number, stroke: string = accent, size = 4) => {
  const ang = Math.atan2(y2 - y1, x2 - x1)
  return <g>
    {L(x1, y1, x2, y2, stroke, 1.5)}
    <path d={`M${x2} ${y2} L${(x2 - size * Math.cos(ang - 0.5)).toFixed(1)} ${(y2 - size * Math.sin(ang - 0.5)).toFixed(1)} L${(x2 - size * Math.cos(ang + 0.5)).toFixed(1)} ${(y2 - size * Math.sin(ang + 0.5)).toFixed(1)} Z`} fill={stroke} />
  </g>
}
const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

function frame(aria: string, caption: string, drawing: ReactNode) {
  return (
    <figure className="inline-lesson-figure" style={{ background: materials.dark, margin: 0, borderRadius: 8, padding: '6px 6px 8px' }}>
      <svg viewBox="0 0 360 210" role="img" aria-label={aria} style={{ display: 'block', width: '100%', height: 'auto', background: materials.dark }}>
        {drawing}
      </svg>
      <figcaption style={{ color: materials.white, fontSize: 12, lineHeight: 1.5, padding: '6px 4px 0' }}>{caption}</figcaption>
    </figure>
  )
}

// 5.1 工程：正胶图形转移四步流程
function s1Engineering() {
  const cols = [48, 136, 224, 312]
  const titles = ['① 曝光', '② 显影', '③ 刻蚀', '④ 去胶']
  const tColors = [light, resist, dielectric, accent]
  const notes = ['光敏区可溶', '显影开窗', '刻蚀转移', '去胶留图']
  return frame(
    '正性光刻胶图形转移四步剖面：掩模曝光使透光区正胶可溶，显影去除曝光区打开窗口，刻蚀将窗口转移至下层薄膜，最后去胶保留目标图形',
    '读图：自左向右依次为曝光、显影、刻蚀与去胶四步剖面；正胶受光照区域化学键断裂变为可溶，经显影开窗并护膜刻蚀后，将掩模图形精确转移到待刻膜层。教学示意非量测。',
    <>
      {T(180, 18, '正胶图形转移：曝光、显影、刻蚀与去胶', 13)}

      {cols.map((cx, i) => (
        <g key={`st-${i}`}>
          {T(cx, 42, titles[i], 12, tColors[i])}
          {R(cx - 32, 136, 64, 22, si)}
          {i < 2 && R(cx - 32, 116, 64, 20, dielectric)}
          {i >= 2 && <>
            {R(cx - 32, 116, 20, 20, dielectric)}
            {R(cx + 12, 116, 20, 20, dielectric)}
          </>}
          {i === 0 && <>
            {R(cx - 32, 96, 64, 20, resist)}
            {R(cx - 12, 96, 24, 20, light, 0.55)}
            {R(cx - 32, 60, 20, 7, mask)}
            {R(cx + 12, 60, 20, 7, mask)}
            {A(cx - 6, 52, cx - 6, 92, light, 3.5)}
            {A(cx + 6, 52, cx + 6, 92, light, 3.5)}
          </>}
          {(i === 1 || i === 2) && <>
            {R(cx - 32, 96, 20, 20, resist)}
            {R(cx + 12, 96, 20, 20, resist)}
          </>}
          {i === 2 && <>
            {A(cx - 5, 72, cx - 5, 112, accent, 3.5)}
            {A(cx + 5, 72, cx + 5, 112, accent, 3.5)}
          </>}
          {i < 3 && A(cx + 38, 118, cx + 50, 118, accent, 4)}
          {T(cx, 178, notes[i], 12, white)}
        </g>
      ))}

      {T(180, 200, '层序自下而上：Si 衬底 / 待刻膜层 / 正性光刻胶', 12, light)}
    </>
  )
}

// 5.1 深挖：曝光互易律 D = I * t
function s1DeepDive() {
  // Hyperbola I(t) = D / t, t in [0.45, 4.0], I in [0, 3.2]
  const xOf = (t: number) => 56 + (t / 4.0) * 276
  const yOf = (I: number) => 152 - (I / 3.2) * 108
  const makeHyperbola = (D: number, tMin: number, tMax: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const t = tMin + (tMax - tMin) * (i / 40)
      const I = D / t
      if (I <= 3.15) pts.push([xOf(t), yOf(I)])
    }
    return pts
  }
  const tA = 0.8, iA = 1.6 / tA // 2.0
  const tB = 2.5, iB = 1.6 / tB // 0.64
  return frame(
    '光强 I 与曝光时间 t 坐标下的等剂量双曲线 D = I·t，高光强短时间点 A 与低光强长时间点 B 围成的矩形面积相等',
    '读图：实线按 D₀ = I·t 精确绘制，曲线上任意一点与坐标轴围成的矩形面积均等于相同曝光剂量 D₀；A 点高光强短时利于提升产率，B 点低光强长时等效。教学示意非量测。',
    <>
      {T(180, 18, '曝光互易律：等剂量双曲线 D = I · t', 13)}
      {L(56, 40, 56, 152, white)}
      {L(56, 152, 336, 152, white)}

      {R(56, yOf(iA), xOf(tA) - 56, 152 - yOf(iA), accent, 0.16)}
      {R(56, yOf(iB), xOf(tB) - 56, 152 - yOf(iB), light, 0.14)}

      <path d={poly(makeHyperbola(0.8, 0.3, 4.0))} fill="none" stroke={metal} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={poly(makeHyperbola(1.6, 0.52, 4.0))} fill="none" stroke={accent} strokeWidth={2.4} />

      {L(xOf(tA), yOf(iA), xOf(tA), 152, accent, 1, '3 3')}
      {L(56, yOf(iA), xOf(tA), yOf(iA), accent, 1, '3 3')}
      {L(xOf(tB), yOf(iB), xOf(tB), 152, light, 1, '3 3')}
      {L(56, yOf(iB), xOf(tB), yOf(iB), light, 1, '3 3')}

      <circle cx={xOf(tA)} cy={yOf(iA)} r={3.8} fill={accent} />
      <circle cx={xOf(tB)} cy={yOf(iB)} r={3.8} fill={light} />

      {T(62, 38, '光强 I (相对值)', 12, white, 'start')}
      {T(48, yOf(3.0) + 4, '3.0', 12, white, 'end')}
      {T(48, yOf(2.0) + 4, '2.0', 12, accent, 'end')}
      {T(48, yOf(1.0) + 4, '1.0', 12, white, 'end')}

      {[1, 2, 3, 4].map(t => (
        <g key={`xt-${t}`}>
          {L(xOf(t), 152, xOf(t), 156, white, 1)}
          {T(xOf(t), 170, `${t}.0`, 12, white)}
        </g>
      ))}

      {T(xOf(tA) + 12, yOf(iA) - 6, 'A: 高I短t (高产率)', 12, accent, 'start')}
      {T(xOf(tB) + 8, yOf(iB) - 12, 'B: 低I长t', 12, light, 'start')}
      {T(xOf(1.15), 140, '欠曝 D₁<D₀', 12, metal, 'start')}
      {T(196, 196, '曝光时间 t (相对值) · 矩形面积 I·t = 剂量 D₀', 12, white)}
    </>
  )
}

// 5.2 工程：接近式与投影式光刻对比
function s2Engineering() {
  return frame(
    '左：接近式光刻使用 1:1 掩模与微米级间隙 g，菲涅耳衍射展宽限制分辨率；右：投影式光刻经 4 倍缩倍物镜成像，无接触且分辨力达纳米级',
    '读图：左为接近式光刻，掩模与晶圆间存在间隙 g，衍射展宽随 √(λg) 增大；右为投影式光刻，4× 掩模经高 NA 投影物镜缩倍聚焦至晶圆，兼顾高分辨率与长掩模寿命。教学示意非量测。',
    <>
      {T(180, 18, '曝光方式对比：接近式 vs 投影式', 13)}
      {L(180, 32, 180, 198, mask, 1, '3 3')}

      {T(90, 40, '接近式 (1:1 掩模)', 12, defect)}
      {[78, 90, 102].map(x => <g key={`pr-${x}`}>{A(x, 48, x, 62, light, 3)}</g>)}
      {R(30, 64, 42, 7, mask)}
      {R(108, 64, 42, 7, mask)}
      <polygon points="72,71 108,71 120,114 60,114" fill={light} opacity={0.22} />
      {L(72, 71, 60, 114, defect, 1.4, '3 2')}
      {L(108, 71, 120, 114, defect, 1.4, '3 2')}
      {A(130, 74, 130, 111, light, 3.5)}
      {T(138, 97, '间隙 g', 12, light, 'start')}
      {R(30, 114, 120, 12, resist)}
      {R(60, 114, 60, 12, defect, 0.55)}
      {R(30, 126, 120, 16, si)}
      {T(90, 164, '衍射展宽 ∝ √(λg)', 12, defect)}
      {T(90, 188, '分辨率受限于微米级', 12, white)}

      {T(270, 40, '投影式 (4× 缩倍掩模)', 12, accent)}
      {R(202, 54, 34, 7, mask)}
      {R(304, 54, 34, 7, mask)}
      <polygon points="236,61 304,61 298,94 242,94" fill={light} opacity={0.18} />
      <polygon points="242,94 298,94 278,126 262,126" fill={accent} opacity={0.28} />
      <ellipse cx={270} cy={94} rx={36} ry={8} fill={metal} opacity={0.4} stroke={metal} strokeWidth={1.5} />
      {T(312, 98, '物镜', 12, metal, 'start')}
      {R(210, 126, 120, 10, resist)}
      {R(262, 126, 16, 10, accent)}
      {R(210, 136, 120, 14, si)}
      {T(270, 164, '无接触、4× 易制版', 12, doped)}
      {T(270, 188, '高 NA 成像达纳米级', 12, accent)}
    </>
  )
}

// 5.2 深挖：阿贝成像空间频率与物镜孔径
function s2DeepDive() {
  return frame(
    '左：周期掩模衍射出 0 级与 ±1 级光，低频 ±1 级进入物镜光瞳并在晶圆干涉成像，高频 ±1 级衍射角过大漏出光瞳；右：阿贝空间频率截止条件',
    '读图：左示阿贝成像光路，周期 P 越小则衍射角 sinθ=λ/P 越大；本图为正入射，0 级与至少一支一级衍射光共同入瞳即可产生基频条纹，高频漏瞳则信息丢失。教学示意非量测。',
    <>
      {T(180, 18, '阿贝成像：空间频率 1/P 与物镜孔径', 13)}
      {L(194, 32, 194, 182, mask, 1, '3 3')}

      {T(100, 38, '掩模光栅 (周期 P)', 12, white)}
      {[54, 76, 98, 120, 142].map(x => <g key={`gr-${x}`}>{R(x, 46, 10, 6, mask)}</g>)}

      {/* 0th order */}
      {L(100, 52, 100, 158, light, 1.8)}
      {/* Low-freq +/-1st order captured by pupil */}
      {L(100, 52, 62, 106, accent, 1.8)}
      {L(100, 52, 138, 106, accent, 1.8)}
      {L(62, 106, 100, 158, accent, 1.8)}
      {L(138, 106, 100, 158, accent, 1.8)}
      {/* High-freq +/-1st order blocked outside pupil */}
      {L(100, 52, 32, 102, defect, 1.5, '4 3')}
      {L(100, 52, 168, 102, defect, 1.5, '4 3')}

      {/* Aperture stops and lens pupil */}
      {R(20, 102, 32, 8, mask)}
      {R(148, 102, 32, 8, mask)}
      <ellipse cx={100} cy={106} rx={44} ry={7} fill={metal} opacity={0.35} stroke={metal} strokeWidth={1.5} />
      {R(46, 158, 108, 12, si)}

      {T(18, 82, '高频漏瞳', 12, defect, 'start')}
      {T(106, 82, '0级', 12, light, 'start')}
      {T(100, 138, '±1级入瞳', 12, accent)}

      {T(206, 48, '衍射角公式', 12, white, 'start')}
      {T(206, 72, 'sinθ = λ / P', 12, accent, 'start')}
      {T(206, 102, '直照明截止频率', 12, white, 'start')}
      {T(206, 126, '1/P ≤ NA / λ', 12, doped, 'start')}
      {T(206, 154, '斜照明极限', 12, white, 'start')}
      {T(206, 178, '1/P ≤ 2NA / λ', 12, light, 'start')}

      {T(180, 202, '收集 0 级与一支一级衍射光即可形成条纹', 12, light)}
    </>
  )
}

// 5.3 工程：数值孔径 NA 与焦深 DOF 权衡
function s3Engineering() {
  return frame(
    '左：小 NA 汇聚角小，焦深 DOF 宽但分辨率较差；右：大 NA 汇聚角大，分辨率高但焦深按 1/NA 平方急剧缩窄',
    '读图：对比小 NA 与大 NA 光锥汇聚过程；增大 NA 使光斑变小（R ∝ λ/NA），但离焦时波前相位差增长更快，导致允许离焦范围 DOF ∝ λ/NA² 迅速收窄。教学示意非量测。',
    <>
      {T(180, 18, '数值孔径 NA 与焦深 DOF 的物理权衡', 13)}
      {L(180, 32, 180, 198, mask, 1, '3 3')}

      {T(90, 40, '小 NA（小汇聚角 θ）', 12, metal)}
      <ellipse cx={90} cy={58} rx={30} ry={6} fill={metal} opacity={0.4} stroke={metal} strokeWidth={1.5} />
      <polygon points="62,60 118,60 96,114 84,114" fill={metal} opacity={0.22} />
      <polygon points="84,114 96,114 106,142 74,142" fill={metal} opacity={0.14} />
      {R(54, 96, 72, 36, metal, 0.2)}
      {L(54, 114, 126, 114, light, 1.2, '3 3')}
      {A(130, 96, 130, 132, metal, 3.5)}
      {T(136, 118, '大DOF', 12, metal, 'start')}
      {T(90, 166, '分辨力 R 较差', 12, defect)}
      {T(90, 190, '工艺焦深窗口宽', 12, metal)}

      {T(270, 40, '大 NA（大汇聚角 θ）', 12, accent)}
      <ellipse cx={270} cy={58} rx={58} ry={6} fill={accent} opacity={0.4} stroke={accent} strokeWidth={1.5} />
      <polygon points="214,60 326,60 273,114 267,114" fill={accent} opacity={0.24} />
      <polygon points="267,114 273,114 298,142 242,142" fill={accent} opacity={0.14} />
      {R(234, 108, 72, 12, defect, 0.35)}
      {L(234, 114, 306, 114, light, 1.2, '3 3')}
      {A(310, 104, 310, 124, defect, 3.5)}
      {T(316, 118, '小DOF', 12, defect, 'start')}
      {T(270, 166, '分辨力 R 显著提升', 12, doped)}
      {T(270, 190, 'DOF ∝ 1/NA² 急剧缩窄', 12, defect)}
    </>
  )
}

// 5.3 深挖：瑞利公式数值例 (ArF 193nm, k1=0.3, k2=0.5)
function s3DeepDive() {
  const lambda = 193
  const k1 = 0.3
  const k2 = 0.5
  const xOf = (na: number) => 54 + ((na - 0.55) / (1.35 - 0.55)) * 272
  const yOf = (nm: number) => 154 - (nm / 320) * 110
  const rPts: [number, number][] = []
  const dPts: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const na = 0.55 + (0.8 * i) / 40
    rPts.push([xOf(na), yOf((k1 * lambda) / na)])
    dPts.push([xOf(na), yOf((k2 * lambda) / (na * na))])
  }
  const na1 = 0.75, r1 = (k1 * lambda) / na1, d1 = (k2 * lambda) / (na1 * na1)
  const na2 = 1.35, r2 = (k1 * lambda) / na2, d2 = (k2 * lambda) / (na2 * na2)
  return frame(
    'ArF 193nm 下瑞利分辨力 R 与焦深 DOF 随 NA 的定量曲线，标注干式 NA=0.75 与浸没 NA=1.35 的具体数值',
    '读图：按 R=k₁λ/NA 与单侧焦深 DOF=k₂λ/NA²（λ=193nm, k₁=0.3, k₂=0.5）精确计算；NA 从 0.75 增至 1.35 时，R 由 77nm 缩至 43nm，但 DOF 由 172nm 骤降至 53nm。教学示意非量测。',
    <>
      {T(180, 18, '瑞利数值例 (λ=193nm, k₁=0.3, k₂=0.5)', 13)}
      {L(54, 42, 54, 154, white)}
      {L(54, 154, 332, 154, white)}

      {L(xOf(na1), 46, xOf(na1), 154, mask, 1, '3 3')}
      {L(xOf(na2), 46, xOf(na2), 154, mask, 1, '3 3')}

      <path d={poly(dPts)} fill="none" stroke={defect} strokeWidth={2.2} />
      <path d={poly(rPts)} fill="none" stroke={accent} strokeWidth={2.2} />

      <circle cx={xOf(na1)} cy={yOf(d1)} r={3.5} fill={defect} />
      <circle cx={xOf(na1)} cy={yOf(r1)} r={3.5} fill={accent} />
      <circle cx={xOf(na2)} cy={yOf(d2)} r={3.5} fill={defect} />
      <circle cx={xOf(na2)} cy={yOf(r2)} r={3.5} fill={accent} />

      {T(58, 38, '尺度 (nm)', 12, white, 'start')}
      {[100, 200, 300].map(v => (
        <g key={`yv-${v}`}>
          {L(50, yOf(v), 54, yOf(v), white, 1)}
          {T(47, yOf(v) + 4, `${v}`, 12, white, 'end')}
        </g>
      ))}

      {[0.6, 0.75, 1.0, 1.35].map(na => (
        <g key={`na-${na}`}>
          {L(xOf(na), 154, xOf(na), 158, white, 1)}
          {T(xOf(na), 172, `${na}`, 12, na === 0.75 || na === 1.35 ? light : white)}
        </g>
      ))}

      {T(xOf(na1) + 8, yOf(d1) - 4, 'DOF≈172nm', 12, defect, 'start')}
      {T(xOf(na1) + 8, yOf(r1) - 8, 'R≈77nm', 12, accent, 'start')}

      {L(xOf(na2) - 4, 96, xOf(na2), yOf(d2), defect, 1, '2 2')}
      {T(xOf(na2) - 8, 94, 'DOF≈53nm', 12, defect, 'end')}
      {L(xOf(na2) - 4, 120, xOf(na2), yOf(r2), accent, 1, '2 2')}
      {T(xOf(na2) - 8, 120, 'R≈43nm', 12, accent, 'end')}

      {T(192, 198, '数值孔径 NA（0.75 干式 → 1.35 水浸没）', 12, white)}
    </>
  )
}

// 5.4 工程：正胶与负胶对比
function s4Engineering() {
  return frame(
    '左：正胶在曝光区断链可溶，显影后保留遮光区图形；右：负胶在曝光区交联难溶，显影后保留透光区图形，与掩模反相',
    '读图：相同掩模（中间遮光、两侧透光）照射下，正胶显影去除受光两侧、保留中心与掩模同形；负胶显影去除未受光中心、保留交联两侧与掩模反相。教学示意非量测。',
    <>
      {T(180, 18, '正性光刻胶与负性光刻胶显影对比', 13)}
      {L(180, 32, 180, 198, mask, 1, '3 3')}

      {/* Left: Positive resist */}
      {T(90, 40, '正胶：曝光区断链可溶', 12, accent)}
      {R(64, 52, 52, 7, mask)}
      {A(44, 50, 44, 76, light, 3.5)}
      {A(136, 50, 136, 76, light, 3.5)}
      {R(28, 80, 124, 16, resist)}
      {R(28, 80, 36, 16, light, 0.5)}
      {R(116, 80, 36, 16, light, 0.5)}
      {A(90, 100, 90, 114, accent, 4)}
      {R(64, 118, 52, 16, resist)}
      {R(28, 134, 124, 16, si)}
      {T(90, 170, '保留遮光区（与掩模同形）', 12, accent)}
      {T(90, 194, '高分辨无溶胀，主流首选', 12, white)}

      {/* Right: Negative resist */}
      {T(270, 40, '负胶：曝光区交联难溶', 12, resist)}
      {R(244, 52, 52, 7, mask)}
      {A(224, 50, 224, 76, light, 3.5)}
      {A(316, 50, 316, 76, light, 3.5)}
      {R(208, 80, 124, 16, resist)}
      {R(208, 80, 36, 16, gate, 0.65)}
      {R(296, 80, 36, 16, gate, 0.65)}
      {A(270, 100, 270, 114, resist, 4)}
      {R(208, 118, 36, 16, gate)}
      {R(296, 118, 36, 16, gate)}
      {R(208, 134, 124, 16, si)}
      {T(270, 170, '保留曝光区（与掩模反相）', 12, resist)}
      {T(270, 194, '易溶胀，常用于厚胶/封装', 12, white)}
    </>
  )
}

// 5.4 深挖：光刻胶对比度曲线
function s4DeepDive() {
  // Exact Hurter-Driffield linear-log model: T/T0 = clamp(1 - gamma * (logE - logE0), 0, 1)
  const xOf = (le: number) => 54 + (le / 2.4) * 276
  const yOf = (t: number) => 150 - t * 102
  const makeCurve = (le0: number, gamma: number): [number, number][] => {
    const le100 = le0 + 1 / gamma
    return [
      [xOf(0.05), yOf(1)],
      [xOf(le0), yOf(1)],
      [xOf(le100), yOf(0)],
      [xOf(2.35), yOf(0)],
    ]
  }
  const hiE0 = 1.05, hiG = 4.0, hiE100 = hiE0 + 1 / hiG // 1.30
  const loE0 = 0.60, loG = 1.25 // E100 = 1.40
  return frame(
    '正胶剩余归一化膜厚随对数曝光剂量的对比度曲线，对比高 γ 陡直曲线与低 γ 平缓曲线，标注阈值剂量 E0 与清胶剂量 E100',
    '读图：按 T/T₀ = 1 − γ·log₁₀(E/E₀) 绘制正胶对比度曲线；γ = [log₁₀(E₁₀₀/E₀)]⁻¹ 越大，从开始溶解(E₀)到完全清胶(E₁₀₀)的过渡越陡直，光刻胶侧壁越垂直。教学示意非量测。',
    <>
      {T(180, 18, '光刻胶对比度曲线与 γ 值定义', 13)}
      {L(54, 42, 54, 150, white)}
      {L(54, 150, 334, 150, white)}

      <path d={poly(makeCurve(loE0, loG))} fill="none" stroke={defect} strokeWidth={2} strokeDasharray="5 3" />
      <path d={poly(makeCurve(hiE0, hiG))} fill="none" stroke={accent} strokeWidth={2.5} />

      {L(xOf(hiE0), yOf(1), xOf(hiE0), 150, accent, 1.1, '3 3')}
      {L(xOf(hiE100), 140, xOf(hiE100), 150, accent, 1.1)}
      <circle cx={xOf(hiE0)} cy={yOf(1)} r={3.5} fill={accent} />
      <circle cx={xOf(hiE100)} cy={yOf(0)} r={3.5} fill={accent} />

      {T(58, 38, '剩余膜厚 T / T₀', 12, white, 'start')}
      {T(47, yOf(1) + 4, '1.0', 12, white, 'end')}
      {T(47, yOf(0.5) + 4, '0.5', 12, white, 'end')}

      {T(xOf(hiE0) - 8, 168, 'E₀', 12, accent, 'end')}
      {T(xOf(hiE100) + 6, 168, 'E₁₀₀', 12, accent, 'start')}

      {T(224, 62, '高对比度 γ=4.0', 12, accent, 'start')}
      {T(224, 92, 'γ = [log₁₀(E₁₀₀/E₀)]⁻¹', 12, light, 'start')}
      {T(224, 124, '低对比度 γ=1.25', 12, defect, 'start')}

      {T(192, 196, '曝光剂量 log₁₀(E)（γ 越大侧壁越陡直）', 12, white)}
    </>
  )
}

// 5.5 工程：干式与浸没式光路对比
function s5Engineering() {
  return frame(
    '左：干式光刻透镜与晶圆间为空气 n=1.0，大角度光线在界面全反射无法成像；右：浸没式充入纯水 n=1.44，大角度光线透射进入光刻胶，NA 突破 1.0 达 1.35',
    '读图：左为干式 193nm 光路，石英透镜(n=1.56)到空气(n=1.0)折射率骤降导致大角度光全反射；右为水浸没光路，纯水(n=1.44)匹配折射率，使陡峭光线透入晶圆并将 NA 提升至 1.35。教学示意非量测。',
    <>
      {T(180, 18, '干式与水浸没式 (193i) 光路对比', 13)}
      {L(180, 32, 180, 198, mask, 1, '3 3')}

      {/* Dry */}
      {T(90, 40, '干式 ArF (空气 n=1.0)', 12, defect)}
      <polygon points="34,52 146,52 134,82 46,82" fill={metal} opacity={0.35} stroke={metal} strokeWidth={1.3} />
      {T(90, 71, '石英透镜 n=1.56', 12, white)}
      {L(52, 54, 68, 82, defect, 1.6)}
      {A(68, 82, 54, 66, defect, 3.5)}
      {L(128, 54, 112, 82, defect, 1.6)}
      {A(112, 82, 126, 66, defect, 3.5)}
      {L(76, 54, 90, 124, light, 1.5)}
      {L(104, 54, 90, 124, light, 1.5)}
      {T(90, 108, '空气 n=1.0', 12, white)}
      {R(36, 124, 108, 10, resist)}
      {R(36, 134, 108, 14, si)}
      {T(90, 168, 'NA = sinθ ≤ 0.93', 12, defect)}
      {T(90, 192, '大角度光全反射受阻', 12, white)}

      {/* Immersion */}
      {T(270, 40, '浸没式 ArF (纯水 n=1.44)', 12, accent)}
      <polygon points="214,52 326,52 314,82 226,82" fill={metal} opacity={0.35} stroke={metal} strokeWidth={1.3} />
      {T(270, 71, '石英透镜 n=1.56', 12, white)}
      {R(226, 82, 88, 42, water, 0.5)}
      {L(232, 54, 246, 82, accent, 1.8)}
      {L(246, 82, 270, 124, accent, 1.8)}
      {L(308, 54, 294, 82, accent, 1.8)}
      {L(294, 82, 270, 124, accent, 1.8)}
      {T(270, 108, '超纯水 n=1.44', 12, light)}
      {R(216, 124, 108, 10, resist)}
      {R(216, 134, 108, 14, si)}
      {T(270, 168, 'NA = n·sinθ 可达 1.35', 12, accent)}
      {T(270, 192, '等效波长 λ/n ≈ 134nm', 12, doped)}
    </>
  )
}

// 5.5 深挖：斯涅耳定律与全反射临界角
function s5DeepDive() {
  // Exact Snell's law: theta2 = asin((n1/n2) * sin(theta1)), n1 = 1.56
  const n1 = 1.56
  const tcAir = (Math.asin(1.0 / n1) * 180) / Math.PI // 39.87 deg
  const tcWater = (Math.asin(1.44 / n1) * 180) / Math.PI // 67.38 deg
  const xOf = (deg: number) => 54 + (deg / 75) * 276
  const yOf = (deg: number) => 152 - (deg / 90) * 106
  const snellCurve = (n2: number, tc: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const t1 = (tc * i) / 40
      const s = Math.min(1, (n1 / n2) * Math.sin((t1 * Math.PI) / 180))
      const t2 = (Math.asin(s) * 180) / Math.PI
      pts.push([xOf(t1), yOf(t2)])
    }
    return pts
  }
  return frame(
    '石英透镜出射至空气与纯水的折射角随入射角变化曲线：空气临界角约 40 度，纯水临界角扩展至约 67 度，显著拓宽透射角窗口',
    '读图：按斯涅耳定律 n₁sinθ₁ = n₂sinθ₂（n₁=1.56）精确绘图；界面为空气时 θ₁>39.9° 即全反射，改用纯水(n₂=1.44)后临界角推后至 67.4°，青色区为浸没新增透射窗。教学示意非量测。',
    <>
      {T(180, 18, '斯涅耳定律与全反射临界角对比', 13)}
      {L(54, 42, 54, 152, white)}
      {L(54, 152, 334, 152, white)}
      {L(54, yOf(90), 334, yOf(90), mask, 1, '3 3')}

      {R(xOf(tcAir), yOf(90), xOf(tcWater) - xOf(tcAir), 152 - yOf(90), accent, 0.12)}
      {L(xOf(tcAir), yOf(90), xOf(tcAir), 152, defect, 1.2, '3 3')}
      {L(xOf(tcWater), yOf(90), xOf(tcWater), 152, accent, 1.2, '3 3')}

      <path d={poly(snellCurve(1.0, tcAir))} fill="none" stroke={defect} strokeWidth={2.4} />
      <path d={poly(snellCurve(1.44, tcWater))} fill="none" stroke={accent} strokeWidth={2.4} />

      <circle cx={xOf(tcAir)} cy={yOf(90)} r={3.5} fill={defect} />
      <circle cx={xOf(tcWater)} cy={yOf(90)} r={3.5} fill={accent} />

      {T(58, 38, '折射角 θ₂ (°)', 12, white, 'start')}
      {T(47, yOf(90) + 4, '90°', 12, white, 'end')}
      {T(47, yOf(45) + 4, '45°', 12, white, 'end')}

      {[{ d: 20, l: '20°', c: white }, { d: tcAir, l: '40°', c: defect }, { d: tcWater, l: '67°', c: accent }].map(tk => (
        <g key={`tk-${tk.l}`}>
          {L(xOf(tk.d), 152, xOf(tk.d), 156, tk.c, 1)}
          {T(xOf(tk.d), 170, tk.l, 12, tk.c)}
        </g>
      ))}

      {T(xOf(tcAir) - 10, 64, '空气 θ_c≈40°', 12, defect, 'end')}
      {T(xOf(tcWater) - 8, 64, '纯水 θ_c≈67°', 12, accent, 'end')}
      {T((xOf(tcAir) + xOf(tcWater)) / 2, 124, '新增透射窗', 12, accent)}

      {T(192, 196, '入射角 θ₁ (°) · 石英透镜 n₁ = 1.56', 12, white)}
    </>
  )
}

// 5.6 工程：OPC 光学邻近效应校正
function s6Engineering() {
  return frame(
    '左：未加 OPC 的矩形掩模在硅片成像时发生角部圆化与线端回缩；右：在掩模角部加衬线、线端加锤头预补偿，硅片成像逼近设计目标',
    '读图：虚线框为设计目标图形。左列无 OPC 时衍射导致角部圆化、线端缩回；右列预先在掩模角部添加衬线、线端添加锤头，经光学低通滤波后硅片图形精准贴合目标。教学示意非量测。',
    <>
      {T(180, 18, '光学邻近效应校正 (OPC)：预变形补偿', 13)}
      {L(180, 32, 180, 198, mask, 1, '3 3')}

      {/* No OPC */}
      {T(90, 40, '无 OPC：衍射致图形失真', 12, defect)}
      {R(46, 54, 88, 28, mask)}
      {T(90, 72, '原始掩模', 12, dark)}
      {A(90, 86, 90, 102, light, 4)}
      <rect x={46} y={108} width={88} height={28} fill="none" stroke={white} strokeWidth={1.2} strokeDasharray="4 3" />
      <rect x={54} y={110} width={72} height={24} rx={10} ry={10} fill={defect} opacity={0.45} stroke={defect} strokeWidth={1.8} />
      {T(90, 126, '圆化/回缩', 12, white)}
      {T(90, 166, '线端缩短、角部变圆', 12, defect)}
      {T(90, 190, '易致接触孔对准失效', 12, white)}

      {/* With OPC */}
      {T(270, 40, '加 OPC：衬线与锤头补偿', 12, accent)}
      {R(226, 54, 88, 28, accent, 0.85)}
      {/* Corner serifs & hammerheads */}
      {R(220, 49, 10, 38, accent)}
      {R(310, 49, 10, 38, accent)}
      {T(270, 72, 'OPC 掩模', 12, dark)}
      {A(270, 86, 270, 102, accent, 4)}
      <rect x={226} y={108} width={88} height={28} fill="none" stroke={white} strokeWidth={1.2} strokeDasharray="4 3" />
      <rect x={227} y={109} width={86} height={26} rx={3} ry={3} fill={doped} opacity={0.45} stroke={doped} strokeWidth={1.8} />
      {T(270, 126, '逼近目标', 12, white)}
      {T(270, 166, '角加衬线、端加锤头', 12, accent)}
      {T(270, 190, '补偿光学低通失真', 12, doped)}
    </>
  )
}

// 5.6 深挖：交替相移掩模 (Alt-PSM) 干涉
function s6DeepDive() {
  // Two adjacent slits at x = +/-d, Gaussian broadened amplitude
  const d = 0.82
  const w = 0.72
  const g = (x: number, c: number) => Math.exp(-(((x - c) / w) ** 2))
  const xOf = (u: number) => 56 + ((u + 2.3) / 4.6) * 276
  const yE = (e: number) => 76 - e * 28
  const yI = (val: number) => 166 - val * 44
  const eBim: [number, number][] = []
  const ePsm: [number, number][] = []
  const iBim: [number, number][] = []
  const iPsm: [number, number][] = []
  for (let i = 0; i <= 60; i++) {
    const u = -2.3 + (4.6 * i) / 60
    const eb = g(u, -d) + g(u, d)
    const ep = g(u, -d) - g(u, d)
    eBim.push([xOf(u), yE(eb)])
    ePsm.push([xOf(u), yE(ep)])
    iBim.push([xOf(u), yI(eb * eb)])
    iPsm.push([xOf(u), yI(ep * ep)])
  }
  const cx = xOf(0)
  return frame(
    '上图为电场振幅 E(x)，交替相移掩模左右两缝相位差 π 使中心穿过零点；下图为光强 I=|E|²，普通掩模中心漏光而相移掩模中心光强严格归零',
    '读图：按双缝叠加模型绘制。上栏示振幅 E(x)，Alt-PSM 引入 π 相移使两缝反相并在中心过零；下栏示光强 I=|E|²，相移掩模暗区光强严格归零，对比度远高于普通掩模(虚线)。教学示意非量测。',
    <>
      {T(180, 18, '交替相移掩模 (Alt-PSM)：0/π 相消干涉', 13)}

      {/* Top: Amplitude E(x) */}
      {L(56, 76, 334, 76, mask, 1)}
      {L(cx, 44, cx, 168, mask, 1, '3 3')}
      <path d={poly(eBim)} fill="none" stroke={defect} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={poly(ePsm)} fill="none" stroke={accent} strokeWidth={2.2} />
      <circle cx={cx} cy={76} r={3.2} fill={accent} />

      {T(48, 80, '振幅 E', 12, white, 'end')}
      {T(xOf(-d), 42, '0 相位 (+E)', 12, accent)}
      {T(xOf(d), 42, 'π 相位 (−E)', 12, light)}

      {/* Bottom: Intensity I(x) */}
      {L(56, 166, 334, 166, white, 1.2)}
      <path d={poly(iBim)} fill="none" stroke={defect} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(iPsm)} fill="none" stroke={accent} strokeWidth={2.4} />
      <circle cx={cx} cy={166} r={3.5} fill={accent} />

      {T(48, 150, '光强 I', 12, white, 'end')}
      {T(cx, 114, 'BIM 中心漏光', 12, defect)}
      {T(cx, 183, 'PSM 中心 I = 0（高对比）', 12, accent)}
      {T(180, 204, '反相干涉压低暗区光强，显著提升分辨率', 12, white)}
    </>
  )
}

// 5.7 工程：SADP 侧墙倍增
function s7Engineering() {
  const cols = [48, 136, 224, 312]
  const titles = ['① 芯轴', '② 侧墙', '③ 去芯轴', '④ 刻蚀']
  const colors = [gate, accent, light, dielectric]
  const notes = ['光刻芯轴', '侧墙回刻', '节距减半', '密度翻倍']
  return frame(
    'SADP 四步工艺剖面：光刻出节距为 P 的芯轴，淀积回刻形成双侧墙，选择性去除芯轴后侧墙节距减半为 P/2，最终刻蚀转移实现图形密度翻倍',
    '读图：自左向右示 SADP 流程。每根芯轴两侧各生成一道等宽侧墙，若芯轴宽度与单侧墙宽度之和为 P/2，去芯后侧墙节距由 P 缩为 P/2，以单次光刻与自对准工艺实现线条密度翻倍。教学示意非量测。',
    <>
      {T(180, 18, 'SADP 自对准双重图形化：节距减半流程', 13)}

      {cols.map((cx, i) => (
        <g key={`sadp-${i}`}>
          {T(cx, 42, titles[i], 12, colors[i])}
          {R(cx - 32, 144, 64, 14, si)}
          {i < 3 && R(cx - 32, 122, 64, 22, dielectric)}
          {/* Mandrels at cx-22 (w=14) and cx+8 (w=14), pitch = 30 */}
          {(i === 0 || i === 1) && <>
            {R(cx - 22, 92, 14, 30, gate)}
            {R(cx + 8, 92, 14, 30, gate)}
          </>}
          {/* Spacers on both sides of each mandrel (w=6, pitch = 15) */}
          {(i === 1 || i === 2) && <>
            {R(cx - 28, 92, 6, 30, accent)}
            {R(cx - 8, 92, 6, 30, accent)}
            {R(cx + 2, 92, 6, 30, accent)}
            {R(cx + 22, 92, 6, 30, accent)}
          </>}
          {/* Etched target fins in step 4 */}
          {i === 3 && <>
            {R(cx - 28, 122, 6, 22, dielectric)}
            {R(cx - 8, 122, 6, 22, dielectric)}
            {R(cx + 2, 122, 6, 22, dielectric)}
            {R(cx + 22, 122, 6, 22, dielectric)}
          </>}
          {i === 0 && <>
            {L(cx - 15, 76, cx + 15, 76, light, 1.3)}
            {T(cx, 70, '节距 P', 12, light)}
          </>}
          {i === 2 && <>
            {L(cx - 25, 76, cx - 5, 76, accent, 1.3)}
            {T(cx, 70, '节距 P/2', 12, accent)}
          </>}
          {i < 3 && A(cx + 38, 118, cx + 50, 118, accent, 4)}
          {T(cx, 178, notes[i], 12, white)}
        </g>
      ))}

      {T(180, 200, '单次光刻 + 侧墙自对准，避免二次光刻套刻误差', 12, light)}
    </>
  )
}

// 5.7 深挖：多重图形化成本与节距
function s7DeepDive() {
  // Plot Relative Cost vs Min Pitch (nm, decreasing to the right)
  const xOf = (pitch: number) => 56 + ((90 - pitch) / 75) * 272
  const yOf = (cost: number) => 152 - (cost / 4.5) * 108
  const pts193: [number, number][] = [
    [xOf(80), yOf(1.0)],
    [xOf(40), yOf(2.1)],
    [xOf(20), yOf(3.8)],
  ]
  const euvPt: [number, number] = [xOf(32), yOf(1.7)]
  return frame(
    '最小金属节距与相对光刻成本关系图：193i 从单曝到 SADP 再到 SAQP 节距缩小但掩模与步骤成本飙升，EUV 单曝以更低步骤数切入 30nm 级节距',
    '读图：横轴向右代表节距持续微缩。193i 浸没依赖 LELE/SADP/SAQP 多次图形化将节距压至 20nm 级，但成本与套刻累积陡升；EUV 单曝显著减少掩模与工艺步数。教学示意非量测。',
    <>
      {T(180, 18, '多重图形化：最小节距与掩模成本权衡', 13)}
      {L(56, 40, 56, 152, white)}
      {L(56, 152, 334, 152, white)}

      <path d={poly(pts193)} fill="none" stroke={defect} strokeWidth={2.2} strokeDasharray="5 3" />
      {pts193.map(([x, y], i) => <circle key={`p193-${i}`} cx={x} cy={y} r={4.2} fill={i === 0 ? metal : i === 1 ? light : defect} />)}
      <circle cx={euvPt[0]} cy={euvPt[1]} r={5} fill={accent} />

      {T(62, 38, '相对工艺成本', 12, white, 'start')}
      {[2, 4].map(c => (
        <g key={`yc-${c}`}>
          {L(52, yOf(c), 56, yOf(c), white, 1)}
          {T(48, yOf(c) + 4, `${c}×`, 12, white, 'end')}
        </g>
      ))}

      {[80, 40, 20].map(p => (
        <g key={`xp-${p}`}>
          {L(xOf(p), 152, xOf(p), 156, white, 1)}
          {T(xOf(p), 170, `${p}nm`, 12, white)}
        </g>
      ))}

      {T(xOf(80) + 6, yOf(1.0) - 12, '193i单曝', 12, metal, 'start')}
      {T(xOf(40) - 10, yOf(2.1) - 10, 'SADP / LELE', 12, light, 'end')}
      {T(xOf(20) - 10, yOf(3.8) - 4, 'SAQP (高成本)', 12, defect, 'end')}
      {T(euvPt[0] + 6, euvPt[1] + 22, 'EUV单曝', 12, accent)}

      {T(194, 196, '最小节距 Pitch (nm，向右微缩)', 12, white)}
    </>
  )
}

// 5.8 工程：EUV 13.5nm 全反射光路系统
function s8Engineering() {
  return frame(
    'EUV 13.5nm 真空全反射光路：锡等离子体光源经收集镜照射反射式掩模，再经多片 Mo/Si 布拉格反射镜缩倍投影至晶圆',
    '读图：13.5nm 极紫外光几乎被所有空气与玻璃透镜吸收，因此整机须置于高真空腔，并改用 40 周期 Mo/Si 布拉格多层反射镜与反射式掩模完成缩倍成像。教学示意非量测。',
    <>
      {T(180, 18, 'EUV (13.5nm) 真空全反射光路与 Bragg 镜', 13)}
      <rect x={14} y={32} width={332} height={134} rx={6} fill="none" stroke={mask} strokeWidth={1.2} strokeDasharray="4 3" />
      {T(24, 48, '高真空腔', 12, mask, 'start')}

      {/* Source */}
      <circle cx={44} cy={128} r={8} fill={light} />
      {T(44, 154, 'Sn 光源', 12, light)}

      {/* Collector mirror */}
      <path d="M28 74 Q44 62 60 74" fill="none" stroke={metal} strokeWidth={3.5} />

      {/* Reflective mask */}
      {R(118, 46, 60, 7, accent)}
      {T(148, 42, '反射式掩模', 12, accent)}

      {/* Projection Bragg mirrors M1 & M2 */}
      {L(184, 124, 214, 110, metal, 4)}
      {L(246, 62, 276, 76, metal, 4)}
      {T(264, 54, 'Bragg 镜', 12, metal)}

      {/* Wafer */}
      {R(264, 136, 56, 8, si)}
      {R(264, 132, 56, 4, resist)}
      {T(292, 156, '晶圆', 12, white)}

      {/* Optical path */}
      {A(44, 118, 44, 72, light, 3.5)}
      {A(46, 70, 144, 54, light, 3.5)}
      {A(150, 54, 196, 114, accent, 3.5)}
      {A(202, 114, 258, 72, accent, 3.5)}
      {A(262, 72, 290, 130, accent, 3.5)}

      {T(180, 184, '13.5nm 易被介质吸收 → 须真空 + Mo/Si 多层反射镜', 12, accent)}
      {T(180, 204, '单镜反射率约 70%，多镜级联使光能传输效率偏低', 12, white)}
    </>
  )
}

// 5.8 深挖：光子散粒噪声 (EUV vs ArF)
function s8DeepDive() {
  // Gaussian approximation to Poisson shot noise at equal dose (3 mJ/cm^2 on 10x10 nm^2):
  // ArF 193nm: E_ph = 6.42 eV => N ~ 2920, sigma/N = 1/sqrt(N) ~ 0.0185
  // EUV 13.5nm: E_ph = 91.8 eV => N ~ 204, sigma/N = 1/sqrt(N) ~ 0.070
  const sigArf = 0.0185
  const sigEuv = 0.070
  const xOf = (u: number) => 46 + ((u - 0.76) / 0.48) * 288
  const peakArf = 1 / (Math.sqrt(2 * Math.PI) * sigArf)
  const yOf = (p: number) => 150 - (p / peakArf) * 102
  const gauss = (u: number, sig: number) => Math.exp(-0.5 * ((u - 1) / sig) ** 2) / (Math.sqrt(2 * Math.PI) * sig)

  const arfPts: [number, number][] = []
  const euvPts: [number, number][] = []
  const tailPts: [number, number][] = [[xOf(0.76), 150]]
  for (let i = 0; i <= 80; i++) {
    const u = 0.76 + (0.48 * i) / 80
    arfPts.push([xOf(u), yOf(gauss(u, sigArf))])
    const pe = gauss(u, sigEuv)
    euvPts.push([xOf(u), yOf(pe)])
    if (u <= 0.89) tailPts.push([xOf(u), yOf(pe)])
  }
  tailPts.push([xOf(0.89), 150])

  return frame(
    '相同曝光剂量下 ArF 与 EUV 光子数相对分布：ArF 光子数多分布极窄，EUV 单光子能量高 14.3 倍导致光子数骤减、相对涨落显著展宽并引发随机缺陷',
    '读图：取 3 mJ/cm² 和 10 nm × 10 nm，入射光子数均值约为 2920 和 204。用高斯近似展示泊松相对涨落 σ/N = 1/√N。相同剂量下 EUV 单光子能量(92eV)约为 ArF(6.4eV)的 14.3 倍，光子数锐减使分布大幅展宽，左侧欠曝尾部易致断线与 LER。教学示意非量测。',
    <>
      {T(180, 18, '光子散粒噪声：EUV 与 ArF 相对涨落对比', 13)}
      {L(46, 42, 46, 150, white)}
      {L(46, 150, 336, 150, white)}
      {L(xOf(1.0), 44, xOf(1.0), 150, mask, 1, '3 3')}

      <path d={`${poly(tailPts)} Z`} fill={defect} opacity={0.32} />
      <path d={poly(euvPts)} fill="none" stroke={defect} strokeWidth={2.2} />
      <path d={poly(arfPts)} fill="none" stroke={accent} strokeWidth={2.2} />

      {T(52, 38, '概率密度 p(N/N̄)', 12, white, 'start')}
      {[0.8, 1.0, 1.2].map(u => (
        <g key={`xu-${u}`}>
          {L(xOf(u), 150, xOf(u), 154, white, 1)}
          {T(xOf(u), 168, u.toFixed(1), 12, white)}
        </g>
      ))}

      {T(224, 58, 'ArF 193nm', 12, accent, 'start')}
      {T(224, 78, 'σ/N ≈ 1.9%', 12, accent, 'start')}

      {T(246, 108, 'EUV 13.5nm', 12, defect, 'start')}
      {T(246, 128, 'σ/N ≈ 7.0%', 12, defect, 'start')}

      {T(106, 110, '欠曝随机缺陷', 12, defect)}
      {A(106, 116, xOf(0.84), 144, defect, 3.5)}

      {T(180, 194, '同剂量 EUV 光子数少 14.3× → σ/N 增大致 LER/断线', 12, light)}
    </>
  )
}

export default function Inline05({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch05-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch05-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch05-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch05-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch05-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch05-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
    'ch05-s7': { engineering: s7Engineering, deepDive: s7DeepDive },
    'ch05-s8': { engineering: s8Engineering, deepDive: s8DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
