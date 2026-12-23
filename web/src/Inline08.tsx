import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, gate, doped, accent, white, dark, defect, resist, light, mask } = materials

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

// Abramowitz & Stegun 7.1.26 approximation for erfc(x), max error 1.5e-7
const erfc = (x: number) => {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * z)
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z)
  return x >= 0 ? y : 2 - y
}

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

// 8.1 工程：离子注入机束线结构
function s1Engineering() {
  const electrodes = [154, 168, 182, 196]
  return frame(
    '离子从底部离子源引出后进入分析磁铁，按荷质比弯曲筛选，仅目标离子通过狭缝进入高压加速管与偏转扫描系统，均匀注入晶圆',
    '读图：自左至右为离子源、质量分析磁铁、分辨狭缝、加速管、偏转扫描与靶室晶圆。磁铁中偏转半径 r=√(2mV/q)/B，过轻或过重杂质被狭缝挡掉，确保注入纯度与能量精度。教学示意非量测。',
    <>
      {T(180, 16, '离子注入机束线：筛选、加速与扫描', 13)}

      {/* 离子源与引出 */}
      <rect x={20} y={124} width={60} height={26} rx={3} fill={gate} fillOpacity={0.7} stroke={gate} strokeWidth={1.3} />
      {T(50, 141, '离子源', 12, white)}
      {L(50, 124, 50, 108, accent, 2.2)}

      {/* 质量分析磁铁 */}
      <rect x={34} y={54} width={74} height={60} rx={6} fill={metal} fillOpacity={0.14} stroke={metal} strokeWidth={1.3} />
      {T(71, 46, '分析磁铁', 12, metal)}

      {/* 三条精确圆弧轨迹：轻(r=24)、目标(r=36)、重(r=48) */}
      <path d="M50 108 A24 24 0 0 1 74 84 L120 84" fill="none" stroke={defect} strokeWidth={1.4} strokeDasharray="3 2" />
      <path d="M50 108 A48 48 0 0 1 98 60 L120 60" fill="none" stroke={mask} strokeWidth={1.4} strokeDasharray="3 2" />
      <path d="M50 108 A36 36 0 0 1 86 72 L144 72" fill="none" stroke={accent} strokeWidth={2.4} />

      {/* 分辨狭缝 */}
      {R(120, 52, 6, 15, dielectric)}
      {R(120, 77, 6, 15, dielectric)}
      {T(123, 108, '狭缝', 12, dielectric)}

      {/* 加速管 */}
      <rect x={144} y={56} width={64} height={32} rx={3} fill={si} fillOpacity={0.5} stroke={white} strokeWidth={1.2} />
      {electrodes.map(x => <g key={`el-${x}`}>
        {L(x, 58, x, 67, light, 1.5)}
        {L(x, 77, x, 86, light, 1.5)}
      </g>)}
      {A(146, 72, 206, 72, accent, 4.5)}
      {T(176, 46, '仅目标 q/m 通过', 12, accent)}
      {T(176, 108, '加速管', 12, light)}
      {T(176, 124, '高压定能量', 12, white)}

      {/* 偏转扫描 */}
      {R(224, 56, 36, 5, metal)}
      {R(224, 83, 36, 5, metal)}
      {L(208, 72, 260, 72, accent, 2.2)}
      {[48, 60, 72, 84, 96].map(y => <g key={`sc-${y}`}>
        {A(260, 72, 314, y, accent, 3.5)}
      </g>)}
      {T(242, 108, '扫描', 12, metal)}

      {/* 靶室晶圆 */}
      <polygon points="318,40 326,42 326,104 318,102" fill={si} stroke={white} strokeWidth={1.4} />
      {T(322, 120, '晶圆', 12, white)}

      {T(180, 174, 'r = √(2mV/q)/B 选纯；高压定射程，扫描保均匀', 12, light)}
    </>
  )
}

