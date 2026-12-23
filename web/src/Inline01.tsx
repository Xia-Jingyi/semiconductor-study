import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, gate, doped, plug, accent, white, dark, defect, light, water, mask } = materials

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
      <svg viewBox="0 0 360 200" role="img" aria-label={aria} style={{ display: 'block', width: '100%', height: 'auto', background: materials.dark }}>
        {drawing}
      </svg>
      <figcaption style={{ color: materials.white, fontSize: 12, lineHeight: 1.5, padding: '6px 4px 0' }}>{caption}</figcaption>
    </figure>
  )
}

// 1.1 工程：平面工艺集成
function s1Engineering() {
  return frame(
    '平面工艺截面：P型硅衬底内有两处N+扩散区，表面覆盖SiO2绝缘钝化层并刻出接触窗口，上方金属线跨过SiO2将两区单片互连',
    '读图：自下而上为 P 型 Si 衬底、N⁺ 扩散区、SiO₂ 氧化层与跨层金属线；SiO₂ 同时充当扩散掩模、表面钝化与金属隔离层，使多器件可在同一硅片上批处理互连。教学示意非量测。',
    <>
      {T(180, 16, '平面工艺集成：氧化掩模、扩散与单片互连', 13)}

      {T(72, 40, '接触窗口', 12, accent)}
      {A(72, 45, 72, 62, accent, 4)}
      {T(180, 40, '平面金属互连', 12, metal)}
      {A(180, 45, 180, 62, metal, 4)}
      {T(292, 40, 'SiO₂ 钝化', 12, dielectric)}
      {A(292, 45, 292, 82, dielectric, 4)}

      {/* Si substrate and N+ diffused pockets */}
      {R(20, 104, 320, 48, si)}
      {R(44, 104, 72, 22, doped)}
      {R(224, 104, 72, 22, doped)}

      {/* Thermal SiO2 with two opened contact windows */}
      {R(20, 84, 44, 20, dielectric)}
      {R(96, 84, 148, 20, dielectric)}
      {R(276, 84, 64, 20, dielectric)}

      {/* Planar metal interconnect crossing over SiO2 and dropping into windows */}
      <path d="M58 66 L282 66 L282 84 L276 84 L276 104 L244 104 L244 84 L96 84 L96 104 L64 104 L64 84 L58 84 Z" fill={metal} opacity={0.92} />

      {T(170, 98, 'SiO₂ 绝缘层', 12, dark)}
      {T(80, 120, 'N⁺ 扩散区', 12, dark)}
      {T(260, 120, 'N⁺ 扩散区', 12, dark)}
      {T(180, 144, 'P 型单晶 Si 衬底', 12, white)}

      {T(180, 170, 'SiO₂ 兼顾掩模、钝化与隔离三重角色', 12, light)}
      {T(180, 192, '批处理光刻一次成型，取代人工飞线焊接', 12, accent)}
    </>
  )
}

// 1.1 深挖：套刻容差
function s1DeepDive() {
  return frame(
    '左：通孔中心与下层电极对准，偏移在套刻容差内，接触完整；右：偏移量超过容差，通孔偏出电极边缘导致接触缩水并逼近邻线',
    '读图：左为套刻对准（|Δx| ≤ 容差），通孔完整落在下层电极上且两侧留有包边余量；右为超差偏移（|Δx| > 容差），造成接触面积锐减、电阻飙升甚至与相邻图形桥连短路。教学示意非量测。',
    <>
      {T(180, 16, '多层光刻套刻容差 (Overlay) 与边界失效', 13)}
      {L(180, 28, 180, 168, mask, 1, '3 3')}

      {/* Left: Nominal aligned */}
      {T(92, 38, '对准：|Δx| ≤ 容差', 12, doped)}
      {T(92, 60, '中心重合，留足余量', 12, metal)}
      {R(20, 72, 148, 38, dielectric, 0.2)}
      {R(44, 110, 80, 22, gate, 0.88)}
      {R(140, 110, 28, 22, si, 0.85)}
      {R(68, 70, 32, 40, metal, 0.92)}
      {L(84, 66, 84, 136, accent, 1.2, '3 2')}
      {T(84, 125, '下层电极', 12, white)}
      {T(92, 154, '接触完整，无桥连风险', 12, doped)}

      {/* Right: Misaligned beyond tolerance */}
      {T(268, 38, '超差：|Δx| > 容差', 12, defect)}
      {T(268, 60, '横向偏移 Δx', 12, defect)}
      {R(192, 72, 148, 38, dielectric, 0.2)}
      {R(202, 110, 80, 22, gate, 0.88)}
      {R(300, 110, 38, 22, si, 0.85)}
      {R(266, 70, 32, 40, defect, 0.88)}
      {L(242, 66, 242, 136, mask, 1.2, '3 2')}
      {L(282, 66, 282, 136, defect, 1.2, '3 2')}
      {A(244, 86, 280, 86, light, 4)}
      {T(242, 125, '下层电极', 12, white)}
      {T(319, 125, '邻线', 12, light)}
      {T(268, 154, '接触缩水，逼近邻线短路', 12, defect)}

      {T(180, 186, '套刻误差通常须控制在特征尺寸的 1/3 以内', 12, light)}
    </>
  )
}

