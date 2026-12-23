import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, gate, plug, accent, white, dark, defect, resist, light, water, mask } = materials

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
      <svg viewBox="0 0 360 190" role="img" aria-label={aria} style={{ display: 'block', width: '100%', height: 'auto', background: materials.dark }}>
        {drawing}
      </svg>
      <figcaption style={{ color: materials.white, fontSize: 12, lineHeight: 1.5, padding: '6px 4px 0' }}>{caption}</figcaption>
    </figure>
  )
}

// 9.1 工程：同一掩模开口下三种刻蚀路线的实际截面形貌
function s1Engineering() {
  const p1 = 16, cx1 = 64, a = 12, d = 22, top = 58, film = 132
  const p2 = 132, cx2 = 180, h = 30, halfTop = 28.2, halfBot = 7
  const p3 = 248, cx3 = 296, a3 = 12
  return frame(
    'BOE 各向同性半圆钻蚀、KOH 停在 54.7° 晶面、ICP 近 90° 垂直侧壁的截面比较',
    '同一掩模开口截面：BOE 半圆钻蚀、KOH 停在 54.7° 的 {111} 面、ICP 近 90° 垂直转移；虚线为原始掩模边缘。教学示意非量测。',
    <>
      {T(180, 17, '三种刻蚀路线对同一掩模开口的截面形貌', 13)}
      {T(cx1, 34, 'BOE 各向同性')}
      {R(p1, top, 96, film - top, dielectric)}
      {R(p1, film, 96, 14, si)}
      <path d={`M${cx1 - a - d} ${top} A${d} ${d} 0 0 0 ${cx1 - a} ${top + d} L${cx1 + a} ${top + d} A${d} ${d} 0 0 0 ${cx1 + a + d} ${top} Z`} fill={dark} />
      {R(p1, top - 12, cx1 - a - p1, 12, resist)}
      {R(cx1 + a, top - 12, p1 + 96 - cx1 - a, 12, resist)}
      {L(cx1 - a, top - 14, cx1 - a, top + d + 4, light, 1, '3 3')}
      {L(cx1 + a, top - 14, cx1 + a, top + d + 4, light, 1, '3 3')}
      {T(cx1, 160, '钻蚀 = 深度')}

      {T(cx2, 34, 'KOH 晶面定向')}
      {R(p2, top, 96, 74, si)}
      {R(p2, top - 12, cx2 - halfTop - p2, 12, gate)}
      {R(cx2 + halfTop, top - 12, p2 + 96 - cx2 - halfTop, 12, gate)}
      <path d={`M${cx2 - halfTop} ${top} L${cx2 + halfTop} ${top} L${cx2 + halfBot} ${top + h} L${cx2 - halfBot} ${top + h} Z`} fill={dark} />
      {T(cx2 + 36, 82, '54.7°', 12, accent)}
      {T(cx2, 160, '停在 {111} 面')}

      {T(cx3, 34, 'ICP 各向异性')}
      {R(p3, top, 96, film - top, dielectric)}
      {R(p3, film, 96, 14, si)}
      {R(p3, top - 12, cx3 - a3 - p3, 12, resist)}
      {R(cx3 + a3, top - 12, p3 + 96 - cx3 - a3, 12, resist)}
      {R(cx3 - a3, top, 2 * a3, film - top, dark)}
      {A(cx3, 38, cx3, 54, accent)}
      {T(cx3, 160, '近 90° 垂直壁')}
    </>
  )
}