// 8.1 深挖：法拉第杯抑制二次电子与束流积分定剂量
function s1DeepDive() {
  const xOf = (t: number) => 206 + t * 136
  const yOf = (val: number) => 136 - val * 82
  const beamI = (t: number) => {
    const win = 0.5 * (Math.tanh((t - 0.08) / 0.03) - Math.tanh((t - 0.92) / 0.03))
    const ripple = 0.76 + 0.14 * Math.sin(t * 22) + 0.06 * Math.cos(t * 11)
    return Math.max(0, win * ripple)
  }
  const curvePts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    curvePts.push([xOf(t), yOf(beamI(t))])
  }
  const areaPts: [number, number][] = [[xOf(0), yOf(0)], ...curvePts, [xOf(1), yOf(0)]]

  return frame(
    '左：法拉第杯入口设负压抑制极将二次电子压回杯内，防止电流多计与剂量高估；右：对束流 I(t) 随时间积分得到总电荷 Q，除以 qA 即得注入剂量 D',
    '读图：左为法拉第杯，负偏压抑制极将轰击晶圆逸出的二次电子 e⁻ 挡回杯内，避免电流虚高造成剂量高估；右为实时束流积分，阴影面积是电荷量 ∫I(t)dt，除以单个离子的电荷量及面积得到面剂量 D（正文记作 Q）。教学示意非量测。',
    <>
      {T(180, 16, '法拉第杯：抑制二次电子与剂量积分', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：法拉第杯结构 */}
      {T(92, 34, '法拉第杯结构', 12, accent)}
      {[78, 90, 102].map(y => <g key={`ib-${y}`}>{A(18, y, 128, y, accent, 3.8)}</g>)}
      {T(34, 66, '离子束', 12, accent)}

      {/* 接地光阑 */}
      {R(54, 52, 6, 18, mask)}
      {R(54, 110, 6, 18, mask)}

      {/* 负压抑制环 */}
      {R(70, 54, 8, 16, defect)}
      {R(70, 110, 8, 16, defect)}
      {T(74, 48, '−V', 12, defect)}

      {/* 导电杯体与晶圆 */}
      <path d="M88 54 L154 54 L154 126 L88 126" fill="none" stroke={metal} strokeWidth={3} />
      {R(134, 64, 10, 52, si)}
      <rect x={134} y={64} width={10} height={52} fill="none" stroke={white} strokeWidth={1.2} />

      {/* 二次电子被推回 */}
      <path d="M132 72 Q102 64 114 58" fill="none" stroke={light} strokeWidth={1.5} strokeDasharray="3 2" />
      <circle cx={108} cy={63} r={2.8} fill={light} />
      {T(116, 116, 'e⁻ 回杯', 12, light)}

      {/* 电流计回路 */}
      {L(144, 126, 144, 142, metal, 1.5)}
      <circle cx={144} cy={150} r={8} fill={dark} stroke={metal} strokeWidth={1.5} />
      {T(144, 154, 'I', 12, metal)}
      {L(144, 158, 144, 168, metal, 1.5)}
      {L(136, 168, 152, 168, metal, 1.5)}
      {T(68, 146, '负压挡 e⁻ 逸出', 12, defect)}
      {T(68, 166, '防止剂量高估', 12, white)}

      {/* 右：束流时间积分 */}
      {T(272, 34, '束流积分定剂量', 12, white)}
      {L(206, 48, 206, 136, white)}
      {L(206, 136, 344, 136, white)}
      <path d={`${poly(areaPts)} Z`} fill={accent} opacity={0.24} />
      <path d={poly(curvePts)} fill="none" stroke={accent} strokeWidth={2.2} />
      {T(202, 54, 'I(t)', 12, white, 'end')}
      {T(274, 108, '电荷量 ∫I dt', 12, light)}
      {T(274, 152, '时间 t（达标即关束）', 12, white)}
      {T(274, 174, 'D = ∫I(t)dt / (q·A)', 12, accent)}
    </>
  )
}

// 8.2 工程：投影射程 Rp 与纵向离散 ΔRp（高斯分布）
function s2Engineering() {
  const x0 = 58, xMax = 336, yBase = 142, peakH = 88
  const rpU = 0.44, sigU = 0.16
  const xOf = (u: number) => x0 + u * (xMax - x0)
  const gauss = (u: number) => Math.exp(-((u - rpU) * (u - rpU)) / (2 * sigU * sigU))
  const yOf = (c: number) => yBase - c * peakH

  const pts: [number, number][] = []
  for (let i = 0; i <= 56; i++) {
    const u = i / 56
    pts.push([xOf(u), yOf(gauss(u))])
  }
  const areaPts: [number, number][] = [[x0, yBase], ...pts, [xMax, yBase]]
  const xRp = xOf(rpU)
  const ySig = yOf(Math.exp(-0.5))
  const xSigR = xOf(rpU + sigU)
  const cbRatio = 0.2
  const yCb = yOf(cbRatio)
  const xjU = rpU + sigU * Math.sqrt(-2 * Math.log(cbRatio))
  const xJ = xOf(xjU)

  return frame(
    '离子自左表面入射硅衬底，浓度呈高斯分布：峰值位于投影射程 R_p，降至峰值 60.7% 处半宽为 ΔR_p，与衬底背景浓度 C_B 交点决定结深 x_j',
    '读图：按高斯公式 C(x)=[D/(√2π·ΔR_p)]exp[−(x−R_p)²/(2ΔR_p²)] 绘制。峰值在 R_p 处，高度降至 60.7% 处半宽为 ΔR_p，假设完全激活且与衬底导电类型相反，深侧与背景 C_B 的交点估算结深 x_j。教学示意非量测。',
    <>
      {T(180, 16, '投影射程 R_p 与纵向离散 ΔR_p（高斯分布）', 13)}

      {/* 入射离子束与硅表面 */}
      {[72, 96, 120].map(y => <g key={`in-${y}`}>{A(18, y, 52, y, accent, 4)}</g>)}
      {T(34, 54, '离子束', 12, accent)}
      {R(x0, 46, xMax - x0, yBase - 46, si, 0.26)}
      {L(x0, 44, x0, yBase, white, 1.8)}
      {L(x0, yBase, xMax, yBase, white, 1.5)}

      {/* 高斯分布曲线与填充 */}
      <path d={`${poly(areaPts)} Z`} fill={accent} opacity={0.22} />
      <path d={poly(pts)} fill="none" stroke={accent} strokeWidth={2.4} />

      {/* Rp 标线与峰值 */}
      {L(xRp, yOf(1), xRp, yBase, light, 1.3, '3 3')}
      <circle cx={xRp} cy={yOf(1)} r={3.5} fill={light} />
      {T(192, 54, 'C_max = D/(√2π·ΔR_p)', 12, light, 'start')}

      {/* ΔRp 标准差宽度标注 */}
      {A(xRp, ySig, xSigR, ySig, metal, 3.8)}
      {L(xSigR, ySig, xSigR, yBase, metal, 1, '2 2')}
      {T((xRp + xSigR) / 2 + 4, ySig - 7, 'ΔR_p', 12, metal)}

      {/* 衬底背景 CB 与结深 xj */}
      {L(x0, yCb, xMax, yCb, defect, 1.3, '4 3')}
      <circle cx={xJ} cy={yCb} r={3.5} fill={defect} />
      {L(xJ, yCb, xJ, yBase, defect, 1.2, '2 2')}
      {T(324, yCb - 6, 'C_B', 12, defect)}

      {/* 横轴标注 */}
      {T(x0, 158, '0', 12, white)}
      {T(xRp, 158, 'R_p', 12, light)}
      {T(xJ, 158, 'x_j', 12, defect)}
      {T(320, 158, '深度 x', 12, white)}
      {T(180, 178, '能量越高 R_p 越深；ΔR_p 决定分布峰宽', 12, white)}
    </>
  )
}

