import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, gate, doped, plug, accent, white, dark, defect, resist, light, water, mask } = materials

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

// 2.1 工程：现代 CMOS 完整剖面结构（NMOS + PMOS + STI + 双阱 + 栅极 + 互连）
function s1Engineering() {
  return frame(
    '现代 CMOS 剖面：左侧 P 阱内为 N+ 源漏的 NMOS，右侧 N 阱内为 P+ 源漏的 PMOS，中间以 STI 隔离，顶部经接触钨塞连至 M1',
    '左为 P 阱内的 NMOS（N+ 源漏），右为 N 阱内的 PMOS（P+ 源漏），中间以 STI 隔离，上方经钨塞（Contact）连至第一层金属 M1。教学示意非量测。',
    <>
      {T(180, 16, '现代 CMOS 剖面：互补开关与层级堆叠', 13)}
      {T(98, 33, 'NMOS（电子沟道）', 12, doped)}
      {T(262, 33, 'PMOS（空穴沟道）', 12, defect)}

      {/* P-type substrate & twin wells */}
      {R(16, 138, 328, 24, si)}
      {R(32, 96, 132, 42, water, 0.55)}
      {R(196, 96, 132, 42, accent, 0.28)}
      <rect x={32} y={96} width={132} height={42} fill="none" stroke={water} strokeWidth={1.2} strokeDasharray="3 3" />
      <rect x={196} y={96} width={132} height={42} fill="none" stroke={accent} strokeWidth={1.2} strokeDasharray="3 3" />

      {/* STI trenches */}
      <path d="M16 96 H34 L30 124 H16 Z" fill={dielectric} />
      <path d="M162 96 H198 L192 124 H168 Z" fill={dielectric} />
      <path d="M326 96 H344 V124 H330 Z" fill={dielectric} />

      {/* NMOS S/D, gate, spacers, plugs, M1 */}
      {R(40, 96, 34, 16, doped)}
      {R(122, 96, 34, 16, doped)}
      {R(78, 91, 40, 5, dielectric)}
      {R(82, 74, 32, 17, gate)}
      {R(76, 77, 6, 19, plug)}
      {R(114, 77, 6, 19, plug)}
      {R(54, 50, 6, 46, plug)}
      {R(136, 50, 6, 46, plug)}
      {R(44, 42, 26, 8, metal)}
      {R(126, 42, 26, 8, metal)}

      {/* PMOS S/D, gate, spacers, plugs, M1 */}
      {R(204, 96, 34, 16, defect)}
      {R(286, 96, 34, 16, defect)}
      {R(242, 91, 40, 5, dielectric)}
      {R(246, 74, 32, 17, gate)}
      {R(240, 77, 6, 19, plug)}
      {R(278, 77, 6, 19, plug)}
      {R(218, 50, 6, 46, plug)}
      {R(300, 50, 6, 46, plug)}
      {R(208, 42, 26, 8, metal)}
      {R(290, 42, 26, 8, metal)}

      {/* Callouts */}
      {T(180, 50, 'M1', 12, metal)}
      {L(154, 46, 168, 46, metal, 1)}
      {L(192, 46, 206, 46, metal, 1)}
      {T(180, 72, '钨塞', 12, plug)}
      {L(144, 68, 164, 68, plug, 1)}
      {L(196, 68, 216, 68, plug, 1)}
      {T(98, 68, '栅极', 12, white)}
      {T(262, 68, '栅极', 12, white)}

      {T(57, 108, 'N+', 12, dark)}
      {T(139, 108, 'N+', 12, dark)}
      {T(221, 108, 'P+', 12, dark)}
      {T(303, 108, 'P+', 12, dark)}
      {T(180, 114, 'STI', 12, dark)}

      {T(98, 132, 'P 阱', 12, white)}
      {T(262, 132, 'N 阱', 12, white)}
      {T(180, 155, 'P 型单晶硅衬底', 12, white)}
      {T(180, 180, '读图：自下而上依次为衬底 → 双阱/STI → 栅与源漏 → 钨塞/M1', 12, light)}
    </>
  )
}

// 2.1 深挖：电阻率与掺杂浓度关系 ρ = 1/(qμN) 双对数趋势
function s1DeepDive() {
  // Exact normalized log-log scaling: x = u in [0, 5] (5 decades of N), y = log10(rho/rho_ref)
  // Mobility degradation model (monotonically flattening slope at heavy doping): mu(u)/mu0 = 1 / (1 + 10^(0.55*(u-2.4)))
  const xOf = (u: number) => 56 + u / 5 * 276
  const muRatio = (u: number) => 1 / (1 + Math.pow(10, 0.55 * (u - 2.4)))
  // Map log10(rho) from +2.6 (top) to -3.0 (bottom) into y=44..144
  const yOf = (logRho: number) => 44 + (2.6 - logRho) / 5.6 * 100
  const idealPts: [number, number][] = []
  const nPts: [number, number][] = []
  const pPts: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const u = i * 5 / 40
    const logIdeal = 2.1 - u
    const shift = -Math.log10(muRatio(u))
    idealPts.push([xOf(u), yOf(logIdeal)])
    nPts.push([xOf(u), yOf(logIdeal + shift)])
    pPts.push([xOf(u), yOf(logIdeal + shift + 0.45)])
  }
  return frame(
    '双对数坐标下硅电阻率 ρ 随掺杂浓度 N 的变化：N 型与 P 型曲线斜率近 −1，高掺区因电离杂质散射迁移率下降而上翘',
    '双对数趋势：ρ=1/(qμN) 使曲线呈近 −1 斜率；电子迁移率 μ_n > 空穴迁移率 μ_p，故同浓度下 N 型电阻率更低；重掺区杂质散射使曲线偏离理想虚线。教学示意非量测。',
    <>
      {T(180, 16, '硅电阻率与掺杂浓度：ρ = 1/(qμN) 双对数趋势', 13)}

      {/* Doping regime bands */}
      {R(xOf(0), 42, xOf(1.5) - xOf(0), 102, si, 0.35)}
      {R(xOf(1.5), 42, xOf(3.2) - xOf(1.5), 102, water, 0.22)}
      {R(xOf(3.2), 42, xOf(5) - xOf(3.2), 102, doped, 0.14)}
      {T(xOf(0.75), 37, '衬底轻掺', 12, mask)}
      {T(xOf(2.35), 37, '阱区中掺', 12, light)}
      {T(xOf(4.1), 37, '源漏重掺', 12, doped)}

      {/* Axes */}
      {L(56, 42, 56, 144, white)}
      {L(56, 144, 336, 144, white)}
      {T(48, 52, '高', 12, white, 'end')}
      {T(48, 96, 'log ρ', 12, white, 'end')}
      {T(48, 142, '低', 12, white, 'end')}
      {T(66, 159, '低掺杂', 12, white, 'start')}
      {T(194, 159, 'log N（掺杂浓度）', 12, white)}
      {T(332, 159, '高掺杂', 12, white, 'end')}

      {/* Curves */}
      <path d={poly(idealPts)} fill="none" stroke={mask} strokeWidth={1.3} strokeDasharray="4 3" />
      <path d={poly(pPts)} fill="none" stroke={defect} strokeWidth={2.2} />
      <path d={poly(nPts)} fill="none" stroke={accent} strokeWidth={2.2} />

      {/* Curve annotations */}
      {T(134, 62, 'P 型（μ_p 较小）', 12, defect, 'start')}
      {T(72, 108, 'N 型（μ_n 较大）', 12, accent, 'start')}
      {A(xOf(1.4), yOf(2.1 - 1.4 + 0.48), xOf(1.4), yOf(2.1 - 1.4 + 0.08), light, 3.5)}

      {/* Deviation callout */}
      {A(xOf(4.4), yOf(2.1 - 4.4) - 2, xOf(4.4), yOf(2.1 - 4.4 - Math.log10(muRatio(4.4))) + 3, light, 3.5)}
      {L(xOf(4.4), yOf(2.1 - 4.4 - Math.log10(muRatio(4.4))) - 4, 304, 92, light, 1, '2 2')}
      {T(334, 88, '重掺杂质散射→μ↓', 12, light, 'end')}
      {T(180, 180, '斜率 ≈ −1（虚线为 μ 恒定参考）；跨多量级调阻靠掺杂控制', 12, mask)}
    </>
  )
}

