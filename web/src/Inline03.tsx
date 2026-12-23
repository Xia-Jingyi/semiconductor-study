import type { ReactNode } from 'react'
import { materials } from './materials'

const { si, dielectric, metal, doped, accent, white, dark, defect, light, water, mask } = materials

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

// 3.1 工程：石英到电子级硅的提纯链
function s1Engineering() {
  const stages = [
    { x: 12, title: '石英 SiO₂', sub: '天然矿石', color: dielectric },
    { x: 100, title: 'MG-Si', sub: '冶金级 ~2N', color: mask },
    { x: 188, title: 'EG 多晶硅', sub: '9N–11N', color: accent },
    { x: 276, title: '单晶硅锭', sub: '完整晶格', color: metal },
  ]
  const steps = [
    { x: 93, label: '还原除氧' },
    { x: 181, label: '气相提纯' },
    { x: 269, label: '熔融拉晶' },
  ]
  return frame(
    '从石英 SiO2 经还原得冶金级硅 MG-Si，再经气相提纯得电子级多晶硅 EG-Si，最后经拉晶成长为单晶硅锭',
    '读图：自左向右展示从石英原料到单晶硅锭的四级演进；中段气相提纯决定化学纯度跃迁，末段拉晶把多晶转化为无晶界单晶。教学示意非量测。',
    <>
      {T(180, 16, '从石英到电子级单晶硅的提纯链', 13)}
      {stages.map((st, i) => <g key={st.title}>
        <rect x={st.x} y={40} width={72} height={46} rx={5} fill={st.color} fillOpacity={0.14} stroke={st.color} strokeWidth={1.5} />
        {T(st.x + 36, 60, st.title, 12, st.color)}
        {T(st.x + 36, 78, st.sub, 12, white)}
        {i < 3 && A(st.x + 73, 63, st.x + 87, 63, light, 4)}
      </g>)}

      {steps.map(st => <g key={st.label}>
        {L(st.x, 88, st.x, 98, mask, 1, '2 2')}
        {T(st.x, 111, st.label, 12, light)}
      </g>)}

      {R(18, 126, 86, 18, mask, 0.45)}
      {R(106, 126, 112, 18, accent, 0.35)}
      {R(220, 126, 122, 18, metal, 0.35)}
      {T(61, 139, '粗提纯', 12, white)}
      {T(162, 139, '深度除杂 (9N–11N)', 12, accent)}
      {T(281, 139, '消除晶界', 12, metal)}

      {T(180, 166, '先经气相提纯把杂质压至十亿分之级', 12, white)}
      {T(180, 182, '再经单晶拉制获得长程有序硅晶格', 12, doped)}
    </>
  )
}

// 3.1 深挖：纯度 N 数量级（对数关系）
function s1DeepDive() {
  // Impurity fraction f = 10^(-N) => log10(f) = -N
  const xOf = (n: number) => 64 + (n - 1.5) / 11 * 272
  const yOf = (lg: number) => 40 + (-1 - lg) / 11 * 98
  const linePts: [number, number][] = []
  for (let i = 0; i <= 20; i++) {
    const n = 2 + i * 9 / 20
    linePts.push([xOf(n), yOf(-n)])
  }
  const nodes = [
    { n: 2, label: '2N 冶金级', dx: 10, dy: 4, anchor: 'start' as const, color: mask },
    { n: 6, label: '6N 光伏级', dx: 10, dy: -6, anchor: 'start' as const, color: dielectric },
    { n: 9, label: '9N 电子级', dx: -10, dy: 12, anchor: 'end' as const, color: accent },
    { n: 11, label: '11N 先进制程', dx: 24, dy: -12, anchor: 'end' as const, color: doped },
  ]
  const yTicks = [-2, -6, -9, -11]
  const xTicks = [2, 6, 9, 11]
  return frame(
    '对数坐标下杂质分数 f 等于 10 的负 N 次方，展示 2N 冶金级、6N 光伏级、9N 与 11N 电子级跨越九个数量级',
    '读图：纵轴为对数杂质分数 f=10⁻ᴺ，横轴为纯度“几个 9”(N)。每增加 1 个 N，允许杂质下降 10 倍；电子级 9N–11N 要求每十亿至千亿个硅原子中杂质不足 1 个。教学示意非量测。',
    <>
      {T(180, 16, '纯度 “N” 的数量级含义：f = 10⁻ᴺ', 13)}
      {L(64, 36, 64, 138, white)}
      {L(64, 138, 340, 138, white)}

      {yTicks.map(e => <g key={`yt-${e}`}>
        {L(64, yOf(e), 336, yOf(e), mask, 0.7, '2 3')}
        {T(58, yOf(e) + 4, e === -2 ? '10⁻²' : e === -6 ? '10⁻⁶' : e === -9 ? '10⁻⁹' : '10⁻¹¹', 12, white, 'end')}
      </g>)}
      {xTicks.map(n => <g key={`xt-${n}`}>
        {L(xOf(n), 138, xOf(n), 142, white, 1.2)}
        {T(xOf(n), 155, `${n}N`, 12, white)}
      </g>)}

      <path d={poly(linePts)} fill="none" stroke={accent} strokeWidth={2.2} />
      {nodes.map(nd => {
        const cx = xOf(nd.n), cy = yOf(-nd.n)
        return <g key={`nd-${nd.n}`}>
          <circle cx={cx} cy={cy} r={4} fill={nd.color} stroke={dark} strokeWidth={1.2} />
          {T(cx + nd.dx, cy + nd.dy, nd.label, 12, nd.color, nd.anchor)}
        </g>
      })}

      {T(68, 32, '杂质分数 f（对数）', 12, white, 'start')}
      {T(202, 176, '纯度等级 N：每多 1 个 9，杂质降 10 倍', 12, light)}
    </>
  )
}