// 8.2 深挖：偏斜分布与热退火扩散展宽
function s2DeepDive() {
  // 左图：精确偏态正态分布 (skew-normal, α=-3.6) 模拟轻离子 B 的负偏斜 vs 对称高斯 (重离子 As)
  const lxOf = (u: number) => 28 + u * 138
  const lyOf = (c: number) => 136 - c * 84
  const symG = (u: number) => Math.exp(-Math.pow((u - 0.5) / 0.14, 2) / 2)
  const rawSkew = (u: number) => {
    const z = (u - 0.64) / 0.22
    const phi = Math.exp(-0.5 * z * z)
    const cdf = 0.5 * erfc((3.6 * z) / Math.SQRT2)
    return phi * cdf
  }
  let maxSkew = 0
  for (let i = 0; i <= 50; i++) maxSkew = Math.max(maxSkew, rawSkew(i / 50))
  const symPts: [number, number][] = []
  const skewPts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const u = i / 48
    symPts.push([lxOf(u), lyOf(symG(u))])
    skewPts.push([lxOf(u), lyOf(rawSkew(u) / maxSkew)])
  }

  // 右图：总剂量守恒的高斯扩散展宽 σ_eff = sqrt(σ_0^2 + 2Dt)
  const rxOf = (u: number) => 202 + u * 138
  const ryOf = (c: number) => 136 - c * 84
  const s0 = 0.1, s1 = 0.185, mu = 0.38
  const asImp = (u: number) => Math.exp(-Math.pow((u - mu) / s0, 2) / 2)
  const ann = (u: number) => (s0 / s1) * Math.exp(-Math.pow((u - mu) / s1, 2) / 2)
  const impPts: [number, number][] = []
  const annPts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const u = i / 48
    impPts.push([rxOf(u), ryOf(asImp(u))])
    annPts.push([rxOf(u), ryOf(ann(u))])
  }

  return frame(
    '左：轻离子(如 B)因背散射呈负偏斜浅表拖尾，重离子(如 As)近似对称高斯；右：退火热扩散使总剂量守恒下峰值降低、宽度展宽至 √(ΔR_p²+2Dt)',
    '读图：左为偏斜对比，轻离子反散射多致浅表侧饱满、深处陡降（γ₁<0）；右为退火扩散前后，由 σ_eff=√(ΔR_p²+2Dt) 与总剂量守恒，峰值降为原来的 σ_0/σ_eff，结深还取决于背景浓度。教学示意非量测。',
    <>
      {T(180, 16, '偏斜分布（轻/重离子）与退火扩散展宽', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：偏斜分布 */}
      {T(96, 34, '偏斜：轻离子浅表拖尾', 12, accent)}
      {L(28, 46, 28, 136, white)}
      {L(28, 136, 168, 136, white)}
      <path d={poly(symPts)} fill="none" stroke={metal} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(skewPts)} fill="none" stroke={accent} strokeWidth={2.4} />
      {T(62, 74, 'B (γ₁<0)', 12, accent)}
      {T(136, 58, 'As 对称', 12, metal)}
      {T(98, 152, '深度 x', 12, white)}
      {T(96, 174, '背散射多导致浅表饱满', 12, light)}

      {/* 右：扩散展宽 */}
      {T(272, 34, '退火展宽（总剂量守恒）', 12, defect)}
      {L(202, 46, 202, 136, white)}
      {L(202, 136, 342, 136, white)}
      <path d={poly(impPts)} fill="none" stroke={accent} strokeWidth={2.2} />
      <path d={poly(annPts)} fill="none" stroke={defect} strokeWidth={2.4} />
      {A(rxOf(mu), ryOf(0.95), rxOf(mu), ryOf(0.58), light, 3.8)}
      {A(rxOf(0.56), ryOf(0.24), rxOf(0.72), ryOf(0.24), defect, 3.8)}
      {T(262, 56, '注入态', 12, accent, 'start')}
      {T(292, 92, '退火后', 12, defect, 'start')}
      {T(272, 152, '深度 x', 12, white)}
      {T(272, 174, 'σ_eff = √(ΔR_p² + 2Dt)', 12, light)}
    </>
  )
}