// 2.2 工程：STI 浅沟槽隔离与倒掺杂双阱结构
function s2Engineering() {
  return frame(
    'STI 浅沟槽隔离与倒掺杂双阱剖面：氧化硅沟槽加衬层隔开左右有源区，阱底深峰抑制寄生导通',
    'STI 经刻蚀、热氧化衬层圆角、SiO₂ 填充与 CMP 整平实现紧凑隔离；深处倒掺杂高浓度峰位于沟槽底下方，抑制寄生闩锁与穿通。教学示意非量测。',
    <>
      {T(180, 16, 'STI 浅沟槽隔离与倒掺杂双阱结构', 13)}

      {/* Substrate & Twin Wells */}
      {R(20, 68, 320, 86, si)}
      {R(20, 68, 160, 72, water, 0.42)}
      {R(180, 68, 160, 72, accent, 0.22)}
      {/* Retrograde deep peak bands below STI bottom */}
      {R(24, 114, 152, 18, water, 0.8)}
      {R(184, 114, 152, 18, accent, 0.45)}
      {L(180, 68, 180, 144, mask, 1.2, '3 3')}

      {/* CMP planarization reference */}
      {L(14, 68, 346, 68, light, 1.2, '4 3')}
      {T(180, 62, 'CMP 平坦面', 12, light)}

      {/* STI trapezoidal trenches with thermal liner */}
      <path d="M20 68 H44 L38 108 H20 Z" fill={dielectric} />
      <path d="M44 68 L38 108 H20" fill="none" stroke={light} strokeWidth={1.6} />

      <path d="M144 68 H216 L206 108 H154 Z" fill={dielectric} />
      <path d="M144 68 L154 108 H206 L216 68" fill="none" stroke={light} strokeWidth={1.8} />

      <path d="M316 68 H340 V108 H322 Z" fill={dielectric} />
      <path d="M316 68 L322 108 H340" fill="none" stroke={light} strokeWidth={1.6} />

      {/* Implant arrows (strictly over NMOS/PMOS active silicon, away from STI) */}
      {A(82, 36, 82, 66, metal)}
      {A(106, 36, 106, 66, metal)}
      {T(94, 32, 'B⁺ 注入 P 阱', 12, metal)}

      {A(254, 36, 254, 66, accent)}
      {A(278, 36, 278, 66, accent)}
      {T(266, 32, 'P⁺ 注入 N 阱', 12, accent)}

      {/* Region labels */}
      {T(94, 86, 'NMOS 有源区', 12, white)}
      {T(266, 86, 'PMOS 有源区', 12, white)}
      {T(180, 92, 'STI 氧化硅', 12, dark)}

      {T(94, 127, 'P 阱深峰', 12, white)}
      {T(266, 127, 'N 阱深峰', 12, white)}

      {/* Bottom teaching note */}
      {T(180, 172, '黄边为热氧化衬层（消除尖角电场）；深峰阻断寄生闩锁', 12, light)}
    </>
  )
}

