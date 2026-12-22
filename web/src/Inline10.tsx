import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, gate, doped, accent, white, dark, defect, light, water, mask } = materials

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

// 10.1 工程：台阶覆盖（非共形 vs 共形沉积）
function s1Engineering() {
  return frame(
    '左：非共形沉积在沟槽顶面厚、拐角外凸、侧壁与槽底变薄，台阶覆盖率远小于1；右：共形沉积在顶面、侧壁与槽底厚度一致，台阶覆盖率接近100%',
    '读图：左为非共形沉积，顶面厚 t_top 而侧壁 t_side 极薄，拐角易悬垂；右为共形沉积，各面厚度均匀（SC = t_side/t_top ≈ 100%）。沟槽深宽比 AR = H/W 越高，保形填充越困难。教学示意非量测。',
    <>
      {T(180, 16, '台阶覆盖 (SC)：非共形 vs 共形沉积', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：非共形 */}
      {T(92, 34, '非共形：侧壁薄、拐角厚', 12, defect)}
      <path d="M20 78 L66 78 L66 128 L118 128 L118 78 L164 78 L164 146 L20 146 Z" fill={si} />
      <path d="M20 62 L70 62 Q76 62 76 72 L72 124 L112 124 L108 72 Q108 62 114 62 L164 62 L164 78 L118 78 L118 128 L66 128 L66 78 L20 78 Z" fill={dielectric} />
      {L(34, 62, 34, 78, dark, 1.4)}
      {T(42, 55, 't_top', 12, light)}
      {A(138, 56, 113, 98, defect, 4)}
      {T(142, 55, 't_side', 12, defect)}
      {T(92, 102, '薄壁', 12, defect)}
      {T(92, 162, 'SC = t_side / t_top ≪ 1', 12, defect)}
      {T(92, 178, '拐角悬垂，槽底覆盖差', 12, white)}

      {/* 右：共形 */}
      {T(268, 34, '共形：各面厚度一致', 12, accent)}
      <path d="M196 78 L242 78 L242 128 L294 128 L294 78 L340 78 L340 146 L196 146 Z" fill={si} />
      <path d="M196 66 L254 66 L254 116 L282 116 L282 66 L340 66 L340 78 L294 78 L294 128 L242 128 L242 78 L196 78 Z" fill={accent} opacity={0.85} />
      {L(214, 66, 214, 78, dark, 1.4)}
      {T(220, 56, 't_top', 12, accent)}
      {A(314, 58, 288, 94, doped, 4)}
      {T(318, 56, 't_side', 12, doped)}
      {L(268, 78, 268, 114, light, 1, '2 2')}
      {T(268, 100, 'H', 12, light)}
      {T(268, 162, 'SC ≈ 100%（均匀包覆）', 12, doped)}
      {T(268, 178, '深宽比 AR = H / W', 12, white)}
    </>
  )
}

// 10.1 深挖：晶圆面内 (WIW) 膜厚径向分布与均匀性指标
function s1DeepDive() {
  // 径向分布公式：Dome t(u) = 1.05 - 0.16*u^2; Bowl t(u) = 0.96 + 0.11*u^2, u in [-1, 1]
  const xOf = (u: number) => 184 + u * 136
  const yOf = (t: number) => 136 - (t - 0.8) / 0.35 * 88
  const domePts: [number, number][] = []
  const bowlPts: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const u = -1 + (i * 2) / 40
    domePts.push([xOf(u), yOf(1.05 - 0.16 * u * u)])
    bowlPts.push([xOf(u), yOf(0.96 + 0.11 * u * u)])
  }
  const meanY = yOf(0.997)
  const eeLeft = xOf(-0.88)
  const eeRight = xOf(0.88)
  const yMax = yOf(1.05)
  const yMinEff = yOf(1.05 - 0.16 * 0.88 * 0.88)

  return frame(
    '晶圆径向从-R到+R的膜厚轮廓图，青色实线示中厚边薄分布，黄色虚线示中薄边厚分布，左右灰红窄带为边缘排除区EE，右侧标出极差与均值关系',
    '读图：横轴为晶圆直径位置（−R 至 +R），青线为中厚边薄（Dome）、黄虚线为中薄边厚（Bowl）；量测常扣除边缘排除区（EE），用 NU = (t_max − t_min)/(2t̄) 或 σ/t̄ 评估面内均匀性。教学示意非量测。',
    <>
      {T(180, 16, '晶圆面内 (WIW) 膜厚分布与均匀性指标', 13)}
      {/* EE 区域 */}
      {R(xOf(-1), 42, eeLeft - xOf(-1), 94, defect, 0.18)}
      {R(eeRight, 42, xOf(1) - eeRight, 94, defect, 0.18)}
      {L(eeLeft, 42, eeLeft, 136, defect, 1, '3 2')}
      {L(eeRight, 42, eeRight, 136, defect, 1, '3 2')}

      {/* 坐标轴与均值线 */}
      {L(44, 42, 44, 136, white)}
      {L(44, 136, 328, 136, white)}
      {L(48, meanY, 320, meanY, mask, 1.2, '4 3')}
      {T(38, meanY + 4, 't̄', 12, light, 'end')}
      {T(44, 34, '膜厚 t', 12, white, 'start')}

      {/* 曲线 */}
      <path d={poly(bowlPts)} fill="none" stroke={dielectric} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(domePts)} fill="none" stroke={accent} strokeWidth={2.4} />
      <circle cx={xOf(0)} cy={yMax} r={3.2} fill={accent} />
      <circle cx={eeRight} cy={yMinEff} r={3.2} fill={accent} />

      {/* 极差标注 */}
      {L(xOf(0), yMax, eeRight + 10, yMax, light, 1, '2 2')}
      {L(eeRight, yMinEff, eeRight + 10, yMinEff, light, 1, '2 2')}
      {A(eeRight + 8, yMinEff, eeRight + 8, yMax, light, 3.5)}
      {T(324, (yMax + yMinEff) / 2 + 4, 'Δt', 12, light, 'start')}

      {T(142, 55, '中厚边薄', 12, accent)}
      {T(234, 62, '中薄边厚', 12, dielectric)}
      {T(xOf(-0.94), 56, 'EE', 12, defect)}
      {T(xOf(0.94), 56, 'EE', 12, defect)}

      {T(xOf(-1), 152, '−R', 12)}
      {T(xOf(0), 152, '中心 0', 12)}
      {T(xOf(1), 152, '+R', 12)}
      {T(180, 174, 'NU = (t_max − t_min) / (2t̄) × 100%（常用 1σ/t̄ 并评）', 12, light)}
    </>
  )
}

