import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, doped, accent, white, dark, defect, light, mask } = materials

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

// Abramowitz & Stegun 7.1.26 approximation for erfc(x) (x >= 0)
function erfc(x: number): number {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * z)
  const r = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z)
  return x >= 0 ? r : 2 - r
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

// 7.1 工程：掺杂位置（替位激活 vs 间隙/团簇未激活）
function s1Engineering() {
  const lCols = [44, 90, 136]
  const rCols = [224, 270, 316]
  const rows = [58, 90, 122]
  return frame(
    '左：施主原子取代硅晶格点成四键并释放自由电子，实现电学激活；右：杂质挤在晶格间隙或聚成团簇，不提供载流子且增强散射',
    '读图：左为替位掺杂（绿球取代 Si 格点成 4 键，释放自由电子 e⁻，属电学激活）；右为间隙原子与沉淀团簇（红球未入格点，不贡献导电反而散射载流子）。教学示意非量测。',
    <>
      {T(180, 16, '掺杂位置：替位激活 vs 间隙未激活', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '替位掺杂：电学激活', 12, doped)}
      {rows.map(y => lCols.map(x => <g key={`lb-${x}-${y}`}>
        {x < 136 && L(x, y, x + 46, y, mask, 1.2)}
        {y < 122 && L(x, y, x, y + 32, mask, 1.2)}
      </g>))}
      {rows.map(y => lCols.map(x => {
        const isDopant = x === 90 && y === 90
        return <g key={`ln-${x}-${y}`}>
          <circle cx={x} cy={y} r={isDopant ? 8 : 5} fill={isDopant ? doped : white} opacity={isDopant ? 1 : 0.85} />
          {isDopant && T(x, y + 4, 'P', 12, dark)}
        </g>
      }))}
      {A(97, 84, 108, 75, accent, 3.5)}
      <circle cx={112} cy={73} r={3.5} fill={accent} />
      {T(118, 77, 'e⁻', 12, accent, 'start')}
      {T(90, 152, '占据 Si 格点成 4 键', 12, white)}
      {T(90, 172, '释放载流子 → 贡献导电', 12, doped)}

      {T(270, 34, '间隙/团簇：未激活', 12, defect)}
      {rows.map(y => rCols.map(x => <g key={`rb-${x}-${y}`}>
        {x < 316 && L(x, y, x + 46, y, mask, 1.2)}
        {y < 122 && L(x, y, x, y + 32, mask, 1.2)}
      </g>))}
      {rows.map(y => rCols.map(x => (
        <circle key={`rn-${x}-${y}`} cx={x} cy={y} r={5} fill={white} opacity={0.85} />
      )))}
      <circle cx={247} cy={74} r={5.5} fill={defect} />
      <circle cx={293} cy={106} r={11} fill={defect} opacity={0.2} stroke={defect} strokeWidth={1} strokeDasharray="3 2" />
      <circle cx={289} cy={104} r={3.6} fill={defect} />
      <circle cx={297} cy={103} r={3.6} fill={defect} />
      <circle cx={293} cy={110} r={3.6} fill={defect} />
      {T(270, 152, '挤在间隙或聚成沉淀簇', 12, white)}
      {T(270, 172, '不产生载流子，且增散射', 12, light)}
    </>
  )
}