// 2.2 深挖：离子注入高斯分布 C(x) = Cp exp[-(x-Rp)^2 / (2 ΔRp^2)]
function s2DeepDive() {
  const xOf = (x: number) => 48 + x / 6 * 288
  const yOf = (c: number) => 142 - c * 92
  const gauss = (x: number, rp: number, drp: number, cp: number) =>
    cp * Math.exp(-Math.pow(x - rp, 2) / (2 * drp * drp))

  // Curve 1: lower energy (Rp=1.8, dRp=0.6, Cp=0.95)
  // Curve 2: higher energy, same dose Q => Cp2 = Cp1 * (dRp1/dRp2)
  const rp1 = 1.8, drp1 = 0.6, cp1 = 0.95
  const rp2 = 3.6, drp2 = 1.0, cp2 = cp1 * (drp1 / drp2)
  const pts1: [number, number][] = []
  const pts2: [number, number][] = []
  for (let i = 0; i <= 60; i++) {
    const x = i * 6 / 60
    pts1.push([xOf(x), yOf(gauss(x, rp1, drp1, cp1))])
    pts2.push([xOf(x), yOf(gauss(x, rp2, drp2, cp2))])
  }
  const yHalf = yOf(cp1 * Math.exp(-0.5)) // exact e^(-1/2) height where half-width = dRp

  return frame(
    '离子注入深度高斯分布：展示射程 Rp、离散宽度 ΔRp 及提高能量后峰位加深展宽、同剂量下峰值降低',
    '高斯分布 C(x)=C_p·exp[−(x−R_p)²/(2ΔR_p²)]：能量决定射程 R_p 与离散 ΔR_p，曲线下面积等于注入剂量 Q；同剂量增能时峰深变大且峰值按 1/ΔR_p 降低。教学示意非量测。',
    <>
      {T(180, 16, '离子注入高斯分布：能量调射程，剂量定面积', 13)}
      {T(180, 32, 'C(x) = C_p · exp[−(x − R_p)² / (2ΔR_p²)]', 12, accent)}

      {/* Axes */}
      {L(48, 42, 48, 142, white)}
      {L(48, 142, 340, 142, white)}
      {T(42, 50, 'C_p', 12, white, 'end')}
      {T(42, 142, '0', 12, white, 'end')}
      {T(26, 98, '浓度', 12, white)}
      {T(48, 158, '硅表面', 12, mask, 'start')}
      {T(340, 158, '深度 x（归一化）', 12, white, 'end')}

      {/* Filled area hint under curve 1 */}
      <path d={`${poly(pts1)} L${xOf(6).toFixed(1)} 142 L${xOf(0).toFixed(1)} 142 Z`} fill={accent} opacity={0.14} />

      {/* Curves */}
      <path d={poly(pts1)} fill="none" stroke={accent} strokeWidth={2.3} />
      <path d={poly(pts2)} fill="none" stroke={dielectric} strokeWidth={2} strokeDasharray="5 3" />

      {/* Rp1 & 2ΔRp1 geometric markers */}
      {L(xOf(rp1), yOf(cp1), xOf(rp1), 142, accent, 1.2, '3 3')}
      {T(xOf(rp1), 158, 'R_p1', 12, accent)}
      {L(xOf(rp1 - drp1), yHalf, xOf(rp1 + drp1), yHalf, light, 1.5)}
      <circle cx={xOf(rp1 - drp1)} cy={yHalf} r={2.5} fill={light} />
      <circle cx={xOf(rp1 + drp1)} cy={yHalf} r={2.5} fill={light} />
      {T(xOf(rp1), yHalf - 6, '2ΔR_p', 12, light)}

      {/* Rp2 & energy shift arrow */}
      {L(xOf(rp2), yOf(cp2), xOf(rp2), 142, dielectric, 1.2, '3 3')}
      {T(xOf(rp2), 158, 'R_p2', 12, dielectric)}
      {A(xOf(rp1) + 12, yOf(cp1) + 6, xOf(rp2) - 8, yOf(cp2) - 6, dielectric)}
      {T(246, 56, '能量 ↑（同剂量 Q）', 12, dielectric, 'start')}
      {T(246, 72, 'R_p 变深、峰变宽矮', 12, white, 'start')}
      {T(180, 179, '2ΔR_p 取在峰值 e⁻¹/² (≈0.61 C_p) 处；面积 ∫C dx = 剂量 Q', 12, mask)}
    </>
  )
}

// 2.3 工程：伪栅形成三步（薄氧+多晶硅沉积 → 光刻 → 各向异性刻蚀）
function s3Engineering() {
  const drawStep = (ox: number, mode: 'dep' | 'litho' | 'etch') => (
    <g>
      {/* Silicon substrate */}
      {R(ox, 114, 96, 30, si)}
      {T(ox + 48, 133, 'Si', 12, white)}

      {mode === 'dep' && <>
        {R(ox, 108, 96, 6, dielectric)}
        {R(ox, 76, 96, 32, mask)}
        {T(ox + 48, 96, '多晶硅', 12, dark)}
      </>}

      {mode === 'litho' && <>
        {R(ox, 108, 96, 6, dielectric)}
        {R(ox, 76, 96, 32, mask)}
        {R(ox + 34, 60, 28, 16, resist)}
        {T(ox + 48, 53, '光刻胶掩模', 12, resist)}
        {T(ox + 48, 96, '多晶硅', 12, dark)}
      </>}

      {mode === 'etch' && <>
        {R(ox + 34, 108, 28, 6, dielectric)}
        {R(ox + 34, 76, 28, 32, mask)}
        {A(ox + 16, 56, ox + 16, 108, accent, 3.5)}
        {A(ox + 80, 56, ox + 80, 108, accent, 3.5)}
        {T(ox + 48, 96, '伪栅', 12, dark)}
      </>}
    </g>
  )

  return frame(
    '伪栅形成三步截面：整面生长薄氧化层并沉积多晶硅，经光刻显影形成光刻胶掩模，再通过各向异性刻蚀得到侧壁陡直的伪多晶硅栅',
    '伪栅形成三步：①在硅衬底上整面生长薄氧化层并沉积多晶硅；②光刻曝光显影定义光刻胶掩模；③各向异性垂直刻蚀多余多晶硅与薄氧，形成侧壁陡直的伪栅。教学示意非量测。',
    <>
      {T(180, 16, '伪栅形成三步：沉积 → 光刻 → 各向异性刻蚀', 13)}

      {T(62, 36, '① 薄氧+多晶硅', 12, mask)}
      {drawStep(14, 'dep')}
      {T(62, 160, '整面薄氧与多晶硅', 12, white)}

      {A(113, 96, 127, 96, light)}

      {T(180, 36, '② 光刻定形', 12, resist)}
      {drawStep(132, 'litho')}
      {T(180, 160, '曝光显影定栅长', 12, white)}

      {A(231, 96, 245, 96, light)}

      {T(298, 36, '③ 各向异性刻蚀', 12, accent)}
      {drawStep(250, 'etch')}
      {T(298, 160, '垂直刻蚀保真 CD', 12, accent)}

      {T(180, 180, '伪多晶硅栅占位并承受高温，待源漏成型后再替换金属栅', 12, light)}
    </>
  )
}