// 10.2 工程：CVD 边界层传质与表面反应模型
function s2Engineering() {
  return frame(
    '左：气相主流掠过晶圆，前驱体经停滞边界层扩散至表面反应成膜；右：对应浓度随高度剖面，边界层内由主流浓度Cg线性降至表面浓度Cs',
    '读图：左为物理剖面，主流前驱体经厚度 δ 的停滞边界层以通量 F₁ = h_g(C_g − C_s) 输运至表面，再以 F₂ = k_s C_s 反应成膜；右为对齐的浓度剖面，稳态时 F₁ = F₂。教学示意非量测。',
    <>
      {T(180, 16, 'CVD 气相传质与表面反应串联模型', 13)}
      {L(214, 28, 214, 152, mask, 1, '3 3')}

      {/* 左半：物理剖面 */}
      {R(18, 34, 184, 32, water, 0.16)}
      {R(18, 66, 184, 50, water, 0.30)}
      {R(18, 116, 184, 16, dielectric, 0.9)}
      {R(18, 132, 184, 18, si)}
      {L(18, 66, 202, 66, metal, 1.3, '4 3')}

      {A(30, 49, 88, 49, metal, 4)}
      {A(118, 49, 176, 49, metal, 4)}
      {T(106, 45, '主流气相 C_g', 12, metal)}

      {/* 边界层传质 */}
      {[56, 186].map(x => <g key={`fl-${x}`}>{A(x, 72, x, 111, accent, 3.8)}</g>)}
      {T(28, 95, 'δ', 12, light)}
      {L(38, 68, 38, 114, light, 1.2)}
      {T(121, 88, '边界层传质 F₁', 12, accent)}
      {T(121, 105, 'h_g (C_g − C_s)', 12, white)}

      {T(110, 128, '沉积膜（反应 F₂ = k_s C_s）', 12, dark)}
      {T(110, 145, '加热晶圆衬底', 12, white)}

      {/* 右半：浓度剖面 C(z) */}
      {T(284, 34, '前驱体浓度剖面', 12, white)}
      {L(234, 44, 234, 132, white)}
      {L(234, 132, 342, 132, white)}
      {L(234, 68, 336, 68, metal, 1, '3 3')}
      <path d={poly([[326, 44], [326, 68], [268, 120]])} fill="none" stroke={accent} strokeWidth={2.4} />
      {L(268, 120, 268, 132, defect, 1.2, '2 2')}
      {L(326, 68, 326, 132, metal, 1.2, '2 2')}
      <circle cx={326} cy={68} r={3.2} fill={metal} />
      <circle cx={268} cy={120} r={3.2} fill={defect} />
      {T(268, 146, 'C_s', 12, defect)}
      {T(326, 146, 'C_g', 12, metal)}
      {T(242, 58, 'z', 12, white, 'start')}

      {T(180, 168, '稳态串联速率：G ∝ (k_s·h_g / (k_s + h_g)) · C_g', 12, light)}
      {T(180, 183, '低温由反应 k_s 控速，高温由传质 h_g 控速', 12, accent)}
    </>
  )
}