// 7.1 深挖：薄层电阻积分与激活浓度
function s1DeepDive() {
  // Gaussian total concentration C_tot(x) = 10^20.6 * exp(-(x/0.29)^2)
  // Solid solubility cap C_sol = 10^19.7, substrate C_B = 10^16.6
  const xOf = (x: number) => 54 + x * 168
  const yOf = (logC: number) => 138 - (logC - 16) / 5 * 96
  const logC0 = 20.6
  const logSol = 19.7
  const logCb = 16.6
  const lam = 0.29
  const xj = lam * Math.sqrt((logC0 - logCb) * Math.LN10)
  const xSol = lam * Math.sqrt((logC0 - logSol) * Math.LN10)

  const totPts: [number, number][] = []
  const actPts: [number, number][] = []
  const areaPts: [number, number][] = [[xOf(0), yOf(logCb)]]
  const inactPts: [number, number][] = []

  for (let i = 0; i <= 40; i++) {
    const x = i / 40
    const logC = logC0 - (x * x) / (lam * lam * Math.LN10)
    const clamped = Math.max(16, logC)
    totPts.push([xOf(x), yOf(clamped)])
    const logAct = Math.min(logSol, clamped)
    actPts.push([xOf(x), yOf(logAct)])
    if (x <= xj) areaPts.push([xOf(x), yOf(logAct)])
    if (x <= xSol) inactPts.push([xOf(x), yOf(clamped)])
  }
  areaPts.push([xOf(xj), yOf(logCb)])
  inactPts.push([xOf(xSol), yOf(logSol)], [xOf(0), yOf(logSol)])

  return frame(
    '对数浓度-深度图：总掺杂曲线顶部超过固溶度限 C_sol 的部分未激活，下方阴影区为激活浓度 N_act，其自表面至结深 x_j 的电导积分决定薄层电阻 R_s',
    '读图：虚线为总化学浓度 C_tot，绿实线为受固溶度 C_sol 截顶的激活浓度 N_act；R_s⁻¹ 等于 0 至 x_j 间阴影区 qμN_act 的积分，超限红区不降阻。教学示意非量测。',
    <>
      {T(180, 16, '薄层电阻积分与固溶度激活上限', 13)}
      {L(54, 40, 54, 138, white)}
      {L(54, 138, 224, 138, white)}

      <path d={`${poly(areaPts)} Z`} fill={doped} opacity={0.22} />
      <path d={`${poly(inactPts)} Z`} fill={defect} opacity={0.32} />

      {L(54, yOf(logSol), 222, yOf(logSol), defect, 1.2, '3 3')}
      {L(54, yOf(logCb), 222, yOf(logCb), mask, 1.2, '3 3')}
      {L(xOf(xj), yOf(logCb), xOf(xj), 138, light, 1.2, '2 2')}

      <path d={poly(totPts)} fill="none" stroke={defect} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={poly(actPts)} fill="none" stroke={doped} strokeWidth={2.4} />
      <circle cx={xOf(xj)} cy={yOf(logCb)} r={3.2} fill={light} />

      {T(48, yOf(21) + 4, '10²¹', 12, white, 'end')}
      {T(48, yOf(19) + 4, '10¹⁹', 12, white, 'end')}
      {T(48, yOf(17) + 4, '10¹⁷', 12, white, 'end')}
      {T(54, 154, '0', 12)}
      {T(xOf(xj), 154, 'x_j', 12, light)}
      {T(138, 154, '深度 x', 12)}

      {T(126, yOf(logSol) - 6, 'C_sol', 12, defect)}
      {T(106, yOf(18.1), '激活区', 12, doped)}
      {T(216, yOf(logCb) - 5, 'C_B', 12, mask, 'end')}

      {T(234, 52, '红区：超限未激活', 12, defect, 'start')}
      {T(234, 72, '绿线：N_act(x)', 12, doped, 'start')}
      {T(234, 98, '电导积分关系：', 12, white, 'start')}
      {T(234, 118, '1/R_s = ∫qμN dx', 12, accent, 'start')}
      {T(234, 138, '积分域：0 → x_j', 12, light, 'start')}

      {T(180, 178, '超固溶度掺杂不降 R_s，仅绿影激活区贡献导电', 12, white)}
    </>
  )
}

// 7.2 工程：原子扩散（随机跃迁与宏观净通量）
function s2Engineering() {
  const leftAtoms: [number, number][] = [
    [40, 52], [62, 48], [84, 54], [104, 50],
    [48, 70], [72, 68], [96, 72],
    [42, 88], [68, 86], [94, 90],
  ]
  const midAtoms: [number, number][] = [[148, 54], [176, 62], [202, 56], [160, 84], [192, 86]]
  const rightAtoms: [number, number][] = [[268, 60], [306, 82]]

  const cPts: [number, number][] = []
  for (let i = 0; i <= 32; i++) {
    const u = i / 32
    const x = 32 + u * 296
    const y = 114 + (1 - erfc(u * 1.6)) * 38
    cPts.push([x, y])
  }

  return frame(
    '上：左高浓度、中过渡、右低浓度三区杂质做随机跃迁，向右跃迁数多于向左；下：宏观浓度梯度驱动净通量 J = -D dC/dx 向右',
    '读图：上栏示相邻晶面，单原子左右跃迁概率相同，但左侧基数大故向右跃迁通量远大于向左；下栏示宏观浓度 C(x) 下降曲线与净通量 J = −D·∂C/∂x。教学示意非量测。',
    <>
      {T(180, 16, '原子扩散：微观随机跃迁与宏观净通量', 13)}
      {R(24, 42, 104, 56, doped, 0.12)}
      {R(128, 42, 104, 56, accent, 0.08)}
      {R(232, 42, 104, 56, metal, 0.06)}
      {L(128, 42, 128, 98, mask, 1.2, '3 3')}
      {L(232, 42, 232, 98, mask, 1.2, '3 3')}
      {T(76, 36, '高浓度 C₁', 12, doped)}
      {T(180, 36, '中浓度 C₂', 12, accent)}
      {T(284, 36, '低浓度 C₃', 12, metal)}

      {leftAtoms.map(([x, y], i) => <circle key={`la-${i}`} cx={x} cy={y} r={3.6} fill={doped} />)}
      {midAtoms.map(([x, y], i) => <circle key={`ma-${i}`} cx={x} cy={y} r={3.6} fill={accent} />)}
      {rightAtoms.map(([x, y], i) => <circle key={`ra-${i}`} cx={x} cy={y} r={3.6} fill={metal} />)}

      {A(110, 60, 146, 60, accent, 4.5)}
      {A(140, 78, 118, 78, defect, 3.5)}
      {A(216, 60, 248, 60, accent, 4)}
      {A(242, 78, 224, 78, defect, 3)}

      {L(28, 108, 28, 156, white)}
      {L(28, 156, 336, 156, white)}
      <path d={poly(cPts)} fill="none" stroke={accent} strokeWidth={2.3} />
      {T(46, 126, 'C(x)', 12, accent)}
      {A(136, 134, 224, 134, light, 5)}
      {T(180, 124, '净通量 J = −D·∂C/∂x', 12, light)}
      {T(324, 148, 'x', 12, white)}

      {T(180, 178, '微观跃迁无方向，数量差造就宏观沿梯度扩散', 12, white)}
    </>
  )
}