// 3.2 工程：CZ 与 FZ 结构对比
function s2Engineering() {
  return frame(
    '左：CZ 直拉法用石英坩埚盛装硅熔体并旋转提拉单晶；右：FZ 区熔法无坩埚，高频线圈熔化局部形成悬浮熔区',
    '读图：左为 CZ 直拉法，石英坩埚可容纳大熔体以拉制 300 mm 晶圆，但会引入间隙氧；右为 FZ 区熔法，靠表面张力悬浮熔区、无坩埚污染，适合高阻与超高纯应用。教学示意非量测。',
    <>
      {T(180, 16, '单晶生长对比：CZ 直拉法 vs FZ 区熔法', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(90, 34, 'CZ 直拉法（主流大尺寸）', 12, accent)}
      {L(90, 42, 90, 56, light, 2)}
      {A(102, 54, 102, 42, accent, 3.5)}
      <path d="M90 56 L74 68 L74 96 L106 96 L106 68 Z" fill={si} stroke={white} strokeWidth={1.2} />
      <path d="M46 94 L46 130 Q46 138 56 138 L124 138 Q134 138 134 130 L134 94 Z" fill={defect} fillOpacity={0.35} stroke={dielectric} strokeWidth={2.2} />
      {R(34, 98, 7, 36, mask, 0.85)}
      {R(139, 98, 7, 36, mask, 0.85)}
      {T(90, 84, '单晶', 12, white)}
      {T(90, 121, '硅熔体', 12, light)}
      {T(110, 52, '提拉', 12, accent, 'start')}
      {T(90, 155, '石英坩埚会溶入氧', 12, dielectric)}
      {T(90, 173, '易扩径至 300 mm', 12, white)}

      {T(270, 34, 'FZ 区熔法（无坩埚高纯）', 12, metal)}
      {R(244, 44, 30, 32, mask, 0.55)}
      <rect x={244} y={44} width={30} height={32} fill="none" stroke={white} strokeWidth={1} />
      {L(248, 56, 262, 64, dark, 1.1)}
      {L(262, 64, 272, 52, dark, 1.1)}
      <path d="M244 76 Q249 86 244 96 L274 96 Q269 86 274 76 Z" fill={defect} fillOpacity={0.72} />
      {R(244, 96, 30, 36, si)}
      <rect x={244} y={96} width={30} height={36} fill="none" stroke={accent} strokeWidth={1.2} />
      {[81, 91].map(y => <g key={`rf-${y}`}>
        <circle cx={234} cy={y} r={3.2} fill={light} />
        <circle cx={284} cy={y} r={3.2} fill={light} />
      </g>)}
      {T(282, 64, '多晶棒', 12, white, 'start')}
      {T(292, 90, 'RF 线圈', 12, light, 'start')}
      {T(282, 118, '单晶', 12, accent, 'start')}
      {T(230, 88, '熔区', 12, defect, 'end')}
      {T(270, 155, '无坩埚，氧含量极低', 12, accent)}
      {T(270, 173, '高阻功率与探测器', 12, white)}
    </>
  )
}

// 3.2 深挖：Scheil 分凝曲线
function s2DeepDive() {
  // Scheil equation: C_S(g)/C_0 = k0 * (1 - g)^(k0 - 1)
  const gMax = 0.96
  const yMax = 2.4
  const xOf = (g: number) => 56 + (g / gMax) * 276
  const yOf = (r: number) => 138 - (Math.min(r, yMax) / yMax) * 96
  const scheilPts = (k0: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 60; i++) {
      const g = (i / 60) * gMax
      const r = k0 * Math.pow(1 - g, k0 - 1)
      if (r <= yMax) pts.push([xOf(g), yOf(r)])
      else {
        pts.push([xOf(g), yOf(yMax)])
        break
      }
    }
    return pts
  }
  return frame(
    '按 Scheil 方程绘制 k0 为 0.80 硼、0.35 磷与 0.10 杂质的固相浓度分布，k0 越小尾部偏析越剧烈',
    '读图：按 Scheil 方程 C_S/C₀ = k₀(1−g)^(k₀−1) 绘制，横轴 g 为已凝固分数。虚线为初始熔体浓度 C₀；k₀ 越接近 1（如硼）头尾越均匀，k₀ 越小则杂质越向尾部富集。教学示意非量测。',
    <>
      {T(180, 16, 'Scheil 分凝曲线：C_S/C₀ = k₀(1−g)^(k₀−1)', 13)}
      {L(56, 40, 56, 138, white)}
      {L(56, 138, 336, 138, white)}
      {L(56, yOf(1), 334, yOf(1), mask, 1, '3 3')}
      {L(56, yOf(2), 334, yOf(2), mask, 0.7, '2 3')}

      {T(50, yOf(2) + 4, '2.0', 12, white, 'end')}
      {T(50, yOf(1) + 4, '1.0', 12, light, 'end')}
      {T(50, 139, '0', 12, white, 'end')}
      {T(58, 34, '归一化固相浓度 C_S / C₀', 12, white, 'start')}

      {[0, 0.3, 0.6, 0.9].map(g => <g key={`gx-${g}`}>
        {L(xOf(g), 138, xOf(g), 142, white, 1.2)}
        {T(xOf(g), 160, g.toFixed(1), 12, white)}
      </g>)}

      <path d={poly(scheilPts(0.8))} fill="none" stroke={accent} strokeWidth={2.2} />
      <path d={poly(scheilPts(0.35))} fill="none" stroke={dielectric} strokeWidth={2.2} />
      <path d={poly(scheilPts(0.1))} fill="none" stroke={defect} strokeWidth={2.2} />

      {T(146, 88, 'B (k₀=0.80)', 12, accent)}
      {T(256, 62, 'P (k₀=0.35)', 12, dielectric)}
      {T(172, 128, '低 k₀=0.10', 12, defect)}

      {T(196, 174, '已凝固分数 g（左：晶锭头部 → 右：尾部）', 12, light)}
    </>
  )
}

