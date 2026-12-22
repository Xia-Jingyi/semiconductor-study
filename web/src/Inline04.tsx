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

// 4.1 工程：微粒桥连短路与掩蔽断路
function s1Engineering() {
  return frame(
    '左：导电微粒跨接两条相邻金属导线形成桥连短路；右：微粒在光刻或刻蚀中形成局部遮蔽，造成导线缺损断路',
    '读图：左示桥连失效，微粒尺寸接近或超过线距时跨接相邻导线导致短路；右示断路失效，微粒遮挡图形转移或沉积使导线局部缺失。实际临界粒径取决于工艺层、版图密度与落点位置，并非固定单一比例。教学示意非量测。',
    <>
      {T(180, 16, '微粒致失效：桥连短路 vs 遮蔽断路', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '桥连短路 (Bridging)', 12, defect)}
      {R(20, 48, 140, 16, metal)}
      {T(58, 60, '导线 A', 12, dark)}
      {R(20, 92, 140, 16, metal)}
      {T(58, 104, '导线 B', 12, dark)}
      <circle cx={116} cy={78} r={16} fill={defect} opacity={0.9} />
      {T(116, 82, '颗粒', 12, dark)}
      {A(144, 58, 144, 98, light, 4)}
      {T(152, 82, '短路', 12, light, 'start')}
      {T(90, 132, '微粒跨接相邻导线间隙', 12, white)}
      {T(90, 152, '形成异常漏电或短路', 12, defect)}
      {T(90, 172, '典型判据：d ≳ 线距 S', 12, light)}

      {T(270, 34, '遮蔽断路 (Open)', 12, accent)}
      <circle cx={268} cy={58} r={11} fill={defect} opacity={0.9} />
      {T(246, 62, '颗粒', 12, defect, 'end')}
      {L(257, 66, 250, 82, defect, 1.2, '3 2')}
      {L(279, 66, 286, 82, defect, 1.2, '3 2')}
      {R(198, 82, 50, 18, metal)}
      {R(288, 82, 50, 18, metal)}
      <rect x={248} y={82} width={40} height={18} fill="none" stroke={defect} strokeWidth={1.3} strokeDasharray="3 2" />
      {T(268, 95, '缺损', 12, light)}
      {A(204, 110, 246, 110, accent, 4)}
      {T(268, 114, '阻断', 12, defect)}
      {T(270, 132, '遮挡光刻或薄膜沉积', 12, white)}
      {T(270, 152, '导线缺失造成开路失效', 12, accent)}
      {T(270, 172, '临界粒径视工艺层而异', 12, light)}
    </>
  )
}

// 4.1 深挖：氧化层电荷与阈值电压偏移
function s1DeepDive() {
  // NMOS I_D - V_G 教学模型：亚阈值指数段 + 导通幂律段
  const idOf = (vg: number, vth: number) => {
    const val = vg <= vth
      ? 0.02 * Math.exp((vg - vth) * 3.5)
      : 0.02 + 0.28 * Math.pow(vg - vth, 1.45)
    return Math.min(1, val)
  }
  const xOf = (vg: number) => 194 + (vg + 0.4) / 3.2 * 144
  const yOf = (id: number) => 138 - id * 86
  const makeCurve = (vth: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const vg = -0.4 + i * 3.2 / 40
      out.push([xOf(vg), yOf(idOf(vg, vth))])
    }
    return out
  }
  const ions = [44, 88, 132]
  return frame(
    '左：栅氧内正电荷与可动钠离子向硅界面漂移并感生负电荷；右：NMOS 转移特性曲线因正电荷向左平移，阈值电压降低',
    '读图：左为 MOS 栅氧剖面，Na⁺ 等正电荷在偏压下向 SiO₂/Si 界面积聚并感生电子；右按导通模型绘制 I_D–V_G 曲线，正电荷导致 ΔV_th = −Q_eff/C_ox < 0，曲线左移易引发误导通。教学示意非量测。',
    <>
      {T(180, 16, '氧化层正电荷与阈值电压 V_th 偏移', 13)}
      {L(174, 28, 174, 178, mask, 1, '3 3')}

      {T(88, 34, '正离子向 Si 界面漂移', 12, defect)}
      {R(20, 44, 136, 18, gate, 0.85)}
      {T(88, 57, '栅极 (+V_G)', 12, white)}
      {R(20, 62, 136, 44, dielectric, 0.24)}
      <rect x={20} y={62} width={136} height={44} fill="none" stroke={dielectric} strokeWidth={1.2} />
      {T(26, 76, 'SiO₂', 12, dielectric, 'start')}
      {ions.map(x => <g key={`na-${x}`}>
        {A(x, 70, x, 85, light, 3.5)}
        <circle cx={x} cy={95} r={6} fill={defect} />
        {T(x, 99, '+', 12, dark)}
      </g>)}
      {R(20, 106, 136, 28, si)}
      {ions.map(x => <g key={`el-${x}`}>{T(x, 114, '−', 12, accent)}</g>)}
      {T(88, 131, 'P-Si 表面感生电子', 12, white)}
      {T(88, 154, 'ΔV_th = −Q_eff / C_ox', 12, light)}
      {T(88, 174, '正电荷越多，左移越剧烈', 12, defect)}

      {T(268, 34, 'NMOS 转移曲线左移', 12, accent)}
      {L(194, 48, 194, 138, white)}
      {L(194, 138, 342, 138, white)}
      <path d={poly(makeCurve(1.3))} fill="none" stroke={white} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(makeCurve(0.45))} fill="none" stroke={defect} strokeWidth={2.3} />
      {A(xOf(2.15), yOf(0.24), xOf(1.35), yOf(0.24), light, 4)}
      {T(xOf(1.75), yOf(0.24) - 8, 'ΔV_th < 0', 12, light)}
      {T(200, 52, 'I_D', 12, white, 'start')}
      {T(268, 154, '栅压 V_G', 12, white)}
      {T(192, 174, '虚:理想', 12, white, 'start')}
      {T(254, 174, '红:含正电荷', 12, defect, 'start')}
    </>
  )
}