// 7.2 深挖：Arrhenius 图（log10 D vs 1000/T）
function s2DeepDive() {
  // D(T) = D0 * exp(-Ea / (kB * T)), kB = 8.6173e-5 eV/K
  // u = 1000 / T in [0.68, 0.92] K^-1 => T in [1087 K (814 C), 1471 K (1197 C)]
  const kB = 8.6173e-5
  const xOf = (u: number) => 62 + (u - 0.68) / 0.24 * 270
  const yOf = (logD: number) => 142 - (logD + 17) / 6 * 96
  const linePts = (D0: number, Ea: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 24; i++) {
      const u = 0.69 + i * 0.21 / 24
      const logD = Math.log10(D0) - (Ea * u / 1000) / (kB * Math.LN10)
      if (logD >= -17 && logD <= -11) out.push([xOf(u), yOf(logD)])
    }
    return out
  }
  const bPts = linePts(1.0, 3.50)
  const asPts = linePts(9.17, 3.99)

  // Slope triangle on B line between u1=0.74 and u2=0.82
  const u1 = 0.74, u2 = 0.82
  const logD1 = Math.log10(1.0) - (3.50 * u1 / 1000) / (kB * Math.LN10)
  const logD2 = Math.log10(1.0) - (3.50 * u2 / 1000) / (kB * Math.LN10)

  const tempTicks: { label: string; u: number }[] = [
    { label: '1150°C', u: 1000 / (1150 + 273.15) },
    { label: '1000°C', u: 1000 / (1000 + 273.15) },
    { label: '850°C', u: 1000 / (850 + 273.15) },
  ]

  return frame(
    'Arrhenius 半对数图：横轴为 1000/T（左高温右低温），纵轴为扩散系数 D（cm²/s），B 线较平缓而 As 线更陡峭，斜率与激活能 -Ea 成正比',
    '读图：按原书表取 B（D₀=1.0 cm²/s，E_a=3.50 eV）与 As（D₀=9.17 cm²/s，E_a=3.99 eV），将 D = D₀ exp(−E_a/k_B T) 绘于 log D（cm²/s）对 1000/T 坐标。左高 T 右低 T，斜率越陡代表激活能 E_a 越大（As 比 B 更陡），温度微变即可令 D 跨越量级。教学示意非量测。',
    <>
      {T(180, 16, 'Arrhenius 图：扩散系数与激活能斜率', 13)}
      {T(14, 31, 'D (cm²/s)', 11, white, 'start')}
      {L(62, 44, 62, 142, white)}
      {L(62, 142, 334, 142, white)}

      {tempTicks.map(tk => <g key={tk.label}>
        {L(xOf(tk.u), 44, xOf(tk.u), 142, mask, 0.9, '3 3')}
        {T(xOf(tk.u), 38, tk.label, 12, light)}
      </g>)}

      <path d={poly(bPts)} fill="none" stroke={accent} strokeWidth={2.4} />
      <path d={poly(asPts)} fill="none" stroke={dielectric} strokeWidth={2.4} />

      {/* Slope triangle */}
      {L(xOf(u1), yOf(logD1), xOf(u2), yOf(logD1), metal, 1.3, '3 2')}
      {L(xOf(u2), yOf(logD1), xOf(u2), yOf(logD2), metal, 1.3, '3 2')}
      {T(xOf(u2) + 6, (yOf(logD1) + yOf(logD2)) / 2 + 4, '斜率∝−E_a', 12, metal, 'start')}

      {T(114, 62, 'B (3.50 eV)', 12, accent)}
      {T(234, 134, 'As (3.99 eV)', 12, dielectric)}

      {T(56, yOf(-11) + 4, '10⁻¹¹', 12, white, 'end')}
      {T(56, yOf(-13) + 4, '10⁻¹³', 12, white, 'end')}
      {T(56, yOf(-15) + 4, '10⁻¹⁵', 12, white, 'end')}
      {T(56, yOf(-17) + 4, '10⁻¹⁷', 12, white, 'end')}

      {T(xOf(0.70), 156, '0.70', 12)}
      {T(xOf(0.80), 156, '0.80', 12)}
      {T(xOf(0.90), 156, '0.90', 12)}
      {T(198, 176, '1000 / T (K⁻¹) ← 温度升高', 12, white)}
    </>
  )
}