// 2.3 深挖：栅极图形转移中的各向同性钻蚀 vs 各向异性保真
function s3DeepDive() {
  return frame(
    '左侧各向同性刻蚀横向钻蚀使栅长缩窄失真；右侧各向异性刻蚀离子垂直轰击配侧壁钝化，栅长忠实复刻掩模 CD',
    '左：各向同性（v_H ≈ v_V）向掩模下方钻蚀，栅长严重小于目标 CD；右：各向异性（v_V ≫ v_H）靠定向离子轰击与侧壁钝化实现垂直转移。教学示意非量测。',
    <>
      {T(180, 16, '栅极图形转移：各向同性钻蚀 vs 各向异性保真', 13)}
      {L(180, 28, 180, 164, mask, 1, '3 3')}

      {/* Left: Isotropic undercut */}
      {T(92, 36, '各向同性（v_H ≈ v_V）', 12, defect)}
      {R(18, 128, 148, 16, si)}
      {R(18, 122, 148, 6, dielectric)}
      {/* Pinched gate left after undercut */}
      <path d="M58 66 Q76 94 58 122 H126 Q108 94 126 66 Z" fill={gate} />
      {/* Resist mask on top */}
      {R(58, 52, 68, 14, resist)}
      {T(92, 63, '掩模 CD', 12, dark)}
      {/* Mask edge reference lines */}
      {L(58, 48, 58, 128, light, 1, '3 3')}
      {L(126, 48, 126, 128, light, 1, '3 3')}
      {/* Undercut arrows */}
      {A(36, 94, 62, 94, defect)}
      {A(148, 94, 122, 94, defect)}
      {T(38, 86, 'v_H', 12, defect)}
      {T(146, 86, 'v_H', 12, defect)}
      {T(92, 160, '横向钻蚀 → 栅长失真', 12, defect)}

      {/* Right: Anisotropic vertical transfer */}
      {T(268, 36, '各向异性（v_V ≫ v_H）', 12, accent)}
      {R(194, 128, 148, 16, si)}
      {R(194, 122, 148, 6, dielectric)}
      {R(234, 66, 68, 56, gate)}
      {/* Sidewall passivation film */}
      {L(234, 66, 234, 122, accent, 2.5)}
      {L(302, 66, 302, 122, accent, 2.5)}
      {/* Resist mask */}
      {R(234, 52, 68, 14, resist)}
      {T(268, 63, '掩模 CD', 12, dark)}
      {/* Directional vertical ion arrows */}
      {A(212, 48, 212, 114, light)}
      {A(324, 48, 324, 114, light)}
      {T(212, 138, 'v_V', 12, light)}
      {T(268, 98, '侧壁钝化', 12, white)}
      {T(268, 160, '垂直刻蚀 → 保真 CD', 12, accent)}

      {T(180, 180, '各向异性度 A = 1 − v_H / v_V：A → 1 决定短沟道栅长精度', 12, light)}
    </>
  )
}

// 2.4 工程：LDD 轻掺杂漏与 Halo 晕圈注入结构
function s4Engineering() {
  return frame(
    'NMOS 截面展示深源漏 N+、侧墙下方浅结 LDD（N−）与大倾角注入的 Halo 晕圈（P 型），抑制热载流子与短沟道穿通',
    '侧墙成型前浅注入 LDD（N−）缓降漏端电场峰值；大倾角注入 Halo（P 型晕圈）包裹源漏浅结，抑制耗尽区向沟道扩张引起的 DIBL 与穿通。教学示意非量测。',
    <>
      {T(180, 16, 'LDD 与 Halo 注入：双管齐下抑制短沟道效应', 13)}

      {/* Silicon substrate */}
      {R(22, 94, 316, 58, si)}

      {/* Halo pockets (tilted P-type pockets under LDD/channel edge) */}
      <ellipse cx={142} cy={116} rx={22} ry={14} fill={resist} opacity={0.8} />
      <ellipse cx={218} cy={116} rx={22} ry={14} fill={resist} opacity={0.8} />

      {/* Deep S/D (N+) */}
      {R(34, 94, 88, 28, doped)}
      {R(238, 94, 88, 28, doped)}

      {/* Shallow LDD extensions (N-) under spacers */}
      {R(120, 94, 28, 12, accent)}
      {R(212, 94, 28, 12, accent)}

      {/* Gate oxide, gate, curved spacers */}
      {R(146, 89, 68, 5, dielectric)}
      {R(148, 54, 64, 35, gate)}
      <path d="M148 58 Q126 62 122 94 H148 Z" fill={plug} />
      <path d="M212 58 Q234 62 238 94 H212 Z" fill={plug} />

      {/* Tilted Halo implant arrows */}
      {A(88, 34, 128, 86, light)}
      {A(272, 34, 232, 86, light)}
      {T(78, 34, '大倾角 Halo', 12, light, 'end')}
      {T(282, 34, '大倾角 Halo', 12, light, 'start')}

      {/* Labels */}
      {T(180, 76, '栅极', 12, white)}
      {T(180, 108, '沟道', 12, white)}
      {T(78, 112, '深源 N+', 12, dark)}
      {T(282, 112, '深漏 N+', 12, dark)}

      {/* Leaders for LDD and Halo */}
      {L(132, 106, 108, 140, accent, 1.3)}
      {T(104, 144, 'LDD (N−)', 12, accent, 'end')}

      {L(222, 124, 244, 140, resist, 1.3)}
      {T(248, 144, 'Halo 晕圈 (P)', 12, resist, 'start')}

      {T(180, 174, 'LDD 削弱漏端强电场（防热载流子）；Halo 抑耗尽区穿通', 12, light)}
    </>
  )
}