// 1.2 工程：CMOS反相器高低输入
function s2Engineering() {
  const drawHalf = (ox: number, isHigh: boolean) => {
    const pOn = !isHigh
    const nOn = isHigh
    const cx = ox + 74
    return <g key={isHigh ? 'hi' : 'lo'}>
      {T(cx, 38, isHigh ? '输入 V_in = 1 (高)' : '输入 V_in = 0 (低)', 12, isHigh ? dielectric : accent)}
      {/* VDD rail */}
      {L(cx - 18, 56, cx + 18, 56, white, 1.8)}
      {L(cx, 56, cx, 66, pOn ? doped : mask, 1.8)}
      {T(cx + 24, 60, 'V_DD', 12, white, 'start')}

      {/* PMOS */}
      <rect x={cx - 24} y={66} width={48} height={24} rx={3} fill={pOn ? doped : mask} fillOpacity={pOn ? 0.24 : 0.1} stroke={pOn ? doped : mask} strokeWidth={1.5} strokeDasharray={pOn ? undefined : '3 2'} />
      {T(cx, 82, 'PMOS', 12, pOn ? doped : mask)}
      {T(cx + 30, 82, pOn ? '导通' : '截止', 12, pOn ? doped : defect, 'start')}

      {/* Output node */}
      {L(cx, 90, cx, 114, white, 1.5)}
      {L(cx, 102, cx + 26, 102, isHigh ? dielectric : accent, 1.8)}
      <circle cx={cx} cy={102} r={3} fill={isHigh ? dielectric : accent} />
      {T(cx + 30, 106, isHigh ? 'V_out=0' : 'V_out=1', 12, isHigh ? dielectric : accent, 'start')}

      {/* NMOS */}
      <rect x={cx - 24} y={114} width={48} height={24} rx={3} fill={nOn ? doped : mask} fillOpacity={nOn ? 0.24 : 0.1} stroke={nOn ? doped : mask} strokeWidth={1.5} strokeDasharray={nOn ? undefined : '3 2'} />
      {T(cx, 130, 'NMOS', 12, nOn ? doped : mask)}
      {T(cx + 30, 130, nOn ? '导通' : '截止', 12, nOn ? doped : defect, 'start')}

      {/* GND */}
      {L(cx, 138, cx, 148, nOn ? doped : mask, 1.8)}
      {L(cx - 14, 148, cx + 14, 148, white, 1.8)}
      {L(cx - 8, 152, cx + 8, 152, white, 1.4)}

      {/* Input bus */}
      {L(cx - 48, 102, cx - 34, 102, isHigh ? dielectric : accent, 1.6)}
      {L(cx - 34, 78, cx - 34, 126, isHigh ? dielectric : accent, 1.6)}
      {L(cx - 34, 78, cx - 24, 78, isHigh ? dielectric : accent, 1.6)}
      {L(cx - 34, 126, cx - 24, 126, isHigh ? dielectric : accent, 1.6)}
      {T(cx - 56, 106, isHigh ? '1' : '0', 12, isHigh ? dielectric : accent)}

      {T(cx, 170, isHigh ? '下拉至 GND' : '上拉至 V_DD', 12, isHigh ? dielectric : doped)}
    </g>
  }
  return frame(
    '左：低电平输入时PMOS导通、NMOS截止，输出上拉至VDD；右：高电平输入时PMOS截止、NMOS导通，输出下拉至GND，稳态无直流通路',
    '读图：左示 V_in=0 时上拉管 PMOS 导通、下拉管 NMOS 截止；右示 V_in=1 时二者互补反转。无论高低电平稳态总有一管截止，V_DD 到 GND 无直流通路，静态功耗极低。教学示意非量测。',
    <>
      {T(180, 16, 'CMOS 反相器：高低输入互补与零静态电流', 13)}
      {L(180, 28, 180, 174, mask, 1, '3 3')}
      {drawHalf(14, false)}
      {drawHalf(190, true)}
      {T(180, 192, '稳态总有一管截止 → V_DD 至地无直流漏路', 12, light)}
    </>
  )
}