// 7.3 工程：恒定源 (erfc) vs 有限源 (Gaussian)
function s3Engineering() {
  // Left: constant source C/Cs = erfc(x / L)
  const lxOf = (u: number) => 24 + u * 140
  const yOf = (v: number) => 140 - v * 86
  const erfcPts = (Lscale: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 32; i++) {
      const u = i / 32
      out.push([lxOf(u), yOf(erfc(u / Lscale))])
    }
    return out
  }

  // Right: limited source C = (A / L) * exp(-u^2 / (2 L^2)), constant area
  const rxOf = (u: number) => 198 + u * 140
  const gaussPts = (Lscale: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 32; i++) {
      const u = i / 32
      const v = (0.22 / Lscale) * Math.exp(-(u * u) / (2 * Lscale * Lscale))
      out.push([rxOf(u), yOf(v)])
    }
    return out
  }

  return frame(
    '左：恒定源扩散表面浓度 C_s 固定，曲线按 erfc 随时间外扩且总剂量 Q 增大；右：有限源扩散总剂量 Q 守恒，高斯峰随时间压低并展宽',
    '读图：左为恒定源预淀积（表面钉扎于 C_s，随 t₁→t₂ 按 erfc 推进、积分剂量 Q 递增）；右为有限源推进退火（面积 Q 守恒，高斯峰值降而展宽）。教学示意非量测。',
    <>
      {T(180, 16, '恒定源 (erfc) vs 有限源 (Gaussian)', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(94, 34, '恒定源：C_s 固定', 12, accent)}
      {L(24, 48, 24, 140, white)}
      {L(24, 140, 166, 140, white)}
      {L(24, yOf(1), 62, yOf(1), light, 1, '3 2')}
      {T(66, yOf(1) + 4, 'C_s', 12, light, 'start')}
      <path d={poly(erfcPts(0.24))} fill="none" stroke={metal} strokeWidth={2} />
      <path d={poly(erfcPts(0.56))} fill="none" stroke={accent} strokeWidth={2.4} />
      {A(52, 92, 84, 92, light, 4)}
      {T(40, 118, 't₁', 12, metal)}
      {T(106, 94, 't₂', 12, accent)}
      {T(94, 156, '深度 x（面积 Q 递增）', 12, white)}
      {T(94, 174, '预淀积：erfc(x/2√Dt)', 12, accent)}

      {T(270, 34, '有限源：剂量 Q 守恒', 12, dielectric)}
      {L(198, 48, 198, 140, white)}
      {L(198, 140, 340, 140, white)}
      <path d={poly(gaussPts(0.22))} fill="none" stroke={metal} strokeWidth={2} />
      <path d={poly(gaussPts(0.46))} fill="none" stroke={dielectric} strokeWidth={2.4} />
      {A(212, 62, 212, 92, light, 4)}
      {A(248, 116, 280, 116, light, 4)}
      {T(234, 66, 't₁', 12, metal)}
      {T(292, 108, 't₂', 12, dielectric)}
      {T(270, 156, '深度 x（面积 Q 守恒）', 12, white)}
      {T(270, 174, '推进退火：高斯展宽', 12, dielectric)}
    </>
  )
}

// 7.3 深挖：结深公式读图（半对数抛物线交点）
function s3DeepDive() {
  // log10 C(x) = log10 C0 - x^2 / (4 Dt * ln 10)
  // Let L = 2*sqrt(Dt): curve1 L=0.22, logC0=19.5; curve2 L=0.33, logC0=19.2
  const xOf = (x: number) => 56 + x / 1.15 * 276
  const yOf = (logC: number) => 140 - (logC - 15) / 5 * 96
  const logCb = 16.0
  const makeGaussLog = (logC0: number, L2: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const x = i * 1.15 / 40
      const logC = logC0 - (x * x) / (L2 * L2 * Math.LN10)
      if (logC >= 15) out.push([xOf(x), yOf(logC)])
    }
    return out
  }
  const xj1 = 0.22 * Math.sqrt((19.5 - logCb) * Math.LN10)
  const xj2 = 0.33 * Math.sqrt((19.2 - logCb) * Math.LN10)

  return frame(
    '半对数坐标中有限源高斯分布呈下凹抛物线，与衬底背景浓度 C_B 水平线的交点即为结深 x_j = 2 sqrt(Dt ln(C0/CB))',
    '读图：纵轴取对数后高斯曲线化为下凹抛物线，与背景浓度 C_B 交点即冶金结深 x_j。固定 C₀/C_B 时，x_j ∝ √Dt。若保持总剂量不变，C₀ 也随时间下降，须同时更新对数项。教学示意非量测。',
    <>
      {T(180, 16, '结深公式读图：半对数交点定 x_j', 13)}
      {L(56, 42, 56, 140, white)}
      {L(56, 140, 336, 140, white)}

      {L(56, yOf(logCb), 334, yOf(logCb), mask, 1.3, '4 3')}
      <path d={poly(makeGaussLog(19.5, 0.22))} fill="none" stroke={accent} strokeWidth={2.3} />
      <path d={poly(makeGaussLog(19.2, 0.33))} fill="none" stroke={dielectric} strokeWidth={2.3} />

      {L(xOf(xj1), yOf(logCb), xOf(xj1), 140, accent, 1.2, '2 2')}
      {L(xOf(xj2), yOf(logCb), xOf(xj2), 140, dielectric, 1.2, '2 2')}
      <circle cx={xOf(xj1)} cy={yOf(logCb)} r={3.5} fill={accent} />
      <circle cx={xOf(xj2)} cy={yOf(logCb)} r={3.5} fill={dielectric} />
      {A(xOf(xj1) + 6, yOf(logCb) - 10, xOf(xj2) - 6, yOf(logCb) - 10, light, 4)}
      {T((xOf(xj1) + xOf(xj2)) / 2, yOf(logCb) - 16, 'Dt 增大', 12, light)}

      <rect x={176} y={42} width={156} height={26} rx={4} fill={dark} stroke={accent} strokeWidth={1.2} />
      {T(254, 59, 'x_j = 2√(Dt·ln(C₀/C_B))', 12, accent)}

      {T(64, yOf(19.5) + 4, 'C₀', 12, accent, 'start')}
      {T(332, yOf(logCb) - 6, '衬底 C_B', 12, mask, 'end')}

      {T(50, yOf(20) + 4, '10²⁰', 12, white, 'end')}
      {T(50, yOf(18) + 4, '10¹⁸', 12, white, 'end')}
      {T(50, yOf(16) + 4, '10¹⁶', 12, white, 'end')}

      {T(xOf(xj1), 155, 'x_j1', 12, accent)}
      {T(xOf(xj2), 155, 'x_j2', 12, dielectric)}
      {T(196, 176, '深度 x（半对数图与 C_B 交点即结深）', 12, white)}
    </>
  )
}