// 3.3 工程：氧沉淀利弊（内吸杂 vs 器件失效）
function s3Engineering() {
  const bmdPts: [number, number][] = [[42, 102], [74, 118], [108, 100], [142, 116]]
  const badPts: [number, number][] = [[228, 64], [272, 72], [312, 62]]
  return frame(
    '左：可控热处理在表层形成洁净区 DZ，体相氧沉淀 BMD 捕获金属杂质；右：氧沉淀若进入表层有源区将引发结漏电与击穿',
    '读图：左为有益内吸杂（IG），器件位于表层无缺陷洁净区 DZ，深部体相氧沉淀捕获游离金属并钉扎位错；右为失控情形，沉淀落入有源区直接贯穿结区导致漏电。教学示意非量测。',
    <>
      {T(180, 16, '氧沉淀 (BMD) 的双面性：内吸杂 vs 有源区失效', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, '利：表层洁净 + 体相吸杂', 12, doped)}
      {R(18, 46, 148, 36, si, 0.65)}
      {R(18, 82, 148, 52, si)}
      {L(18, 82, 166, 82, doped, 1.5, '4 3')}
      {R(58, 46, 68, 10, metal, 0.8)}
      {T(92, 72, '洁净区 DZ（器件）', 12, doped)}
      {bmdPts.map(([x, y]) => <g key={`bmd-${x}`}>
        <polygon points={`${x},${y - 6} ${x + 7},${y} ${x},${y + 6} ${x - 7},${y}`} fill={dielectric} />
      </g>)}
      <circle cx={60} cy={92} r={2.6} fill={defect} />
      <circle cx={124} cy={94} r={2.6} fill={defect} />
      {A(62, 95, 70, 111, defect, 3.5)}
      {A(122, 96, 114, 100, defect, 3.5)}
      {T(92, 152, '体相 BMD 捕获金属杂质', 12, white)}
      {T(92, 170, '钉扎位错、增机械强度', 12, doped)}

      {T(268, 34, '弊：沉淀侵入有源区', 12, defect)}
      {R(194, 46, 148, 88, si)}
      {R(234, 46, 68, 10, metal, 0.8)}
      {badPts.map(([x, y]) => <g key={`bad-${x}`}>
        <polygon points={`${x},${y - 6} ${x + 7},${y} ${x},${y + 6} ${x - 7},${y}`} fill={dielectric} />
        {L(x, y - 6, x, 46, defect, 1.5, '2 2')}
      </g>)}
      {T(268, 106, '无有效洁净区保护', 12, defect)}
      {T(268, 124, '位错/沉淀穿透结区', 12, light)}
      {T(268, 152, '引发 PN 结漏电与早衰', 12, defect)}
      {T(268, 170, '过量析出加剧晶圆翘曲', 12, white)}
    </>
  )
}

// 3.3 深挖：CZ 炉内氧与碳的来源路径
function s3DeepDive() {
  return frame(
    '氧由石英坩埚溶入硅熔体，部分挥发为 SiO 气体，少量并入单晶成间隙氧；碳由 SiO 与石墨热场反应生成 CO 回流熔体成替位碳',
    '读图：左青线示氧路径（石英坩埚溶解入熔体，大多以 SiO 挥发，余者入晶成间隙氧 Oᵢ）；右红线示碳路径（SiO 与石墨热场作用产生 CO 回流液面，低 k₀ 易在尾部富集为替位碳 Cₛ）。教学示意非量测。',
    <>
      {T(180, 16, 'CZ 炉内氧 (O) 与碳 (C) 的来源路径', 13)}
      {/* 石墨热场 */}
      {R(22, 72, 16, 66, mask, 0.85)}
      {R(322, 72, 16, 66, mask, 0.85)}
      {T(30, 64, '石墨', 12, mask)}
      {T(330, 64, '石墨', 12, mask)}

      {/* 石英坩埚与熔体 */}
      <path d="M114 86 L114 128 Q114 138 124 138 L236 138 Q246 138 246 128 L246 86 Z" fill={defect} fillOpacity={0.28} stroke={dielectric} strokeWidth={2.5} />
      {T(180, 124, '硅熔体', 12, light)}
      {/* 单晶锭 */}
      <path d="M180 34 L162 48 L162 86 L198 86 L198 48 Z" fill={si} stroke={white} strokeWidth={1.2} />
      {T(180, 68, '单晶', 12, white)}

      {/* 氧路径（左侧，青色） */}
      {A(114, 108, 146, 108, accent, 4)}
      {A(148, 104, 170, 82, accent, 4)}
      {A(136, 90, 122, 62, accent, 4)}
      {T(106, 108, 'SiO₂ 溶解', 12, accent, 'end')}
      {T(116, 56, 'SiO↑ 挥发', 12, accent, 'end')}

      {/* 碳路径（右侧，红/粉） */}
      {A(222, 88, 320, 78, defect, 4)}
      {A(320, 94, 234, 98, defect, 4)}
      {A(216, 102, 192, 82, defect, 4)}
      {T(272, 68, 'SiO 遇石墨', 12, defect)}
      {T(276, 114, 'CO 回流', 12, light)}

      {T(180, 158, '氧 O：石英坩埚 → 熔体 → 间隙氧 Oᵢ', 12, accent)}
      {T(180, 176, '碳 C：石墨热场 → CO 回流 → 替位碳 Cₛ', 12, defect)}
    </>
  )
}