// 2.4 深挖：瞬态增强扩散（TED）机理与退火结深对比
function s4DeepDive() {
  const xOf = (u: number) => 200 + u / 5 * 136
  const yOf = (v: number) => 138 - v * 88
  // Three normalized concentration profiles (log scale): as-implanted, spike RTA, furnace TED
  const makeCurve = (x0: number, spread: number, peak: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const u = i * 5 / 40
      const val = peak * Math.exp(-Math.pow((u - x0) / spread, 2))
      pts.push([xOf(u), yOf(Math.max(0.02, val))])
    }
    return pts
  }
  const asImp = makeCurve(0.6, 0.75, 0.94)
  const rta = makeCurve(0.6, 1.15, 0.88)
  const ted = makeCurve(0.6, 2.35, 0.76)

  return frame(
    '左：注入损伤产生的过量自间隙硅与硼结合引发瞬态增强扩散；右：尖峰 RTA 比长时炉管退火显著抑制结深 x_j 展宽',
    '左：离子注入损伤产生大量过量自间隙硅（I），退火初期与硼（B）结合成快扩复合体触发 TED；右：高温短时尖峰 RTA 在激活掺杂的同时尽量压缩扩散时间，守住浅结 x_j。教学示意非量测。',
    <>
      {T(180, 16, '瞬态增强扩散（TED）机理与浅结退火控制', 13)}
      {L(180, 28, 180, 166, mask, 1, '3 3')}

      {/* Left: Point defect diffusion mechanism */}
      {T(92, 36, '点缺陷驱动的 TED 机理', 12, defect)}
      {R(18, 48, 148, 94, si)}
      {/* Surface layer with implant damage */}
      {R(18, 48, 148, 22, defect, 0.2)}
      {T(92, 63, '注入损伤区（过量 I）', 12, defect)}

      {/* B + I pairs hopping deeper */}
      <circle cx={46} cy={84} r={5} fill={accent} />
      <circle cx={56} cy={84} r={4} fill={defect} />
      {T(51, 102, 'B–I 对', 12, white)}

      <circle cx={116} cy={92} r={5} fill={accent} />
      <circle cx={126} cy={92} r={4} fill={defect} />

      <path d="M56 88 Q74 114 96 116" fill="none" stroke={light} strokeWidth={1.6} strokeDasharray="3 2" />
      {A(90, 115, 98, 117, light, 3.5)}
      <path d="M124 96 Q134 118 144 126" fill="none" stroke={light} strokeWidth={1.6} strokeDasharray="3 2" />
      {A(140, 122, 146, 128, light, 3.5)}
      {T(92, 134, '瞬态快扩 → 结深外推', 12, light)}
      {T(92, 160, '间隙硅复合后恢复慢扩', 12, mask)}

      {/* Right: Junction depth profile comparison */}
      {T(268, 36, '退火方式对结深 x_j 的影响', 12, accent)}
      {L(200, 48, 200, 138, white)}
      {L(200, 138, 340, 138, white)}
      {/* Substrate background doping line */}
      {L(200, 122, 338, 122, mask, 1, '3 3')}
      {T(336, 117, '衬底浓度', 12, mask, 'end')}

      <path d={poly(asImp)} fill="none" stroke={mask} strokeWidth={1.6} strokeDasharray="3 3" />
      <path d={poly(rta)} fill="none" stroke={accent} strokeWidth={2.2} />
      <path d={poly(ted)} fill="none" stroke={defect} strokeWidth={2.2} />

      {/* Legend */}
      {L(242, 58, 254, 58, accent, 2.2)}
      {T(258, 62, '尖峰 RTA', 12, accent, 'start')}
      {L(268, 80, 280, 80, defect, 2.2)}
      {T(284, 84, '长时 TED', 12, defect, 'start')}

      {/* Delta xj arrow */}
      {A(xOf(2.15), 129, xOf(3.55), 129, defect, 3.5)}
      {T(278, 154, '深度 x（x_j 展宽）', 12, white)}
      {T(180, 180, '缩短热预算（尖峰/毫秒退火）是现代浅结工艺的核心抓手', 12, light)}
    </>
  )
}

// 2.5 工程：双通道应变工程（PMOS e-SiGe 压应变 vs NMOS CESL 拉应变）
function s5Engineering() {
  return frame(
    '左：PMOS 嵌入式 SiGe 源漏向沟道施加单轴压应变提升空穴迁移率；右：NMOS 拉应力氮化硅衬层拉伸沟道提升电子迁移率',
    'PMOS 利用晶格更大的嵌入式 SiGe（e-SiGe）向沟道施压，提高空穴迁移率 μ_p；NMOS 覆盖拉应力氮化硅衬层（t-CESL）拉伸沟道，提高电子迁移率 μ_n。教学示意非量测。',
    <>
      {T(180, 16, '双通道应变工程：PMOS 压应变与 NMOS 拉应变', 13)}
      {L(180, 28, 180, 166, mask, 1, '3 3')}

      {/* Left: PMOS e-SiGe compressive */}
      {T(92, 36, 'PMOS：e-SiGe 压应变', 12, resist)}
      {R(16, 98, 152, 48, si)}
      {/* Recessed sigma-like SiGe S/D pockets */}
      <path d="M24 98 H70 L76 112 L68 128 H24 Z" fill={resist} />
      <path d="M160 98 H114 L108 112 L116 128 H160 Z" fill={resist} />
      {/* Gate & spacers */}
      {R(74, 93, 36, 5, dielectric)}
      {R(76, 64, 32, 29, gate)}
      {R(70, 68, 6, 30, plug)}
      {R(108, 68, 6, 30, plug)}
      {/* Inward compressive arrows */}
      {A(68, 112, 88, 112, light, 4)}
      {A(116, 112, 96, 112, light, 4)}
      {T(46, 116, 'SiGe', 12, dark)}
      {T(138, 116, 'SiGe', 12, dark)}
      {T(92, 140, '挤压沟道晶格', 12, light)}
      {T(92, 162, '空穴迁移率 μ_p ↑', 12, resist)}

      {/* Right: NMOS tensile CESL */}
      {T(268, 36, 'NMOS：t-CESL 拉应变', 12, accent)}
      {R(192, 98, 152, 48, si)}
      {R(202, 98, 44, 22, doped)}
      {R(290, 98, 44, 22, doped)}
      {R(250, 93, 36, 5, dielectric)}
      {R(252, 64, 32, 29, gate)}
      {R(246, 68, 6, 30, plug)}
      {R(284, 68, 6, 30, plug)}
      {/* Conformal tensile SiN liner */}
      <path d="M196 95 H243 V65 H293 V95 H340" fill="none" stroke={accent} strokeWidth={4} />
      {T(268, 56, '拉应力 SiN 衬层', 12, accent)}
      {/* Outward tensile arrows in channel */}
      {A(264, 112, 246, 112, light, 4)}
      {A(272, 112, 290, 112, light, 4)}
      {T(224, 114, 'N+', 12, dark)}
      {T(312, 114, 'N+', 12, dark)}
      {T(268, 140, '拉伸沟道晶格', 12, light)}
      {T(268, 162, '电子迁移率 μ_n ↑', 12, accent)}

      {T(180, 180, '定向应力调控能带分裂与有效质量，无需微缩即可提升电流', 12, mask)}
    </>
  )
}