// 10.2 深挖：CVD 串联阻力 Arrhenius 曲线 (ln G vs 1/T)
function s2DeepDive() {
  // 串联速率公式：G(u) = (k_s * h_g) / (k_s + h_g)
  // 其中 u 为归一化 1/T in [0, 1]，k_s = exp(9 * (0.42 - u)), h_g = 1.0
  const xOf = (u: number) => 56 + u * 276
  const lnGOf = (u: number) => {
    const ks = Math.exp(9 * (0.42 - u))
    const hg = 1.0
    return Math.log((ks * hg) / (ks + hg))
  }
  const yOf = (lg: number) => 54 - lg / 5.5 * 84
  const curvePts: [number, number][] = []
  for (let i = 0; i <= 50; i++) {
    const u = i / 50
    curvePts.push([xOf(u), yOf(lnGOf(u))])
  }
  // 渐近线：传质平台 ln(h_g)=0 与表面反应斜线 ln(k_s) = 9*(0.42 - u)
  const hgPts: [number, number][] = [[xOf(0), yOf(0)], [xOf(0.58), yOf(0)]]
  const ksPts: [number, number][] = [[xOf(0.36), yOf(9 * (0.42 - 0.36))], [xOf(1.0), yOf(9 * (0.42 - 1.0))]]
  const tx = xOf(0.42)
  const ty = yOf(Math.log(0.5))

  return frame(
    '以1/T为横轴、ln G为纵轴的CVD生长速率曲线：左侧高温段趋近水平平台为传质控速区，右侧低温段呈陡直斜线为表面反应控速区',
    '读图：按串联速率式 G = (C_g/N₁)·k_s h_g/(k_s+h_g) 绘于 Arrhenius 坐标（横轴 1/T 左高右低）。左段 k_s≫h_g 呈平台（传质控速），右段 k_s≪h_g 斜率为 −E_a/k_B（反应控速）。教学示意非量测。',
    <>
      {T(180, 16, 'CVD 串联阻力曲线：ln G 随 1/T 变化', 13)}
      {L(56, 38, 56, 142, white)}
      {L(56, 142, 336, 142, white)}
      {L(tx, 42, tx, 142, mask, 1, '3 3')}

      <path d={poly(hgPts)} fill="none" stroke={metal} strokeWidth={1.4} strokeDasharray="4 3" />
      <path d={poly(ksPts)} fill="none" stroke={dielectric} strokeWidth={1.4} strokeDasharray="4 3" />
      <path d={poly(curvePts)} fill="none" stroke={accent} strokeWidth={2.6} />
      <circle cx={tx} cy={ty} r={3.5} fill={light} />

      {T(56, 32, 'ln G', 12, white, 'start')}
      {T(114, 76, '传质限速区', 12, metal)}
      {T(114, 92, 'k_s ≫ h_g', 12, white)}
      {T(114, 108, '对气流敏感', 12, metal)}

      {T(304, 50, '反应限速区', 12, dielectric)}
      {T(304, 66, '斜率 −E_a/k_B', 12, dielectric)}
      {T(304, 82, '对温度敏感', 12, white)}

      {T(tx + 6, 134, 'k_s = h_g', 12, light, 'start')}
      {T(72, 156, '高温', 12, defect)}
      {T(196, 156, '倒数温度 1 / T  →', 12, white)}
      {T(320, 156, '低温', 12, metal)}
      {T(180, 176, '串联阻力 1/k_eff = 1/h_g + 1/k_s，大阻力限速', 12, light)}
    </>
  )
}

// 10.3 工程：外延晶格匹配与赝晶应变对比
function s3Engineering() {
  const leftCols = [34, 58, 82, 106, 130, 154]
  const rightCols = [208, 232, 256, 280, 304, 328]
  const subRows = [118, 136]
  const matchRows = [82, 100]
  const strainRows = [72, 96]

  return frame(
    '左：晶格匹配同质外延，上下晶格间距相等且原子列无缝延续；右：异质外延薄膜自然晶格更大，面内被迫压缩匹配衬底，纵向发生泊松伸长',
    '读图：左为晶格匹配（a_epi = a_sub），界面原子一一延续无应变；右为晶格失配赝晶生长（a_epi > a_sub），薄层在面内受压对齐衬底，同时沿法向发生泊松伸长（c > a）。教学示意非量测。',
    <>
      {T(180, 16, '外延晶格匹配与赝晶应变对比', 13)}
      {L(180, 28, 180, 176, mask, 1, '3 3')}

      {/* 左：晶格匹配 */}
      {T(94, 34, '晶格匹配 (a_epi = a_sub)', 12, accent)}
      {R(22, 68, 144, 40, accent, 0.14)}
      {R(22, 108, 144, 38, si, 0.55)}
      {L(22, 108, 166, 108, accent, 1.3, '3 2')}
      {matchRows.map(y => leftCols.map(x => <g key={`m-${x}-${y}`}>
        {x < 154 && L(x, y, x + 24, y, accent, 1)}
        {L(x, y, x, y + 18, accent, 1)}
        <circle cx={x} cy={y} r={3.2} fill={accent} />
      </g>))}
      {subRows.map(y => leftCols.map(x => <g key={`ls-${x}-${y}`}>
        {x < 154 && L(x, y, x + 24, y, white, 0.9)}
        {y < 136 && L(x, y, x, y + 18, white, 0.9)}
        <circle cx={x} cy={y} r={3.2} fill={white} opacity={0.85} />
      </g>))}
      {T(94, 58, '外延层（无应变）', 12, accent)}
      {T(94, 160, '原子列连续，无失配位错', 12, doped)}

      {/* 右：异质赝晶压应变 */}
      {T(268, 34, '异质赝晶 (a_epi > a_sub)', 12, dielectric)}
      {R(196, 60, 144, 48, dielectric, 0.16)}
      {R(196, 108, 144, 38, si, 0.55)}
      {L(196, 108, 340, 108, dielectric, 1.4, '3 2')}
      {strainRows.map(y => rightCols.map(x => <g key={`st-${x}-${y}`}>
        {x < 328 && L(x, y, x + 24, y, dielectric, 1.1)}
        {L(x, y, x, y === 72 ? 96 : 118, dielectric, 1.1)}
        <circle cx={x} cy={y} r={3.4} fill={dielectric} />
      </g>))}
      {subRows.map(y => rightCols.map(x => <g key={`rs-${x}-${y}`}>
        {x < 328 && L(x, y, x + 24, y, white, 0.9)}
        {y < 136 && L(x, y, x, y + 18, white, 0.9)}
        <circle cx={x} cy={y} r={3.2} fill={white} opacity={0.85} />
      </g>))}
      {A(192, 84, 206, 84, defect, 3.8)}
      {A(344, 84, 330, 84, defect, 3.8)}
      {T(268, 52, '面内受压 · 纵向伸长 c>a', 12, light)}
      {T(268, 160, '弹性形变容纳失配应变', 12, dielectric)}

      {T(180, 178, '失配度 f = (a_epi − a_sub) / a_sub', 12, white)}
    </>
  )
}