// 4.2 工程：洁净室垂直单向气流
function s2Engineering() {
  const straightXs = [44, 78, 172, 206]
  const perfXs = [32, 54, 76, 98, 120, 142, 164, 186, 208]
  return frame(
    '顶棚满布 ULPA 过滤器向下送出平行垂直气流，绕过工艺机台并携带微粒穿过高架多孔地板，经右侧回风井循环过滤',
    '读图：空气经顶部 ULPA/HEPA 过滤后呈垂直单向流下压，将微粒沿最短路径带入高架多孔地板下回风，再经右侧回风道温湿调节循环；室内微正压可阻挡外界灰尘渗入。教学示意非量测。',
    <>
      {T(180, 16, '洁净室垂直单向流与回风循环示意', 13)}
      <rect x={24} y={28} width={202} height={134} fill="none" stroke={mask} strokeWidth={1.2} />
      {R(24, 28, 202, 20, accent, 0.28)}
      <rect x={24} y={28} width={202} height={20} fill="none" stroke={accent} strokeWidth={1.2} />
      {T(125, 42, 'ULPA / HEPA 满布过滤层', 12, accent)}

      {straightXs.map(x => <g key={`flow-${x}`}>{A(x, 52, x, 122, metal, 4)}</g>)}
      <path d="M125 52 L125 76 Q102 82 98 106 L98 122" fill="none" stroke={metal} strokeWidth={1.4} strokeDasharray="3 2" />
      <path d="M125 76 Q148 82 152 106 L152 122" fill="none" stroke={metal} strokeWidth={1.4} strokeDasharray="3 2" />

      <circle cx={152} cy={92} r={3.5} fill={defect} />
      {T(125, 70, '微粒随流下排', 12, defect)}

      {R(106, 90, 38, 36, si)}
      <rect x={106} y={90} width={38} height={36} fill="none" stroke={mask} strokeWidth={1.2} />
      {T(125, 112, '机台', 12, white)}

      {L(24, 128, 226, 128, light, 1.5)}
      {perfXs.map(x => <g key={`pf-${x}`}>{R(x, 128, 12, 6, light, 0.7)}</g>)}
      {T(125, 152, '高架多孔地板 → 底部回风箱', 12, light)}

      {R(226, 28, 28, 134, water, 0.22)}
      <rect x={226} y={28} width={28} height={134} fill="none" stroke={water} strokeWidth={1.2} />
      {A(240, 148, 240, 108, metal, 4)}
      {A(240, 96, 240, 52, metal, 4)}
      {A(240, 38, 228, 38, accent, 4)}
      {A(212, 146, 232, 146, metal, 4)}

      {T(264, 52, '风速 0.3–0.5 m/s', 12, metal, 'start')}
      {T(264, 76, '平行流抑制涡流', 12, white, 'start')}
      {T(264, 100, '室内维持微正压', 12, doped, 'start')}
      {T(264, 124, '右侧竖井回风', 12, white, 'start')}
      {T(264, 148, '温湿调节再过滤', 12, accent, 'start')}
      {T(180, 178, '垂直活塞流减少微粒横向漂移与二次沾污', 12, light)}
    </>
  )
}