// 2.5 深挖：自对准硅化反应（Salicide）两步工艺与防短路机理
function s5DeepDive() {
  return frame(
    '左：全面沉积金属经一次退火仅在硅接触面生成硅化物；右：选择性去除侧墙未反应金属并二次退火形成低阻自对准硅化物',
    '金属（如 Ni/Co）全面沉积后经 RTP1，仅在暴露的硅源漏与多晶硅栅顶反应；随后湿法选择性洗去侧墙上未反应金属，再经 RTP2 转入低阻相，既降接触电阻又防栅漏短路。教学示意非量测。',
    <>
      {T(180, 16, '自对准硅化（Salicide）：选择性反应与防短路', 13)}

      {/* Left: Step 1 Blanket metal + RTP1 */}
      {T(88, 36, '① 沉积金属 + RTP1', 12, metal)}
      {R(16, 108, 144, 36, si)}
      {R(24, 108, 36, 18, doped)}
      {R(116, 108, 36, 18, doped)}
      {R(70, 103, 36, 5, dielectric)}
      {R(72, 72, 32, 31, gate)}
      {R(60, 76, 12, 32, plug)}
      {R(104, 76, 12, 32, plug)}
      {/* Conformal blanket metal */}
      <path d="M20 105 H58 V74 H118 V105 H156" fill="none" stroke={metal} strokeWidth={4} />
      {/* Reaction zones at Si interfaces */}
      {R(24, 106, 34, 6, accent)}
      {R(118, 106, 34, 6, accent)}
      {R(72, 70, 32, 6, accent)}
      {T(88, 62, '硅/金属界面反应', 12, accent)}
      {T(88, 160, '侧墙上金属不反应', 12, metal)}

      {/* Transition arrow */}
      {A(166, 100, 186, 100, light)}
      {T(176, 90, '洗除', 12, light)}

      {/* Right: Step 2 Selective strip + RTP2 */}
      {T(268, 36, '② 洗去余金 + RTP2', 12, accent)}
      {R(196, 108, 144, 36, si)}
      {R(204, 108, 36, 18, doped)}
      {R(296, 108, 36, 18, doped)}
      {R(250, 103, 36, 5, dielectric)}
      {R(252, 72, 32, 31, gate)}
      {R(240, 76, 12, 32, plug)}
      {R(284, 76, 12, 32, plug)}
      {/* Self-aligned low-R silicide only on S/D and Gate */}
      {R(204, 105, 36, 7, accent)}
      {R(296, 105, 36, 7, accent)}
      {R(252, 69, 32, 7, accent)}
      {/* Callouts */}
      {L(246, 86, 224, 66, light, 1.2)}
      {T(222, 62, '侧墙洁净', 12, light, 'end')}
      {L(318, 104, 324, 68, accent, 1.1)}
      {T(348, 62, '低阻硅化物', 12, accent, 'end')}
      {T(268, 160, '无光刻自对准隔离', 12, accent)}

      {T(180, 180, '硅化物主要降低源漏方块电阻；欧姆接触还取决于重掺杂与界面', 12, mask)}
    </>
  )
}

// 2.6 工程：BEOL 多层铜互连金字塔与双大马士革结构
function s6Engineering() {
  return frame(
    'BEOL 多层铜互连截面：底层细密本地布线、中层中等信号线、顶层粗厚电源与时钟轨，嵌于低 k 介质中',
    '后端互连（BEOL）呈“下细上粗”金字塔：底层 M1–M2 细密连接相邻晶体管，中层承接模块路由，顶层加宽加厚有助于降低供电 IR 压降和全局时钟线电阻。教学示意非量测。',
    <>
      {T(180, 16, 'BEOL 多层互连金字塔：下细上粗与通孔堆叠', 13)}

      {/* ILD dielectric stack */}
      {R(18, 34, 214, 110, dielectric, 0.2)}
      {L(18, 74, 232, 74, mask, 1, '3 3')}
      {L(18, 110, 232, 110, mask, 1, '3 3')}

      {/* Bottom FEOL transistor layer */}
      {R(18, 144, 214, 20, si)}
      {[42, 92, 142, 192].map(x => <g key={x}>
        {R(x, 140, 16, 4, gate)}
        {R(x - 10, 144, 10, 5, doped)}
        {R(x + 16, 144, 10, 5, doped)}
      </g>)}

      {/* Local layers (M1-M2): narrow, dense */}
      {[34, 58, 82, 106, 130, 154, 178, 202].map(x => <g key={`m1-${x}`}>
        {R(x, 128, 12, 6, metal)}
        {R(x + 4, 134, 4, 10, plug)}
      </g>)}
      {[46, 94, 142, 190].map(x => <g key={`m2-${x}`}>
        {R(x, 114, 18, 7, metal)}
        {R(x + 7, 121, 4, 7, metal)}
      </g>)}

      {/* Intermediate layers (M3-M5): medium pitch, dual-damascene T-shape */}
      {[36, 104, 172].map(x => <g key={`m3-${x}`}>
        {R(x, 86, 36, 12, metal)}
        {R(x + 14, 98, 8, 16, metal)}
        {/* Barrier liner accent */}
        <path d={`M${x} 86 V98 H${x + 14} V114 H${x + 22} V98 H${x + 36} V86`} fill="none" stroke={accent} strokeWidth={1.4} />
      </g>)}

      {/* Global top layers (M6+): wide, thick rails */}
      {[34, 136].map(x => <g key={`top-${x}`}>
        {R(x, 42, 74, 20, metal)}
        {R(x + 30, 62, 14, 24, metal)}
        <path d={`M${x} 42 V62 H${x + 30} V86 H${x + 44} V62 H${x + 74} V42`} fill="none" stroke={accent} strokeWidth={1.6} />
      </g>)}
      {T(71, 56, 'Cu + 阻挡层', 12, dark)}

      {/* Right-side hierarchy labels */}
      {L(238, 42, 238, 68, metal, 2)}
      {T(246, 52, '顶层：粗厚低阻', 12, metal, 'start')}
      {T(246, 67, '电源与全局时钟', 12, white, 'start')}

      {L(238, 82, 238, 104, white, 2)}
      {T(246, 92, '中层：信号路由', 12, white, 'start')}
      {T(246, 107, '双大马士革铜槽', 12, accent, 'start')}

      {L(238, 116, 238, 138, accent, 2)}
      {T(246, 127, '底层：细密互连', 12, accent, 'start')}
      {T(246, 142, '短距连晶体管', 12, white, 'start')}

      {T(125, 160, 'FEOL 晶体管层', 12, white)}
      {T(180, 178, '低 k 介质降电容，TaN/Ta 阻挡层防铜扩散入介质', 12, light)}
    </>
  )
}