// 7.4 工程：热预算（温度曲线 T(t) 与等效 ∫D(t)dt 面积）
function s4Engineering() {
  // Normalized time u in [0, 1] -> x in [50, 338]
  // Three thermal steps: low-T long (800 C), furnace (1000 C), spike RTA (1080 C)
  const kB = 8.6173e-5
  const Ea = 3.5
  const Tof = (u: number): number => {
    if (u < 0.05) return 600 + (u / 0.05) * 200
    if (u < 0.36) return 800
    if (u < 0.42) return 800 + ((u - 0.36) / 0.06) * 200
    if (u < 0.68) return 1000
    if (u < 0.74) return 1000 - ((u - 0.68) / 0.06) * 400
    if (u < 0.84) return 600
    if (u < 0.88) return 600 + ((u - 0.84) / 0.04) * 440
    if (u < 0.92) return 1040 - ((u - 0.88) / 0.04) * 440
    return 600
  }
  const Drel = (Tc: number) => Math.exp(-(Ea / kB) * (1 / (Tc + 273.15) - 1 / (1040 + 273.15)))

  const xOf = (u: number) => 50 + u * 288
  const yT = (Tc: number) => 88 - (Tc - 550) / 540 * 48
  const yD = (d: number) => 152 - d * 46

  const tPts: [number, number][] = []
  const dPts: [number, number][] = []
  const areaFurnace: [number, number][] = []
  const areaSpike: [number, number][] = []

  for (let i = 0; i <= 100; i++) {
    const u = i / 100
    const Tc = Tof(u)
    const d = Drel(Tc)
    tPts.push([xOf(u), yT(Tc)])
    dPts.push([xOf(u), yD(d)])
    if (u >= 0.36 && u <= 0.74) areaFurnace.push([xOf(u), yD(d)])
    if (u >= 0.84 && u <= 0.92) areaSpike.push([xOf(u), yD(d)])
  }
  const furnacePoly = [[xOf(0.36), yD(0)], ...areaFurnace, [xOf(0.74), yD(0)]] as [number, number][]
  const spikePoly = [[xOf(0.84), yD(0)], ...areaSpike, [xOf(0.92), yD(0)]] as [number, number][]

  return frame(
    '上轨为多步工艺温度 T(t)（低温长时、高温炉管、尖峰 RTA）；下轨为对应瞬时扩散率 D(T(t))，阴影面积之和即有效热预算 ∫Ddt',
    '读图：上为温度历程 T(t)，下为由指数关系换算的瞬时 D(t)。低温长时几乎无面积，高温炉管贡献最大面积，尖峰 RTA 虽 T 最高但极短故面积受控。教学示意非量测。',
    <>
      {T(180, 16, '热预算：温度曲线 T(t) 与等效 ∫Ddt 面积', 13)}

      {L(50, 34, 50, 88, white)}
      {L(50, 88, 340, 88, white)}
      <path d={poly(tPts)} fill="none" stroke={metal} strokeWidth={2.2} />
      {T(44, 44, 'T(t)', 12, metal, 'end')}
      {T(108, 60, '低温长时', 12, white)}
      {T(208, 44, '高温退火', 12, accent)}
      {T(302, 34, '尖峰 RTA', 12, dielectric)}

      {L(50, 102, 50, 152, white)}
      {L(50, 152, 340, 152, white)}
      <path d={`${poly(furnacePoly)} Z`} fill={accent} opacity={0.35} />
      <path d={`${poly(spikePoly)} Z`} fill={dielectric} opacity={0.5} />
      <path d={poly(dPts)} fill="none" stroke={accent} strokeWidth={2.2} />
      {T(44, 114, 'D(t)', 12, accent, 'end')}
      {T(108, 144, '面积 ≈ 0', 12, mask)}
      {T(208, 134, '主热预算', 12, light)}
      {T(282, 116, '尖窄', 12, dielectric, 'end')}

      {T(180, 176, '等效 (Dt)_eff = ∫D(T(t))dt，决定最终扩散长度', 12, light)}
    </>
  )
}