// 4.2 深挖：ISO 14644-1 粒径与最大允许浓度曲线
function s2DeepDive() {
  // 精确 ISO 14644-1 公式: C_n = 10^N * (0.1 / D)^2.08
  // 双对数坐标: log10(D) ∈ [-1, 0.7] (D ∈ [0.1, 5.0] μm), log10(C_n) ∈ [0, 6]
  const xOf = (d: number) => 58 + (Math.log10(d) + 1) / 1.7 * 246
  const yOf = (logC: number) => 140 - logC / 6 * 96
  const isoLine = (n: number, dMax: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 24; i++) {
      const ld = -1 + i * (Math.log10(dMax) + 1) / 24
      const logC = n - 2.08 * (ld + 1)
      if (logC >= 0 && logC <= 6) {
        out.push([xOf(Math.pow(10, ld)), yOf(logC)])
      }
    }
    return out
  }
  const levels = [
    { n: 6, dMax: 5, color: dielectric, label: 'ISO 6' },
    { n: 5, dMax: 5, color: metal, label: 'ISO 5' },
    { n: 4, dMax: 1, color: accent, label: 'ISO 4' },
    { n: 3, dMax: 1, color: doped, label: 'ISO 3' },
  ]
  const x05 = xOf(0.5)
  return frame(
    '双对数坐标下 ISO 3 至 ISO 6 的最大允许颗粒浓度随粒径增大呈斜率 -2.08 直线下降，每升一级浓度上限放大 10 倍',
    '读图：按 ISO 14644-1 公式 C_n = 10^N × (0.1/D)^2.08 绘于双对数坐标。各等级平行且斜率为 −2.08，相邻 ISO 等级相差 10 倍，虚线示常见 0.5 μm 评估口径。教学示意非量测。',
    <>
      {T(180, 16, 'ISO 14644-1 洁净度等级：粒径–浓度曲线', 13)}
      {L(58, 42, 58, 140, white)}
      {L(58, 140, 310, 140, white)}
      {L(x05, 44, x05, 140, mask, 1, '3 3')}

      {[0, 2, 4, 6].map(p => <g key={`gy-${p}`}>
        {L(58, yOf(p), 306, yOf(p), mask, 0.5, '2 3')}
        {T(52, yOf(p) + 4 - (p === 0 ? 3 : 0), `10${p === 0 ? '⁰' : p === 2 ? '²' : p === 4 ? '⁴' : '⁶'}`, 12, white, 'end')}
      </g>)}

      {[0.1, 0.5, 1, 5].map(d => <g key={`gx-${d}`}>
        {L(xOf(d), 140, xOf(d), 144, white, 1.2)}
        {T(xOf(d), 162, d === 1 ? '1.0' : String(d), 12, d === 0.5 ? light : white)}
      </g>)}

      {levels.map(lv => {
        const pts = isoLine(lv.n, lv.dMax)
        const last = pts[pts.length - 1]
        return <g key={`iso-${lv.n}`}>
          <path d={poly(pts)} fill="none" stroke={lv.color} strokeWidth={2.2} />
          <circle cx={last[0]} cy={last[1]} r={2.6} fill={lv.color} />
          {T(last[0] + 6, last[1] + 4, lv.label, 12, lv.color, 'start')}
        </g>
      })}

      {T(58, 34, 'C_n (颗/m³)', 12, white, 'start')}
      {T(x05 + 4, 52, '0.5 μm', 12, light, 'start')}
      {T(184, 176, '粒径 D (μm) · C_n = 10^N (0.1/D)^2.08', 12, light)}
    </>
  )
}

// 4.3 工程：RCA 去污机理（纯机理示意，不含化学操作配方）
function s3Engineering() {
  return frame(
    '左：SC-1 碱性氧化微刻蚀底切微粒并依靠同性负电荷排斥防止再吸附；右：SC-2 酸性介质溶解金属离子并形成可溶络合物移走',
    '读图：左示 SC-1 去颗粒机理，通过氧化与微量底切削弱颗粒附着力，并借同性表面电荷排斥防再沾污；右示 SC-2 去金属机理，通过酸化溶解与络合使金属离子随冲洗离开晶圆。教学示意非量测。',
    <>
      {T(180, 16, 'RCA 湿法清洗机理：颗粒剥离与金属去除', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, 'SC-1：微刻底切 + 静电排斥', 12, accent)}
      {R(16, 114, 148, 22, si)}
      {T(90, 129, 'Si 衬底', 12, white)}
      {R(16, 98, 148, 16, dielectric, 0.72)}
      {T(90, 110, '再生薄氧化层', 12, dark)}

      <circle cx={90} cy={66} r={12} fill={defect} opacity={0.9} />
      {T(90, 70, '颗粒', 12, dark)}
      {T(74, 88, '−', 12, accent)}
      {T(90, 88, '−', 12, accent)}
      {T(106, 88, '−', 12, accent)}
      {A(90, 95, 90, 81, accent, 3.5)}
      {T(20, 68, '氧化', 12, light, 'start')}
      {T(20, 84, '底切', 12, light, 'start')}
      {T(162, 68, '同性', 12, accent, 'end')}
      {T(162, 84, '排斥', 12, accent, 'end')}
      {T(90, 154, '氧化有机物并削弱附着', 12, white)}
      {T(90, 174, '负电位排斥防颗粒回落', 12, accent)}

      {T(270, 34, 'SC-2：溶解金属 + 络合移走', 12, metal)}
      {R(196, 114, 148, 22, si)}
      {T(270, 129, 'Si 衬底', 12, white)}
      {R(196, 98, 148, 16, dielectric, 0.72)}
      {T(270, 110, '表面钝化薄氧', 12, dark)}

      {[236, 304].map(x => <g key={`mi-${x}`}>
        {A(x, 96, x, 72, metal, 4)}
        <circle cx={x} cy={60} r={10} fill="none" stroke={doped} strokeWidth={1.4} strokeDasharray="3 2" />
        <circle cx={x} cy={60} r={5} fill={light} />
        {T(x, 64, '+', 12, dark)}
      </g>)}
      {T(270, 50, '可溶络合物', 12, doped)}
      {T(270, 88, 'Mⁿ⁺ 脱离表面', 12, metal)}
      {T(270, 154, '酸介质溶解碱/过渡金属', 12, white)}
      {T(270, 174, '络合态随水冲洗排出', 12, doped)}
    </>
  )
}