// 8.3 工程：掩模阻挡与横向散射 ΔR_⊥
function s3Engineering() {
  return frame(
    '离子束垂直入射时，两侧厚掩模阻挡离子进入硅衬底；窗口区离子在硅内不仅到达深度 R_p，还发生横向散射 ΔR_⊥ 钻入掩模边缘下方',
    '读图：厚掩模（t_m 须足够大于掩模内射程）阻挡两侧离子；窗口内离子进入硅后因多次弹性碰撞向侧方散开，等浓度轮廓以横向离散 ΔR_⊥ 钻入掩模下方。教学示意非量测。',
    <>
      {T(180, 16, '掩模阻挡与硅内横向散射 ΔR_⊥', 13)}

      {/* 垂直入射离子束 */}
      {[56, 98, 148, 212, 262, 304].map(x => <g key={`mb-${x}`}>{A(x, 26, x, 47, accent, 3.8)}</g>)}
      {T(180, 42, '离子束', 12, accent)}

      {/* 两侧掩模与硅衬底 */}
      {R(26, 50, 106, 42, resist)}
      {R(228, 50, 106, 42, resist)}
      {R(26, 92, 308, 70, si)}
      {L(26, 92, 334, 92, white, 1.5)}

      {/* 掩模内被挡住的离子 */}
      {[56, 98, 262, 304].map(x => <g key={`st-${x}`}>
        {L(x, 50, x, 64, dark, 1.2, '2 2')}
        <circle cx={x} cy={65} r={2.2} fill={dark} />
      </g>)}
      {T(79, 82, '掩模阻挡区', 12, dark)}
      {T(281, 82, '厚 t_m > R_p,m', 12, dark)}

      {/* 硅内二维等浓度轮廓（钻入掩模下方） */}
      <path d="M132 92 C110 96, 102 114, 104 128 C106 146, 126 154, 180 154 C234 154, 254 146, 256 128 C258 114, 250 96, 228 92 Z" fill={doped} fillOpacity={0.25} stroke={doped} strokeWidth={1.5} />
      <path d="M142 104 C124 108, 120 120, 122 130 C124 140, 142 144, 180 144 C218 144, 236 140, 238 130 C240 120, 236 108, 218 104 Z" fill={accent} fillOpacity={0.35} stroke={accent} strokeWidth={1.5} />

      {/* 纵向 Rp 与横向 ΔR_⊥ 标注 */}
      {L(132, 92, 132, 154, mask, 1, '3 3')}
      {L(228, 92, 228, 154, mask, 1, '3 3')}
      {A(180, 92, 180, 126, light, 4)}
      {T(192, 118, 'R_p', 12, light, 'start')}
      {A(228, 128, 256, 128, defect, 4)}
      {T(262, 132, '横向 ΔR_⊥', 12, defect, 'start')}
      {T(74, 132, 'Si 衬底', 12, white)}

      {T(180, 178, '横向碰撞使杂质钻入掩模下方，缩短有效沟道', 12, white)}
    </>
  )
}

// 8.3 深挖：掩模边缘 erfc 剂量滚降与倾角阴影
function s3DeepDive() {
  // 左图：精确 erfc 边缘分布 C(y)/C0 = 0.5 * erfc(-y / (sqrt(2) * ΔR_⊥))
  const lxOf = (u: number) => 30 + (u + 3) / 6 * 140
  const lyOf = (c: number) => 136 - c * 82
  const erfcPts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const u = -3 + (i * 6) / 48
    const c = 0.5 * erfc(-u / Math.SQRT2)
    erfcPts.push([lxOf(u), lyOf(c)])
  }
  const xEdge = lxOf(0)
  const yHalf = lyOf(0.5)

  return frame(
    '左：按 1/2 erfc(−y/(√2 ΔR_⊥)) 曲线，掩模正边缘处浓度恰好降为开窗区的 50%；右：倾角注入时高掩模一侧产生无离子到达的阴影缺剂区',
    '读图：左示掩模边缘横向浓度曲线，宽窗口、正入射且横向高斯对称时，边缘 y=0 处约为 50%，向外按误差函数滚降；右示 7° 防沟道倾角注入在掩模背侧形成阴影缺剂区，工程上须多步旋转晶圆补偿。教学示意非量测。',
    <>
      {T(180, 16, '掩模边缘剂量：erfc 滚降与倾角阴影', 13)}
      {L(184, 28, 184, 178, mask, 1, '3 3')}

      {/* 左：erfc 横向剂量分布 */}
      {T(98, 34, '边缘浓度 ½ erfc 分布', 12, accent)}
      {R(30, 44, xEdge - 30, 8, resist, 0.8)}
      {L(30, 52, 30, 136, white)}
      {L(30, 136, 172, 136, white)}
      {L(xEdge, 44, xEdge, 136, mask, 1.1, '3 3')}
      {L(30, yHalf, xEdge, yHalf, light, 1, '2 2')}
      <path d={poly(erfcPts)} fill="none" stroke={accent} strokeWidth={2.4} />
      <circle cx={xEdge} cy={yHalf} r={3.5} fill={light} />

      {T(26, lyOf(1) + 4, '1', 12, white, 'end')}
      {T(26, yHalf + 4, '½', 12, light, 'end')}
      {T(64, 70, '掩模下', 12, resist)}
      {T(136, 70, '开窗区', 12, doped)}
      {T(xEdge + 8, yHalf + 4, '50%', 12, light, 'start')}
      {T(100, 152, '距掩模边 y', 12, white)}
      {T(98, 174, '掩模边缘处浓度恰为一半', 12, light)}

      {/* 右：倾角阴影效应 */}
      {T(272, 34, '倾角注入：掩模阴影不对称', 12, defect)}
      {/* 倾斜离子束 */}
      {[208, 238, 268, 298].map(x => <g key={`tl-${x}`}>
        {A(x, 44, x + 16, 70, accent, 3.8)}
      </g>)}
      {/* 掩模与衬底 */}
      {R(198, 72, 36, 40, resist)}
      {R(302, 72, 36, 40, resist)}
      {R(198, 112, 140, 36, si)}
      {L(198, 112, 338, 112, white, 1.4)}
      {T(216, 96, '掩模', 12, dark)}
      {T(320, 96, '掩模', 12, dark)}

      {/* 左侧阴影区与右侧注入区 */}
      <polygon points="234,72 254,112 234,112" fill={defect} fillOpacity={0.28} />
      {L(234, 72, 254, 112, defect, 1.4, '3 2')}
      <rect x={254} y={114} width={58} height={14} rx={4} fill={doped} fillOpacity={0.45} />
      {T(236, 134, '阴影缺剂', 12, defect)}
      {T(312, 134, '钻入', 12, doped)}
      {T(272, 174, '四向旋转注入可消除阴影', 12, accent)}
    </>
  )
}