// 1.2 深挖：栅电场与界面态
function s2DeepDive() {
  const fieldXs = [64, 114, 164]
  const trapXs = [78, 126, 162]
  const elecXs = [52, 94, 142, 178]
  return frame(
    'MOS结构截面：正向栅压在氧化层建立向下垂直电场E_ox，在Si表面感应电子形成反型沟道，而界面态D_it在Si/SiO2交界俘获电子并散射载流子',
    '读图：正栅压经栅氧施加垂直电场 E_ox，在 P 型 Si 表面感应出反型电子沟道；红色菱形示 Si/SiO₂ 界面态陷阱 D_it，会俘获部分感应电荷并散射沟道电子，导致阈值偏移与迁移率下降。教学示意非量测。',
    <>
      {T(180, 16, '栅极垂直电场调控沟道与界面态 (D_it)', 13)}

      {/* Gate stack */}
      {R(32, 36, 168, 24, gate, 0.85)}
      {T(116, 52, '栅极 (+V_G)', 12, white)}

      {/* Gate oxide + vertical E-field */}
      {R(32, 60, 168, 38, dielectric, 0.22)}
      <rect x={32} y={60} width={168} height={38} fill="none" stroke={dielectric} strokeWidth={1.2} />
      {fieldXs.map(x => <g key={`ef-${x}`}>{A(x, 64, x, 93, accent, 4)}</g>)}
      {T(124, 83, 'E_ox', 12, accent, 'start')}

      {/* Inversion channel + P-Si substrate */}
      {R(32, 98, 168, 18, accent, 0.25)}
      {R(32, 116, 168, 46, si)}
      {L(32, 98, 200, 98, light, 2)}

      {/* Interface traps D_it */}
      {trapXs.map(x => <polygon key={`tr-${x}`} points={`${x},92 ${x + 5},98 ${x},104 ${x - 5},98`} fill={defect} />)}

      {/* Channel electrons */}
      {elecXs.map(x => <circle key={`el-${x}`} cx={x} cy={108} r={3.2} fill={accent} />)}
      {T(116, 144, 'P 型 Si 衬底（反型沟道）', 12, white)}

      {/* Right annotations, >= 24px vertical spacing */}
      {T(214, 52, 'V_G 建垂直场 E_ox', 12, gate, 'start')}
      {T(214, 78, '表面感应反型电子', 12, accent, 'start')}
      {T(214, 104, '菱形：界面态 D_it', 12, defect, 'start')}
      {T(214, 130, '俘获电荷 → V_th 漂移', 12, light, 'start')}
      {T(214, 156, '界面散射降迁移率', 12, white, 'start')}

      {T(180, 188, '低 D_it 是高跨导与低阈值漂移的物理基础', 12, doped)}
    </>
  )
}

// 1.3 工程：Dennard缩放
function s3Engineering() {
  return frame(
    '左：原始MOSFET特征尺寸L、栅氧t_ox与电源电压VDD；右：按比例因子κ同步缩小L、W、t_ox与VDD，衬底掺杂增至κ倍，保持内部电场不变且功率密度恒定',
    '读图：左为原始器件，右为按因子 κ 等比例微缩后的器件；尺寸与电压同除 κ、掺杂乘 κ 以保持耗尽层比例与电场不变，实现速度提升 κ 倍而单位面积功耗密度 P/A 恒定。教学示意非量测。',
    <>
      {T(180, 16, 'Dennard 恒场缩放：尺寸与电压同步 ÷κ', 13)}

      {/* Left: 1x MOSFET */}
      {T(82, 38, '原始器件 (1×)', 12, white)}
      {R(56, 56, 52, 18, gate, 0.88)}
      {T(82, 69, 'L', 12, white)}
      {R(56, 74, 52, 8, dielectric)}
      {R(22, 82, 120, 46, si)}
      {R(22, 82, 34, 22, doped)}
      {R(108, 82, 34, 22, doped)}
      {T(39, 97, 'S', 12, dark)}
      {T(125, 97, 'D', 12, dark)}
      {T(82, 120, '衬底 N_A', 12, white)}
      {T(82, 148, 'V_DD · t_ox · L', 12, light)}

      {/* Scaling arrow */}
      {T(172, 78, '÷κ', 12, accent)}
      {A(152, 88, 192, 88, accent, 5)}

      {/* Right: 1/k MOSFET */}
      {T(272, 38, '微缩后 (κ > 1)', 12, accent)}
      {T(272, 60, 'L/κ, t_ox/κ', 12, dielectric)}
      {R(256, 68, 32, 12, gate, 0.88)}
      {R(256, 80, 32, 5, dielectric)}
      {R(232, 85, 80, 36, si)}
      {R(232, 85, 24, 15, doped)}
      {R(288, 85, 24, 15, doped)}
      {T(272, 114, 'κ·N_A', 12, accent)}
      {T(272, 148, 'V_DD/κ · 电场不变', 12, doped)}

      {T(180, 172, '面积 ÷κ² · 延迟 ÷κ · 单管功耗 ÷κ²', 12, accent)}
      {T(180, 194, '单位面积功率密度 P/A 保持恒定', 12, light)}
    </>
  )
}