// 4.3 深挖：氧化剂防贵金属电化学沉积机理（不含化学操作配方）
function s3DeepDive() {
  return frame(
    '左：无氧化剂时裸硅向贵金属离子提供电子，诱发电偶置换沉积出金属颗粒；右：含氧化剂时溶液维持高氧化还原电位使金属保持离子态，并伴生化学薄氧抑制硅向金属转移电子',
    '读图：左示裸硅与贵金属离子接触时，因硅氧化还原电位更低，电子由硅转向金属离子并还原析出；右示引入氧化剂后，高氧化还原电位促使金属维持可溶离子态、不易被还原析出，表面化学薄氧同时辅助抑制电子交换，使金属随液相排走。教学示意非量测。',
    <>
      {T(180, 16, '氧化剂抑制贵金属电化学沉积机理', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '无氧化剂：电偶置换析出', 12, defect)}
      {R(18, 102, 144, 32, si)}
      {T(90, 123, '裸露 Si（低电位）', 12, white)}

      <circle cx={58} cy={58} r={9} fill={metal} opacity={0.85} />
      {T(58, 62, 'M²⁺', 12, dark)}
      {A(58, 69, 58, 92, defect, 4)}
      <circle cx={58} cy={100} r={6} fill={defect} />
      {T(22, 92, '析出', 12, defect, 'start')}

      {A(112, 114, 112, 82, light, 4)}
      {T(126, 94, 'e⁻', 12, light)}
      {T(124, 62, 'Si 失电子', 12, light)}
      {T(124, 78, '还原金属', 12, defect)}

      {T(90, 154, '电子转移致贵金属镀覆', 12, white)}
      {T(90, 174, '形成金属颗粒与局部点蚀', 12, defect)}

      {T(270, 34, '含氧化剂：维持离子态防镀', 12, doped)}
      {R(198, 112, 144, 22, si)}
      {T(270, 127, 'Si 衬底', 12, white)}
      {R(198, 94, 144, 18, dielectric, 0.78)}
      {T(270, 107, '化学薄 SiO₂ 层', 12, dark)}

      <circle cx={246} cy={58} r={9} fill={metal} opacity={0.85} />
      {T(246, 62, 'M²⁺', 12, dark)}
      <path d="M246 69 Q264 88 292 64" fill="none" stroke={doped} strokeWidth={1.6} />
      {A(286, 69, 294, 62, doped, 4)}
      {T(306, 64, 'M²⁺', 12, doped, 'start')}
      {T(270, 86, '抑制还原沉积', 12, doped)}

      {T(270, 154, '氧化剂维高电位保离子态', 12, doped)}
      {T(270, 174, '薄氧辅助抑制电子交换', 12, white)}
    </>
  )
}