// 7.4 深挖：显式差分网格稳定性（FTCS，r <= 0.5 vs r > 0.5）
function s4DeepDive() {
  // Run exact 1D explicit FTCS for 6 steps from a center spike C[6]=1 on 13 grid nodes
  const runFTCS = (r: number, steps: number): number[] => {
    let c: number[] = Array.from({ length: 13 }, (_, i) => (i === 6 ? 1 : 0))
    for (let s = 0; s < steps; s++) {
      const next: number[] = [...c]
      for (let i = 1; i < 12; i++) {
        next[i] = c[i] + r * (c[i + 1] - 2 * c[i] + c[i - 1])
      }
      c = next
    }
    return c
  }
  const stable = runFTCS(0.4, 6)
  const unstable = runFTCS(0.62, 6)

  const lxOf = (i: number) => 24 + i / 12 * 140
  const lyOf = (v: number) => 126 - v * 200
  const rxOf = (i: number) => 198 + i / 12 * 140
  const ryOf = (v: number) => 104 - Math.max(-0.75, Math.min(1.0, v)) * 48

  const lPts: [number, number][] = stable.map((v, i) => [lxOf(i), lyOf(v)])
  const rPts: [number, number][] = unstable.map((v, i) => [rxOf(i), ryOf(v)])

  return frame(
    '左：步长参数 r = D dt/dx^2 = 0.40 <= 0.5 时，显式差分 6 步后光滑收敛为钟形；右：r = 0.62 > 0.5 时高频误差放大产生正负锯齿振荡',
    '读图：对中心脉冲执行 6 步一维显式差分 C_iⁿ⁺¹ = C_iⁿ + r(C_{i+1}−2C_i+C_{i-1})。左 r=0.40 平滑守恒；右 r=0.62 越过 C=0 线剧烈锯齿发散。教学示意非量测。',
    <>
      {T(180, 16, '显式差分稳定性：r = DΔt / Δx² ≤ 0.5', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(94, 34, 'r = 0.40 ≤ 0.5（稳定）', 12, doped)}
      {L(24, 52, 24, 134, white)}
      {L(24, 126, 166, 126, mask, 1, '3 2')}
      <path d={poly(lPts)} fill="none" stroke={doped} strokeWidth={2.2} />
      {lPts.map(([x, y], i) => <circle key={`ls-${i}`} cx={x} cy={y} r={2.4} fill={doped} />)}
      {T(30, 122, 'C=0', 12, mask, 'start')}
      {T(94, 152, '空间网格节点 x_i', 12, white)}
      {T(94, 172, '平滑衰减，无非物理负值', 12, doped)}

      {T(270, 34, 'r = 0.62 > 0.5（振荡）', 12, defect)}
      {L(198, 52, 198, 138, white)}
      {L(198, 104, 340, 104, light, 1.1, '3 2')}
      <path d={poly(rPts)} fill="none" stroke={defect} strokeWidth={2} />
      {rPts.map(([x, y], i) => <circle key={`rs-${i}`} cx={x} cy={y} r={2.4} fill={defect} />)}
      {T(204, 100, 'C=0', 12, light, 'start')}
      {T(270, 152, '网格节点（出现负值发散）', 12, white)}
      {T(270, 172, '须缩 Δt 或改隐式格式', 12, defect)}
    </>
  )
}

// 7.5 工程：界面分凝（硼耗尽 vs 磷堆积）
function s5Engineering() {
  // Left (Boron, m < 1): SiO2 high, Si depleted near interface then recovers via 1 - 0.55*erfc
  const bSiPts: [number, number][] = []
  for (let i = 0; i <= 24; i++) {
    const u = i / 24
    const y = 92 + 34 * erfc(u * 2.1)
    bSiPts.push([82 + u * 82, y])
  }
  // Right (Phosphorus, m > 1): SiO2 low, Si piles up near interface then decays via 1 + 0.65*erfc
  const pSiPts: [number, number][] = []
  for (let i = 0; i <= 24; i++) {
    const u = i / 24
    const y = 96 - 40 * erfc(u * 2.1)
    pSiPts.push([258 + u * 82, y])
  }

  return frame(
    '左：硼分凝系数 m < 1，热氧化时被 SiO2 吸走导致硅近表面耗尽；右：磷分凝系数 m > 1，被氧化界面排挤在硅侧形成堆积峰',
    '读图：分凝系数 m = C_Si / C_SiO₂ 决定界面两侧浓度跳变。左为硼（m≈0.3<1，氧化层吸硼致硅表耗尽）；右为磷（m≈10>1，氧化推进排磷致硅表堆积）。教学示意非量测。',
    <>
      {T(180, 16, '界面分凝 (m = C_Si/C_SiO₂)：硼耗尽 vs 磷堆积', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, '硼 B：m ≈ 0.3 < 1', 12, defect)}
      {R(20, 44, 62, 94, dielectric, 0.18)}
      {R(82, 44, 82, 94, si, 0.45)}
      {L(82, 44, 82, 138, white, 1.5)}
      {L(20, 92, 164, 92, mask, 1, '3 3')}
      <path d={poly([[22, 62], [82, 62]])} fill="none" stroke={defect} strokeWidth={2.3} />
      {L(82, 62, 82, 126, defect, 1.4, '2 2')}
      <path d={poly(bSiPts)} fill="none" stroke={defect} strokeWidth={2.3} />
      {T(51, 56, '吸走', 12, light)}
      {T(124, 126, '硅表耗尽', 12, defect)}
      {T(51, 154, 'SiO₂', 12, dielectric)}
      {T(123, 154, 'Si', 12, white)}
      {T(92, 174, '近界面受主减少，降 V_th', 12, light)}

      {T(268, 34, '磷 P：m ≈ 10 > 1', 12, doped)}
      {R(196, 44, 62, 94, dielectric, 0.18)}
      {R(258, 44, 82, 94, si, 0.45)}
      {L(258, 44, 258, 138, white, 1.5)}
      {L(196, 96, 340, 96, mask, 1, '3 3')}
      <path d={poly([[198, 128], [258, 128]])} fill="none" stroke={doped} strokeWidth={2.3} />
      {L(258, 128, 258, 56, doped, 1.4, '2 2')}
      <path d={poly(pSiPts)} fill="none" stroke={doped} strokeWidth={2.3} />
      {T(227, 122, '低溶', 12, mask)}
      {T(302, 62, '硅表堆积', 12, doped)}
      {T(227, 154, 'SiO₂', 12, dielectric)}
      {T(299, 154, 'Si', 12, white)}
      {T(268, 174, '氧化推进排挤，形成尖峰', 12, doped)}
    </>
  )
}

// 7.5 深挖：电场漂移（高浓度自建电场与增强因子 h）
function s5DeepDive() {
  // h(C/ni) = 1 + (C/ni) / sqrt((C/ni)^2 + 4), log10(C/ni) in [-2, 2]
  const xOf = (lg: number) => 204 + (lg + 2) / 4 * 134
  const yOf = (h: number) => 138 - (h - 0.8) / 1.4 * 88
  const hPts: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const lg = -2 + i * 4 / 40
    const r = Math.pow(10, lg)
    const h = 1 + r / Math.sqrt(r * r + 4)
    hPts.push([xOf(lg), yOf(h)])
  }
  const hAt1 = 1 + 1 / Math.sqrt(5)

  return frame(
    '左：高浓度下自由电子先行扩散，与后方正电施主离子分离产生自建电场 E_bi，拖拽离子加速扩散；右：场增强因子 h 随 C/ni 从 1 过渡至 2',
    '读图：左示自建电场成因（电子跑在前面，正电离施主在后，拉出向右内建电场 E_bi 助推离子）；右按 h = 1 + C/√(C²+4n_i²) 绘出曲线，C≫n_i 时，仅就电场贡献而言，通量趋于无场时的两倍。教学示意非量测。',
    <>
      {T(180, 16, '高浓度电场漂移与场增强因子 h', 13)}
      {L(176, 28, 176, 178, mask, 1, '3 3')}

      {T(92, 34, '电荷分离生内建电场', 12, accent)}
      {[56, 82, 108].map(y => <g key={`ion-${y}`}>
        <circle cx={40} cy={y} r={6.5} fill={doped} />
        {T(40, y + 4, '+', 12, dark)}
        <circle cx={142} cy={y} r={5.5} fill={metal} />
        {T(142, y + 4, '−', 12, dark)}
      </g>)}
      {T(40, 128, 'N_D⁺', 12, doped)}
      {T(142, 128, 'e⁻先行', 12, metal)}

      {A(56, 70, 126, 70, light, 4.5)}
      {T(91, 62, '自建电场 E_bi', 12, light)}
      {A(56, 96, 114, 96, accent, 4)}
      {T(91, 114, 'qE 助推离子', 12, accent)}

      {T(92, 152, '电子快扩散拉出电场', 12, white)}
      {T(92, 172, '拖着正离子加速前移', 12, light)}

      {T(270, 34, '场增强因子 h = D_eff / D', 12, accent)}
      {L(204, 48, 204, 138, white)}
      {L(204, 138, 342, 138, white)}
      {L(204, yOf(2), 338, yOf(2), mask, 1, '3 3')}
      {L(204, yOf(1), 338, yOf(1), mask, 1, '3 3')}
      <path d={poly(hPts)} fill="none" stroke={accent} strokeWidth={2.4} />
      <circle cx={xOf(0)} cy={yOf(hAt1)} r={3.5} fill={light} />

      {T(198, yOf(2) + 4, '2', 12, white, 'end')}
      {T(198, yOf(1) + 4, '1', 12, white, 'end')}
      {T(xOf(-2), 154, '10⁻²', 12)}
      {T(xOf(0), 154, '1', 12, light)}
      {T(xOf(2), 154, '10²', 12)}
      {T(272, 174, 'C / n_i（C≫n_i 时 h → 2）', 12, doped)}
    </>
  )
}