// 3.4 工程：晶面 (100) 与 (111)
function s4Engineering() {
  const iso = (x: number, y: number, z: number, ox: number, oy: number, s: number): [number, number] => [
    ox + (y - 0.56 * x) * s,
    oy - (z - 0.34 * x) * s,
  ]
  const cubeEdges: [[number, number, number], [number, number, number]][] = [
    [[0, 0, 0], [1, 0, 0]], [[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 0, 1]],
    [[1, 0, 0], [1, 1, 0]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [1, 1, 0]],
    [[0, 1, 0], [0, 1, 1]], [[0, 0, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1]],
    [[1, 1, 0], [1, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 1]],
  ]
  const drawCube = (ox: number, oy: number, s: number, prefix: string) =>
    cubeEdges.map(([a, b], i) => {
      const p1 = iso(a[0], a[1], a[2], ox, oy, s)
      const p2 = iso(b[0], b[1], b[2], ox, oy, s)
      return <line key={`${prefix}-${i}`} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={mask} strokeWidth={1.1} />
    })

  const s = 50
  const oL = { x: 82, y: 112 }
  const p100: [number, number][] = [
    iso(1, 0, 0, oL.x, oL.y, s), iso(1, 1, 0, oL.x, oL.y, s),
    iso(1, 1, 1, oL.x, oL.y, s), iso(1, 0, 1, oL.x, oL.y, s),
  ]
  const atoms100: [number, number][] = [
    ...p100, iso(1, 0.5, 0.5, oL.x, oL.y, s),
  ]

  const oR = { x: 256, y: 112 }
  const p111: [number, number][] = [
    iso(1, 0, 0, oR.x, oR.y, s), iso(0, 1, 0, oR.x, oR.y, s), iso(0, 0, 1, oR.x, oR.y, s),
  ]
  const atoms111: [number, number][] = [
    ...p111,
    iso(0.5, 0.5, 0, oR.x, oR.y, s),
    iso(0.5, 0, 0.5, oR.x, oR.y, s),
    iso(0, 0.5, 0.5, oR.x, oR.y, s),
  ]

  return frame(
    '左：立方晶胞前表面 (100) 呈正方形对称、键密度较低；右：斜切面 (111) 呈三角形密排、原子密度最高',
    '读图：左为 (100) 晶面，表面原子正方形排列，热氧化后界面态密度通常较低，适合 CMOS 栅氧界面；右为 (111) 晶面，原子三角形密排、键密度高且易沿此面解理。教学示意非量测。',
    <>
      {T(180, 16, '单晶硅常用晶面：(100) 与 (111) 对比', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, '(100) 面：正方形对称', 12, accent)}
      {drawCube(oL.x, oL.y, s, 'c1')}
      <polygon points={p100.map(p => p.join(',')).join(' ')} fill={accent} fillOpacity={0.28} stroke={accent} strokeWidth={1.8} />
      {atoms100.map(([x, y], i) => <circle key={`a100-${i}`} cx={x} cy={y} r={3.5} fill={white} stroke={accent} strokeWidth={1.2} />)}
      {T(92, 150, '表面键密度低，悬键少', 12, white)}
      {T(92, 168, '界面态低 → CMOS 首选', 12, doped)}

      {T(268, 34, '(111) 面：三角形密排', 12, dielectric)}
      {drawCube(oR.x, oR.y, s, 'c2')}
      <polygon points={p111.map(p => p.join(',')).join(' ')} fill={dielectric} fillOpacity={0.28} stroke={dielectric} strokeWidth={1.8} />
      {atoms111.map(([x, y], i) => <circle key={`a111-${i}`} cx={x} cy={y} r={3.5} fill={white} stroke={dielectric} strokeWidth={1.2} />)}
      {T(268, 150, '原子最密排，键密度高', 12, white)}
      {T(268, 168, '易解理，用于双极/功率', 12, light)}
    </>
  )
}