// 4.4 工程：内吸杂与外吸杂对比
function s4Engineering() {
  const bmds: [number, number][] = [[44, 88], [76, 98], [108, 86], [136, 102], [60, 112], [118, 114]]
  const egTraps = [212, 232, 252, 272, 292, 312, 330]
  return frame(
    '左：内吸杂在器件无缺陷洁净区下方形成体相氧沉淀捕获金属；右：外吸杂依赖晶圆背面多晶硅或损伤层捕获长程扩散的金属',
    '读图：左为内吸杂 (IG)，表层为无缺陷洁净区 (DZ)，下方体相氧沉淀 (BMD) 就近吸附金属；右为外吸杂 (EG)，金属须穿透整片晶圆厚度方能抵达背面多晶硅/损伤陷阱层。教学示意非量测。',
    <>
      {T(180, 16, '晶圆吸杂对比：内吸杂 (IG) vs 外吸杂 (EG)', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '内吸杂 (IG)：体相氧沉淀', 12, accent)}
      {R(20, 44, 140, 24, si, 0.72)}
      <rect x={20} y={44} width={140} height={24} fill="none" stroke={accent} strokeWidth={1.2} />
      {T(90, 60, '无缺陷洁净区 (DZ)', 12, accent)}
      {R(20, 68, 140, 62, si)}
      {bmds.map(([x, y], i) => <g key={`bmd-${i}`}>
        <polygon points={`${x},${y - 4} ${x + 5},${y} ${x},${y + 4} ${x - 5},${y}`} fill={dielectric} />
        {i < 3 && <circle cx={x + 6} cy={y - 1} r={2.4} fill={defect} />}
      </g>)}
      {A(44, 62, 44, 80, defect, 3.5)}
      {A(108, 62, 108, 78, defect, 3.5)}
      {T(90, 126, '体相氧沉淀 (BMD)', 12, dielectric)}
      {T(90, 152, '依赖 CZ 硅间隙氧析出', 12, white)}
      {T(90, 172, '紧邻器件区，扩散路径短', 12, accent)}

      {T(270, 34, '外吸杂 (EG)：背面陷阱层', 12, metal)}
      {R(200, 44, 140, 22, si, 0.72)}
      <rect x={200} y={44} width={140} height={22} fill="none" stroke={metal} strokeWidth={1.2} />
      {T(270, 59, '正面器件区', 12, metal)}
      {R(200, 66, 140, 46, si)}
      {A(232, 68, 232, 110, defect, 4)}
      {A(308, 68, 308, 110, defect, 4)}
      {T(270, 93, '长程扩散 L', 12, light)}
      {R(200, 112, 140, 18, gate, 0.72)}
      {egTraps.map((x, i) => <g key={`eg-${x}`}>
        {L(x, 112, x + 5, 130, mask, 0.9)}
        {i % 2 === 1 && <circle cx={x} cy={121} r={2.5} fill={defect} />}
      </g>)}
      {T(270, 125, '背面多晶硅/损伤', 12, white)}
      {T(270, 152, '背面晶界/位错捕获金属', 12, white)}
      {T(270, 172, '需穿越全厚，受热预算限制', 12, light)}
    </>
  )
}

// 4.4 深挖：背面吸杂三步串联与扩散限速
function s4DeepDive() {
  // 按阿伦尼乌斯扩散长度公式 L_D = sqrt(D0 * exp(-Ea / kT) * t) (t = 60 s) 绘制对数趋势
  // 温度 T: 500°C -> 1000°C，纵轴 log10(L_D / μm) ∈ [1.5, 4.2]
  const kB = 8.617e-5
  const xOf = (tC: number) => 46 + (tC - 500) / 500 * 160
  const yOf = (logUm: number) => 152 - (logUm - 1.5) / 2.7 * 72
  const makeCurve = (d0: number, ea: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 30; i++) {
      const tC = 500 + i * 500 / 30
      const tK = tC + 273.15
      const dCm2s = d0 * Math.exp(-ea / (kB * tK))
      const lUm = Math.sqrt(dCm2s * 60) * 1e4
      const clamped = Math.max(1.5, Math.min(4.2, Math.log10(lUm)))
      out.push([xOf(tC), yOf(clamped)])
    }
    return out
  }
  const yWafer = yOf(Math.log10(725))
  const boxes = [
    { x: 14, w: 92, label: '① 杂质释放', color: metal },
    { x: 122, w: 116, label: '② 体相扩散 L', color: accent },
    { x: 254, w: 92, label: '③ 背面捕获', color: doped },
  ]
  return frame(
    '上方示背面吸杂三步串联过程；下方按阿伦尼乌斯扩散长度曲线对比快扩散铜与慢扩散铁，低温下铁的扩散长度低于晶圆厚度 L 而受扩散限速',
    '读图：上为吸杂三步串联（释放→穿越厚度 L 扩散→捕获）；下按 L_D=√(D(T)·t)（取 t=60 s 示意）绘制扩散长度随温度变化。虚线为约 725 μm 晶圆厚，低温段 Fe 低于 L 故受扩散限速。教学示意非量测。',
    <>
      {T(180, 16, '背面吸杂三步动力学与扩散限速', 13)}
      {boxes.map((b, i) => <g key={b.label}>
        <rect x={b.x} y={26} width={b.w} height={24} rx={4} fill={dark} stroke={b.color} strokeWidth={1.4} />
        {T(b.x + b.w / 2, 42, b.label, 12, b.color)}
        {i < 2 && A(b.x + b.w + 2, 38, b.x + b.w + 14, 38, light, 4)}
      </g>)}

      {L(46, 76, 46, 152, white)}
      {L(46, 152, 212, 152, white)}
      {L(46, yWafer, 210, yWafer, light, 1.3, '4 3')}
      <path d={poly(makeCurve(4.7e-3, 0.43))} fill="none" stroke={doped} strokeWidth={2.2} />
      <path d={poly(makeCurve(1.3e-3, 0.68))} fill="none" stroke={defect} strokeWidth={2.2} />

      {T(46, 70, '扩散长度 √(Dt) (μm)', 12, white, 'start')}
      {T(42, yOf(4) + 4, '10⁴', 12, white, 'end')}
      {T(42, yOf(3) + 4, '10³', 12, white, 'end')}
      {T(42, yOf(2) + 4, '10²', 12, white, 'end')}
      {T(xOf(500), 166, '500', 12)}
      {T(xOf(750), 166, '750', 12)}
      {T(xOf(1000), 166, '1000', 12)}

      {T(110, yWafer - 5, '晶圆厚 L', 12, light)}
      {T(94, 92, 'Cu (快)', 12, doped)}
      {T(162, 136, 'Fe (慢)', 12, defect)}

      {T(238, 78, '特征时间 τ ≈ L²/D', 12, accent, 'start')}
      {T(238, 98, 'Cu/Ni 扩散极快', 12, doped, 'start')}
      {T(238, 114, '低温亦可抵背面', 12, white, 'start')}
      {T(238, 134, 'Fe/Cr 低温限速', 12, defect, 'start')}
      {T(238, 150, '需足量热预算', 12, light, 'start')}
      {T(126, 183, '退火温度 T (°C)', 12, white)}
    </>
  )
}

