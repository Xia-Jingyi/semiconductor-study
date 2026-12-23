import type { ReactNode } from 'react'
import { materials } from './materials'

export type InlineKind = 'engineering' | 'deepDive'

function polylinePoints(pts: ReadonlyArray<readonly [number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
}

function sampleCurve(
  xMin: number,
  xMax: number,
  steps: number,
  fn: (x: number) => number,
  mapX: (x: number) => number,
  mapY: (y: number) => number,
): string {
  const pts: Array<[number, number]> = []
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / steps
    const y = fn(x)
    pts.push([mapX(x), mapY(y)])
  }
  return polylinePoints(pts)
}

function Figure({
  label,
  caption,
  children,
}: {
  label: string
  caption: string
  children: ReactNode
}) {
  return (
    <figure className="inline-lesson-figure">
      <svg viewBox="0 0 360 190" role="img" aria-label={label}>
        <rect x={0} y={0} width={360} height={190} fill={materials.dark} rx={6} />
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function ArrowDefs({
  id,
  color = materials.white,
}: {
  id: string
  color?: string
}) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 8 8"
        refX={6.5}
        refY={4}
        markerWidth={6}
        markerHeight={6}
        orient="auto-start-reverse"
      >
        <path d="M 0 1 L 7 4 L 0 7 z" fill={color} />
      </marker>
    </defs>
  )
}

function Axes({
  x0,
  y0,
  x1,
  y1,
  stroke = materials.mask,
}: {
  x0: number
  y0: number
  x1: number
  y1: number
  stroke?: string
}) {
  return (
    <g stroke={stroke} strokeWidth={1.2}>
      <line x1={x0} y1={y0} x2={x1} y2={y0} />
      <line x1={x0} y1={y0} x2={x0} y2={y1} />
    </g>
  )
}

/* ========================= ch11-s1 ========================= */

function S1Engineering() {
  return (
    <Figure
      label="多层互连层级结构示意：由下至上分为局部层、中间层与全局层"
      caption="多层铜互连截面结构：自下而上线宽与厚度逐级增大（教学示意，非量测数据）"
    >
      {/* 介质背景 */}
      <rect
        x={20}
        y={16}
        width={214}
        height={138}
        fill={materials.dielectric}
        fillOpacity={0.14}
        stroke={materials.dielectric}
        strokeOpacity={0.35}
        strokeWidth={1}
      />

      {/* 层级分隔虚线 */}
      <line x1={20} y1={62} x2={234} y2={62} stroke={materials.mask} strokeDasharray="3 3" strokeOpacity={0.65} />
      <line x1={20} y1={108} x2={234} y2={108} stroke={materials.mask} strokeDasharray="3 3" strokeOpacity={0.65} />

      {/* 硅衬底与器件层 */}
      <rect x={20} y={154} width={214} height={26} fill={materials.si} />
      <rect x={42} y={154} width={26} height={10} fill={materials.doped} fillOpacity={0.85} />
      <rect x={88} y={154} width={26} height={10} fill={materials.doped} fillOpacity={0.85} />
      <rect x={68} y={147} width={20} height={7} fill={materials.gate} />
      <rect x={142} y={154} width={26} height={10} fill={materials.doped} fillOpacity={0.85} />
      <rect x={188} y={154} width={26} height={10} fill={materials.doped} fillOpacity={0.85} />
      <rect x={168} y={147} width={20} height={7} fill={materials.gate} />
      <text x={127} y={173} fill={materials.white} fontSize={12} textAnchor="middle">
        Si 器件层
      </text>

      {/* Contact 塞 */}
      {[52, 98, 152, 198].map((cx) => (
        <rect key={cx} x={cx} y={138} width={5} height={16} fill={materials.plug} />
      ))}

      {/* 局部互连 M1-M2（细密） */}
      {[34, 52, 70, 88, 106, 124, 142, 160, 178, 196, 212].map((mx) => (
        <rect key={`m1-${mx}`} x={mx} y={132} width={10} height={6} fill={materials.metal} />
      ))}
      {[54, 108, 162, 198].map((vx) => (
        <rect key={`v1-${vx}`} x={vx} y={123} width={4} height={9} fill={materials.plug} />
      ))}
      {[38, 62, 86, 110, 134, 158, 182, 204].map((mx) => (
        <rect key={`m2-${mx}`} x={mx} y={115} width={14} height={8} fill={materials.metal} />
      ))}

      {/* 中间互连 M3-M5 */}
      {[66, 138, 188].map((vx) => (
        <rect key={`v2-${vx}`} x={vx} y={102} width={7} height={13} fill={materials.plug} />
      ))}
      {[34, 78, 124, 172].map((mx) => (
        <rect key={`m3-${mx}`} x={mx} y={91} width={30} height={11} fill={materials.metal} />
      ))}
      {[90, 182].map((vx) => (
        <rect key={`v3-${vx}`} x={vx} y={79} width={8} height={12} fill={materials.plug} />
      ))}
      {[42, 106, 168].map((mx) => (
        <rect key={`m4-${mx}`} x={mx} y={68} width={42} height={11} fill={materials.metal} />
      ))}

      {/* 全局互连 M6-M8（粗厚低阻） */}
      {[60, 184].map((vx) => (
        <rect key={`v4-${vx}`} x={vx} y={48} width={14} height={20} fill={materials.plug} />
      ))}
      <rect x={32} y={24} width={78} height={24} fill={materials.metal} stroke={materials.accent} strokeWidth={1.2} />
      <rect x={136} y={24} width={84} height={24} fill={materials.metal} stroke={materials.accent} strokeWidth={1.2} />

      {/* 右侧三层标注 */}
      <line x1={238} y1={24} x2={244} y2={24} stroke={materials.accent} strokeWidth={1.2} />
      <line x1={238} y1={56} x2={244} y2={56} stroke={materials.accent} strokeWidth={1.2} />
      <line x1={244} y1={24} x2={244} y2={56} stroke={materials.accent} strokeWidth={1.2} />
      <text x={252} y={37} fill={materials.accent} fontSize={12} fontWeight={600}>
        全局层
      </text>
      <text x={252} y={53} fill={materials.white} fontSize={12}>
        宽厚低阻
      </text>

      <line x1={238} y1={68} x2={244} y2={68} stroke={materials.metal} strokeWidth={1.2} />
      <line x1={238} y1={102} x2={244} y2={102} stroke={materials.metal} strokeWidth={1.2} />
      <line x1={244} y1={68} x2={244} y2={102} stroke={materials.metal} strokeWidth={1.2} />
      <text x={252} y={82} fill={materials.metal} fontSize={12} fontWeight={600}>
        中间层
      </text>
      <text x={252} y={98} fill={materials.white} fontSize={12}>
        中距均衡
      </text>

      <line x1={238} y1={114} x2={244} y2={114} stroke={materials.light} strokeWidth={1.2} />
      <line x1={238} y1={148} x2={244} y2={148} stroke={materials.light} strokeWidth={1.2} />
      <line x1={244} y1={114} x2={244} y2={148} stroke={materials.light} strokeWidth={1.2} />
      <text x={252} y={128} fill={materials.light} fontSize={12} fontWeight={600}>
        局部层
      </text>
      <text x={252} y={144} fill={materials.white} fontSize={12}>
        细密短距
      </text>
    </Figure>
  )
}