// 3.4 深挖：密勒指数截距求法
function s4DeepDive() {
  const ox = 86, oy = 114, s = 56
  const iso = (x: number, y: number, z: number): [number, number] => [
    ox + (y - 0.6 * x) * s,
    oy - (z - 0.36 * x) * s,
  ]
  const pX = iso(1, 0, 0)
  const pY = iso(0, 0.5, 0)
  const pZ = iso(0, 0, 0.5)
  const axX = iso(1.25, 0, 0)
  const axY = iso(0, 1.25, 0)
  const axZ = iso(0, 0, 1.22)
  const steps = [
    { y: 38, text: '1. 读截距：(1, 1/2, 1/2)', color: metal },
    { y: 78, text: '2. 取倒数：(1, 2, 2)', color: accent },
    { y: 118, text: '3. 化最小整数 → (122)', color: dielectric },
  ]
  return frame(
    '以 (122) 晶面为例展示晶面在 x、y、z 三轴截距 1、1/2、1/2，经取倒数与化最小整数得密勒指数 (122)',
    '读图：左图示晶面与三晶轴的截距（x=1, y=1/2, z=1/2）；右图按“读截距→取倒数→化互质最小整数”三步求得 (122)。若平行某轴则截距为 ∞，对应指数为 0。教学示意非量测。',
    <>
      {T(180, 16, '密勒指数 (hkl) 截距求法：以 (122) 为例', 13)}
      {A(ox, oy, axX[0], axX[1], white, 4)}
      {A(ox, oy, axY[0], axY[1], white, 4)}
      {A(ox, oy, axZ[0], axZ[1], white, 4)}
      {T(axX[0] - 8, axX[1] + 6, 'x', 12, white)}
      {T(axY[0] + 8, axY[1] + 4, 'y', 12, white)}
      {T(axZ[0], axZ[1] - 6, 'z', 12, white)}

      {/* 单位刻度标记 */}
      <circle cx={iso(0, 1, 0)[0]} cy={iso(0, 1, 0)[1]} r={2} fill={mask} />
      <circle cx={iso(0, 0, 1)[0]} cy={iso(0, 0, 1)[1]} r={2} fill={mask} />

      <polygon points={[pX, pY, pZ].map(p => p.join(',')).join(' ')} fill={accent} fillOpacity={0.32} stroke={accent} strokeWidth={2} />
      {[
        { p: pX, label: '1', dx: 5, dy: 16 },
        { p: pY, label: '1/2', dx: 4, dy: 16 },
        { p: pZ, label: '1/2', dx: -16, dy: 2 },
      ].map(pt => <g key={`ip-${pt.label}-${pt.dx}`}>
        <circle cx={pt.p[0]} cy={pt.p[1]} r={3.6} fill={defect} />
        {T(pt.p[0] + pt.dx, pt.p[1] + pt.dy, pt.label, 12, light)}
      </g>)}

      {steps.map((st, i) => <g key={st.text}>
        <rect x={178} y={st.y} width={168} height={26} rx={4} fill={st.color} fillOpacity={0.12} stroke={st.color} strokeWidth={1.4} />
        {T(262, st.y + 17, st.text, 12, st.color)}
        {i < 2 && A(262, st.y + 26, 262, st.y + 39, light, 3.5)}
      </g>)}

      {T(180, 172, '平行某轴时截距 ∞ → 指数 0；负截距记上划线', 12, light)}
    </>
  )
}

// 3.5 工程：点、线、面三维缺陷分类
function s5Engineering() {
  const cols0D = [32, 54, 76, 98]
  const rows0D = [52, 72, 92, 112]
  const topCols1D = [144, 162, 180, 198, 216]
  const botCols1D = [148, 169, 191, 212]
  return frame(
    '三栏对比 0D 点缺陷（空位、间隙、替位）、1D 线缺陷（多出半原子面的刃位错）与 2D 面缺陷（不同取向晶粒间的晶界）',
    '读图：按空间维度分为三类。左 0D 点缺陷（空位红虚圈、间隙黄点、替位绿点）；中 1D 刃位错（多出半原子面，⊥ 标位错芯）；右 2D 晶界（两侧晶向突变）。教学示意非量测。',
    <>
      {T(180, 16, '晶体缺陷维度分类：点 (0D)·线 (1D)·面 (2D)', 13)}
      <rect x={12} y={30} width={104} height={130} rx={5} fill={si} fillOpacity={0.22} stroke={accent} strokeWidth={1.2} />
      <rect x={128} y={30} width={104} height={130} rx={5} fill={si} fillOpacity={0.22} stroke={dielectric} strokeWidth={1.2} />
      <rect x={244} y={30} width={104} height={130} rx={5} fill={si} fillOpacity={0.22} stroke={metal} strokeWidth={1.2} />

      {/* 0D 点缺陷 */}
      {T(64, 44, '0D 点缺陷', 12, accent)}
      {rows0D.map((y, r) => cols0D.map((x, c) => {
        if (r === 1 && c === 1) {
          return <circle key={`v-${r}-${c}`} cx={x} cy={y} r={4.2} fill="none" stroke={defect} strokeWidth={1.5} strokeDasharray="2 2" />
        }
        const isSub = r === 2 && c === 2
        return <circle key={`p-${r}-${c}`} cx={x} cy={y} r={isSub ? 4.4 : 3.2} fill={isSub ? doped : white} />
      }))}
      <circle cx={65} cy={102} r={2.8} fill={light} />
      {T(64, 136, '空位/间隙/替位', 12, white)}
      {T(64, 152, '介导掺杂扩散', 12, accent)}

      {/* 1D 线缺陷：刃位错 */}
      {T(180, 44, '1D 刃位错', 12, dielectric)}
      {topCols1D.map((x, i) => <g key={`t1-${x}`}>
        {L(x, 54, x, i === 2 ? 80 : 88, i === 2 ? defect : white, 1.3)}
        <circle cx={x} cy={58} r={2.8} fill={i === 2 ? defect : white} />
        <circle cx={x} cy={76} r={2.8} fill={i === 2 ? defect : white} />
      </g>)}
      {botCols1D.map(x => <g key={`b1-${x}`}>
        {L(x, 96, x, 114, white, 1.3)}
        <circle cx={x} cy={100} r={2.8} fill={white} />
        <circle cx={x} cy={114} r={2.8} fill={white} />
      </g>)}
      {L(172, 88, 188, 88, defect, 1.8)}
      {L(180, 80, 180, 88, defect, 1.8)}
      {T(180, 136, '多出半原子面 ⊥', 12, white)}
      {T(180, 152, '滑移与漏电通道', 12, dielectric)}

      {/* 2D 面缺陷：晶界 */}
      {T(296, 44, '2D 晶界', 12, metal)}
      {[258, 274].map(x => [58, 76, 94, 112].map(y =>
        <circle key={`g1-${x}-${y}`} cx={x} cy={y} r={2.8} fill={white} />
      ))}
      {[[310, 62], [326, 70], [306, 82], [322, 90], [336, 98], [314, 106], [330, 114]].map(([x, y], i) =>
        <circle key={`g2-${i}`} cx={x} cy={y} r={2.8} fill={metal} />
      )}
      <path d="M294 52 L288 74 L298 96 L290 118" fill="none" stroke={defect} strokeWidth={2} />
      {T(296, 136, '晶向突变界面', 12, white)}
      {T(296, 152, '强载流子复合', 12, metal)}

      {T(180, 178, '维度越高，对晶格完整度与电学可靠性影响范围越大', 12, light)}
    </>
  )
}