// 9.1 深挖：A = 1 - r_lat/r_vert 的几何解释与函数关系
function s1DeepDive() {
  const top = 52, a = 10, r = 40, cx = 72
  const gx = 196, yOf = (v: number) => 46 + (1.2 - v) / 1.6 * 96
  const xOf = (x: number) => gx + x / 1.4 * 140
  return frame(
    '左侧为各向同性钻蚀 r_lat=r_vert 的几何，右侧为 A=1-r_lat/r_vert 的直线（两轴无量纲）',
    '左：r_lat=r_vert 的钻蚀几何（A=0）；右：A=1−r_lat/r_vert 直线（两轴无量纲，横向快于非零纵向时 A<0）。选择比 S=r₁/r₂ 独立（热磷酸 25）。教学示意非量测。',
    <>
      {T(180, 16, '各向异性度：几何钻蚀与速率比关系', 13)}
      {R(14, top, 146, 88, dielectric)}
      {R(14, 140, 146, 12, si)}
      <path d={`M${cx - a - r} ${top} A${r} ${r} 0 0 0 ${cx - a} ${top + r} L${cx + a} ${top + r} A${r} ${r} 0 0 0 ${cx + a + r} ${top} Z`} fill={dark} />
      {R(14, top - 12, cx - a - 14, 12, resist)}
      {R(cx + a, top - 12, 160 - cx - a, 12, resist)}
      {A(cx + a, top, cx + a + r, top, light)}
      {T(140, 44, 'r_lat·t = 40', 12, light, 'end')}
      {A(cx + a + 6, top + 2, cx + a + 6, top + r, light)}
      {T(152, 112, 'r_vert·t = 40', 12, light, 'end')}
      {T(87, 168, 'r_lat = r_vert → A = 0')}

      {T(196, 34, '各向异性度 A（无量纲）', 12, white, 'start')}
      {L(gx, 44, gx, 144, white)}
      {L(gx, 142, 340, 142, white)}
      {L(gx, yOf(0), 338, yOf(0), mask, 1, '3 3')}
      {L(xOf(0), yOf(1), xOf(1.4), yOf(-0.4), accent, 2.2)}
      <circle cx={xOf(1)} cy={yOf(0)} r={3.5} fill={accent} />
      <circle cx={xOf(1.3)} cy={yOf(-0.3)} r={3.5} fill={defect} />
      {T(206, 54, 'A=1：理想垂直', 12, accent, 'start')}
      {T(xOf(1), yOf(0) - 8, 'BOE: A=0', 12)}
      {T(336, yOf(-0.3) + 14, '过刻蚀 A<0', 12, defect, 'end')}
      {T(gx, 166, '0', 12)}
      {T(xOf(1), 166, '1', 12)}
      {T(336, 166, '1.4', 12)}
      {T(268, 184, 'r_lat / r_vert（无量纲）', 12)}
    </>
  )
}

// 9.2 工程：ICP 腔室结构、非对称电极与暗鞘层
function s2Engineering() {
  const radicals: [number, number][] = [
    [130, 60], [160, 58], [195, 62], [225, 58], [260, 62], [290, 58],
    [50, 86], [85, 88], [120, 84], [155, 86], [190, 88], [225, 84], [260, 88], [295, 86],
  ]
  return frame(
    'ICP 刻蚀腔：顶部线圈源功率产生自由基，晶圆上暗鞘层垂直加速正离子',
    '大面积接地腔壁配小面积偏压电极，自发建立 −V_DC 暗鞘层；ICP 顶部源功率与底部偏压可相对独立调节。教学示意非量测。',
    <>
      {T(180, 16, 'ICP 刻蚀腔：双射频解耦与暗鞘层加速', 13)}
      <rect x={24} y={28} width={312} height={120} rx={4} fill={dark} stroke={mask} strokeWidth={1.5} />
      <path d="M96 40 q12 -9 24 0 t24 0 t24 0 t24 0" fill="none" stroke={metal} strokeWidth={2.5} />
      {T(250, 36, 'ICP 线圈', 12, metal, 'start')}
      {T(250, 50, '源功率→密度', 12, accent, 'start')}
      {R(28, 48, 304, 48, accent, 0.12)}
      {T(36, 58, '自由基（化学）', 12, accent, 'start')}
      {radicals.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2} fill={accent} />)}
      {R(28, 96, 304, 22, light, 0.18)}
      {L(28, 96, 332, 96, light, 1, '3 3')}
      {A(150, 82, 150, 122, light)}
      {A(210, 82, 210, 122, light)}
      {A(180, 82, 180, 126, light)}
      {T(326, 112, '暗鞘层（强电场）', 12, light, 'end')}
      {R(116, 118, 128, 16, si)}
      {R(174, 118, 12, 10, dark)}
      {R(106, 134, 148, 8, metal)}
      {T(30, 158, '大面积接地腔壁', 12, white, 'start')}
      {T(180, 158, '小面积偏压电极', 12, white)}
      {T(330, 158, '−V_DC', 12, accent, 'end')}
    </>
  )
}