// 7.6 工程：空位 (V) 与自间隙 (I) 扩散机制
function s6Engineering() {
  const lCols = [44, 90, 136]
  const rCols = [224, 270, 316]
  const rows = [58, 90, 122]

  return frame(
    '左：空位机制中替位杂质跃入相邻空缺格点 V 实现迁移；右：间隙踢出机制中硅自间隙原子 I 将替位杂质踢入间隙快速移动',
    '读图：左为空位机制（杂质借邻近空位 V 换位，如 Sb 为主）；右为间隙踢出机制（自间隙硅原子 I 占格点并把杂质踢入间隙高速迁移，如 B/P 为主）。教学示意非量测。',
    <>
      {T(180, 16, '点缺陷介导扩散：空位 (V) 与自间隙 (I)', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '空位机制 (V)：跳入空位', 12, metal)}
      {rows.map(y => lCols.map(x => <g key={`vb-${x}-${y}`}>
        {x < 136 && L(x, y, x + 46, y, mask, 1.1)}
        {y < 122 && L(x, y, x, y + 32, mask, 1.1)}
      </g>))}
      {rows.map(y => lCols.map(x => {
        if (x === 136 && y === 90) {
          return <g key={`vn-${x}-${y}`}>
            <circle cx={x} cy={y} r={7.5} fill={dark} stroke={metal} strokeWidth={1.6} strokeDasharray="3 2" />
            {T(x, y + 4, 'V', 12, metal)}
          </g>
        }
        const isImp = x === 90 && y === 90
        return <circle key={`vn-${x}-${y}`} cx={x} cy={y} r={isImp ? 7 : 4.8} fill={isImp ? doped : white} opacity={isImp ? 1 : 0.82} />
      }))}
      {A(98, 79, 127, 79, accent, 4)}
      {T(113, 73, '换位', 12, accent)}
      {T(90, 152, '杂质跃入邻近空位', 12, white)}
      {T(90, 172, 'Sb 等主要受 [V] 控制', 12, metal)}

      {T(270, 34, '间隙踢出 (I)：I 踢出杂质', 12, dielectric)}
      {rows.map(y => rCols.map(x => <g key={`ib-${x}-${y}`}>
        {x < 316 && L(x, y, x + 46, y, mask, 1.1)}
        {y < 122 && L(x, y, x, y + 32, mask, 1.1)}
      </g>))}
      {rows.map(y => rCols.map(x => {
        const isImp = x === 270 && y === 90
        return <circle key={`in-${x}-${y}`} cx={x} cy={y} r={isImp ? 7 : 4.8} fill={isImp ? accent : white} opacity={isImp ? 1 : 0.82} />
      }))}
      <circle cx={246} cy={72} r={5.5} fill={dielectric} />
      {T(236, 76, 'I', 12, dielectric, 'end')}
      {A(252, 76, 263, 85, dielectric, 3.5)}
      {A(276, 95, 290, 105, accent, 3.5)}
      <circle cx={295} cy={109} r={5.5} fill={accent} opacity={0.75} />
      {T(270, 152, '自间隙 I 踢出杂质快移', 12, white)}
      {T(270, 172, 'B/P 为主，易致 OED/TED', 12, dielectric)}
    </>
  )
}