// 3.5 深挖：点缺陷平衡浓度趋势（Arrhenius 公式）
function s5DeepDive() {
  // n_v / N = exp(-E_f / (k_B * T))
  // log10(n_v / N) = -E_f / (k_B * ln(10)) * (1 / T)
  const kB = 8.617333e-5 // eV/K
  const ln10 = Math.LN10
  const xOf = (invT1000: number) => 62 + (invT1000 - 0.6) / 0.7 * 268
  const yOf = (lg: number) => 40 + (-4 - lg) / 12 * 98
  const arrPts = (Ef: number): [number, number][] => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 35; i++) {
      const invT1000 = 0.6 + i * 0.7 / 35
      const lg = (-Ef * (invT1000 / 1000)) / (kB * ln10)
      if (lg >= -16 && lg <= -4) pts.push([xOf(invT1000), yOf(lg)])
    }
    return pts
  }
  const yTicks = [-4, -8, -12, -16]
  const xTicks = [
    { v: 0.6, label: '0.6' },
    { v: 0.8, label: '0.8' },
    { v: 1.0, label: '1.0' },
    { v: 1.2, label: '1.2' },
  ]
  return frame(
    'Arrhenius 半对数坐标下平衡空位浓度 n_v/N 随 1000/T 呈负斜率直线，温度越高浓度指数上升，形成能 E_f 越低浓度越高',
    '读图：按热平衡公式 n_v/N = exp(−E_f/k_B T) 绘于半对数 Arrhenius 坐标。左端高温、右端低温；示例忽略形成熵，横轴使用 1000/T，故直线斜率为 −E_f/(1000 k_B ln10)，高温退火后急冷易将过饱和空位冻结在晶格中。教学示意非量测。',
    <>
      {T(180, 16, '点缺陷平衡浓度：Arrhenius 指数规律', 13)}
      {L(62, 38, 62, 138, white)}
      {L(62, 138, 336, 138, white)}

      {yTicks.map(e => <g key={`ay-${e}`}>
        {L(62, yOf(e), 334, yOf(e), mask, 0.7, '2 3')}
        {T(56, yOf(e) + 4 - (e === -16 ? 3 : 0), e === -4 ? '10⁻⁴' : e === -8 ? '10⁻⁸' : e === -12 ? '10⁻¹²' : '10⁻¹⁶', 12, white, 'end')}
      </g>)}
      {xTicks.map(tk => <g key={`ax-${tk.v}`}>
        {L(xOf(tk.v), 138, xOf(tk.v), 142, white, 1.2)}
        {T(xOf(tk.v), 161, tk.label, 12, white)}
      </g>)}

      <path d={poly(arrPts(2.0))} fill="none" stroke={accent} strokeWidth={2.3} />
      <path d={poly(arrPts(2.6))} fill="none" stroke={dielectric} strokeWidth={2.3} />

      {T(66, 32, '平衡空位分数 n_v / N', 12, white, 'start')}
      {T(334, 32, '高温 ← 1000/T → 低温', 12, light, 'end')}

      {T(250, 74, '较低 E_f (2.0 eV)', 12, accent)}
      {T(202, 126, '较高 E_f (2.6 eV)', 12, dielectric)}
      {T(198, 175, '1000/T (K⁻¹) · 斜率 −E_f/(1000 k_B ln10)', 12, light)}
    </>
  )
}