// 9.2 深挖：鞘层电位降与 E_ion = e(V_p - V_s) 的几何关系
function s2DeepDive() {
  const vp = 15, vs = -100
  const yOf = (v: number) => 48 + (20 - v) / 140 * 92
  const curve = poly([[56, yOf(vp)], [168, yOf(vp)], [298, yOf(vs)], [326, yOf(vs)]])
  return frame(
    '等离子体 +15 V 经暗鞘层线性降至晶圆 −100 V，离子获能约 115 eV',
    '鞘层电位由 V_p=+15 V 线性降至 V_s=−100 V，E_ion≈115 eV；纵轴为电位 V，横轴为归一化位置；k_BT=1 eV 对应 T≈1.16×10⁴ K。教学示意非量测。',
    <>
      {T(180, 16, '鞘层电位降决定离子轰击能量', 13)}
      {T(180, 32, 'E_ion = e(V_p − V_s) = e(V_p + V_DC) ≈ 115 eV', 12, accent)}
      {R(168, 44, 130, 98, light, 0.1)}
      {L(168, 44, 168, 142, mask, 1, '3 3')}
      {L(298, 44, 298, 142, mask, 1, '3 3')}
      {L(56, 44, 56, 142, white)}
      {L(56, 142, 330, 142, white)}
      {T(50, yOf(vp) + 4, '+15 V', 12, white, 'end')}
      {T(50, yOf(vs) + 4, '−100 V', 12, white, 'end')}
      <path d={curve} fill="none" stroke={accent} strokeWidth={2.5} />
      {T(233, 72, '暗鞘层', 12, light)}
      {A(310, yOf(vp), 310, yOf(vs), light, 3)}
      {T(302, 88, 'ΔV=115 V', 12, light, 'end')}
      {T(112, 158, '等离子体', 12)}
      {T(233, 158, '鞘层', 12)}
      {T(312, 158, '晶圆', 12)}
    </>
  )
}

// 9.3 工程：Bosch 深硅刻蚀的扇贝纹与侧壁钝化结构
function s3Engineering() {
  const cy = 50, step = 20, cycles = 5, xl = 156, xr = 204
  let trench = `M${xl} ${cy} `
  let left = `M${xl} ${cy} `
  let right = `M${xr} ${cy} `
  for (let i = 0; i < cycles; i++) {
    const y0 = cy + i * step
    trench += `Q${xl - 6} ${y0 + step / 2} ${xl} ${y0 + step} `
    left += `Q${xl - 6} ${y0 + step / 2} ${xl} ${y0 + step} `
    right += `Q${xr + 6} ${y0 + step / 2} ${xr} ${y0 + step} `
  }
  trench += `L${xr} ${cy + cycles * step} `
  for (let i = cycles - 1; i >= 0; i--) {
    const y0 = cy + i * step
    trench += `Q${xr + 6} ${y0 + step / 2} ${xr} ${y0} `
  }
  trench += 'Z'
  return frame(
    'Bosch 深硅沟槽截面：侧壁 (CF2)n 钝化膜与周期性扇贝纹，离子定向清除底部',
    'C₄F₈ 侧壁钝化、定向离子破底膜、SF₆ 各向同性刻硅三步循环；反复下切留下扇贝纹，循环越快越浅。铜卤化物难挥发，常用大马士革。教学示意非量测。',
    <>
      {T(180, 16, 'Bosch 深硅刻蚀：钝化—破底—高速刻硅循环', 13)}
      {R(20, 50, 320, 100, si)}
      {R(140, 40, 12, 10, resist)}
      {R(208, 40, 12, 10, resist)}
      <path d={trench} fill={dark} />
      <path d={left} fill="none" stroke={accent} strokeWidth={2.5} />
      <path d={right} fill="none" stroke={accent} strokeWidth={2.5} />
      {A(168, 28, 168, 142, light)}
      {A(180, 28, 180, 142, light)}
      {A(192, 28, 192, 142, light)}
      <circle cx={174} cy={140} r={2} fill={dielectric} />
      <circle cx={186} cy={142} r={2} fill={dielectric} />
      {T(14, 70, '① C₄F₈ 共形钝化', 12, accent, 'start')}
      {T(14, 96, '② 离子只破底膜', 12, light, 'start')}
      {T(14, 122, '③ SF₆ 高速刻硅', 12, dielectric, 'start')}
      {T(220, 70, '(CF₂)n 护侧壁', 12, accent, 'start')}
      {L(214, 96, 210, 96, white, 1.2)}
      {T(220, 96, '扇贝纹', 12, white, 'start')}
      {T(220, 122, '底部反复下切', 12, white, 'start')}
    </>
  )
}