// 4.5 工程：随机缺陷与聚集缺陷对比
function s5Engineering() {
  // 4×4 芯片网格中心（裁切掉 4 个角，共 12 颗有效 die）
  const dies: [number, number][] = []
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if ((r === 0 || r === 3) && (c === 0 || c === 3)) continue
      dies.push([c, r])
    }
  }
  // 随机分布：10 颗缺陷落在 8 颗不同芯片上
  const randBad = new Set(['1,0', '2,0', '0,1', '2,1', '3,1', '1,2', '0,2', '2,3'])
  const randPts: [number, number][] = [
    [82, 58], [102, 60], [64, 78], [100, 80], [116, 82],
    [62, 98], [84, 96], [88, 102], [102, 118], [106, 114],
  ]
  // 聚集分布：同 10 颗缺陷集中在 2 颗相邻芯片上
  const clusBad = new Set(['2,2', '3,2'])
  const clusPts: [number, number][] = [
    [276, 94], [282, 98], [278, 104], [285, 102], [280, 92],
    [294, 95], [299, 100], [296, 105], [303, 97], [292, 103],
  ]
  const drawWafer = (cx: number, badSet: Set<string>, pts: [number, number][], tag: string) => {
    const startX = cx - 36
    const startY = 52
    return <g>
      <circle cx={cx} cy={88} r={44} fill={si} stroke={mask} strokeWidth={1.5} />
      {dies.map(([c, r]) => {
        const isBad = badSet.has(`${c},${r}`)
        return <rect key={`${tag}-${c}-${r}`} x={startX + c * 18 + 1} y={startY + r * 18 + 1} width={16} height={16}
          fill={isBad ? defect : doped} opacity={isBad ? 0.35 : 0.25} stroke={isBad ? defect : doped} strokeWidth={0.9} />
      })}
      {pts.map(([x, y], i) => <circle key={`${tag}-p-${i}`} cx={x} cy={y} r={2.3} fill={defect} />)}
    </g>
  }
  return frame(
    '左：10 颗随机缺陷分散击中 12 颗芯片中的 8 颗，良率仅 33%；右：同样 10 颗缺陷聚集在 2 颗芯片内，良率达 83%',
    '读图：两片晶圆各有 12 颗有效芯片与 10 颗致命缺陷。左为随机分布，缺陷分散毁掉 8 颗芯片；右为聚集分布，多颗缺陷重叠于 2 颗芯片，保留大片完好区故良率显著更高。教学示意非量测。',
    <>
      {T(180, 16, '同等缺陷总数：随机分布 vs 聚集分布', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '随机分布 (坏 8 / 12)', 12, defect)}
      {drawWafer(90, randBad, randPts, 'r')}
      {T(90, 152, '缺陷分散命中多数芯片', 12, white)}
      {T(90, 172, '10 缺陷 → 良率 33%', 12, defect)}

      {T(270, 34, '聚集分布 (坏 2 / 12)', 12, doped)}
      {drawWafer(270, clusBad, clusPts, 'c')}
      {T(270, 152, '缺陷重叠于局部少数芯片', 12, white)}
      {T(270, 172, '同 10 缺陷 → 良率 83%', 12, doped)}
    </>
  )
}