// 10.3 深挖：失配应变与临界厚度 (Matthews-Blakeslee 趋势示例)
function s3DeepDive() {
  // Matthews-Blakeslee 平衡趋势示例：|f|(h_c) = C / h_c * (ln(h_c / b) + 1)
  // b = 0.384 nm, C = 0.0885 nm (对应典型 Si 体系参数)
  const b = 0.384
  const C = 0.0885
  // 双对数坐标：log10(|f|%) in [-1, 1] (0.1%..10%), log10(h_c/nm) in [0, 3] (1..1000 nm)
  const xOf = (lfPct: number) => 56 + (lfPct + 1) / 2 * 276
  const yOf = (lh: number) => 140 - lh / 3 * 96
  const curvePts: [number, number][] = []
  for (let i = 0; i <= 50; i++) {
    const lh = 0.35 + (i * (2.92 - 0.35)) / 50
    const hc = Math.pow(10, lh)
    const fPct = (C / hc) * (Math.log(hc / b) + 1) * 100
    const lfPct = Math.log10(fPct)
    if (lfPct >= -1 && lfPct <= 1) {
      curvePts.push([xOf(lfPct), yOf(lh)])
    }
  }
  const first = curvePts[0]
  const mid = curvePts[Math.floor(curvePts.length / 2)]
  const relaxPoly = `${poly(curvePts)} L${xOf(-1).toFixed(1)} ${yOf(3).toFixed(1)} L${xOf(1).toFixed(1)} ${yOf(3).toFixed(1)} L${first[0].toFixed(1)} ${first[1].toFixed(1)} Z`
  const strainPoly = `${poly(curvePts)} L${xOf(-1).toFixed(1)} ${yOf(0).toFixed(1)} L${first[0].toFixed(1)} ${yOf(0).toFixed(1)} Z`

  return frame(
    '双对数坐标下的临界厚度趋势示例曲线：失配度越大临界厚度越薄，曲线下方为无位错赝晶区，上方为产生失配位错的弛豫区',
    '读图：按 Matthews–Blakeslee 平衡关系绘于双对数坐标，仅为趋势示例而非精确模型预测。失配度 |f| 越大，可无位错生长的临界厚度 h_c 越薄；超过 h_c 后应变通过界面失配位错（⊥）释放。教学示意非量测。',
    <>
      {T(180, 16, '失配应变与临界厚度 h_c（双对数）', 13)}
      <path d={relaxPoly} fill={defect} opacity={0.14} />
      <path d={strainPoly} fill={accent} opacity={0.14} />

      {L(56, 42, 56, 140, white)}
      {L(56, 140, 334, 140, white)}
      <path d={poly(curvePts)} fill="none" stroke={light} strokeWidth={2.5} />

      {/* 纵轴刻度 */}
      {T(56, 34, '临界厚度 h_c (nm)', 12, white, 'start')}
      {[{ v: 3, l: '10³' }, { v: 2, l: '10²' }, { v: 1, l: '10¹' }, { v: 0, l: '10⁰' }].map(t => <g key={`yt-${t.v}`}>
        {L(52, yOf(t.v), 56, yOf(t.v), white, 1)}
        {T(49, yOf(t.v) + 4 - (t.v === 0 ? 3 : 0), t.l, 12, white, 'end')}
      </g>)}

      {/* 横轴刻度 */}
      {[{ v: -1, l: '0.1%' }, { v: 0, l: '1%' }, { v: 1, l: '10%' }].map(t => <g key={`xt-${t.v}`}>
        {L(xOf(t.v), 140, xOf(t.v), 144, white, 1)}
        {T(xOf(t.v), 162, t.l, 12, white)}
      </g>)}

      {T(246, 66, 'h > h_c 弛豫区', 12, defect)}
      {T(246, 83, '产生失配位错 ⊥', 12, defect)}
      {T(128, 114, 'h < h_c 赝晶区', 12, accent)}
      {T(128, 130, '弹性应变无位错', 12, doped)}
      {mid && <circle cx={mid[0]} cy={mid[1]} r={3.2} fill={light} />}

      {T(195, 176, '晶格失配度 |f|（趋势示例，非精确模型预测）', 12, white)}
    </>
  )
}