// 9.3 深挖：IECE 覆盖率模型与约 10 倍协同放大（按公式计算）
function s3DeepDive() {
  const d0 = 0.1
  const ratio = (x: number) => 11 * (x + d0) / (1.1 + x)
  const xOf = (x: number) => 56 + x / 10 * 270
  const yOf = (v: number) => 142 - v / 12 * 98
  const pts: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const xr = i / 4
    pts.push([xOf(xr), yOf(ratio(xr))])
  }
  return frame(
    'IECE 归一化刻蚀速率随 J_i/J_R 增大从 1 倍升至约 10 倍（d0=0.1 J_R）',
    'IECE 覆盖率模型：θ_ss=J_R/(J_R+J_i+d₀)，取 d₀=0.1 J_R，纵轴以无离子速率归一化，当 J_i/J_R 从 0 增至 10，R/R(0) 从 1 升至约 10.01，极限值为 11。教学示意非量测。',
    <>
      {T(180, 16, 'IECE 协同：离子清除产物放大刻蚀速率', 13)}
      {T(180, 32, 'θ_ss = J_R/(J_R+J_i+d₀)，R_Si ∝ (1−θ_ss)', 12, accent)}
      {L(56, 44, 56, 142, white)}
      {L(56, 142, 332, 142, white)}
      {L(56, yOf(10), 326, yOf(10), mask, 1, '3 3')}
      <path d={poly(pts)} fill="none" stroke={accent} strokeWidth={2.2} />
      <circle cx={xOf(0)} cy={yOf(1)} r={3.5} fill={accent} />
      <circle cx={xOf(10)} cy={yOf(ratio(10))} r={3.5} fill={accent} />
      {T(62, 54, 'R_Si / R(0)（倍，归一化）', 12, white, 'start')}
      {T(50, yOf(10) + 4, '10×', 12, white, 'end')}
      {T(50, 146, '0', 12, white, 'end')}
      {T(64, 136, '1×', 12, accent, 'start')}
      {T(322, yOf(10) - 10, '≈10×', 12, accent, 'end')}
      {T(56, 156, '0', 12)}
      {T(191, 156, '5', 12)}
      {T(326, 156, '10', 12)}
      {T(191, 172, 'J_i / J_R（无量纲）', 12)}
    </>
  )
}