// 1.3 深挖：恒场缩放计算
function s3DeepDive() {
  // Exact Dennard scaling formulas vs kappa in [1, 4]:
  // f/f0 = kappa, (P/A)/(P/A)0 = 1, tau/tau0 = 1/kappa, P/P0 = A/A0 = 1/kappa^2
  const xOf = (k: number) => 52 + (k - 1) / 3 * 188
  const yOf = (v: number) => 146 - (v / 4) * 102
  const curve = (fn: (k: number) => number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 36; i++) {
      const k = 1 + i * 3 / 36
      pts.push([xOf(k), yOf(fn(k))])
    }
    return pts
  }
  const yTicks = [1, 2, 3, 4]
  const xTicks = [1, 2, 3, 4]
  return frame(
    '恒场缩放定量曲线：随缩放因子κ从1增至4，频率按κ线性上升，功率密度恒为1，延迟按1/κ下降，单管面积与功耗按1/κ²急剧下降',
    '读图：按 Dennard 恒场缩放精确幂律绘制（横轴缩放因子 κ，纵轴归一化倍率）。频率随 κ 线性升高，延迟按 1/κ 缩减，单管功耗与面积同按 1/κ² 下降，从而维持功率密度 P/A=1。教学示意非量测。',
    <>
      {T(180, 16, '恒场缩放定量曲线：幂律与功率密度守恒', 13)}
      {L(52, 42, 52, 146, white)}
      {L(52, 146, 244, 146, white)}

      {yTicks.map(v => <g key={`yt-${v}`}>
        {L(48, yOf(v), 52, yOf(v), white, 1.2)}
        {T(44, yOf(v) + 4, `${v}×`, 12, white, 'end')}
      </g>)}
      {xTicks.map(k => <g key={`xt-${k}`}>
        {L(xOf(k), 146, xOf(k), 150, white, 1.2)}
        {T(xOf(k), 165, `${k}×`, 12, white)}
      </g>)}

      <path d={poly(curve(k => k))} fill="none" stroke={accent} strokeWidth={2.4} />
      <path d={poly(curve(() => 1))} fill="none" stroke={light} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(curve(k => 1 / k))} fill="none" stroke={metal} strokeWidth={2.2} />
      <path d={poly(curve(k => 1 / (k * k)))} fill="none" stroke={doped} strokeWidth={2.2} />

      <circle cx={xOf(2)} cy={yOf(2)} r={3.2} fill={accent} />
      <circle cx={xOf(2)} cy={yOf(0.25)} r={3.2} fill={doped} />

      {T(60, 42, '归一化倍率', 12, white, 'start')}
      {T(146, 188, '缩放因子 κ', 12, white)}

      {T(252, 50, 'f ∝ κ (频率)', 12, accent, 'start')}
      {T(252, 76, 'P/A = 1 (恒定)', 12, light, 'start')}
      {T(252, 102, 'τ ∝ 1/κ (延迟)', 12, metal, 'start')}
      {T(252, 128, 'P, A ∝ 1/κ²', 12, doped, 'start')}
      {T(252, 156, 'κ=2: 功耗 ÷4', 12, white, 'start')}
    </>
  )
}