// 10.4 工程：PECVD 与 ALD 机理对比
function s4Engineering() {
  const aldSteps = [
    { x: 196, y: 46, w: 68, title: '① A 脉冲', sub: '吸附饱和', col: accent },
    { x: 278, y: 46, w: 66, title: '② 吹扫', sub: '清余气', col: mask },
    { x: 278, y: 102, w: 66, title: '③ B 脉冲', sub: '表面成膜', col: dielectric },
    { x: 196, y: 102, w: 68, title: '④ 吹扫', sub: '完成1层', col: doped },
  ]
  return frame(
    '左：PECVD靠等离子体高能电子解离气体，在低温下连续沉积；右：ALD分A脉冲、吹扫、B脉冲、吹扫四步自限制循环，逐单层生长',
    '读图：左为 PECVD，高频等离子体提供解离能使前驱体在低温下连续成膜，速率快但受视角影响；右为 ALD，前驱体 A 与反应物 B 交替脉冲并穿插吹扫，表面位点饱和即停，逐层自限制。教学示意非量测。',
    <>
      {T(180, 16, 'PECVD 连续成膜 vs ALD 自限制循环', 13)}
      {L(184, 28, 184, 178, mask, 1, '3 3')}

      {/* 左：PECVD */}
      {T(96, 34, 'PECVD：等离子体连续沉积', 12, metal)}
      {R(22, 42, 148, 15, metal, 0.85)}
      {T(96, 54, '射频上电极', 12, dark)}
      {R(22, 57, 148, 45, gate, 0.25)}
      {T(96, 74, '等离子体 (e⁻ / 自由基)', 12, light)}
      {[46, 96, 146].map(x => <g key={`pe-${x}`}>{A(x, 79, x, 100, accent, 3.8)}</g>)}
      {R(22, 102, 148, 16, dielectric, 0.9)}
      {T(96, 114, '连续沉积薄膜', 12, dark)}
      {R(22, 118, 148, 18, si)}
      {T(96, 131, '低温晶圆衬底', 12, white)}
      {T(96, 156, '电子碰撞解离降热预算', 12, white)}
      {T(96, 174, '速率快，深槽共形有限', 12, metal)}

      {/* 右：ALD 四步循环 */}
      {T(270, 34, 'ALD：四步自限制循环', 12, accent)}
      {aldSteps.map(s => <g key={s.title}>
        <rect x={s.x} y={s.y} width={s.w} height={36} rx={5} fill={dark} stroke={s.col} strokeWidth={1.5} />
        {T(s.x + s.w / 2, s.y + 15, s.title, 12, s.col)}
        {T(s.x + s.w / 2, s.y + 30, s.sub, 12, white)}
      </g>)}
      {A(264, 64, 277, 64, light, 3.5)}
      {A(311, 82, 311, 101, light, 3.5)}
      {A(278, 120, 265, 120, light, 3.5)}
      {A(230, 102, 230, 83, light, 3.5)}

      {T(270, 156, '每循环增厚 1 个 GPC', 12, doped)}
      {T(270, 174, '充分暴露利共形', 12, accent)}
    </>
  )
}