// 9.4 工程：ARDE 与绝缘停层 Notching 的实际结构
function s4Engineering() {
  return frame(
    '左：同时间窄孔比宽沟浅（ARDE），宽沟有弓形与微沟槽；右：绝缘停层电荷偏折造成 Notching',
    '左（ARDE）：窄孔自由基在侧壁耗尽、产物排出受阻，故比宽沟浅；右（Notching）：上壁负电、绝缘底正电偏折离子咬出缺口，可用脉冲等离子体中和电荷。教学示意非量测。',
    <>
      {T(180, 16, '图形相关刻蚀异常：ARDE 与绝缘停层 Notching', 13)}
      {L(182, 30, 182, 168, mask, 1, '3 3')}
      {T(94, 32, 'ARDE：窄孔比宽沟浅', 12)}
      {R(14, 44, 30, 10, resist)}
      {R(62, 44, 42, 10, resist)}
      {R(148, 44, 28, 10, resist)}
      {R(14, 54, 162, 84, dielectric)}
      {R(14, 138, 162, 12, si)}
      {R(44, 54, 18, 34, dark)}
      <path d="M104 54 Q100 86 104 118 L148 118 Q152 86 148 54 Z" fill={dark} />
      <path d="M104 118 L109 124 L114 118 Z M138 118 L143 124 L148 118 Z" fill={dark} />
      {A(53, 28, 53, 84, light)}
      {A(118, 28, 118, 114, light)}
      {A(138, 28, 138, 114, light)}
      {L(14, 88, 176, 88, light, 1, '3 3')}
      {T(53, 160, '窄孔 w 小', 12)}
      {T(126, 160, '宽沟 w 大', 12)}

      {T(268, 32, 'Notching：绝缘底电荷偏折', 12)}
      {R(196, 48, 144, 84, gate)}
      {R(246, 48, 44, 84, dark)}
      <circle cx={246} cy={128} r={6} fill={dark} />
      <circle cx={290} cy={128} r={6} fill={dark} />
      {R(196, 132, 144, 6, dielectric)}
      {R(196, 138, 144, 12, si)}
      {A(268, 38, 268, 116, light)}
      {A(260, 96, 246, 124, defect)}
      {A(276, 96, 290, 124, defect)}
      {T(242, 72, '−', 12, light)}
      {T(294, 72, '−', 12, light)}
      {T(258, 128, '+', 12, defect)}
      {T(282, 128, '+', 12, defect)}
      {T(236, 118, '缺口', 12, defect, 'end')}
    </>
  )
}

// 9.4 深挖：视角阴影与 F(θ)=F₀(cosθ)^n 积分后的底部通量占比
function s4DeepDive() {
  const flux = (ar: number, n: number) => 1 - Math.pow(1 + 1 / (4 * ar * ar), -(n + 1) / 2)
  const xOf = (ar: number) => 152 + (ar - 0.5) / 9.5 * 182
  const yOf = (f: number) => 140 - f * 92
  const pts = (n: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const ar = 0.5 + i * 9.5 / 40
      out.push([xOf(ar), yOf(flux(ar, n))])
    }
    return out
  }
  return frame(
    '左侧圆孔底中心半视角 θ_max=arctan(w/2h)；右侧为归一化底部通量随深宽比 h/w 的变化（n=1 与 n=50）',
    '左：圆孔底中心半视角 θ_max=arctan(w/2h)，h/w 增大则 θ_max 减小；右：对单位立体角的到达通量 F(θ)=F₀(cosθ)^n 在可见圆锥内积分，再除以半球总量，得直达比例 1−cosⁿ⁺¹θ_max（n=1 自由基、n=50 离子）。教学示意非量测。',
    <>
      {T(180, 16, '视角阴影：深宽比 h/w 与底部可达通量', 13)}
      {R(20, 46, 30, 10, resist)}
      {R(86, 46, 30, 10, resist)}
      {R(20, 56, 96, 72, dielectric)}
      {R(50, 56, 36, 60, dark)}
      {R(20, 128, 96, 12, si)}
      {L(68, 116, 50, 56, light, 1.2, '3 3')}
      {L(68, 116, 86, 56, light, 1.2, '3 3')}
      <path d="M62.8 98.8 A18 18 0 0 1 73.2 98.8" fill="none" stroke={accent} strokeWidth={1.5} />
      {T(68, 44, 'w', 12, light)}
      {T(94, 88, 'h', 12, light, 'start')}
      {T(68, 94, 'θ_max', 12, accent)}
      {T(68, 156, 'h/w ↑ → θ_max ↓', 12)}

      {L(134, 30, 134, 168, mask, 1, '3 3')}
      {L(152, 44, 152, 142, white)}
      {L(152, 142, 338, 142, white)}
      {L(152, yOf(1), 338, yOf(1), mask, 1, '3 3')}
      <path d={poly(pts(1))} fill="none" stroke={dielectric} strokeWidth={2.2} />
      <path d={poly(pts(50))} fill="none" stroke={accent} strokeWidth={2.2} />
      {T(146, 52, '1', 12, white, 'end')}
      {T(146, 141, '0', 12, white, 'end')}
      {T(164, 158, '0.5', 12)}
      {T(238, 156, '5', 12)}
      {T(334, 156, '10', 12)}
      {T(243, 170, '深宽比 h/w（无量纲）', 12)}
      {L(236, 56, 246, 56, accent, 2.2)}
      {T(250, 60, 'n=50 离子', 12, accent, 'start')}
      {L(236, 72, 246, 72, dielectric, 2.2)}
      {T(250, 76, 'n=1 自由基', 12, dielectric, 'start')}
    </>
  )
}