// 1.4 工程：功耗墙
function s4Engineering() {
  // Exact post-Dennard fixed-VDD power density: P/A = kappa^2 vs Dennard P/A = 1
  const xOf = (k: number) => 52 + (k - 1) / 2 * 186
  const yOf = (p: number) => 146 - (p / 9) * 102
  const ptsFixed: [number, number][] = []
  for (let i = 0; i <= 36; i++) {
    const k = 1 + i * 2 / 36
    ptsFixed.push([xOf(k), yOf(k * k)])
  }
  const wallY = yOf(4)
  const yTicks = [3, 6, 9]
  const xTicks = [1, 2, 3]
  return frame(
    '电源电压停止微缩后，单位面积动态功耗密度按κ²陡升，迅速撞上散热上限即功耗墙，而理想Dennard缩放本应维持P/A=1',
    '读图：红线假设 V_DD 固定、单管电容减至 1/κ、频率升至 κ 倍且活动率不变，此时单管动态功耗不变，功率密度随 κ² 增长，虚线为理想恒场缩放 P/A=1。当 V_DD 无法继续随尺寸降低，继续拉升密度与频率会使热流密度冲破封装散热上限（功耗墙），迫使架构转向多核。教学示意非量测。',
    <>
      {T(180, 16, '后 Dennard 时代：电压停降与功耗墙', 13)}
      {R(52, 44, 186, wallY - 44, defect, 0.14)}
      {L(52, 42, 52, 146, white)}
      {L(52, 146, 242, 146, white)}

      {yTicks.map(v => <g key={`py-${v}`}>
        {L(48, yOf(v), 52, yOf(v), white, 1.2)}
        {T(44, yOf(v) + 4, `${v}×`, 12, white, 'end')}
      </g>)}
      {xTicks.map(k => <g key={`px-${k}`}>
        {L(xOf(k), 146, xOf(k), 150, white, 1.2)}
        {T(xOf(k), 165, `${k}×`, 12, white)}
      </g>)}

      {L(52, wallY, 238, wallY, light, 1.6, '4 3')}
      {L(52, yOf(1), 238, yOf(1), accent, 1.8, '4 3')}
      <path d={poly(ptsFixed)} fill="none" stroke={defect} strokeWidth={2.5} />
      <circle cx={xOf(2)} cy={wallY} r={3.6} fill={light} />

      {T(60, 56, '功耗密度 P/A', 12, white, 'start')}
      {T(116, 86, '散热上限 (功耗墙)', 12, light)}
      {T(145, 188, '几何微缩因子 κ（V_DD 固定）', 12, white)}

      {T(250, 52, '固定 V_DD', 12, defect, 'start')}
      {T(250, 78, 'P/A ∝ κ² 飙升', 12, defect, 'start')}
      {T(250, 104, '主频被迫封顶', 12, light, 'start')}
      {T(250, 130, '转向多核并行', 12, doped, 'start')}
      {T(250, 156, '恒场 P/A = 1', 12, accent, 'start')}
    </>
  )
}

// 1.4 深挖：亚阈值摆幅曲线
function s4DeepDive() {
  // Exact subthreshold transfer curve: log10(I_D) vs V_G
  // Ideal 300K SS = (kT/q)*ln(10) = 60 mV/dec; degraded SS = 95 mV/dec
  const xOf = (vg: number) => 54 + (vg / 0.8) * 184
  const yOf = (lg: number) => 146 - ((lg + 10) / 7) * 102
  const idLog = (vg: number, ss: number) => {
    const iSub = 1e-5 * Math.pow(10, (vg - 0.45) / ss)
    const iOn = 3e-4 * (1 + Math.max(0, vg - 0.45) * 5)
    return Math.log10(1 / (1 / iSub + 1 / iOn))
  }
  const buildCurve = (ss: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 48; i++) {
      const vg = i * 0.8 / 48
      const lg = idLog(vg, ss)
      if (lg >= -10) pts.push([xOf(vg), yOf(lg)])
    }
    return pts
  }
  const yTicks = [-4, -6, -8]
  const xTicks = [0, 0.4, 0.8]
  // 1-decade triangle on ideal curve from lg=-8 (vg=0.27) to lg=-7 (vg=0.33)
  const x1 = xOf(0.27), x2 = xOf(0.33), y1 = yOf(-8), y2 = yOf(-7)
  return frame(
    '半对数转移特性曲线：理想300K亚阈值摆幅SS为60 mV/dec，非理想器件因电容分压退化至约95 mV/dec，导致关态漏电显著升高',
    '读图：纵轴为对数漏极电流 log₁₀(I_D)，横轴为栅压 V_G。室温下热电子玻尔兹曼分布锁死理想下限 SS ≈ 60 mV/dec；实际器件因耗尽与界面态电容退化为红线，迫使阈值 V_th 与 V_DD 难以继续下压。教学示意非量测。',
    <>
      {T(180, 16, '亚阈值摆幅 (SS) 与 60 mV/dec 热力学极限', 13)}
      {L(54, 42, 54, 146, white)}
      {L(54, 146, 242, 146, white)}

      {yTicks.map(lg => <g key={`sy-${lg}`}>
        {L(50, yOf(lg), 54, yOf(lg), white, 1.2)}
        {T(46, yOf(lg) + 4, `10${lg === -4 ? '⁻⁴' : lg === -6 ? '⁻⁶' : '⁻⁸'}`, 12, white, 'end')}
      </g>)}
      {xTicks.map(vg => <g key={`sx-${vg}`}>
        {L(xOf(vg), 146, xOf(vg), 150, white, 1.2)}
        {T(xOf(vg), 165, `${vg}`, 12, white)}
      </g>)}

      <path d={poly(buildCurve(0.06))} fill="none" stroke={accent} strokeWidth={2.4} />
      <path d={poly(buildCurve(0.095))} fill="none" stroke={defect} strokeWidth={2.2} />

      {/* 1-decade slope indicator */}
      {L(x1, y1, x2, y1, light, 1.4, '2 2')}
      {L(x2, y1, x2, y2, light, 1.4, '2 2')}
      {T(x2 + 6, y1 + 4, 'SS', 12, light, 'start')}

      {T(60, 42, 'log₁₀(I_D)', 12, white, 'start')}
      {T(148, 188, '栅极电压 V_G (V)', 12, white)}

      {T(248, 50, '理想 60 mV/dec', 12, accent, 'start')}
      {T(248, 76, '退化 95 mV/dec', 12, defect, 'start')}
      {T(248, 102, 'SS = m·60 mV', 12, light, 'start')}
      {T(248, 128, '降 V_th → I_off 增', 12, defect, 'start')}
      {T(248, 154, '室温热分布锁死', 12, white, 'start')}
    </>
  )
}