// 2.6 深挖：固定节距下的互连 RC 延时权衡
function s6DeepDive() {
  // Exact normalized tradeoff for fixed pitch P = W + S, u = W/P in [0.18, 0.82]
  // R(u) = 0.24 / u; C(u) = 0.22 / (1 - u) + 0.32 * u; RC is scaled by 1.9 for display
  const xOf = (u: number) => 164 + (u - 0.15) / 0.7 * 170
  const yOf = (v: number) => 140 - Math.min(1.65, v) / 1.7 * 94
  const rPts: [number, number][] = []
  const cPts: [number, number][] = []
  const rcPts: [number, number][] = []
  let minU = 0.5, minRC = 999
  for (let i = 0; i <= 40; i++) {
    const u = 0.18 + i * 0.64 / 40
    const r = 0.24 / u
    const c = 0.22 / (1 - u) + 0.32 * u
    const rc = r * c * 1.9
    if (rc < minRC) { minRC = rc; minU = u }
    rPts.push([xOf(u), yOf(r)])
    cPts.push([xOf(u), yOf(c)])
    rcPts.push([xOf(u), yOf(rc)])
  }

  return frame(
    '左：相邻铜线间存在横向电容 C_横 与线电阻 R；右：固定节距下随线宽占比 W/P 增大，R 下降而 C 激增，RC 乘积呈 U 形存在最优窗口',
    '固定节距 P=W+S 时，线太窄则电阻 R∝1/W 飙升，线太宽则间距 S 缩窄使横向电容 C_横∝1/S 激增；图中 u=W/P，归一化 R=0.24/u、C=0.22/(1−u)+0.32u。为便于看清，将 RC 放大 1.9 倍，示例最低点在 u=0.5。教学示意非量测。',
    <>
      {T(180, 16, '互连 RC 权衡：固定节距 P = W + S 下的最优线宽', 13)}
      {L(144, 28, 144, 166, mask, 1, '3 3')}

      {/* Left: Physical cross-section of R and C_lat */}
      {T(76, 36, '相邻铜线寄生 R 与 C', 12, white)}
      {R(16, 48, 118, 86, dielectric, 0.22)}
      {R(24, 68, 34, 46, metal)}
      {R(88, 68, 34, 46, metal)}
      {R(16, 134, 118, 10, mask)}

      {/* W and S dimension markers */}
      {L(24, 58, 58, 58, white, 1.3)}
      {T(41, 54, 'W', 12, white)}
      {L(58, 58, 88, 58, light, 1.3)}
      {T(73, 54, 'S', 12, light)}

      {/* Lateral capacitance indicator */}
      {A(60, 90, 86, 90, light, 3.5)}
      {A(86, 90, 60, 90, light, 3.5)}
      {T(73, 108, 'C_横', 12, light)}
      {T(41, 95, 'R', 12, dark)}
      {T(105, 95, 'R', 12, dark)}
      {T(76, 158, '线宽 W ↑ → S ↓', 12, light)}

      {/* Right: Tradeoff plot */}
      {T(250, 36, '归一化 R、C 与 RC 延时', 12, accent)}
      {L(164, 44, 164, 140, white)}
      {L(164, 140, 338, 140, white)}

      <path d={poly(rPts)} fill="none" stroke={defect} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(cPts)} fill="none" stroke={metal} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(rcPts)} fill="none" stroke={accent} strokeWidth={2.5} />

      {/* Optimal window dot */}
      {L(xOf(minU), yOf(minRC), xOf(minU), 140, accent, 1.2, '3 3')}
      <circle cx={xOf(minU)} cy={yOf(minRC)} r={3.8} fill={accent} />
      {T(xOf(minU), yOf(minRC) - 10, '最优窗口', 12, accent)}

      {T(172, 58, 'R∝1/W', 12, defect, 'start')}
      {T(332, 58, 'C∝1/S', 12, metal, 'end')}
      {T(172, 156, '窄线', 12, mask, 'start')}
      {T(250, 156, '线宽占比 W/P', 12, white)}
      {T(334, 156, '宽线', 12, mask, 'end')}
      {T(180, 179, '换低 k 介质可整体压低 C，铜替换铝则整体压低 R', 12, mask)}
    </>
  )
}