// 9.5 工程：硅 Cl2/Ar+ ALE 的原子层自限改性结构
function s5Engineering() {
  const xs = [112, 130, 148, 166, 184, 202, 220]
  const ys = [84, 102, 120, 138]
  return frame(
    '顶部 Cl2 自限吸附形成 SiClx 单层，次表层 Si-Si 键削弱，示例 50 eV Ar+ 剥离改性层（非通用阈值）；每周期去除量取决于材料和工艺窗口',
    'Cl₂ 自限吸附形成 SiClₓ 单层，把次表层 Si–Si 键从 3.4 eV 削弱到 2.3 eV；50 eV Ar⁺ 仅为本体系示例而非通用阈值。改性→吹扫→移除→吹扫；每周期去除量取决于材料和工艺窗口。教学示意非量测。',
    <>
      {T(180, 16, '硅 ALE：自限氯化改性 + 低能 Ar⁺ 逐层剥离', 13)}
      {T(164, 30, '50 eV Ar⁺（示例）', 12, light)}
      {A(128, 36, 128, 58, light)}
      {A(164, 36, 164, 58, light)}
      {A(200, 36, 200, 58, light)}
      <circle cx={34} cy={54} r={3} fill={accent} />
      <circle cx={42} cy={54} r={3} fill={accent} />
      {L(37, 54, 39, 54, accent, 1.5)}
      {T(38, 38, 'Cl₂', 12, accent)}
      {A(46, 54, 96, 64, accent)}
      {R(100, 68, 130, 84, si)}
      {xs.map(x => <circle key={`cl-${x}`} cx={x} cy={64} r={3} fill={accent} />)}
      {xs.map(x => <circle key={`top-${x}`} cx={x} cy={74} r={3.5} fill={gate} />)}
      {xs.map(x => <line key={`weak-${x}`} x1={x} y1={76} x2={x} y2={83} stroke={defect} strokeWidth={1.2} strokeDasharray="2 2" />)}
      {ys.map(y => <g key={`row-${y}`}>{xs.map(x => <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} fill={white} opacity={0.75} />)}</g>)}
      {T(244, 66, 'SiClₓ 改性单层', 12, accent, 'start')}
      {T(244, 92, '次表层 Si–Si', 12, defect, 'start')}
      {T(244, 108, '3.4 → 2.3 eV', 12, defect, 'start')}
      {T(244, 134, '未改性纯 Si', 12, white, 'start')}
      {T(244, 150, '3.4 eV 键，非阈值', 12, white, 'start')}
    </>
  )
}