// 10.4 深挖：ALD 温度窗口（GPC 随温度变化曲线）
function s4DeepDive() {
  // 归一化温度 u in [0, 1]，窗口在 [0.32, 0.68]
  // 平台 GPC = 1.0；低温分支：冷凝上翘 / 活化不足下跌；高温分支：热分解上翘 / 脱附下跌
  const xOf = (u: number) => 48 + u * 288
  const yOf = (g: number) => 140 - g / 2.0 * 94
  const lowActPts: [number, number][] = []
  const lowCondPts: [number, number][] = []
  const winPts: [number, number][] = []
  const highDesPts: [number, number][] = []
  const highDecPts: [number, number][] = []

  for (let i = 0; i <= 20; i++) {
    const u = (i / 20) * 0.32
    const d = (0.32 - u) / 0.32
    lowActPts.push([xOf(u), yOf(1.0 - 0.72 * d * d)])
    lowCondPts.push([xOf(u), yOf(1.0 + 0.82 * d * d)])
  }
  for (let i = 0; i <= 10; i++) {
    const u = 0.32 + (i / 10) * 0.36
    winPts.push([xOf(u), yOf(1.0)])
  }
  for (let i = 0; i <= 20; i++) {
    const u = 0.68 + (i / 20) * 0.32
    const d = (u - 0.68) / 0.32
    highDesPts.push([xOf(u), yOf(1.0 - 0.72 * d * d)])
    highDecPts.push([xOf(u), yOf(1.0 + 0.85 * d * d)])
  }

  return frame(
    'ALD单周期生长速率GPC随衬底温度变化曲线：中间存在平坦的ALD窗口，低温偏离表现为冷凝上升或反应不足下降，高温偏离表现为热分解上升或脱附下降',
    '读图：中间高亮区为 ALD 温度窗口，表面自限制使单周期生长率（GPC）恒定；温度过低易前驱体冷凝或活化不足，温度过高易前驱体热分解（类 CVD）或表面脱附。教学示意非量测。',
    <>
      {T(180, 16, 'ALD 温度窗口：单周期生长率 (GPC)', 13)}
      {R(xOf(0.32), 42, xOf(0.68) - xOf(0.32), 98, accent, 0.16)}
      {L(xOf(0.32), 42, xOf(0.32), 140, accent, 1, '3 3')}
      {L(xOf(0.68), 42, xOf(0.68), 140, accent, 1, '3 3')}

      {L(48, 42, 48, 140, white)}
      {L(48, 140, 338, 140, white)}

      <path d={poly(lowCondPts)} fill="none" stroke={defect} strokeWidth={2} strokeDasharray="4 3" />
      <path d={poly(highDecPts)} fill="none" stroke={defect} strokeWidth={2} strokeDasharray="4 3" />
      <path d={poly(lowActPts)} fill="none" stroke={metal} strokeWidth={2.2} />
      <path d={poly(highDesPts)} fill="none" stroke={metal} strokeWidth={2.2} />
      <path d={poly(winPts)} fill="none" stroke={accent} strokeWidth={3} />

      {T(48, 34, '单周期膜厚 GPC', 12, white, 'start')}
      {T(192, 62, 'ALD 窗口', 12, accent)}
      {T(192, 78, '自限制平台', 12, doped)}

      {T(96, 56, '冷凝 ↑', 12, defect)}
      {T(96, 130, '活化不足 ↓', 12, metal)}
      {T(290, 56, '热分解 ↑', 12, defect)}
      {T(290, 130, '脱附 ↓', 12, metal)}

      {T(192, 156, '衬底温度 T  →', 12, white)}
      {T(180, 176, '窗口内 GPC 恒定，总厚 = 循环数 × GPC', 12, light)}
    </>
  )
}