// 4.5 深挖：泊松、墨菲与负二项良率曲线
function s5DeepDive() {
  // 严格按公式绘制 λ = A·D_0 ∈ [0, 5]:
  // Poisson: Y = exp(-λ)
  // Murphy: Y = ((1 - exp(-λ)) / λ)^2
  // Negative Binomial (α=1): Y = (1 + λ/α)^(-α) = 1 / (1 + λ)
  const xOf = (lam: number) => 52 + lam / 5 * 184
  const yOf = (y: number) => 140 - y * 96
  const sample = (fn: (l: number) => number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const lam = i * 5 / 40
      out.push([xOf(lam), yOf(fn(lam))])
    }
    return out
  }
  const yP = (l: number) => Math.exp(-l)
  const yM = (l: number) => (l < 1e-4 ? 1 : Math.pow((1 - Math.exp(-l)) / l, 2))
  const yNB = (l: number) => 1 / (1 + l)
  const x2 = xOf(2)
  return frame(
    '按精确公式绘制泊松、墨菲与负二项良率随平均致命缺陷数 λ 变化曲线：同一 λ 下负二项最高、墨菲居中、泊松最悲观',
    '读图：横轴为平均致命缺陷数 λ = A·D₀，纵轴为良率 Y。三条曲线严格按公式绘制：泊松 e⁻λ（纯随机最保守）、墨菲 [(1−e⁻λ)/λ]²、负二项 (1+λ/α)⁻ᵅ（取 α=1）。聚集度越高（α 越小），曲线越靠上。教学示意非量测。',
    <>
      {T(180, 16, '三大良率模型对比：泊松、墨菲与负二项', 13)}
      {L(52, 42, 52, 140, white)}
      {L(52, 140, 240, 140, white)}
      {L(x2, 44, x2, 140, mask, 1, '3 3')}

      {[0, 0.5, 1].map(v => <g key={`yy-${v}`}>
        {L(52, yOf(v), 236, yOf(v), mask, 0.5, '2 3')}
        {T(46, yOf(v) + 4, `${Math.round(v * 100)}%`, 12, white, 'end')}
      </g>)}
      {[0, 1, 2, 3, 4, 5].map(l => <g key={`xl-${l}`}>
        {L(xOf(l), 140, xOf(l), 144, white, 1.2)}
        {T(xOf(l), 156, String(l), 12, l === 2 ? light : white)}
      </g>)}

      <path d={poly(sample(yNB))} fill="none" stroke={doped} strokeWidth={2.3} />
      <path d={poly(sample(yM))} fill="none" stroke={accent} strokeWidth={2.3} />
      <path d={poly(sample(yP))} fill="none" stroke={defect} strokeWidth={2.3} />
      <circle cx={x2} cy={yOf(yNB(2))} r={3} fill={doped} />
      <circle cx={x2} cy={yOf(yM(2))} r={3} fill={accent} />
      <circle cx={x2} cy={yOf(yP(2))} r={3} fill={defect} />

      {T(52, 34, '良率 Y', 12, white, 'start')}
      {T(144, 176, '平均致命缺陷数 λ = A·D₀', 12, light)}

      {T(248, 56, '— 负二项 (α=1)', 12, doped, 'start')}
      {T(256, 72, '(1+λ/α)^(-α)', 12, white, 'start')}
      {T(248, 98, '— 墨菲 Murphy', 12, accent, 'start')}
      {T(256, 114, '[(1−e⁻λ)/λ]²', 12, white, 'start')}
      {T(248, 140, '— 泊松 Poisson', 12, defect, 'start')}
      {T(256, 156, 'e⁻λ (最悲观)', 12, white, 'start')}
    </>
  )
}

// 4.6 工程：Cp 与 Cpk 对比
function s6Engineering() {
  const baseY = 128
  const gauss = (x: number, mu: number, sig: number) => Math.exp(-0.5 * Math.pow((x - mu) / sig, 2))
  const makeGauss = (xMin: number, xMax: number, mu: number, sig: number, h: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const x = xMin + i * (xMax - xMin) / 40
      out.push([x, baseY - h * gauss(x, mu, sig)])
    }
    return out
  }
  const leftPts = makeGauss(22, 158, 90, 14, 68)
  const rightPts = makeGauss(202, 346, 308, 14, 68)
  const tailPts = makeGauss(328, 346, 308, 14, 68)
  return frame(
    '左：分布居中且窄于规格限，Cp 等于 Cpk；右：同等标准差分布向右偏心，Cp 不变但 Cpk 明显下降且右尾超出 USL',
    '读图：左示过程居中，6σ 完整落在 LSL 与 USL 之间，C_p = C_pk；右示同等 σ 发生均值偏移，C_p 仅看分布宽窄保持不变，但 C_pk 按近端 USL−μ 计算而骤降，红区示超规风险。教学示意非量测。',
    <>
      {T(180, 16, '过程能力指数：潜在 C_p vs 实际 C_pk', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, '居中：C_p = C_pk', 12, doped)}
      {L(18, baseY, 162, baseY, white)}
      {L(30, 44, 30, baseY, defect, 1.3, '3 3')}
      {L(150, 44, 150, baseY, defect, 1.3, '3 3')}
      {L(90, 46, 90, baseY, mask, 1, '2 2')}
      <path d={`${poly(leftPts)} L158 ${baseY} L22 ${baseY} Z`} fill={doped} opacity={0.22} />
      <path d={poly(leftPts)} fill="none" stroke={doped} strokeWidth={2.2} />
      {T(30, 142, 'LSL', 12, defect)}
      {T(90, 142, 'T=μ', 12, doped)}
      {T(150, 142, 'USL', 12, defect)}
      {T(90, 158, 'C_p = (USL−LSL)/6σ', 12, white)}
      {T(90, 176, '无偏心，潜力完全兑现', 12, doped)}

      {T(270, 34, '偏心：C_pk < C_p', 12, defect)}
      {L(198, baseY, 348, baseY, white)}
      {L(208, 44, 208, baseY, defect, 1.3, '3 3')}
      {L(328, 44, 328, baseY, defect, 1.3, '3 3')}
      {L(268, 46, 268, baseY, mask, 1, '2 2')}
      <path d={`${poly(rightPts)} L346 ${baseY} L202 ${baseY} Z`} fill={metal} opacity={0.2} />
      <path d={`${poly(tailPts)} L346 ${baseY} L328 ${baseY} Z`} fill={defect} opacity={0.75} />
      <path d={poly(rightPts)} fill="none" stroke={metal} strokeWidth={2.2} />
      {A(268, 56, 306, 56, light, 4)}
      {T(288, 51, '偏移', 12, light)}
      {T(208, 142, 'LSL', 12, defect)}
      {T(268, 142, 'T', 12, mask)}
      {T(308, 142, 'μ', 12, metal)}
      {T(334, 142, 'USL', 12, defect)}
      {T(270, 158, 'C_pk = min(U−μ,μ−L)/3σ', 12, white)}
      {T(270, 176, 'C_p 不变但右尾超规', 12, defect)}
    </>
  )
}