// 9.5 深挖：Langmuir 饱和曲线与键能/离子能量几何对照
function s5DeepDive() {
  const xOf = (u: number) => 24 + u / 4 * 142
  const yOf = (theta: number) => 140 - theta * 90
  const pts: [number, number][] = []
  for (let i = 0; i <= 32; i++) {
    const u = i / 8
    pts.push([xOf(u), yOf(1 - Math.exp(-u))])
  }
  const bars: { x: number; e: number; label: string; name: string; fill: string }[] = [
    { x: 222, e: 2.3, label: '2.3', name: '弱化键', fill: defect },
    { x: 264, e: 3.4, label: '3.4', name: '体相硅', fill: metal },
    { x: 306, e: 4.2, label: '4.2', name: 'Si–Cl', fill: gate },
  ]
  return frame(
    '左：Langmuir 覆盖度 θ=1−exp(−KPt) 指数饱和；右：2.3/3.4/4.2 eV 键能与示例 50 eV Ar+ 窗口对照（非通用阈值）；每周期去除量取决于材料和工艺窗口',
    'Langmuir 覆盖度 θ=1−exp(−KPt) 指数饱和（横轴无量纲）；右为键能与 50 eV Ar⁺ 示例窗口对照（纵轴单位 eV，50 eV 非通用阈值）。EPC=Δh/N，双扫描均出现饱和平台方可验证自限；每周期去除量取决于材料和工艺窗口。教学示意非量测。',
    <>
      {T(180, 16, '自限性的定量判据：Langmuir 饱和与能量窗口', 13)}
      {L(186, 30, 186, 168, mask, 1, '3 3')}
      {T(94, 34, 'θ(t) = 1 − exp(−KP t)', 12, accent)}
      {T(24, 48, '覆盖度 θ（无量纲）', 12, white, 'start')}
      {L(24, 48, 24, 140, white)}
      {L(24, 140, 168, 140, white)}
      <path d={poly(pts)} fill="none" stroke={accent} strokeWidth={2.2} />
      {L(xOf(1), yOf(1 - Math.exp(-1)), xOf(1), 140, mask, 1, '3 3')}
      {L(24, yOf(1 - Math.exp(-1)), xOf(1), yOf(1 - Math.exp(-1)), mask, 1, '3 3')}
      <circle cx={xOf(1)} cy={yOf(1 - Math.exp(-1))} r={3.5} fill={accent} />
      {T(78, yOf(1 - Math.exp(-1)) - 6, 'KPt=1: θ=0.63', 12, white, 'start')}
      {T(18, 54, '1', 12, white, 'end')}
      {T(18, 144, '0', 12, white, 'end')}
      {T(24, 156, '0', 12)}
      {T(95, 156, '2', 12)}
      {T(166, 156, '4', 12)}
      {T(94, 174, 'KP t（无量纲）', 12)}

      {T(266, 34, '键能与离子能量（eV，非阈值）', 12)}
      {T(206, 48, '纵轴 0–5 eV', 12, white, 'start')}
      {L(206, 52, 206, 140, white)}
      {L(206, 140, 344, 140, white)}
      {bars.map(b => <g key={b.name}>
        {R(b.x, 140 - b.e * 12, 22, b.e * 12, b.fill)}
        {T(b.x + 11, 140 - b.e * 12 - 4, b.label, 12)}
        {T(b.x + 11, 156, b.name, 12)}
      </g>)}
    </>
  )
}