function S1DeepDive() {
  const x0 = 56
  const x1 = 334
  const y0 = 148
  const y1 = 26
  const mapX = (l: number) => x0 + (l / 2) * (x1 - x0)
  const mapY = (tau: number) => y0 - (tau / 4) * (y0 - y1)

  // 无缓冲器：tau/tau0 = (L/L0)^2，L0 = 1 mm
  const quadPts = sampleCurve(0, 2, 48, (l) => l * l, mapX, mapY)
  // 插入中继器后线性化近似：tau_rep/tau0 = 0.8 * (L/L0)
  const repPts = sampleCurve(0, 2, 24, (l) => 0.8 * l, mapX, mapY)

  return (
    <Figure
      label="互连RC延迟随线长平方增长曲线与插入缓冲器线性化对比"
      caption="归一化延迟 τ/τ₀=(L/L₀)²（L₀=1mm，教学示意，非量测数据）"
    >
      {/* 网格辅助线 */}
      {[1, 2, 3, 4].map((v) => (
        <line
          key={`gy-${v}`}
          x1={x0}
          y1={mapY(v)}
          x2={x1}
          y2={mapY(v)}
          stroke={materials.mask}
          strokeOpacity={0.22}
          strokeDasharray="3 3"
        />
      ))}
      <line
        x1={mapX(1)}
        y1={y0}
        x2={mapX(1)}
        y2={mapY(1)}
        stroke={materials.mask}
        strokeOpacity={0.5}
        strokeDasharray="3 3"
      />

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      {/* 曲线 */}
      <polyline points={quadPts} fill="none" stroke={materials.defect} strokeWidth={2.4} />
      <polyline points={repPts} fill="none" stroke={materials.accent} strokeWidth={2.2} strokeDasharray="6 3" />

      {/* 基准点 (1, 1) */}
      <circle cx={mapX(1)} cy={mapY(1)} r={3.5} fill={materials.light} />

      {/* Y轴刻度与标题 */}
      <text x={x0 - 8} y={y0 + 4} fill={materials.white} fontSize={12} textAnchor="end">
        0
      </text>
      <text x={x0 - 8} y={mapY(2) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        2
      </text>
      <text x={x0 - 8} y={mapY(4) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        4
      </text>
      <text x={14} y={20} fill={materials.white} fontSize={12}>
        τ / τ₀
      </text>

      {/* X轴刻度与标题 */}
      <text x={x0} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
        0
      </text>
      <text x={mapX(1)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
        1.0
      </text>
      <text x={mapX(2)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
        2.0
      </text>
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        线长 L (mm)
      </text>

      {/* 曲线与归一化标注 */}
      <text x={68} y={42} fill={materials.light} fontSize={12}>
        基准: L₀=1mm, τ₀=1
      </text>
      <text x={208} y={52} fill={materials.defect} fontSize={12} fontWeight={600}>
        无缓冲 ∝ L²
      </text>
      <text x={236} y={134} fill={materials.accent} fontSize={12} fontWeight={600}>
        插缓冲 ∝ L
      </text>
    </Figure>
  )
}

/* ========================= ch11-s2 ========================= */

function S2Engineering() {
  return (
    <Figure
      label="自对准硅化Salicide工艺剖面：硅化物仅生成于源漏与多晶硅栅表面，由侧墙自动隔离"
      caption="自对准硅化剖面：侧墙阻隔硅化反应防止栅-源漏短路（教学示意，非量测数据）"
    >
      <ArrowDefs id="ch11-s2-eng-arr" color={materials.white} />

      {/* Si 衬底 */}
      <rect x={24} y={126} width={312} height={48} fill={materials.si} />
      <text x={180} y={164} fill={materials.white} fontSize={12} textAnchor="middle">
        Si 衬底
      </text>

      {/* 源漏重掺杂区 */}
      <path d="M 34 126 H 134 V 144 Q 134 150 124 150 H 44 Q 34 150 34 144 Z" fill={materials.doped} fillOpacity={0.78} />
      <path d="M 226 126 H 326 V 144 Q 326 150 316 150 H 236 Q 226 150 226 144 Z" fill={materials.doped} fillOpacity={0.78} />

      {/* 栅氧与多晶硅栅 */}
      <rect x={144} y={120} width={72} height={6} fill={materials.dielectric} />
      <rect x={144} y={70} width={72} height={50} fill={materials.gate} />
      <text x={180} y={102} fill={materials.white} fontSize={12} textAnchor="middle">
        Poly 栅
      </text>

      {/* 侧墙 Spacer */}
      <path d="M 144 70 L 144 126 L 118 126 Q 126 96 144 70 Z" fill={materials.dielectric} fillOpacity={0.9} />
      <path d="M 216 70 L 216 126 L 242 126 Q 234 96 216 70 Z" fill={materials.dielectric} fillOpacity={0.9} />

      {/* 自对准硅化物层（S、D、栅顶） */}
      <rect x={36} y={118} width={82} height={8} fill={materials.accent} />
      <rect x={242} y={118} width={82} height={8} fill={materials.accent} />
      <rect x={144} y={62} width={72} height={8} fill={materials.accent} />

      {/* 钨接触塞 */}
      <rect x={64} y={32} width={18} height={86} fill={materials.plug} />
      <rect x={282} y={32} width={18} height={86} fill={materials.plug} />

      {/* 标注 */}
      <text x={73} y={24} fill={materials.plug} fontSize={12} textAnchor="middle">
        接触塞
      </text>
      <text x={180} y={24} fill={materials.accent} fontSize={12} textAnchor="middle" fontWeight={600}>
        自对准硅化物
      </text>
      <line x1={180} y1={30} x2={180} y2={59} stroke={materials.accent} strokeWidth={1.3} markerEnd="url(#ch11-s2-eng-arr)" />

      <text x={294} y={24} fill={materials.dielectric} fontSize={12} textAnchor="middle">
        侧墙隔离
      </text>
      <line x1={266} y1={28} x2={231} y2={86} stroke={materials.dielectric} strokeWidth={1.2} />

      <text x={82} y={143} fill={materials.dark} fontSize={12} textAnchor="middle" fontWeight={600}>
        源区 S
      </text>
      <text x={278} y={143} fill={materials.dark} fontSize={12} textAnchor="middle" fontWeight={600}>
        漏区 D
      </text>
    </Figure>
  )
}

function S2DeepDive() {
  const x0 = 58
  const x1 = 332
  const y0 = 148
  const y1 = 62
  const lcRatio = 4 // Lc / LT = 4
  const mapX = (u: number) => x0 + (u / lcRatio) * (x1 - x0)
  const mapY = (j: number) => y0 - j * (y0 - y1)

  const jRatio = (u: number) => Math.cosh(lcRatio - u) / Math.cosh(lcRatio)
  const curvePts = sampleCurve(0, lcRatio, 48, jRatio, mapX, mapY)

  // LT 有效导通区间阴影（u in [0, 1]）
  const areaPts: Array<[number, number]> = [[mapX(0), y0]]
  for (let i = 0; i <= 16; i += 1) {
    const u = i / 16
    areaPts.push([mapX(u), mapY(jRatio(u))])
  }
  areaPts.push([mapX(1), y0])

  const yAt1 = jRatio(1)

  return (
    <Figure
      label="传输线模型下接触窗口内电流密度随距离指数衰减与电流拥挤曲线"
      caption="TLM 电流分布 J/J₀=cosh((Lc-x)/LT)/cosh(Lc/LT)，Lc=4LT（教学示意，非量测数据）"
    >
      <ArrowDefs id="ch11-s2-dd-arr" color={materials.accent} />

      {/* 顶部电流拥挤剖面示意 */}
      <rect x={x0} y={14} width={x1 - x0} height={14} fill={materials.metal} fillOpacity={0.85} />
      <rect x={x0} y={28} width={x1 - x0} height={18} fill={materials.doped} fillOpacity={0.45} />
      <text x={x0 + 195} y={25} fill={materials.dark} fontSize={12} fontWeight={600}>
        金属接触窗口
      </text>
      {/* 前缘密集、后段稀疏的电流转向箭头 */}
      {[0.12, 0.28, 0.48, 0.78, 1.35, 2.3].map((u) => (
        <line
          key={u}
          x1={mapX(u)}
          y1={44}
          x2={mapX(u)}
          y2={29}
          stroke={materials.accent}
          strokeWidth={u < 1 ? 1.8 : 1.1}
          markerEnd="url(#ch11-s2-dd-arr)"
        />
      ))}

      {/* 曲线图区域 */}
      <polygon points={polylinePoints(areaPts)} fill={materials.accent} fillOpacity={0.22} />

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      {/* x = LT 参考虚线 */}
      <line x1={mapX(1)} y1={y0} x2={mapX(1)} y2={mapY(yAt1)} stroke={materials.light} strokeDasharray="3 3" />
      <line x1={x0} y1={mapY(yAt1)} x2={mapX(1)} y2={mapY(yAt1)} stroke={materials.light} strokeDasharray="3 3" />

      <polyline points={curvePts} fill="none" stroke={materials.accent} strokeWidth={2.4} />
      <circle cx={mapX(1)} cy={mapY(yAt1)} r={3.5} fill={materials.light} />

      {/* Y轴刻度与标签 */}
      <text x={x0 - 8} y={y0 + 4} fill={materials.white} fontSize={12} textAnchor="end">
        0
      </text>
      <text x={x0 - 8} y={mapY(yAt1) + 4} fill={materials.light} fontSize={12} textAnchor="end">
        0.37
      </text>
      <text x={x0 - 8} y={y1 + 4} fill={materials.white} fontSize={12} textAnchor="end">
        1.0
      </text>
      <text x={14} y={48} fill={materials.white} fontSize={12}>
        J/J₀
      </text>

      {/* X轴刻度与标签 */}
      {[0, 1, 2, 3, 4].map((u) => (
        <text key={u} x={mapX(u)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
          {u}
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        归一化位置 x / L_T
      </text>

      {/* 重点标注 */}
      <text x={mapX(0.5)} y={136} fill={materials.light} fontSize={12} textAnchor="middle">
        L_T区
      </text>
      <text x={208} y={92} fill={materials.accent} fontSize={12} fontWeight={600}>
        前缘电流拥挤
      </text>
      <text x={208} y={108} fill={materials.white} fontSize={12}>
        1/e 衰减长度 = L_T
      </text>
    </Figure>
  )
}

/* ========================= ch11-s3 ========================= */

function S3Engineering() {
  return (
    <Figure
      label="单大马士革与双大马士革铜互连剖面结构对照"
      caption="单/双大马士革对比：双大马士革一体填充消除中间阻挡界面（教学示意，非量测数据）"
    >
      <line x1={180} y1={14} x2={180} y2={176} stroke={materials.mask} strokeDasharray="4 4" strokeOpacity={0.7} />

      {/* 标题 */}
      <text x={92} y={22} fill={materials.white} fontSize={13} textAnchor="middle" fontWeight={600}>
        单大马士革
      </text>
      <text x={268} y={22} fill={materials.accent} fontSize={13} textAnchor="middle" fontWeight={600}>
        双大马士革
      </text>

      {/* 左侧：单大马士革 */}
      <rect x={22} y={38} width={142} height={116} fill={materials.dielectric} fillOpacity={0.18} />
      {/* 下层金属 M_n */}
      <rect x={22} y={154} width={142} height={18} fill={materials.metal} fillOpacity={0.75} />
      {/* 沟槽与通孔分开填充：先 Via 阻挡层 + 铜 */}
      <rect x={76} y={96} width={34} height={58} fill={materials.resist} />
      <rect x={80} y={96} width={26} height={54} fill={materials.metal} />
      {/* 中间 CMP 1 界面线 */}
      <line x1={22} y1={96} x2={164} y2={96} stroke={materials.light} strokeDasharray="3 2" strokeWidth={1.2} />
      {/* 再 Trench 阻挡层（底部横跨 Via 顶部形成额外界面）+ 铜 */}
      <rect x={42} y={48} width={102} height={48} fill={materials.resist} />
      <rect x={46} y={48} width={94} height={44} fill={materials.metal} />
      {/* 强调多余的中间阻挡界面 */}
      <line x1={76} y1={94} x2={110} y2={94} stroke={materials.defect} strokeWidth={3} />
      {/* 顶面 CMP 2 */}
      <line x1={22} y1={48} x2={164} y2={48} stroke={materials.light} strokeDasharray="3 2" strokeWidth={1.2} />

      <text x={93} y={74} fill={materials.dark} fontSize={12} textAnchor="middle" fontWeight={600}>
        二次填充
      </text>
      <text x={93} y={183} fill={materials.defect} fontSize={12} textAnchor="middle">
        含中间阻挡界面
      </text>
      <text x={26} y={44} fill={materials.light} fontSize={12}>
        CMP2
      </text>
      <text x={26} y={110} fill={materials.light} fontSize={12}>
        CMP1
      </text>

      {/* 右侧：双大马士革 */}
      <rect x={196} y={38} width={142} height={116} fill={materials.dielectric} fillOpacity={0.18} />
      <rect x={196} y={154} width={142} height={18} fill={materials.metal} fillOpacity={0.75} />
      {/* 一次连续阻挡层轮廓 + 一体 Cu 填充 */}
      <path
        d="M 216 48 H 318 V 96 H 284 V 154 H 250 V 96 H 216 Z"
        fill={materials.resist}
      />
      <path
        d="M 220 48 H 314 V 92 H 280 V 150 H 254 V 92 H 220 Z"
        fill={materials.metal}
      />
      <line x1={196} y1={48} x2={338} y2={48} stroke={materials.light} strokeDasharray="3 2" strokeWidth={1.2} />

      <text x={267} y={74} fill={materials.dark} fontSize={12} textAnchor="middle" fontWeight={600}>
        一体填充
      </text>
      <text x={267} y={183} fill={materials.accent} fontSize={12} textAnchor="middle">
        单次CMP·低通孔阻
      </text>
      <text x={200} y={44} fill={materials.light} fontSize={12}>
        CMP
      </text>
    </Figure>
  )
}

function S3DeepDive() {
  const x0 = 56
  const x1 = 334
  const y0 = 148
  const y1 = 26
  const wMin = 15
  const wMax = 100
  const mapX = (w: number) => x0 + ((w - wMin) / (wMax - wMin)) * (x1 - x0)
  const mapY = (pct: number) => y0 - (pct / 100) * (y0 - y1)

  // 深宽比 AR = H/W = 2，两侧壁+底面阻挡层厚 tb：eta = (1 - 2*tb/W)*(1 - tb/(2*W))*100%
  const etaCu = (w: number, tb: number) => Math.max(0, (1 - (2 * tb) / w) * (1 - tb / (2 * w)) * 100)

  const curve3 = sampleCurve(wMin, wMax, 48, (w) => etaCu(w, 3), mapX, mapY)
  const curve5 = sampleCurve(wMin, wMax, 48, (w) => etaCu(w, 5), mapX, mapY)

  return (
    <Figure
      label="铜互连有效导电面积占比随线宽缩小而急剧下降的阻挡层占位代价曲线"
      caption="图中高宽比为 2，正文算例为 1。图中铜面积比 η=(1-2tb/W)(1-tb/2W)（教学示意，非量测数据）"
    >
      {[25, 50, 75, 100].map((p) => (
        <line
          key={p}
          x1={x0}
          y1={mapY(p)}
          x2={x1}
          y2={mapY(p)}
          stroke={materials.mask}
          strokeOpacity={0.22}
          strokeDasharray="3 3"
        />
      ))}

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      <polyline points={curve3} fill="none" stroke={materials.accent} strokeWidth={2.4} />
      <polyline points={curve5} fill="none" stroke={materials.defect} strokeWidth={2.4} />

      {/* Y轴刻度 */}
      <text x={x0 - 8} y={y0 + 4} fill={materials.white} fontSize={12} textAnchor="end">
        0%
      </text>
      <text x={x0 - 8} y={mapY(50) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        50%
      </text>
      <text x={x0 - 8} y={mapY(100) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        100%
      </text>
      <text x={70} y={17} fill={materials.white} fontSize={12}>
        铜占比
      </text>

      {/* X轴刻度 */}
      {[20, 40, 60, 80, 100].map((w) => (
        <text key={w} x={mapX(w)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
          {w}
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        线宽 W (nm)
      </text>

      {/* 曲线标注 */}
      <text x={188} y={32} fill={materials.accent} fontSize={12} fontWeight={600}>
        tb = 3 nm
      </text>
      <text x={144} y={84} fill={materials.defect} fontSize={12} fontWeight={600}>
        tb = 5 nm
      </text>

      {/* 右下微型截面几何示意 */}
      <g transform="translate(262, 82)">
        <rect x={0} y={0} width={34} height={54} fill={materials.resist} />
        <rect x={6} y={0} width={22} height={48} fill={materials.metal} />
        <text x={40} y={24} fill={materials.metal} fontSize={12}>
          Cu
        </text>
        <text x={40} y={44} fill={materials.resist} fontSize={12}>
          tb
        </text>
      </g>
    </Figure>
  )
}

/* ========================= ch11-s4 ========================= */

function S4Engineering() {
  const leftPores: ReadonlyArray<readonly [number, number, number]> = [
    [58, 66, 12],
    [104, 62, 11],
    [142, 78, 10],
    [66, 108, 13],
    [112, 112, 12],
    [144, 126, 10],
  ]
  const rightPores: ReadonlyArray<readonly [number, number, number]> = [
    [214, 66, 12],
    [258, 64, 11],
    [298, 78, 10],
    [220, 110, 13],
    [266, 112, 12],
    [302, 126, 10],
  ]

  return (
    <Figure
      label="多孔低k介质健康疏水态与刻蚀损伤后吸湿态对比"
      caption="多孔低k介质吸湿：甲基脱失后亲水孔隙吸水致k值骤升（教学示意，非量测数据）"
    >
      <line x1={180} y1={14} x2={180} y2={176} stroke={materials.mask} strokeDasharray="4 4" strokeOpacity={0.7} />

      {/* 左侧：健康疏水低k */}
      <text x={96} y={22} fill={materials.accent} fontSize={13} textAnchor="middle" fontWeight={600}>
        疏水低 k (完整)
      </text>
      <rect x={24} y={36} width={144} height={116} fill={materials.dielectric} fillOpacity={0.28} stroke={materials.dielectric} strokeWidth={1.2} />
      {leftPores.map(([cx, cy, r], idx) => (
        <g key={`lp-${idx}`}>
          <circle cx={cx} cy={cy} r={r} fill={materials.dark} stroke={materials.accent} strokeWidth={1.4} />
          <circle cx={cx - r + 2} cy={cy - 2} r={2} fill={materials.accent} />
          <circle cx={cx + r - 2} cy={cy + 2} r={2} fill={materials.accent} />
        </g>
      ))}
      <text x={96} y={172} fill={materials.white} fontSize={12} textAnchor="middle">
        -CH₃ 疏水 · k≈2.5
      </text>

      {/* 右侧：刻蚀损伤吸湿 */}
      <text x={264} y={22} fill={materials.defect} fontSize={13} textAnchor="middle" fontWeight={600}>
        损伤吸湿 (失效)
      </text>
      <rect x={192} y={36} width={144} height={116} fill={materials.dielectric} fillOpacity={0.28} stroke={materials.defect} strokeWidth={1.4} />
      {/* 侧壁损伤带 */}
      <rect x={192} y={36} width={18} height={116} fill={materials.defect} fillOpacity={0.3} />
      {rightPores.map(([cx, cy, r], idx) => (
        <g key={`rp-${idx}`}>
          <circle cx={cx} cy={cy} r={r} fill={materials.water} fillOpacity={0.85} stroke={materials.defect} strokeWidth={1.3} />
          <circle cx={cx - 3} cy={cy - 2} r={2.2} fill={materials.white} fillOpacity={0.8} />
        </g>
      ))}
      <text x={264} y={172} fill={materials.white} fontSize={12} textAnchor="middle">
        -OH 吸水 · k 显著抬升
      </text>
    </Figure>
  )
}

function S4DeepDive() {
  const x0 = 56
  const x1 = 332
  const y0 = 148
  const y1 = 26
  const fMax = 0.4 // 0% ~ 40%
  const kMin = 2.0
  const kMax = 4.0
  const kCap = 5.0
  const mapX = (f: number) => x0 + (f / fMax) * (x1 - x0)
  const mapY = (k: number) => y0 - ((k - kMin) / (kMax - kMin)) * (y0 - y1)

  // 并联有效介电常数：keff = (1 - f)*k_low + f*k_cap
  const kEff = (f: number, kLow: number) => (1 - f) * kLow + f * kCap
  const curve22 = sampleCurve(0, fMax, 24, (f) => kEff(f, 2.2), mapX, mapY)
  const curve28 = sampleCurve(0, fMax, 24, (f) => kEff(f, 2.8), mapX, mapY)

  return (
    <Figure
      label="高k盖层厚度占比导致有效介电常数keff线性抬升的定量曲线"
      caption="并联模型 keff=(1-f)k_low+f·k_cap，k_cap=5.0（教学示意，非量测数据）"
    >
      {[2.5, 3.0, 3.5, 4.0].map((kv) => (
        <line
          key={kv}
          x1={x0}
          y1={mapY(kv)}
          x2={x1}
          y2={mapY(kv)}
          stroke={materials.mask}
          strokeOpacity={0.22}
          strokeDasharray="3 3"
        />
      ))}

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      <polyline points={curve28} fill="none" stroke={materials.defect} strokeWidth={2.4} />
      <polyline points={curve22} fill="none" stroke={materials.accent} strokeWidth={2.4} />

      {/* Y轴 */}
      <text x={x0 - 8} y={mapY(2.0) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        2.0
      </text>
      <text x={x0 - 8} y={mapY(3.0) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        3.0
      </text>
      <text x={x0 - 8} y={mapY(4.0) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        4.0
      </text>
      <text x={70} y={17} fill={materials.white} fontSize={12}>
        k_eff
      </text>

      {/* X轴 */}
      {[0, 0.1, 0.2, 0.3, 0.4].map((f) => (
        <text key={f} x={mapX(f)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
          {Math.round(f * 100)}%
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        盖层厚度占比 f = t_cap / H
      </text>

      {/* 曲线标注 */}
      <text x={182} y={54} fill={materials.defect} fontSize={12} fontWeight={600}>
        k_low = 2.8
      </text>
      <text x={166} y={120} fill={materials.accent} fontSize={12} fontWeight={600}>
        k_low = 2.2
      </text>

      {/* 右下微型并联介质剖面 */}
      <g transform="translate(268, 102)">
        <rect x={0} y={0} width={10} height={36} fill={materials.metal} />
        <rect x={44} y={0} width={10} height={36} fill={materials.metal} />
        <rect x={10} y={0} width={34} height={9} fill={materials.defect} fillOpacity={0.75} />
        <rect x={10} y={9} width={34} height={27} fill={materials.dielectric} fillOpacity={0.35} />
        <text x={27} y={28} fill={materials.white} fontSize={12} textAnchor="middle">
          低k
        </text>
      </g>
    </Figure>
  )
}

/* ========================= ch11-s5 ========================= */

function S5Engineering() {
  return (
    <Figure
      label="铜电镀超填添加剂协同机理：抑制剂吸附于顶角、加速剂富集于沟槽底部"
      caption="电镀超填机理：顶部抑制与底部加速协同实现无空洞填充（教学示意，非量测数据）"
    >
      <ArrowDefs id="ch11-s5-eng-arr" color={materials.accent} />

      {/* 介质与深沟槽轮廓 */}
      <path
        d="M 28 56 H 134 V 158 H 226 V 56 H 332 V 176 H 28 Z"
        fill={materials.dielectric}
        fillOpacity={0.28}
        stroke={materials.dielectric}
        strokeWidth={1.2}
      />

      {/* 底部快速生长的凸起铜层 */}
      <path
        d="M 134 56 V 158 H 226 V 56 H 218 V 126 Q 180 96 142 126 V 56 Z"
        fill={materials.metal}
      />

      {/* 顶部抑制剂大分子 */}
      {[54, 82, 110, 132, 228, 252, 280, 308].map((sx) => (
        <circle key={`sup-${sx}`} cx={sx} cy={50} r={4.5} fill={materials.resist} />
      ))}

      {/* 沟槽底部富集的加速剂小分子 */}
      {[152, 166, 180, 194, 208].map((ax) => (
        <circle
          key={`acc-${ax}`}
          cx={ax}
          cy={114 + Math.abs(ax - 180) * 0.25}
          r={2.8}
          fill={materials.accent}
        />
      ))}

      {/* 底部向上加速生长箭头 */}
      <line x1={180} y1={134} x2={180} y2={82} stroke={materials.accent} strokeWidth={2.2} markerEnd="url(#ch11-s5-eng-arr)" />
      <line x1={160} y1={138} x2={160} y2={98} stroke={materials.accent} strokeWidth={1.6} markerEnd="url(#ch11-s5-eng-arr)" />
      <line x1={200} y1={138} x2={200} y2={98} stroke={materials.accent} strokeWidth={1.6} markerEnd="url(#ch11-s5-eng-arr)" />

      {/* 顶部图例与说明 */}
      <circle cx={40} cy={22} r={4.5} fill={materials.resist} />
      <text x={50} y={26} fill={materials.resist} fontSize={12}>
        抑制剂(阻顶角封口)
      </text>
      <circle cx={202} cy={22} r={3.2} fill={materials.accent} />
      <text x={212} y={26} fill={materials.accent} fontSize={12}>
        加速剂(底面富集)
      </text>

      {/* 沟槽内外文字 */}
      <text x={180} y={72} fill={materials.accent} fontSize={12} textAnchor="middle" fontWeight={600}>
        自底向上超填
      </text>
      <text x={80} y={120} fill={materials.white} fontSize={12} textAnchor="middle">
        介质层
      </text>
      <text x={280} y={120} fill={materials.white} fontSize={12} textAnchor="middle">
        介质层
      </text>
    </Figure>
  )
}

function S5DeepDive() {
  const x0 = 58
  const x1 = 332
  const y0 = 148
  const y1 = 26
  const tMax = 60 // s
  const hMax = 1000 // nm
  const mapX = (t: number) => x0 + (t / tMax) * (x1 - x0)
  const mapY = (h: number) => y0 - (h / hMax) * (y0 - y1)

  // Faraday 定律（Cu, n=2, M=63.55 g/mol, rho=8.96 g/cm^3, eta=100%）：
  // h(nm) = 0.3675 * J(mA/cm^2) * t(s)
  const kCu = 0.3675
  const line10 = sampleCurve(0, tMax, 12, (t) => kCu * 10 * t, mapX, mapY)
  const line20 = sampleCurve(0, tMax, 12, (t) => kCu * 20 * t, mapX, mapY)
  const line40 = sampleCurve(0, tMax, 12, (t) => kCu * 40 * t, mapX, mapY)

  return (
    <Figure
      label="基于Faraday定律的电镀铜厚度随时间与电流密度线性增长关系"
      caption="Faraday 定律 h=(M/nFρ)Jt，Cu 效率 100%（教学示意，非量测数据）"
    >
      {[250, 500, 750, 1000].map((hv) => (
        <line
          key={hv}
          x1={x0}
          y1={mapY(hv)}
          x2={x1}
          y2={mapY(hv)}
          stroke={materials.mask}
          strokeOpacity={0.22}
          strokeDasharray="3 3"
        />
      ))}

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      <polyline points={line40} fill="none" stroke={materials.accent} strokeWidth={2.4} />
      <polyline points={line20} fill="none" stroke={materials.metal} strokeWidth={2.4} />
      <polyline points={line10} fill="none" stroke={materials.light} strokeWidth={2.2} />

      {/* Y轴 */}
      <text x={x0 - 8} y={y0 + 4} fill={materials.white} fontSize={12} textAnchor="end">
        0
      </text>
      <text x={x0 - 8} y={mapY(500) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        500
      </text>
      <text x={x0 - 8} y={mapY(1000) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        1000
      </text>
      <text x={70} y={17} fill={materials.white} fontSize={12}>
        厚度 h (nm)
      </text>

      {/* X轴 */}
      {[0, 20, 40, 60].map((t) => (
        <text key={t} x={mapX(t)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
          {t}
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        电镀时间 t (s)
      </text>

      {/* 电流密度标签 */}
      <text x={242} y={44} fill={materials.accent} fontSize={12} fontWeight={600}>
        40 mA/cm²
      </text>
      <text x={252} y={90} fill={materials.metal} fontSize={12} fontWeight={600}>
        20 mA/cm²
      </text>
      <text x={256} y={142} fill={materials.light} fontSize={12} fontWeight={600}>
        10 mA/cm²
      </text>
    </Figure>
  )
}

/* ========================= ch11-s6 ========================= */

function S6Engineering() {
  return (
    <Figure
      label="电迁移机理示意：电子风驱使金属原子向阳极迁移，阴极形成空洞、阳极形成堆积"
      caption="电迁移失效：阴极原子流失生空洞开路，阳极堆积成丘短路（教学示意，非量测数据）"
    >
      <ArrowDefs id="ch11-s6-eng-arr" color={materials.light} />

      {/* 上下介质包覆 */}
      <rect x={24} y={36} width={312} height={114} fill={materials.dielectric} fillOpacity={0.16} stroke={materials.dielectric} strokeOpacity={0.4} />

      {/* 左右通孔 */}
      <rect x={44} y={114} width={22} height={36} fill={materials.plug} />
      <rect x={294} y={114} width={22} height={36} fill={materials.plug} />

      {/* 水平金属导线主体（左端缺口空洞 + 右端向上挤压小丘） */}
      <path
        d="M 44 74 H 264 Q 288 46 316 74 V 114 H 44 V 104 Q 68 100 66 86 Q 64 76 44 74 Z"
        fill={materials.metal}
      />

      {/* 阴极空洞高亮 */}
      <path
        d="M 44 74 Q 64 76 66 86 Q 68 100 44 104 Z"
        fill={materials.dark}
        stroke={materials.defect}
        strokeWidth={1.6}
        strokeDasharray="3 2"
      />

      {/* 阳极小丘高亮轮廓 */}
      <path
        d="M 264 74 Q 288 46 316 74"
        fill="none"
        stroke={materials.defect}
        strokeWidth={2}
      />

      {/* 电子风方向箭头 */}
      {[96, 152, 208].map((ax) => (
        <line
          key={ax}
          x1={ax}
          y1={94}
          x2={ax + 34}
          y2={94}
          stroke={materials.light}
          strokeWidth={2}
          markerEnd="url(#ch11-s6-eng-arr)"
        />
      ))}

      {/* 顶部与底部标注 */}
      <text x={72} y={26} fill={materials.defect} fontSize={12} textAnchor="middle" fontWeight={600}>
        阴极(-) 空洞
      </text>
      <text x={180} y={26} fill={materials.light} fontSize={12} textAnchor="middle">
        电子风 e⁻ 驱使原子右移
      </text>
      <text x={290} y={26} fill={materials.defect} fontSize={12} textAnchor="middle" fontWeight={600}>
        阳极(+) 堆积
      </text>

      <text x={72} y={172} fill={materials.white} fontSize={12} textAnchor="middle">
        电阻飙升/开路
      </text>
      <text x={286} y={172} fill={materials.white} fontSize={12} textAnchor="middle">
        挤破介质/短路
      </text>
    </Figure>
  )
}

function S6DeepDive() {
  const x0 = 60
  const x1 = 332
  const y0 = 148
  const y1 = 26
  const jMin = 0.5
  const jMax = 3.0
  // 纵轴采用对数坐标：log10(MTTF/MTTF0) in [-1, 1]（即 0.1 ~ 10）
  const mapX = (j: number) => x0 + ((j - jMin) / (jMax - jMin)) * (x1 - x0)
  const mapY = (ratio: number) => {
    const lg = Math.log10(ratio)
    return y0 - ((lg - -1) / 2) * (y0 - y1)
  }

  // Black 方程恒温归一化：MTTF/MTTF0 = (J/J0)^(-n)
  const curveN1 = sampleCurve(jMin, jMax, 48, (j) => Math.pow(j, -1), mapX, mapY)
  const curveN2 = sampleCurve(jMin, jMax, 48, (j) => Math.pow(j, -2), mapX, mapY)

  return (
    <Figure
      label="Black方程恒温下归一化电迁移寿命随电流密度加速衰减曲线"
      caption="恒温 Black 方程 MTTF/MTTF₀=(J/J₀)⁻ⁿ（对数纵轴，教学示意，非量测数据）"
    >
      {[0.1, 1, 10].map((v) => (
        <line
          key={v}
          x1={x0}
          y1={mapY(v)}
          x2={x1}
          y2={mapY(v)}
          stroke={materials.mask}
          strokeOpacity={0.25}
          strokeDasharray="3 3"
        />
      ))}

      {/* 基准交点参考线 (1, 1) 与 J/J0=2 */}
      <line x1={mapX(1)} y1={y0} x2={mapX(1)} y2={mapY(1)} stroke={materials.light} strokeDasharray="3 3" strokeOpacity={0.65} />
      <line x1={mapX(2)} y1={y0} x2={mapX(2)} y2={mapY(0.25)} stroke={materials.defect} strokeDasharray="3 3" strokeOpacity={0.7} />

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      <polyline points={curveN1} fill="none" stroke={materials.accent} strokeWidth={2.4} />
      <polyline points={curveN2} fill="none" stroke={materials.defect} strokeWidth={2.4} />

      <circle cx={mapX(1)} cy={mapY(1)} r={3.5} fill={materials.light} />
      <circle cx={mapX(2)} cy={mapY(0.25)} r={3.5} fill={materials.defect} />

      {/* Y轴刻度 */}
      <text x={x0 - 8} y={mapY(0.1) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        0.1
      </text>
      <text x={x0 - 8} y={mapY(1) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        1
      </text>
      <text x={x0 - 8} y={mapY(10) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        10
      </text>
      <text x={70} y={17} fill={materials.white} fontSize={12}>
        MTTF/MTTF₀
      </text>

      {/* X轴刻度 */}
      {[0.5, 1.0, 2.0, 3.0].map((j) => (
        <text key={j} x={mapX(j)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
          {j.toFixed(1)}
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        归一化电流密度 J / J₀
      </text>

      {/* 曲线标注 */}
      <text x={228} y={84} fill={materials.accent} fontSize={12} fontWeight={600}>
        n = 1 (生长主导)
      </text>
      <text x={128} y={136} fill={materials.defect} fontSize={12} fontWeight={600}>
        n = 2 (成核主导)
      </text>
      <text x={128} y={44} fill={materials.light} fontSize={12}>
        J 加倍, n=2 时寿命仅 0.25×
      </text>
    </Figure>
  )
}

/* ========================= ch11-s7 ========================= */

function S7Engineering() {
  return (
    <Figure
      label="芯粒异构封装微凸点与混合键合结构对照"
      caption="芯粒互联对照：混合键合去除焊球，Cu-Cu 直连显著缩减节距（教学示意，非量测数据）"
    >
      <line x1={180} y1={14} x2={180} y2={176} stroke={materials.mask} strokeDasharray="4 4" strokeOpacity={0.7} />

      {/* 左侧：微凸点 */}
      <text x={92} y={22} fill={materials.white} fontSize={13} textAnchor="middle" fontWeight={600}>
        微凸点 (Micro-bump)
      </text>
      {/* 上下芯粒 */}
      <rect x={22} y={36} width={140} height={24} fill={materials.si} />
      <rect x={22} y={128} width={140} height={24} fill={materials.si} />
      {/* 底部填充胶 Underfill */}
      <rect x={22} y={60} width={140} height={68} fill={materials.dielectric} fillOpacity={0.22} />
      {/* 2 个较大的焊球与 UBM 焊盘 */}
      {[62, 122].map((bx) => (
        <g key={bx}>
          <rect x={bx - 12} y={60} width={24} height={6} fill={materials.metal} />
          <rect x={bx - 12} y={122} width={24} height={6} fill={materials.metal} />
          <ellipse cx={bx} cy={94} rx={18} ry={28} fill={materials.plug} stroke={materials.white} strokeOpacity={0.5} />
        </g>
      ))}
      <text x={92} y={52} fill={materials.white} fontSize={12} textAnchor="middle">
        上芯粒
      </text>
      <text x={92} y={144} fill={materials.white} fontSize={12} textAnchor="middle">
        基板 / 下芯粒
      </text>
      <text x={92} y={172} fill={materials.light} fontSize={12} textAnchor="middle">
        焊球+底填 · 节距大
      </text>

      {/* 右侧：混合键合 */}
      <text x={268} y={22} fill={materials.accent} fontSize={13} textAnchor="middle" fontWeight={600}>
        混合键合 (Hybrid)
      </text>
      {/* 上下芯粒 */}
      <rect x={198} y={48} width={140} height={26} fill={materials.si} />
      <rect x={198} y={114} width={140} height={26} fill={materials.si} />
      {/* 氧化物介质键合层 */}
      <rect x={198} y={74} width={140} height={40} fill={materials.dielectric} fillOpacity={0.35} />
      {/* 键合界面虚线 */}
      <line x1={198} y1={94} x2={338} y2={94} stroke={materials.white} strokeDasharray="3 2" strokeOpacity={0.65} />
      {/* 5 对细密 Cu-Cu 直连焊盘 */}
      {[216, 242, 268, 294, 320].map((cx) => (
        <g key={cx}>
          <rect x={cx - 6} y={74} width={12} height={20} fill={materials.metal} />
          <rect x={cx - 6} y={94} width={12} height={20} fill={materials.metal} />
          <line x1={cx - 6} y1={94} x2={cx + 6} y2={94} stroke={materials.accent} strokeWidth={1.6} />
        </g>
      ))}
      <text x={268} y={65} fill={materials.white} fontSize={12} textAnchor="middle">
        上芯粒
      </text>
      <text x={268} y={131} fill={materials.white} fontSize={12} textAnchor="middle">
        下芯粒
      </text>
      <text x={268} y={172} fill={materials.accent} fontSize={12} textAnchor="middle">
        无焊料直连 · 超高密度
      </text>
    </Figure>
  )
}

function S7DeepDive() {
  const x0 = 60
  const x1 = 332
  const y0 = 148
  const y1 = 26
  // 双对数坐标：P in [1, 100] um -> log10(P) in [0, 2]
  // D = 10^6 / P^2 (个/mm^2) -> log10(D) in [2, 6]
  const mapX = (p: number) => x0 + (Math.log10(p) / 2) * (x1 - x0)
  const mapY = (d: number) => y0 - ((Math.log10(d) - 2) / 4) * (y0 - y1)

  const pts: Array<[number, number]> = []
  for (let i = 0; i <= 40; i += 1) {
    const p = Math.pow(10, (2 * i) / 40)
    const d = 1e6 / (p * p)
    pts.push([mapX(p), mapY(d)])
  }

  const pHybrid = 2
  const dHybrid = 1e6 / (pHybrid * pHybrid)
  const pMicro = 25
  const dMicro = 1e6 / (pMicro * pMicro)

  return (
    <Figure
      label="芯粒互连面积密度与节距平方反比的双对数定量曲线"
      caption="正方阵列密度 D=10⁶/P²（P 以 μm 计，D 以个/mm² 计，双对数坐标，教学示意，非量测数据）"
    >
      {[1e2, 1e4, 1e6].map((dv) => (
        <line
          key={dv}
          x1={x0}
          y1={mapY(dv)}
          x2={x1}
          y2={mapY(dv)}
          stroke={materials.mask}
          strokeOpacity={0.22}
          strokeDasharray="3 3"
        />
      ))}
      {[1, 10, 100].map((pv) => (
        <line
          key={pv}
          x1={mapX(pv)}
          y1={y0}
          x2={mapX(pv)}
          y2={y1}
          stroke={materials.mask}
          strokeOpacity={0.22}
          strokeDasharray="3 3"
        />
      ))}

      <Axes x0={x0} y0={y0} x1={x1} y1={y1} />

      <polyline points={polylinePoints(pts)} fill="none" stroke={materials.accent} strokeWidth={2.5} />

      {/* 典型节点标示 */}
      <circle cx={mapX(pHybrid)} cy={mapY(dHybrid)} r={4} fill={materials.accent} />
      <circle cx={mapX(pMicro)} cy={mapY(dMicro)} r={4} fill={materials.defect} />

      {/* Y轴刻度 */}
      <text x={x0 - 8} y={mapY(1e2) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        10²
      </text>
      <text x={x0 - 8} y={mapY(1e4) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        10⁴
      </text>
      <text x={x0 - 8} y={mapY(1e6) + 4} fill={materials.white} fontSize={12} textAnchor="end">
        10⁶
      </text>
      <text x={70} y={17} fill={materials.white} fontSize={12}>
        密度(/mm²)
      </text>

      {/* X轴刻度 */}
      <text x={mapX(1)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
        1
      </text>
      <text x={mapX(10)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
        10
      </text>
      <text x={mapX(100)} y={y0 + 16} fill={materials.white} fontSize={12} textAnchor="middle">
        100
      </text>
      <text x={(x0 + x1) / 2} y={182} fill={materials.white} fontSize={12} textAnchor="middle">
        互连节距 P (μm，对数)
      </text>

      {/* 节点与斜率标注 */}
      <text x={mapX(pHybrid) + 10} y={mapY(dHybrid) + 4} fill={materials.accent} fontSize={12} fontWeight={600}>
        混合键合 (~2μm)
      </text>
      <text x={mapX(pMicro) - 10} y={mapY(dMicro) + 22} fill={materials.defect} fontSize={12} textAnchor="end" fontWeight={600}>
        微凸点 (~25μm)
      </text>
      <text x={242} y={56} fill={materials.light} fontSize={12}>
        D ∝ P⁻² (斜率 -2)
      </text>
    </Figure>
  )
}

export default function Inline11({
  id,
  kind,
}: {
  id: string
  kind: 'engineering' | 'deepDive'
}) {
  switch (id) {
    case 'ch11-s1':
      return kind === 'engineering' ? <S1Engineering /> : <S1DeepDive />
    case 'ch11-s2':
      return kind === 'engineering' ? <S2Engineering /> : <S2DeepDive />
    case 'ch11-s3':
      return kind === 'engineering' ? <S3Engineering /> : <S3DeepDive />
    case 'ch11-s4':
      return kind === 'engineering' ? <S4Engineering /> : <S4DeepDive />
    case 'ch11-s5':
      return kind === 'engineering' ? <S5Engineering /> : <S5DeepDive />
    case 'ch11-s6':
      return kind === 'engineering' ? <S6Engineering /> : <S6DeepDive />
    case 'ch11-s7':
      return kind === 'engineering' ? <S7Engineering /> : <S7DeepDive />
    default:
      return null
  }
}