// 2.7 工程：平面 MOSFET vs 三维 FinFET 立体栅控对比
function s7Engineering() {
  return frame(
    '左：平面 MOSFET 仅顶面控栅，短沟道下底层易漏电；右：三维 FinFET 将硅沟道立起为薄鳍，栅极从顶面与两侧三面环抱全耗尽',
    '平面晶体管仅靠顶面单侧电场控制沟道，微缩后深层易发生源漏穿通漏电；FinFET 将沟道竖起为薄硅鳍（Fin），栅极三面环抱，显著增强静电控制。教学示意非量测。',
    <>
      {T(180, 16, '从平面到三维 FinFET：单面控栅 → 三面环抱', 13)}
      {L(176, 28, 176, 166, mask, 1, '3 3')}

      {/* Left: Planar MOSFET (3D oblique block) */}
      {T(90, 36, '平面 MOSFET（单面栅）', 12, defect)}
      {/* Substrate front & top */}
      <polygon points="20,104 134,104 158,82 44,82" fill={si} />
      <polygon points="20,104 134,104 134,142 20,142" fill={si} opacity={0.78} />
      <polygon points="134,104 158,82 158,120 134,142" fill={water} opacity={0.55} />
      {/* S/D doped strips on top */}
      <polygon points="26,104 54,104 78,82 50,82" fill={doped} opacity={0.85} />
      <polygon points="96,104 124,104 148,82 120,82" fill={doped} opacity={0.85} />
      {/* Planar gate sitting only on top */}
      <polygon points="62,92 88,92 112,70 86,70" fill={gate} />
      <polygon points="62,92 88,92 88,104 62,104" fill={gate} opacity={0.8} />
      <polygon points="88,92 112,70 112,82 88,104" fill={resist} opacity={0.85} />
      {/* Single-side field & deep leakage arrow */}
      {A(75, 104, 75, 120, light, 3.5)}
      <path d="M40 128 Q78 136 116 128" fill="none" stroke={defect} strokeWidth={2} strokeDasharray="3 2" />
      {A(108, 130, 118, 128, defect, 3.5)}
      {T(78, 126, '底层漏电', 12, defect)}
      {T(90, 160, '单面电场难管深层', 12, defect)}

      {/* Right: 3D FinFET (vertical fin + 3-side wrapping gate) */}
      {T(268, 36, '三维 FinFET（三面环抱）', 12, accent)}
      {/* STI base */}
      <polygon points="194,124 318,124 344,102 220,102" fill={dielectric} opacity={0.42} />
      {/* Back part of Fin (Drain end) */}
      <polygon points="282,78 296,78 326,54 312,54" fill={doped} />
      <polygon points="296,78 326,54 326,96 296,120" fill={si} />
      {/* Gate wrapping over top and both sides of the Fin */}
      <polygon points="236,68 308,68 324,55 252,55" fill={gate} />
      <polygon points="236,68 262,68 262,120 236,120" fill={gate} opacity={0.82} />
      <polygon points="282,68 308,68 308,120 282,120" fill={gate} opacity={0.82} />
      <polygon points="308,68 324,55 324,107 308,120" fill={resist} opacity={0.85} />
      {/* Front protruding Fin (Source end) */}
      <polygon points="262,82 282,82 282,124 262,124" fill={si} stroke={accent} strokeWidth={1.4} />
      <polygon points="262,82 282,82 290,75 270,75" fill={doped} />
      {/* 3-side electric field arrows */}
      {A(272, 54, 272, 72, accent, 3.5)}
      {A(246, 98, 260, 98, accent, 3.5)}
      {A(298, 98, 284, 98, accent, 3.5)}
      {T(216, 86, '栅极', 12, gate)}
      {T(272, 140, '薄硅鳍 Fin', 12, accent)}
      {T(268, 160, '三面夹断全耗尽', 12, accent)}

      {T(180, 180, '鳍片足够薄时，三面电场完全掌控沟道，亚阈值漏电大幅下降', 12, light)}
    </>
  )
}

// 2.7 深挖：FinFET 有效沟道宽度 W_eff = N · (2 H_fin + W_fin)
function s7DeepDive() {
  return frame(
    '左：单鳍横截面中顶面 W_fin 与两侧高 H_fin 共同导电，W_eff=2H_fin+W_fin；右：多鳍并联使总沟道宽度按整数鳍数 N 量化递增',
    '单鳍有效沟道宽度等于顶面与两侧壁周长之和 W_eff=2H_fin+W_fin；工程上鳍宽与鳍高由工艺固定，因此总驱动宽度通过并联整数个鳍（N=1,2,3…）离散倍增。教学示意非量测。',
    <>
      {T(180, 16, 'FinFET 有效沟道宽度：周长展开与多鳍量化', 13)}
      {L(176, 28, 176, 166, mask, 1, '3 3')}

      {/* Left: Single Fin cross-section */}
      {T(90, 36, '单鳍截面：三面导电周长', 12, accent)}
      {R(22, 126, 136, 18, dielectric, 0.7)}
      {T(90, 139, 'STI 绝缘底', 12, dark)}
      {/* Wrapping metal gate */}
      {R(48, 52, 84, 74, gate, 0.78)}
      {/* Silicon Fin inside gate */}
      {R(74, 70, 32, 56, si)}
      {/* Highlighted 3 conducting faces (U-path) */}
      <path d="M74 126 V70 H106 V126" fill="none" stroke={accent} strokeWidth={3.2} />

      {/* Dimension callouts */}
      {A(62, 124, 62, 72, light, 3.5)}
      {A(62, 72, 62, 124, light, 3.5)}
      {T(44, 102, 'H_fin', 12, light, 'end')}

      {A(118, 124, 118, 72, light, 3.5)}
      {A(118, 72, 118, 124, light, 3.5)}
      {T(136, 102, 'H_fin', 12, light, 'start')}

      {L(74, 62, 106, 62, light, 1.4)}
      {T(90, 58, 'W_fin', 12, light)}
      {T(90, 102, 'Si', 12, white)}

      {T(90, 160, 'W_eff = 2H_fin + W_fin', 12, accent)}

      {/* Right: Multi-fin integer quantization */}
      {T(268, 36, '多鳍并联：整数倍量化', 12, white)}
      {/* Shared gate over 3 parallel fins */}
      {R(196, 126, 146, 18, dielectric, 0.7)}
      {R(204, 62, 130, 64, gate, 0.65)}
      {[224, 262, 300].map((x, idx) => <g key={x}>
        {R(x, 76, 16, 50, si)}
        <path d={`M${x} 126 V76 H${x + 16} V126`} fill="none" stroke={accent} strokeWidth={2.5} />
        {T(x + 8, 140, `#${idx + 1}`, 12, dark)}
      </g>)}
      {T(269, 54, '共栅并联 N 鳍（图示 N=3）', 12, light)}
      {T(268, 160, 'W_总 = N · (2H_fin + W_fin)', 12, accent)}

      {T(180, 180, '拉高 H_fin 可在不增占地面积下提高驱动电流，但受深宽比限制', 12, mask)}
    </>
  )
}

export default function Inline02({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch02-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch02-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch02-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch02-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch02-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch02-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
    'ch02-s7': { engineering: s7Engineering, deepDive: s7DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