// 10.5 工程：PVD 蒸发与溅射对比
function s5Engineering() {
  return frame(
    '左：高真空蒸发由热源气化，低能原子沿直线弹道飞向晶圆，阴影效应明显；右：溅射利用等离子体正离子轰击靶材撞出较高能量原子，经散射多角度沉积',
    '读图：左为蒸发，高真空下低能原子（~0.1 eV）直线飞行，方向性强适合剥离但台阶覆盖差；右为溅射，离子轰击靶材靠动量传递出射高能原子（~1–10 eV），经散射后成膜致密且附着力强。教学示意非量测。',
    <>
      {T(180, 16, 'PVD 对比：蒸发 (直线弹道) vs 溅射 (离子轰击)', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：蒸发 */}
      {T(92, 34, '蒸发：高真空直线飞行', 12, dielectric)}
      {R(34, 46, 116, 14, si)}
      {T(92, 57, '上方晶圆', 12, white)}
      {[50, 74, 92, 110, 134].map(x => <g key={`ev-${x}`}>{A(92, 118, x, 63, dielectric, 3.5)}</g>)}
      <path d="M68 118 L116 118 L108 134 L76 134 Z" fill={defect} opacity={0.85} />
      {T(92, 130, '热源', 12, dark)}
      {T(140, 96, '~0.1 eV', 12, light)}
      {T(92, 156, '平均自由程长，阴影明显', 12, white)}
      {T(92, 174, '低损伤适剥离，附着较弱', 12, dielectric)}

      {/* 右：溅射 */}
      {T(268, 34, '溅射：离子轰击靶材', 12, metal)}
      {R(210, 44, 116, 14, metal, 0.9)}
      {T(268, 55, '阴极靶材 (−)', 12, dark)}
      {R(210, 58, 116, 62, gate, 0.16)}
      {/* Ar+ 撞击靶材 */}
      {A(240, 82, 248, 60, defect, 3.8)}
      {A(296, 82, 288, 60, defect, 3.8)}
      {T(268, 76, 'Ar⁺ 撞击', 12, defect)}
      {/* 溅射原子多角度向晶圆飞出 */}
      {A(248, 60, 224, 116, accent, 3.5)}
      {A(268, 60, 268, 116, accent, 3.5)}
      {A(288, 60, 312, 116, accent, 3.5)}
      {T(350, 96, '~1–10eV', 12, light, 'end')}
      {R(210, 120, 116, 14, si)}
      {T(268, 131, '下方晶圆', 12, white)}
      {T(268, 156, '动量传递出射，多角散射', 12, white)}
      {T(268, 174, '膜层致密，附着与覆盖佳', 12, accent)}
    </>
  )
}

// 10.5 深挖：PVD 余弦角分布极坐标图 J(θ) = J₀ cos^n θ
function s5DeepDive() {
  const cx = 122
  const cy = 144
  const Rmax = 92
  const makeLobe = (n: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = -45; i <= 45; i++) {
      const th = (i / 45) * (Math.PI / 2)
      const r = Rmax * Math.pow(Math.max(0, Math.cos(th)), n)
      pts.push([cx + r * Math.sin(th), cy - r * Math.cos(th)])
    }
    return pts
  }
  const n05 = makeLobe(0.5)
  const n1 = makeLobe(1.0)
  const n3 = makeLobe(3.0)

  return frame(
    '以蒸发或溅射源为极点的极坐标角分布图，展示J(θ)=J0 cos^n(θ)在不同指数n下的瓣形：n=1为理想余弦圆，n=3呈窄瓣过余弦，n=0.5呈宽瓣欠余弦',
    '读图：极径代表沿极角 θ 的出射通量 J(θ) = J₀ cosⁿθ。青线 n=1 为理想余弦圆，黄线 n=3 能量更集中于法线（过余弦），蓝虚线 n=0.5 侧向更宽（欠余弦）；平行面接收还叠加 1/r² 与投影因子。教学示意非量测。',
    <>
      {T(180, 16, 'PVD 出射角分布：J(θ) = J₀ cosⁿθ', 13)}

      {/* 极坐标辅助线 */}
      {L(30, cy, 214, cy, white, 1.5)}
      {L(cx, 44, cx, cy, mask, 1, '3 3')}
      {L(cx, cy, cx + 68, cy - 68, mask, 1, '2 3')}
      {L(cx, cy, cx - 68, cy - 68, mask, 1, '2 3')}
      <path d={`M${cx - 88} ${cy} A 88 88 0 0 1 ${cx + 88} ${cy}`} fill="none" stroke={mask} strokeWidth={0.9} strokeDasharray="2 3" />

      {/* 三条角分布曲线 */}
      <path d={poly(n05)} fill={metal} fillOpacity={0.10} stroke={metal} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(n1)} fill={accent} fillOpacity={0.14} stroke={accent} strokeWidth={2.3} />
      <path d={poly(n3)} fill={dielectric} fillOpacity={0.18} stroke={dielectric} strokeWidth={2.2} />
      <circle cx={cx} cy={cy} r={3.5} fill={light} />

      {T(cx, 38, '法线 θ = 0°', 12, white)}
      {T(cx + 34, 72, 'θ', 12, light)}
      {T(cx, 160, '蒸发/溅射源表面', 12, white)}

      {/* 右侧图例与公式 */}
      <rect x={224} y={40} width={126} height={116} rx={6} fill={dark} stroke={mask} strokeWidth={1} />
      {L(234, 58, 254, 58, metal, 2, '4 2')}
      {T(260, 62, 'n=0.5 欠余弦', 12, metal, 'start')}
      {L(234, 80, 254, 80, accent, 2.4)}
      {T(260, 84, 'n=1 理想余弦', 12, accent, 'start')}
      {L(234, 102, 254, 102, dielectric, 2.2)}
      {T(260, 106, 'n=3 过余弦', 12, dielectric, 'start')}
      {L(232, 118, 342, 118, mask, 1, '2 2')}
      {T(287, 134, '平行面 (n=1)', 12, light)}
      {T(287, 149, '速率 ∝ cos⁴θ', 12, light)}

      {T(180, 178, 'n 越大定向性越强，大晶圆边缘膜厚衰减越快', 12, white)}
    </>
  )
}

// 10.6 工程：高深宽比沟槽孔口封闭空洞演进
function s6Engineering() {
  const panels = [
    { x0: 18, title: '① 孔口视场大', col: metal },
    { x0: 134, title: '② 拐角悬垂', col: dielectric },
    { x0: 250, title: '③ 封闭留空洞', col: defect },
  ]
  return frame(
    '三阶段横截面演进：一、沟槽口视场角大沉积快；二、孔口两侧形成面包顶悬垂遮挡槽底；三、顶面合拢封闭在槽内留下泪滴状空洞',
    '读图：自左向右示高深宽比沟槽填充演进。因孔口接收立体角 Ω 远大于槽底，拐角优先加厚形成悬垂（Bread-loafing），最终在槽底填满前发生孔口封闭（Pinch-off）而包入空洞（Void）。教学示意非量测。',
    <>
      {T(180, 16, '高深宽比沟槽填充：悬垂与孔口封闭空洞', 13)}
      {panels.map((p, idx) => <g key={p.title}>
        {T(p.x0 + 46, 36, p.title, 12, p.col)}
        <path d={`M${p.x0} 72 L${p.x0 + 28} 72 L${p.x0 + 28} 134 L${p.x0 + 64} 134 L${p.x0 + 64} 72 L${p.x0 + 92} 72 L${p.x0 + 92} 148 L${p.x0} 148 Z`} fill={si} />
        {idx < 2 && A(p.x0 + 96, 104, p.x0 + 112, 104, light, 4)}
      </g>)}

      {/* 阶段 1：初期 */}
      <path d="M18 62 L48 62 Q52 62 52 72 L50 130 L78 130 L76 72 Q76 62 80 62 L110 62 L110 72 L82 72 L82 134 L46 134 L46 72 L18 72 Z" fill={metal} opacity={0.85} />
      {A(48, 44, 64, 62, light, 3.5)}
      {A(80, 44, 64, 62, light, 3.5)}
      {T(64, 104, 'Ω 小', 12, light)}

      {/* 阶段 2：悬垂 */}
      <path d="M134 54 L164 54 Q174 56 174 74 Q172 82 167 84 L167 128 L193 128 L193 84 Q188 82 186 74 Q186 56 196 54 L226 54 L226 72 L198 72 L198 134 L162 134 L162 72 L134 72 Z" fill={dielectric} opacity={0.9} />
      {T(180, 108, '变窄', 12, defect)}

      {/* 阶段 3：孔口封闭 + 空洞 */}
      <path d="M250 48 L342 48 L342 72 L314 72 L314 134 L278 134 L278 72 L250 72 Z" fill={dielectric} opacity={0.9} />
      <path d="M296 76 Q307 90 305 118 Q296 128 287 118 Q285 90 296 76 Z" fill={dark} stroke={defect} strokeWidth={1.6} strokeDasharray="3 2" />
      {T(296, 108, '空洞', 12, defect)}

      {T(180, 166, 'Pinch-off 封闭空洞易引发后续断路、短路或可靠性失效', 12, white)}
      {T(180, 182, '改善方向：降黏附系数、强表面迁移或沉积/回刻交替', 12, accent)}
    </>
  )
}