// 8.4 工程：核阻止 Sn 与电子阻止 Se 物理机理
function s4Engineering() {
  const lCols = [42, 76, 110, 144]
  const lRows = [64, 92, 120]
  const rCols = [214, 248, 282, 316]
  const rRows = [64, 92, 120]

  return frame(
    '左：核阻止中离子与靶原子核弹性碰撞，引发大角偏转与反冲级联损伤；右：电子阻止中离子与核外电子非弹性作用，轨迹近直且几乎不移核',
    '读图：左为核阻止 S_n（离子撞击硅原子核，造成大角度偏转、空位与级联晶格损伤）；右为电子阻止 S_e（高速离子激发核外电子，轨迹近乎笔直，能量主要化为热）。教学示意非量测。',
    <>
      {T(180, 16, '离子能量损失：核阻止 S_n vs 电子阻止 S_e', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：核阻止 */}
      {T(94, 34, '核阻止 S_n（低能/重离子）', 12, defect)}
      {lRows.map(y => lCols.map(x => {
        const isVac = (x === 76 && y === 92) || (x === 110 && y === 120)
        return isVac
          ? <circle key={`lv-${x}-${y}`} cx={x} cy={y} r={4.5} fill="none" stroke={defect} strokeWidth={1.3} strokeDasharray="2 2" />
          : <circle key={`la-${x}-${y}`} cx={x} cy={y} r={4.2} fill={white} opacity={0.72} />
      }))}
      {/* 入射离子碰撞并大角偏转 */}
      {A(16, 92, 70, 92, defect, 4)}
      {A(76, 92, 126, 56, defect, 4)}
      {/* 反冲硅原子级联 */}
      {A(76, 92, 106, 117, light, 3.8)}
      {A(110, 120, 134, 134, light, 3.8)}
      <circle cx={138} cy={136} r={4} fill={light} />
      {T(138, 52, '大角偏转', 12, defect)}
      {T(56, 138, '级联空位', 12, light)}
      {T(94, 158, '弹性撞击靶核，破坏晶格', 12, white)}
      {T(94, 176, '主导晶格损伤与非晶化', 12, defect)}

      {/* 右：电子阻止 */}
      {T(268, 34, '电子阻止 S_e（高能/轻离子）', 12, accent)}
      {rRows.map(y => rCols.map(x => <g key={`ra-${x}-${y}`}>
        <circle cx={x} cy={y} r={10} fill={metal} fillOpacity={0.14} />
        <circle cx={x} cy={y} r={4} fill={white} opacity={0.75} />
      </g>))}
      {/* 近直轨迹与电子激发 */}
      {A(192, 78, 340, 78, accent, 4.5)}
      {[230, 266, 302].map(x => <g key={`ex-${x}`}>
        {A(x, 78, x + 6, 62, metal, 3)}
        {A(x, 78, x + 6, 94, metal, 3)}
      </g>)}
      {T(268, 54, '轨迹近直', 12, accent)}
      {T(268, 138, '电子激发 / 电离', 12, metal)}
      {T(268, 158, '非弹性摩擦，几乎不移核', 12, white)}
      {T(268, 176, '主要化为热，晶格损伤小', 12, doped)}
    </>
  )
}

// 8.4 深挖：ZBL 核阻止与 Lindhard 电子阻止随能量趋势
function s4DeepDive() {
  // 真实约化能量 ε (log10 ε ∈ [-1.5, 1.0])：
  // ZBL 约化核阻止 s_n(ε) = 0.5 ln(1 + 1.1383ε) / (ε + 0.01321ε^0.21226 + 0.19593√ε)
  // Lindhard-Scharff 电子阻止 s_e(ε) = k_e √ε (取 k_e = 0.16)
  const xOf = (le: number) => 52 + ((le + 1.5) / 2.5) * 284
  const yOf = (s: number) => 138 - (s / 0.6) * 92
  const sn = (e: number) => (0.5 * Math.log(1 + 1.1383 * e)) / (e + 0.01321 * Math.pow(e, 0.21226) + 0.19593 * Math.sqrt(e))
  const se = (e: number) => 0.16 * Math.sqrt(e)

  const snPts: [number, number][] = []
  const sePts: [number, number][] = []
  const totPts: [number, number][] = []
  for (let i = 0; i <= 50; i++) {
    const le = -1.5 + (i * 2.5) / 50
    const e = Math.pow(10, le)
    const vn = sn(e), ve = se(e)
    snPts.push([xOf(le), yOf(vn)])
    sePts.push([xOf(le), yOf(ve)])
    totPts.push([xOf(le), yOf(vn + ve)])
  }
  // The intersection of these two reduced stopping functions, rounded to four decimals.
  const crossover = 2.337
  const leC = Math.log10(crossover)
  const xC = xOf(leC), yC = yOf(sn(crossover))

  return frame(
    '对数能量坐标下，核阻止 S_n(E) 在低能区先升后降，电子阻止 S_e(E) 按 √E 单调上升，两者交于特征能量 E_c',
    '读图：补充模型用 ZBL 型核阻止拟合与电子阻止 S_e=0.16√E 绘制，E 为约化能量，交点取决于所选系数。E<E_c 时核阻止主导（低能与射程末端损伤重），E>E_c 时电子阻止主导。教学示意非量测。',
    <>
      {T(180, 16, '阻止本领 S_n(E) 与 S_e(E) 随能量趋势', 13)}
      {L(52, 44, 52, 138, white)}
      {L(52, 138, 338, 138, white)}
      {L(xC, 48, xC, 138, light, 1.1, '3 3')}

      <path d={poly(totPts)} fill="none" stroke={white} strokeWidth={1.5} strokeDasharray="4 3" />
      <path d={poly(snPts)} fill="none" stroke={defect} strokeWidth={2.4} />
      <path d={poly(sePts)} fill="none" stroke={accent} strokeWidth={2.4} />
      <circle cx={xC} cy={yC} r={3.6} fill={light} />

      {T(46, 50, 'S(E)', 12, white, 'end')}
      {T(134, 96, 'S_n 核阻止', 12, defect)}
      {T(246, 52, '总 S_n+S_e', 12, white)}
      {T(306, 88, 'S_e ∝ √E', 12, accent)}
      {T(xC, 128, 'E_c', 12, light)}
      {T(124, 130, '核阻止主导', 12, defect)}
      {T(302, 130, '电子主导', 12, accent)}

      {T(196, 154, '离子能量 E（对数坐标）', 12, white)}
      {T(180, 176, '图中 E 为约化能量，非 keV 实测值', 12, light)}
    </>
  )
}

// 8.5 工程：退火激活（替位入格与固溶度上限）
function s5Engineering() {
  const lCols = [40, 74, 108, 142]
  const lRows = [60, 88, 116]
  const rCols = [212, 246, 280, 314]
  const rRows = [60, 88, 116]

  return frame(
    '左：注入态存在空位与损伤，杂质多停留在间隙位无电活性；右：退火修复晶格，杂质进入替位释放载流子，超固溶度者聚成非活性团簇',
    '读图：左为注入态，杂质多在间隙位且晶格有空位损伤，无法提供自由载流子；右为退火后，晶格修复且杂质替位入格电离，但浓度超过固溶度上限会形成非电活性团簇。教学示意非量测。',
    <>
      {T(180, 16, '退火电学激活：替位入格与固溶度上限', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：注入态 */}
      {T(92, 34, '注入态：间隙位未激活', 12, defect)}
      {lRows.map(y => lCols.map(x => {
        const isVac = (x === 74 && y === 88) || (x === 108 && y === 60)
        return <g key={`il-${x}-${y}`}>
          {x < 142 && !isVac && L(x, y, x + 34, y, mask, 0.9)}
          {y < 116 && !isVac && L(x, y, x, y + 28, mask, 0.9)}
          {isVac
            ? <circle cx={x} cy={y} r={4.5} fill="none" stroke={defect} strokeWidth={1.3} strokeDasharray="2 2" />
            : <circle cx={x} cy={y} r={4} fill={white} opacity={0.8} />}
        </g>
      }))}
      {/* 间隙杂质 */}
      {([[57, 74], [91, 102], [125, 74]] as [number, number][]).map(([x, y], i) => (
        <circle key={`id-${i}`} cx={x} cy={y} r={4.5} fill={light} stroke={dark} strokeWidth={1} />
      ))}
      {T(92, 138, '黄点: 间隙杂质  虚圈: 空位', 12, light)}
      {T(92, 158, '替位率低，几乎无载流子', 12, white)}
      {T(92, 176, '晶格损伤致迁移率极低', 12, defect)}

      {/* 右：退火激活态 */}
      {T(268, 34, '退火后：替位激活 + 团簇', 12, doped)}
      {rRows.map(y => rCols.map(x => {
        const isSub = (x === 246 && y === 88) || (x === 280 && y === 60)
        return <g key={`al-${x}-${y}`}>
          {x < 314 && L(x, y, x + 34, y, white, 0.9)}
          {y < 116 && L(x, y, x, y + 28, white, 0.9)}
          {isSub
            ? <g>
              <circle cx={x} cy={y} r={7.5} fill={doped} fillOpacity={0.25} />
              <circle cx={x} cy={y} r={4.5} fill={doped} />
            </g>
            : <circle cx={x} cy={y} r={4} fill={white} opacity={0.85} />}
        </g>
      }))}
      {/* 自由载流子与超固溶团簇 */}
      {T(234, 77, 'e⁻', 12, accent)}
      {T(296, 54, 'e⁻', 12, accent)}
      {([[296, 102], [304, 100], [300, 108]] as [number, number][]).map(([x, y], i) => (
        <circle key={`cl-${i}`} cx={x} cy={y} r={3.4} fill={defect} />
      ))}
      {T(268, 138, '绿点: 替位激活  红簇: 超固溶', 12, doped)}
      {T(268, 158, '晶格修复并释放自由载流子', 12, white)}
      {T(268, 176, '受固溶度上限约束', 12, light)}
    </>
  )
}

// 8.5 深挖：固相外延 (SPE) 与 EOR 缺陷带
function s5DeepDive() {
  const amorDots: [number, number][] = [
    [30, 62], [52, 70], [76, 58], [100, 66], [122, 60],
    [40, 84], [66, 88], [92, 82], [116, 88],
  ]
  const eorXs = [30, 54, 78, 102, 124]
  const eorRXs = [228, 254, 280, 306, 330]

  return frame(
    '左：大剂量注入形成表层非晶硅 a-Si，其下是 a/c 界面与单晶籽晶 c-Si；右：550–650°C 低温退火下以 c-Si 为籽晶自下而上固相外延，原 a/c 界面下方残留 EOR 缺陷带',
    '读图：左为注入致非晶化结构；右为低温固相外延（SPE）推进过程，结晶前沿自下而上再生单晶并将杂质高效纳入替位，但原 a/c 界面下方的末端范围（EOR）仍残留位错环。教学示意非量测。',
    <>
      {T(180, 16, '固相外延 (SPE)：低温重结晶与 EOR 缺陷', 13)}

      {/* 左：大剂量注入后 */}
      {T(76, 36, '大剂量注入后', 12, resist)}
      {R(16, 48, 120, 54, resist, 0.25)}
      <rect x={16} y={48} width={120} height={54} fill="none" stroke={resist} strokeWidth={1.2} />
      {amorDots.map(([x, y], i) => <circle key={`ad-${i}`} cx={x} cy={y} r={2.2} fill={resist} opacity={0.85} />)}
      {T(76, 78, '非晶硅 a-Si', 12, white)}

      {R(16, 102, 120, 16, defect, 0.2)}
      {eorXs.map(x => <circle key={`e1-${x}`} cx={x} cy={110} r={2.5} fill={defect} />)}
      {L(16, 102, 136, 102, light, 1.4, '3 2')}
      {T(76, 114, 'a/c 界面与过量 I', 12, light)}

      {R(16, 118, 120, 30, si)}
      {T(76, 137, '单晶籽晶 c-Si', 12, white)}

      {/* 中间退火箭头 */}
      {T(175, 84, '550–650°C', 12, light)}
      {A(148, 96, 202, 96, accent, 4.5)}
      {T(175, 112, '低温 SPE', 12, accent)}

      {/* 右：SPE 外延推进 */}
      {T(279, 36, '自下而上外延推进', 12, doped)}
      {R(214, 48, 130, 24, resist, 0.25)}
      <rect x={214} y={48} width={130} height={24} fill="none" stroke={resist} strokeWidth={1.2} />
      {T(279, 64, '剩余 a-Si', 12, white)}

      {R(214, 72, 130, 30, doped, 0.28)}
      {L(214, 72, 344, 72, accent, 1.8)}
      {A(230, 99, 230, 75, accent, 3.8)}
      {A(328, 99, 328, 75, accent, 3.8)}
      {T(279, 91, '外延再生 c-Si', 12, doped)}

      {R(214, 102, 130, 16, defect, 0.22)}
      {eorRXs.map(x => <ellipse key={`e2-${x}`} cx={x} cy={110} rx={5} ry={2.4} fill="none" stroke={defect} strokeWidth={1.3} />)}
      {T(279, 114, '残留 EOR 缺陷带', 12, defect)}

      {R(214, 118, 130, 30, si)}
      {T(279, 137, '单晶籽晶 c-Si', 12, white)}

      {T(180, 174, '低温高激活且扩散极小，但需关注 EOR 结漏电', 12, white)}
    </>
  )
}

// 8.6 工程：超浅结热预算（炉管 vs 尖峰 RTA vs 毫秒退火）
function s6Engineering() {
  // 对数时间坐标 lt = log10(t/s) ∈ [-3, 3] (1 ms ~ 1000 s)，温度 T ∈ [600, 1380] °C
  const xOf = (lt: number) => 56 + ((lt + 3) / 6) * 280
  const yOf = (temp: number) => 138 - ((temp - 600) / 780) * 94

  const lsaT = (lt: number) => 620 + 680 * Math.exp(-Math.pow((lt + 2.15) / 0.34, 2))
  const rtaT = (lt: number) => 620 + 460 * Math.exp(-Math.pow((lt - 0.15) / 0.48, 2))
  const furT = (lt: number) => 620 + 260 * 0.5 * (Math.tanh((lt - 1.25) / 0.22) - Math.tanh((lt - 2.75) / 0.22))

  const makeCurve = (fn: (lt: number) => number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 72; i++) {
      const lt = -3 + (i * 6) / 72
      pts.push([xOf(lt), yOf(fn(lt))])
    }
    return pts
  }

  return frame(
    '对数时间轴上对比三种退火：炉管低温长时、尖峰 RTA 秒级升温、毫秒退火 LSA 极高温极短时；示例假设激活的激活能高于扩散激活能，高温短时可兼顾高激活与超浅结',
    '读图：横轴为对数时间（1 ms 至 1000 s），纵轴为峰值温度。示例假设 E_a(激活) > E_a(扩散)，向左上角（更高温度、更短时间）推进可大幅提高固溶度与激活率，若累计扩散预算减小，特征扩散长度也会减小。教学示意非量测。',
    <>
      {T(180, 16, '超浅结热预算：高温短时抑扩散、提激活', 13)}
      {L(56, 44, 56, 138, white)}
      {L(56, 138, 338, 138, white)}

      <path d={poly(makeCurve(furT))} fill="none" stroke={metal} strokeWidth={2.2} />
      <path d={poly(makeCurve(rtaT))} fill="none" stroke={dielectric} strokeWidth={2.2} />
      <path d={poly(makeCurve(lsaT))} fill="none" stroke={accent} strokeWidth={2.5} />

      {/* 演进箭头 */}
      {A(276, 62, 148, 46, light, 4)}
      {T(224, 38, '结更浅 · 激活更高', 12, light)}

      {/* 曲线标签 */}
      {T(96, 44, '毫秒 LSA', 12, accent)}
      {T(204, 76, '尖峰 RTA', 12, dielectric)}
      {T(296, 98, '炉管退火', 12, metal)}

      {/* 坐标刻度 */}
      {T(50, yOf(1300) + 4, '1300°', 12, white, 'end')}
      {T(50, yOf(1000) + 4, '1000°', 12, white, 'end')}
      {T(50, yOf(700) + 4, '700°', 12, white, 'end')}

      {T(xOf(-3), 154, '1 ms', 12, accent, 'start')}
      {T(136, 154, '退火时间 t →', 12, white)}
      {T(340, 154, '10³ s', 12, metal, 'end')}

      {T(180, 176, '示例假设 E_a(激活) > E_a(扩散)：高温短时兼顾激活与浅结', 12, light)}
    </>
  )
}

// 8.6 深挖：瞬态增强扩散 (TED) 动力学与扩散长度
function s6DeepDive() {
  // Both panels share the same dimensionless time and enhancement model.
  const K = 999, tau = 0.08
  const lxOf = (t: number) => 44 + t * 124
  const lyOf = (ld: number) => 136 - (ld / 3.2) * 86
  const dPts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    const ratio = 1 + K * Math.exp(-t / tau)
    dPts.push([lxOf(t), lyOf(Math.log10(ratio))])
  }

  // 右图：扩散长度 L(t) ∝ sqrt(∫ D_eff dt) vs 平衡 sqrt(t)
  const rxOf = (t: number) => 204 + t * 134
  const ryOf = (v: number) => 136 - v * 84

  const maxX = Math.sqrt(1 + K * tau * (1 - Math.exp(-1 / tau)))
  const tedPts: [number, number][] = []
  const eqPts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    const xTed = Math.sqrt(t + K * tau * (1 - Math.exp(-t / tau))) / maxX * 0.92
    const xEq = Math.sqrt(t) / maxX * 0.92
    tedPts.push([rxOf(t), ryOf(xTed)])
    eqPts.push([rxOf(t), ryOf(xEq)])
  }

  return frame(
    '左：注入产生大量过饱和硅自间隙原子 I，使退火初期有效扩散率 D_eff 飙升千倍，随后随间隙复合回落至平衡值 D_eq；右：扩散长度在瞬态初期迅速增加，随后斜率趋缓',
    '读图：左为有效扩散率比值 D_eff/D_eq=1+999·exp(−t/τ)，τ 取归一化时长的 0.08。右图以同一参数画出相对扩散长度 √(∫D_eff dt) 与平衡扩散对照。实际结深还取决于初始剖面和背景浓度。教学示意非量测。',
    <>
      {T(180, 16, '瞬态增强扩散 (TED)：扩散率与特征扩散长度', 13)}
      {L(182, 28, 182, 178, mask, 1, '3 3')}

      {/* 左：D_eff/D_eq 衰减 */}
      {T(104, 34, '有效扩散率 D_eff / D_eq', 12, defect)}
      {L(44, 46, 44, 136, white)}
      {L(44, 136, 170, 136, white)}
      {L(44, lyOf(0), 170, lyOf(0), metal, 1.2, '3 3')}
      <path d={poly(dPts)} fill="none" stroke={defect} strokeWidth={2.4} />

      {T(38, lyOf(3) + 4, '10³', 12, white, 'end')}
      {T(38, lyOf(1.5) + 4, '10¹·⁵', 12, white, 'end')}
      {T(38, lyOf(0) + 4, '10⁰', 12, white, 'end')}
      {T(116, 68, '过饱和 I 驱动', 12, defect)}
      {T(124, 126, '回落至 D_eq', 12, metal)}
      {T(106, 152, '退火时间 t', 12, white)}
      {T(100, 174, 'B–I 对高速扩散后熄灭', 12, light)}

      {/* 右：扩散长度对比 */}
      {T(272, 34, '相对扩散长度', 12, accent)}
      {R(204, 48, 36, 88, defect, 0.14)}
      {L(204, 46, 204, 136, white)}
      {L(204, 136, 340, 136, white)}
      <path d={poly(eqPts)} fill="none" stroke={metal} strokeWidth={2} strokeDasharray="4 3" />
      <path d={poly(tedPts)} fill="none" stroke={defect} strokeWidth={2.4} />
      {A(rxOf(0.55), ryOf(0.09), rxOf(0.55), ryOf(0.87), light, 3.8)}

      {T(292, 58, '含 TED', 12, defect)}
      {T(296, 114, '平衡扩散', 12, metal)}
      {T(272, 152, '退火时间 t', 12, white)}
      {T(272, 174, '毫秒退火或共注入可抑 TED', 12, accent)}
    </>
  )
}

export default function Inline08({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch08-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch08-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch08-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch08-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch08-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch08-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