// 1.5 工程：高k与金属栅
function s5Engineering() {
  return frame(
    '左：传统多晶硅/超薄SiO2栅栈存在多晶硅耗尽与严重直接隧穿漏电；右：现代HKMG采用功函数金属栅与物理更厚的High-k介质，兼顾高电容与低漏电',
    '读图：左为传统 Poly-Si/SiO₂ 栅栈，超薄 SiO₂ 导致直接隧穿激增且多晶硅底面发生耗尽；右为 HKMG，以 High-k（如 HfO₂）物理加厚抑制隧穿，并用金属栅消除多晶硅耗尽、调节有效功函数。教学示意非量测。',
    <>
      {T(180, 16, '高 k 介质与金属栅 (HKMG) 栅栈演进', 13)}
      {L(180, 28, 180, 174, mask, 1, '3 3')}

      {/* Left: Poly-Si / SiO2 */}
      {T(92, 38, '传统 Poly-Si / SiO₂', 12, defect)}
      {R(34, 60, 116, 26, gate, 0.85)}
      {T(92, 77, '多晶硅栅', 12, white)}
      {R(34, 86, 116, 6, defect, 0.7)}
      {R(34, 92, 116, 8, dielectric)}
      {R(34, 100, 116, 26, si)}
      {T(92, 117, 'Si 沟道', 12, white)}
      {[64, 120].map(x => <g key={`tlk-${x}`}>{A(x, 82, x, 106, defect, 3.5)}</g>)}
      {T(92, 146, '超薄 SiO₂ 隧穿漏电', 12, defect)}
      {T(92, 168, '多晶硅耗尽降栅控', 12, light)}

      {/* Right: HKMG */}
      {T(268, 38, '现代 HKMG 栅栈', 12, accent)}
      {R(210, 48, 116, 22, metal, 0.9)}
      {T(268, 63, '功函数金属栅', 12, dark)}
      {R(210, 70, 116, 24, accent, 0.28)}
      <rect x={210} y={70} width={116} height={24} fill="none" stroke={accent} strokeWidth={1.4} />
      {T(268, 86, 'High-k (HfO₂)', 12, accent)}
      {R(210, 94, 116, 6, dielectric)}
      {R(210, 100, 116, 26, si)}
      {T(268, 117, 'Si 沟道', 12, white)}
      {T(268, 146, '物理加厚阻断隧穿', 12, doped)}
      {T(268, 168, '金属栅消耗尽调 V_th', 12, accent)}

      {T(180, 192, '底层极薄 SiOₓ 界面层 (IL) 维持低 D_it 与高迁移率', 12, white)}
    </>
  )
}