// 3.6 工程：晶锭切片与抛光流程
function s6Engineering() {
  const steps = [
    { x: 12, title: '1. 定径/缺口', sub: '标定晶向', color: mask },
    { x: 98, title: '2. 多线切割', sub: '切出硅片', color: metal },
    { x: 184, title: '3. 倒角/研磨', sub: '去除损伤', color: dielectric },
    { x: 270, title: '4. 镜面抛光', sub: '纳米平坦', color: accent },
  ]
  return frame(
    '单晶硅锭经滚磨定径与切缺口、多线切割切片、倒角与双面研磨去除微裂纹、最后抛光达到纳米级镜面平坦',
    '读图：自左向右为晶圆加工四阶段：先滚磨外圆并开 Notch 标晶向，再用多线锯切片，随后倒角研磨消除切割微裂纹，最后抛光获得镜面低起伏表面。教学示意非量测。',
    <>
      {T(180, 16, '晶锭到镜面晶圆：切片与抛光工艺链', 13)}
      {steps.map((st, i) => <g key={st.title}>
        <rect x={st.x} y={32} width={78} height={114} rx={5} fill={si} fillOpacity={0.2} stroke={st.color} strokeWidth={1.3} />
        {T(st.x + 39, 48, st.title, 12, st.color)}
        {T(st.x + 39, 138, st.sub, 12, white)}
        {i < 3 && A(st.x + 79, 86, st.x + 85, 86, light, 3.5)}
      </g>)}

      {/* 1. 定径与缺口 */}
      <circle cx={51} cy={86} r={20} fill={si} stroke={white} strokeWidth={1.4} />
      <polygon points="48,106 54,106 51,100" fill={dark} stroke={accent} strokeWidth={1.2} />
      {T(51, 120, 'Notch', 12, accent)}

      {/* 2. 多线切片 */}
      {R(114, 72, 46, 28, si)}
      {[122, 130, 138, 146, 154].map(x => <g key={`ws-${x}`}>{L(x, 62, x, 108, metal, 1.3)}</g>)}
      {T(137, 120, '薄片化', 12, metal)}

      {/* 3. 倒角与研磨 */}
      {R(202, 64, 42, 8, mask, 0.8)}
      <rect x={200} y={80} width={46} height={12} rx={6} fill={si} stroke={dielectric} strokeWidth={1.5} />
      {R(202, 100, 42, 8, mask, 0.8)}
      {T(223, 120, '圆角平整', 12, dielectric)}

      {/* 4. 镜面抛光 */}
      {R(286, 80, 46, 10, si)}
      {L(286, 80, 332, 80, accent, 2.2)}
      {L(294, 74, 304, 66, light, 1.4)}
      {L(310, 74, 320, 66, light, 1.4)}
      {R(282, 92, 54, 14, water, 0.55)}
      {T(309, 120, '低粗糙度', 12, accent)}

      {T(180, 164, '关键控制：消除切割微裂纹、降低总厚度偏差 TTV', 12, light)}
      {T(180, 180, '抛光后经超净清洗与颗粒检测进入前道流片', 12, white)}
    </>
  )
}

// 3.6 深挖：SOI 结构与制备路线
function s6DeepDive() {
  return frame(
    '左：SOI 三层结构为顶层单晶硅、埋氧层 BOX 与支撑衬底；右：对比 Smart-Cut 离子剥离键合与 SIMOX 氧注入两条路线',
    '读图：左为 SOI 剖面，埋氧层 BOX 将器件与衬底完全电隔离，抑制寄生电容与闩锁；右对比两条制备路线，键合剥离法（Smart-Cut）可灵活控制顶层与 BOX 厚度且晶格损伤小。教学示意非量测。',
    <>
      {T(180, 16, 'SOI 绝缘体上硅结构与主流制备路线', 13)}
      {L(158, 28, 158, 162, mask, 1, '3 3')}

      {/* 左侧 SOI 剖面 */}
      {T(84, 34, 'SOI 三层结构', 12, accent)}
      {R(20, 46, 126, 20, metal, 0.78)}
      {T(83, 60, '顶层单晶 Si', 12, dark)}
      {R(20, 66, 126, 22, dielectric)}
      {T(83, 81, '埋氧层 BOX', 12, dark)}
      {R(20, 88, 126, 36, si)}
      {T(83, 110, '支撑衬底 Si', 12, white)}
      {T(84, 140, '全介质隔离，无闩锁', 12, doped)}
      {T(84, 156, '低寄生电容、抗辐照', 12, white)}

      {/* 右侧两条路线 */}
      {T(256, 34, '两条经典制备路线', 12, white)}
      <rect x={168} y={44} width={178} height={50} rx={5} fill={accent} fillOpacity={0.12} stroke={accent} strokeWidth={1.4} />
      {T(257, 60, 'Smart-Cut（键合剥离）', 12, accent)}
      {T(257, 76, '注氢建裂层→键合→剥离抛光', 12, white)}
      {T(257, 90, '层厚可控、晶格质量高', 12, doped)}

      <rect x={168} y={102} width={178} height={50} rx={5} fill={dielectric} fillOpacity={0.12} stroke={dielectric} strokeWidth={1.4} />
      {T(257, 118, 'SIMOX（氧注入退火）', 12, dielectric)}
      {T(257, 134, '高能注氧→高温退火成 BOX', 12, white)}
      {T(257, 148, '无需键合，但注氧损伤较大', 12, light)}

      {T(180, 176, '主流商用 SOI 以键合剥离路线为主，兼顾薄层均匀性', 12, light)}
    </>
  )
}