// 9.6 工程：CMP 抛光垫/浆料协同与 Dishing、Erosion、Dummy Fill
function s6Engineering() {
  const hatch = (x: number) => [0, 1, 2].map(i =>
    <line key={i} x1={x + 2 + i * 5} y1={76} x2={x + 10 + i * 5} y2={68} stroke={dark} strokeWidth={1} />)
  return frame(
    'CMP 抛光垫与浆料协同；宽铜线中央碟形凹陷、密集线阵区介质侵蚀，稀疏区插入虚拟金属填充',
    '高处压强集中破缓蚀膜而快除；过抛时宽铜线中央下凹（Dishing）、密集线阵区整体下沉（Erosion）；Dummy Fill 均衡密度。教学示意非量测。',
    <>
      {T(180, 16, 'CMP 协同机理与过抛缺陷：Dishing / Erosion', 13)}
      {R(16, 40, 328, 12, plug, 0.9)}
      {A(50, 26, 50, 38, light)}
      {A(110, 26, 110, 38, light)}
      {A(170, 32, 170, 38, light)}
      {A(230, 32, 230, 38, light)}
      {A(290, 26, 290, 38, light)}
      {A(330, 26, 330, 38, light)}
      {R(16, 52, 328, 8, water, 0.55)}
      {T(30, 58, '浆料', 12, white, 'start')}
      {R(16, 60, 328, 88, dielectric)}
      <path d="M36 60 Q80 82 124 60 L124 140 L36 140 Z" fill={metal} />
      <path d="M150 60 V68 H258 V60" fill="none" stroke={white} strokeWidth={1.2} />
      {[158, 178, 198, 218, 238].map(x => <rect key={x} x={x} y={68} width={12} height={72} fill={metal} />)}
      {R(278, 60, 12, 80, metal)}
      {R(302, 60, 12, 80, metal)}
      {R(322, 60, 12, 80, metal)}
      {hatch(302)}
      {hatch(322)}
      {R(16, 140, 328, 10, si)}
      {T(80, 162, '宽线 Dishing', 12)}
      {T(204, 162, '密集区 Erosion', 12)}
      {T(306, 162, '虚拟填充', 12)}
    </>
  )
}

// 9.6 深挖：DOP 台阶收敛与 Preston 归一化去除率
function s6DeepDive() {
  const bars = [
    { x: 216, pv: '1×1', k: 1, label: '1×' },
    { x: 266, pv: '3.5×1', k: 3.5, label: '3.5×' },
    { x: 316, pv: '3.5×4', k: 14, label: '14×' },
  ]
  return frame(
    '左：台阶由 500 nm 降至 25 nm，DOP=0.95；右：Preston 方程归一化去除率随压强和线速度倍增',
    '左：DOP=1−x_f/x_i，台阶 500 nm→25 nm 得 0.95；右：Preston 归一化 RR/RR₀=(P/P₀)(V/V₀)，P₀=2 psi，V/V₀ 为线速度倍率（由转速与半径换算，非 rpm 本身）。教学示意非量测。',
    <>
      {T(180, 16, 'DOP 台阶收敛与 Preston 定量关系', 13)}
      {L(184, 30, 184, 168, mask, 1, '3 3')}
      {T(94, 34, 'DOP = 1 − x_f / x_i', 12, accent)}
      {L(20, 140, 176, 140, white)}
      {R(40, 40, 40, 100, metal)}
      {R(110, 135, 40, 5, metal)}
      {T(60, 96, '500 nm', 12)}
      {T(130, 128, '25 nm', 12)}
      {T(60, 156, '初始台阶', 12)}
      {T(130, 156, 'CMP 后', 12)}
      {T(94, 174, 'DOP = 1 − 25/500 = 0.95', 12, accent)}

      {T(266, 34, 'RR/RR₀ = (P/P₀)(V/V₀)', 12, accent)}
      {L(200, 140, 344, 140, white)}
      {bars.map(b => {
        const height = b.k * 6
        return <g key={b.pv}>
          {R(b.x, 140 - height, 22, height, metal)}
          {T(b.x + 11, 140 - height - 5, b.label, 12)}
          {T(b.x + 11, 156, b.pv, 12)}
        </g>
      })}
      {T(266, 174, 'P/P₀ × V/V₀（V₀ 基准线速度）', 12)}
    </>
  )
}

export default function Inline09({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch09-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch09-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch09-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch09-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch09-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch09-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