// 1.5 深挖：EOT
function s5DeepDive() {
  // Exact formula: t_phys = EOT * (k / 3.9)
  const xOf = (k: number) => 52 + (k / 24) * 186
  const yOf = (t: number) => 146 - (t / 6) * 102
  const mats = [
    { name: 'SiO₂', k: 3.9, color: dielectric, lx: 88, ly: 136, anchor: 'start' as const },
    { name: 'Al₂O₃', k: 9.0, color: light, lx: 118, ly: 96, anchor: 'end' as const },
    { name: 'HfO₂', k: 20.0, color: doped, lx: 200, ly: 56, anchor: 'end' as const },
  ]
  const yTicks = [2, 4, 6]
  const xTicks = [8, 16, 24]
  return frame(
    '等效氧化层厚度EOT定量图：保持EOT=1nm不变时，物理厚度随介电常数k线性增加，HfO2(k=20)物理厚约5.1nm，远厚于1nm的SiO2',
    '读图：直线按精确公式 t_phys = EOT × (k / 3.9) 绘制（青实线 EOT=1.0 nm，蓝虚线 EOT=0.5 nm）。在同等单位面积栅电容下，高 k 材料允许成倍加厚物理介质以抑制隧穿漏电。教学示意非量测。',
    <>
      {T(180, 16, '等效氧化层厚度 (EOT)：k 值与物理厚度关系', 13)}
      {L(52, 42, 52, 146, white)}
      {L(52, 146, 242, 146, white)}

      {yTicks.map(t => <g key={`ey-${t}`}>
        {L(48, yOf(t), 52, yOf(t), white, 1.2)}
        {T(44, yOf(t) + 4, `${t}`, 12, white, 'end')}
      </g>)}
      {xTicks.map(k => <g key={`ex-${k}`}>
        {L(xOf(k), 146, xOf(k), 150, white, 1.2)}
        {T(xOf(k), 165, `${k}`, 12, white)}
      </g>)}

      {/* EOT = 1.0 nm & EOT = 0.5 nm exact lines */}
      {L(xOf(0), yOf(0), xOf(23.4), yOf(6), accent, 2.4)}
      {L(xOf(0), yOf(0), xOf(24), yOf(24 * 0.5 / 3.9), metal, 1.6, '4 3')}

      {mats.map(m => {
        const px = xOf(m.k)
        const py = yOf(m.k / 3.9)
        return <g key={m.name}>
          <circle cx={px} cy={py} r={3.8} fill={m.color} />
          {T(m.lx, m.ly, m.name, 12, m.color, m.anchor)}
        </g>
      })}
      {T(236, 114, 'EOT=0.5nm', 12, metal, 'end')}

      {T(58, 42, '物理厚 t (nm)', 12, white, 'start')}
      {T(146, 188, '相对介电常数 k', 12, white)}

      {T(250, 52, 'EOT = t·(3.9/k)', 12, accent, 'start')}
      {T(250, 78, '同电容比物理厚', 12, white, 'start')}
      {T(250, 104, 'HfO₂ 增厚 5.1×', 12, doped, 'start')}
      {T(250, 130, '带隙与 k 须权衡', 12, light, 'start')}
      {T(250, 156, 'k 过高易降势垒', 12, defect, 'start')}
    </>
  )
}