// 10.6 深挖：黏附系数 S_c 对深宽比台阶覆盖的影响
function s6DeepDive() {
  // 1D Knudsen 扩散-反应近似：SC(AR, S_c) = 1 / cosh(AR * sqrt(1.5 * S_c))
  const xOf = (ar: number) => 48 + (ar / 8) * 192
  const yOf = (sc: number) => 138 - sc * 94
  const makeCurve = (sCoef: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const ar = (i / 40) * 8
      const sc = 1 / Math.cosh(ar * Math.sqrt(1.5 * sCoef))
      pts.push([xOf(ar), yOf(sc)])
    }
    return pts
  }

  return frame(
    '左：按一维Knudsen扩散消耗模型绘出的台阶覆盖率随深宽比变化曲线，黏附系数Sc越小高深宽比覆盖率越高；右：沟槽反弹示意，低Sc粒子多次反弹可入底',
    '读图：左按 SC ≈ 1/cosh(AR·√(1.5 S_c)) 绘制；S_c 越大（一碰即黏），深宽比 AR 升高时覆盖率越快跌落。右示低 S_c 粒子经槽壁多次再发射反弹抵达槽底，显著改善共形性。教学示意非量测。',
    <>
      {T(180, 16, '黏附系数 S_c 对深宽比台阶覆盖的影响', 13)}

      {/* 左：公式曲线 */}
      {L(48, 42, 48, 138, white)}
      {L(48, 138, 244, 138, white)}
      <path d={poly(makeCurve(0.01))} fill="none" stroke={accent} strokeWidth={2.4} />
      <path d={poly(makeCurve(0.1))} fill="none" stroke={dielectric} strokeWidth={2.2} />
      <path d={poly(makeCurve(1.0))} fill="none" stroke={defect} strokeWidth={2.2} />

      {T(48, 34, '台阶覆盖 SC', 12, white, 'start')}
      {[{ v: 1, l: '100%' }, { v: 0.5, l: '50%' }, { v: 0, l: '0%' }].map(t => <g key={`sy-${t.v}`}>
        {L(44, yOf(t.v), 48, yOf(t.v), white, 1)}
        {T(42, yOf(t.v) + 4, t.l, 12, white, 'end')}
      </g>)}
      {[0, 2, 4, 6, 8].map(ar => <g key={`sx-${ar}`}>
        {L(xOf(ar), 138, xOf(ar), 142, white, 1)}
        {T(xOf(ar), 154, String(ar), 12, white)}
      </g>)}
      {T(146, 168, '深宽比 AR = H / W', 12, white)}

      {T(192, 54, 'S_c=0.01', 12, accent)}
      {T(170, 96, 'S_c=0.1', 12, dielectric)}
      {T(114, 124, 'S_c=1.0', 12, defect)}

      {/* 右：低 S_c 多次反弹示意 */}
      {L(256, 34, 256, 158, mask, 1, '3 3')}
      {T(305, 40, '低 S_c 多次反弹', 12, accent)}
      <path d="M268 58 L286 58 L286 136 L324 136 L324 58 L342 58 L342 148 L268 148 Z" fill={si} />
      <path d={poly([[298, 48], [288, 72], [322, 94], [288, 114], [308, 134]])} fill="none" stroke={accent} strokeWidth={1.8} />
      <circle cx={308} cy={134} r={3.2} fill={doped} />
      <circle cx={322} cy={62} r={3.5} fill={defect} />
      {T(305, 162, '红点: S_c≈1 黏口', 12, defect)}

      {T(180, 184, '近似 SC ≈ 1/cosh(AR·√(1.5 S_c))；低 S_c 利深槽填膜', 12, light)}
    </>
  )
}

export default function Inline10({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch10-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch10-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch10-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch10-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch10-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch10-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