// 3.7 工程：化合物半导体（禁带宽度与迁移率对比）
function s7Engineering() {
  // Room-temp 300 K typical values:
  // Si: Eg=1.12 eV, mu_n=1400 cm^2/Vs (indirect)
  // GaAs: Eg=1.42 eV, mu_n=8500 cm^2/Vs (direct)
  // 4H-SiC: Eg=3.26 eV, mu_n=900 cm^2/Vs (indirect)
  // GaN: Eg=3.40 eV, mu_n=1500 cm^2/Vs (direct)
  const xOf = (eg: number) => 58 + (eg - 0.5) / 3.5 * 276
  const yOf = (mu: number) => 138 - (Math.log10(mu) - 2) / 2.2 * 96
  const mats = [
    { name: 'Si', eg: 1.12, mu: 1400, direct: false, color: white, lx: 100, ly: 108, anchor: 'middle' as const },
    { name: 'GaAs', eg: 1.42, mu: 8500, direct: true, color: accent, lx: 144, ly: 56, anchor: 'start' as const },
    { name: '4H-SiC', eg: 3.26, mu: 900, direct: false, color: dielectric, lx: 274, ly: 118, anchor: 'middle' as const },
    { name: 'GaN', eg: 3.40, mu: 1500, direct: true, color: metal, lx: 292, ly: 76, anchor: 'middle' as const },
  ]
  return frame(
    '室温禁带宽度 E_g 与电子迁移率对比：Si 居中，GaAs 高迁移率且直接带隙，4H-SiC 与 GaN 宽禁带适合高压高温功率应用',
    '读图：横轴为室温禁带宽度 E_g，纵轴为电子迁移率 μ_n（对数）。实心点为直接带隙（易发光，如 GaAs、GaN），空心点为间接带隙（Si、4H-SiC）；宽禁带对应更高击穿场强。教学示意非量测。',
    <>
      {T(180, 16, '硅与典型化合物半导体：禁带与迁移率', 13)}
      {L(58, 38, 58, 138, white)}
      {L(58, 138, 338, 138, white)}

      {/* 功能分区 */}
      <rect x={238} y={44} width={96} height={88} rx={4} fill={dielectric} fillOpacity={0.1} stroke={dielectric} strokeWidth={1} strokeDasharray="3 3" />
      {T(286, 58, '宽禁带高耐压', 12, light)}

      {[100, 1000, 10000].map(m => <g key={`ym-${m}`}>
        {L(58, yOf(m), 336, yOf(m), mask, 0.7, '2 3')}
        {T(52, yOf(m) + 4, m === 100 ? '10²' : m === 1000 ? '10³' : '10⁴', 12, white, 'end')}
      </g>)}
      {[1, 2, 3].map(eg => <g key={`xe-${eg}`}>
        {L(xOf(eg), 138, xOf(eg), 142, white, 1.2)}
        {T(xOf(eg), 155, `${eg}.0`, 12, white)}
      </g>)}

      {mats.map(m => {
        const cx = xOf(m.eg), cy = yOf(m.mu)
        return <g key={m.name}>
          <circle cx={cx} cy={cy} r={5} fill={m.direct ? m.color : dark} stroke={m.color} strokeWidth={2} />
          {T(m.lx, m.ly, m.name, 12, m.color, m.anchor)}
        </g>
      })}

      {T(62, 32, '电子迁移率 μ_n (cm²/V·s)', 12, white, 'start')}
      {T(198, 174, '禁带宽度 E_g (eV) · 实心=直接带隙 空心=间接', 12, light)}
    </>
  )
}

// 3.7 深挖：异质外延晶格失配与缓冲层
function s7DeepDive() {
  const subXsL = [26, 40, 54, 68, 82, 96, 110, 124, 138, 152]
  const epiXsL = [28, 48, 68, 88, 108, 128, 148]
  const subXsR = [204, 218, 232, 246, 260, 274, 288, 302, 316, 330]
  return frame(
    '左：晶格失配材料直接异质外延在界面产生高密度穿透位错并直达顶层；右：插入成核与渐变缓冲层使位错弯折湮灭，大幅净化顶层',
    '读图：左为直接异质外延，衬底与外延层晶格常数差异 Δa/a 引发高密度穿透位错直穿有源区；右为插入缓冲层（如成核层/渐变层），逐步缓解失配并弯折湮灭位错。教学示意非量测。',
    <>
      {T(180, 16, '异质外延晶格失配与缓冲层降缺陷', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {/* 左：无缓冲层 */}
      {T(90, 34, '直接外延：位错直穿顶层', 12, defect)}
      {R(18, 48, 144, 54, metal, 0.22)}
      {R(18, 102, 144, 34, si)}
      {L(18, 102, 162, 102, defect, 1.8)}
      {epiXsL.map(x => <g key={`el-${x}`}>{L(x, 52, x, 102, metal, 0.9)}</g>)}
      {subXsL.map(x => <g key={`sl-${x}`}>{L(x, 102, x, 134, mask, 0.9)}</g>)}
      {/* 穿透位错线 */}
      <path d="M54 102 L48 76 L56 48" fill="none" stroke={defect} strokeWidth={2} />
      <path d="M96 102 L102 74 L94 48" fill="none" stroke={defect} strokeWidth={2} />
      <path d="M138 102 L130 78 L138 48" fill="none" stroke={defect} strokeWidth={2} />
      {T(90, 123, '异质衬底（窄晶格）', 12, white)}
      {T(90, 154, 'Δa/a 大 → 高密度穿透位错', 12, defect)}
      {T(90, 172, '载流子复合增、器件漏电', 12, white)}

      {/* 右：插入缓冲层 */}
      {T(270, 34, '加缓冲层：弯折湮灭位错', 12, accent)}
      {R(198, 48, 144, 32, accent, 0.24)}
      {R(198, 80, 144, 30, dielectric, 0.24)}
      {R(198, 110, 144, 26, si)}
      {L(198, 80, 342, 80, accent, 1.4, '3 2')}
      {L(198, 110, 342, 110, dielectric, 1.6)}
      {subXsR.map(x => <g key={`sr-${x}`}>{L(x, 110, x, 134, mask, 0.85)}</g>)}
      {/* 缓冲层内位错弯折与相遇湮灭 */}
      <path d="M226 110 L238 92 L254 92 L264 110" fill="none" stroke={defect} strokeWidth={1.8} />
      <path d="M286 110 L298 94 L314 94 L322 110" fill="none" stroke={defect} strokeWidth={1.8} />
      {T(270, 68, '高质量顶层外延', 12, accent)}
      {T(270, 100, '缓冲/渐变层', 12, light)}
      {T(270, 128, '异质衬底', 12, white)}
      {T(270, 154, '逐级过渡晶格与热失配', 12, accent)}
      {T(270, 172, '顶层穿透位错大幅降低', 12, doped)}
    </>
  )
}

export default function Inline03({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch03-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch03-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch03-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch03-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch03-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch03-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
    'ch03-s7': { engineering: s7Engineering, deepDive: s7DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