// 1.6 工程：芯粒与堆叠
function s6Engineering() {
  const c4Xs = [46, 82, 118, 154, 190, 226, 262, 298]
  const uBumpXs = [58, 86, 114, 142, 208, 238, 268, 298]
  const hbmYs = [46, 62, 78]
  return frame(
    '异构封装截面：先进工艺逻辑芯粒与3D垂直堆叠的HBM存储通过微凸块、硅中介层高密度布线及TSV在有机基板上紧密互连',
    '读图：左为先进制程逻辑计算芯粒，右为经 TSV 垂直互联的 3D HBM 存储堆叠，二者共同落在硅中介层上经高密度微凸块互连，底部经 C4 凸点接入封装基板，兼顾带宽、良率与成本。教学示意非量测。',
    <>
      {T(180, 16, '芯粒 (Chiplet) 与 2.5D/3D 异构堆叠封装', 13)}

      {T(102, 40, '先进制程逻辑芯粒', 12, gate)}
      {T(254, 40, 'HBM 3D 存储堆叠', 12, accent)}

      {/* Compute Chiplet */}
      {R(46, 54, 112, 38, gate, 0.85)}
      {T(102, 77, '计算芯粒 (Die)', 12, white)}

      {/* 3D HBM Stack with TSVs */}
      {hbmYs.map((y, i) => <g key={`hbm-${y}`}>
        {R(196, y, 116, 13, water, 0.85 - i * 0.12)}
        <rect x={196} y={y} width={116} height={13} fill="none" stroke={metal} strokeWidth={1} />
      </g>)}
      {[216, 292].map(x => <g key={`tsv-${x}`}>{L(x, 46, x, 92, accent, 2.2)}</g>)}
      {T(254, 73, 'TSV 垂直通孔', 12, light)}

      {/* Micro-bumps */}
      {uBumpXs.map(x => <circle key={`ub-${x}`} cx={x} cy={96} r={2.4} fill={accent} />)}

      {/* Silicon Interposer */}
      {R(34, 100, 292, 24, dielectric, 0.25)}
      <rect x={34} y={100} width={292} height={24} fill="none" stroke={dielectric} strokeWidth={1.2} />
      {L(72, 106, 286, 106, metal, 1.6)}
      {T(180, 119, '硅中介层 (Interposer) 高密度互连', 12, light)}

      {/* C4 bumps */}
      {c4Xs.map(x => <circle key={`c4-${x}`} cx={x} cy={128} r={3.2} fill={plug} />)}

      {/* Organic Package Substrate */}
      {R(22, 132, 316, 22, si)}
      {T(180, 147, '有机封装基板 (Substrate)', 12, white)}

      {T(180, 172, '短距高密度互连：提带宽、降互连功耗', 12, accent)}
      {T(180, 193, '拆分大芯片：突破光罩面积与良率上限', 12, light)}
    </>
  )
}

// 1.6 深挖：3D NAND串
function s6DeepDive() {
  const layers = [
    { y: 54, label: 'SGD', fill: doped, text: dark },
    { y: 78, label: 'WL₂', fill: gate, text: white },
    { y: 102, label: 'WL₁', fill: gate, text: white },
    { y: 126, label: 'WL₀', fill: gate, text: white },
  ]
  const oxYs = [46, 68, 92, 116, 140]
  return frame(
    '3D NAND垂直沟道串截面：顶部接位线BL、底部接源线SL，垂直多晶硅沟道与ONO电荷俘获套筒穿过交替堆叠的字线栅极与氧化层',
    '读图：中心垂直通孔自顶部位线 BL 贯通至底部源线 SL，孔壁由内向外依次为芯氧化层、多晶硅沟道与 ONO 电荷俘获层，外侧由交替叠层的字线栅极 (WL) 环绕控栅，靠向上堆叠层数提升存储密度。教学示意非量测。',
    <>
      {T(180, 16, '3D NAND 垂直沟道串：向三维堆叠要密度', 13)}

      {/* Top Bit Line */}
      {R(34, 32, 164, 14, metal, 0.92)}
      {T(116, 43, '位线 BL', 12, dark)}

      {/* Oxide spacers */}
      {oxYs.map(y => <g key={`ox-${y}`}>
        {R(34, y, 62, 10, si, 0.55)}
        {R(136, y, 62, 10, si, 0.55)}
      </g>)}

      {/* Gate word lines */}
      {layers.map(l => <g key={l.label}>
        {R(34, l.y, 62, 14, l.fill, 0.88)}
        {R(136, l.y, 62, 14, l.fill, 0.88)}
        {T(65, l.y + 11, l.label, 12, l.text)}
      </g>)}

      {/* Vertical channel hole: ONO sleeve + poly-Si channel + core oxide */}
      {R(96, 46, 8, 106, dielectric, 0.9)}
      {R(128, 46, 8, 106, dielectric, 0.9)}
      {R(104, 46, 24, 106, accent, 0.88)}
      {R(112, 46, 8, 106, dark, 0.8)}

      {/* Bottom Common Source Line */}
      {R(34, 152, 164, 15, doped, 0.85)}
      {T(116, 164, '公共源线 SL', 12, dark)}

      {/* Right annotations, >= 24px vertical spacing */}
      {T(210, 48, '顶部连位线 (BL)', 12, metal, 'start')}
      {T(210, 74, '交替叠层：栅/氧', 12, gate, 'start')}
      {T(210, 100, '黄：ONO 俘获层', 12, dielectric, 'start')}
      {T(210, 126, '青：垂直 Si 沟道', 12, accent, 'start')}
      {T(210, 152, '加层数→容量倍增', 12, doped, 'start')}

      {T(180, 190, '高深宽比通孔一次成形，宽松单管仍获超高密度', 12, light)}
    </>
  )
}

export default function Inline01({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch01-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch01-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch01-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch01-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch01-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch01-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