// 7.6 深挖：成对扩散（A + I ⇌ AI 与过饱和拖尾）
function s6DeepDive() {
  const steps = [
    { y: 42, text: '1. 结合：A + I → AI 对', color: dielectric },
    { y: 82, text: '2. 迁移：AI 低势垒快移', color: accent },
    { y: 122, text: '3. 解离：A 回位，释出 I', color: doped },
  ]

  // Right: log10 C vs depth x in [0, 1]
  // Equilibrium Gaussian vs TED with supersaturated interstitial tail
  const xOf = (x: number) => 204 + x * 136
  const yOf = (logC: number) => 138 - (logC - 15) / 5.5 * 88
  const eqPts: [number, number][] = []
  const tedPts: [number, number][] = []
  for (let i = 0; i <= 36; i++) {
    const x = i / 36
    const cEq = Math.pow(10, 20) * Math.exp(-(x / 0.25) * (x / 0.25))
    const cTed = Math.pow(10, 20) * Math.exp(-(x / 0.27) * (x / 0.27)) + Math.pow(10, 18.1) * Math.exp(-(x / 0.62) * (x / 0.62))
    const logEq = Math.log10(Math.max(1e15, cEq))
    const logTed = Math.log10(Math.max(1e15, cTed))
    if (logEq >= 15.05) eqPts.push([xOf(x), yOf(logEq)])
    if (logTed >= 15.05) tedPts.push([xOf(x), yOf(logTed)])
  }

  return frame(
    '左：替位杂质 A 与自间隙 I 结合为 AI 复合体快速迁移再解离的成对扩散循环；右：过饱和自间隙使成对扩散激增，在半对数剖面形成深拖尾',
    '读图：左为成对扩散三步循环（有效扩散率正比于 [I]/[I]_eq）；右为对数浓度剖面，注入损伤或氧化引入过饱和 I 后，成对迁移拉出明显深拖尾（TED/OED）。教学示意非量测。',
    <>
      {T(180, 16, '成对扩散 (A+I ⇌ AI) 与过饱和拖尾', 13)}
      {L(176, 28, 176, 178, mask, 1, '3 3')}

      {T(92, 34, '成对迁移循环', 12, accent)}
      {steps.map((s, i) => <g key={s.y}>
        <rect x={16} y={s.y} width={152} height={24} rx={4} fill={dark} stroke={s.color} strokeWidth={1.4} />
        {T(92, s.y + 16, s.text, 12, s.color)}
        {i < 2 && A(92, s.y + 24, 92, s.y + 38, light, 3.8)}
      </g>)}
      {T(92, 166, '有效 D ∝ [I] / [I]_eq', 12, light)}

      {T(270, 34, '过饱和 I 引发深拖尾', 12, defect)}
      {L(204, 48, 204, 138, white)}
      {L(204, 138, 342, 138, white)}
      <path d={poly(eqPts)} fill="none" stroke={white} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(tedPts)} fill="none" stroke={defect} strokeWidth={2.4} />
      {A(264, 112, 304, 112, light, 4)}
      {T(284, 104, '拖尾', 12, defect)}
      {T(236, 132, '平衡', 12, white)}

      {T(198, yOf(20) + 4, '10²⁰', 12, white, 'end')}
      {T(198, yOf(17) + 4, '10¹⁷', 12, white, 'end')}
      {T(272, 154, '深度 x（对数纵轴）', 12, white)}
      {T(272, 174, '注入损伤或氧化可使 I 过饱和', 12, light)}
    </>
  )
}

export default function Inline07({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch07-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch07-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch07-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch07-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch07-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch07-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