// 4.6 深挖：偏心定量算例（LSL=94, USL=106, T=100, μ=98.9, σ=1.03）
function s6DeepDive() {
  // x ∈ [93, 107] -> [26, 334] (22 px/unit)
  const baseY = 122
  const sigma = 1.03
  const xOf = (v: number) => 26 + (v - 93) * 22
  const gauss = (v: number, mu: number) => Math.exp(-0.5 * Math.pow((v - mu) / sigma, 2))
  const makeGauss = (vMin: number, vMax: number, mu: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 50; i++) {
      const v = vMin + i * (vMax - vMin) / 50
      out.push([xOf(v), baseY - 62 * gauss(v, mu)])
    }
    return out
  }
  const centeredPts = makeGauss(95.9, 104.1, 100)
  const shiftedPts = makeGauss(94.8, 103.0, 98.9)
  return frame(
    '定量算例：规格限 94 至 106、目标 100，标准差 1.03 故 Cp 为 1.94；均值左偏至 98.9 后，近端余量收窄使 Cpk 降至 1.59',
    '读图：规格为 94–106（目标 100），过程标准差 σ=1.03，潜在能力 C_p=1.94。虚线为居中参考分布（C_pk=1.94）；实线为均值左偏至 98.9（偏移 −1.1），距 LSL 余量缩小使实际能力降至 C_pk=C_pl=1.59。教学示意非量测。',
    <>
      {T(180, 16, '偏心算例：C_p = 1.94，左偏后 C_pk = 1.59', 13)}
      {L(22, baseY, 338, baseY, white)}
      {L(xOf(94), 34, xOf(94), baseY, defect, 1.5, '4 3')}
      {L(xOf(98.9), 48, xOf(98.9), baseY, light, 1.2, '3 3')}
      {L(xOf(100), 48, xOf(100), baseY, mask, 1, '3 3')}
      {L(xOf(106), 34, xOf(106), baseY, defect, 1.5, '4 3')}

      <path d={poly(centeredPts)} fill="none" stroke={accent} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={`${poly(shiftedPts)} L${xOf(103.0).toFixed(1)} ${baseY} L${xOf(94.8).toFixed(1)} ${baseY} Z`} fill={metal} opacity={0.22} />
      <path d={poly(shiftedPts)} fill="none" stroke={metal} strokeWidth={2.3} />

      {A(xOf(100), 48, xOf(98.9) + 2, 48, light, 4)}
      {T((xOf(100) + xOf(98.9)) / 2, 40, '左偏 −1.1', 12, light)}
      {T(54, 64, '实线：左偏', 12, metal, 'start')}
      {T(54, 80, 'C_pl = 1.59', 12, light, 'start')}
      {T(306, 64, '虚线：居中', 12, accent, 'end')}
      {T(306, 80, 'C_pk = 1.94', 12, accent, 'end')}

      {L(xOf(98.9), baseY, xOf(98.9), baseY + 3, light, 1.2)}
      {L(xOf(100), baseY, xOf(100), baseY + 3, accent, 1.2)}
      {T(xOf(94), 137, '94(LSL)', 12, defect)}
      {T(xOf(98.9) - 2, 137, '98.9(μ)', 12, light, 'end')}
      {T(xOf(100) + 2, 137, '100(T)', 12, accent, 'start')}
      {T(xOf(106), 137, '106(USL)', 12, defect)}

      {T(180, 158, 'σ = 1.03 → C_p = (106−94) / 6σ = 1.94', 12, white)}
      {T(180, 176, 'μ = 98.9 → C_pk = (98.9−94) / 3σ = 1.59', 12, light)}
    </>
  )
}

export default function Inline04({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch04-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch04-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch04-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch04-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch04-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch04-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
