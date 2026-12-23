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

// 6.1 工程：热氧化 Si/SiO2 原子级界面结构
function s1Engineering() {
  const siCols = [44, 74, 104, 134, 164, 194]
  const siRows = [112, 132, 152]
  const amSi: [number, number][] = [[48, 46], [84, 52], [122, 44], [158, 54], [192, 46], [64, 70], [104, 68], [142, 72], [180, 68]]
  const amBonds: [number, number, number, number][] = [
    [48, 46, 84, 52], [84, 52, 122, 44], [122, 44, 158, 54], [158, 54, 192, 46],
    [48, 46, 64, 70], [84, 52, 64, 70], [84, 52, 104, 68], [122, 44, 104, 68],
    [122, 44, 142, 72], [158, 54, 142, 72], [158, 54, 180, 68], [192, 46, 180, 68],
  ]
  return frame(
    '自上而下为非晶 SiO2 网络、极薄 SiOx 过渡层与规则单晶 Si 晶格，界面随氧化向体硅内部推进且悬键极少',
    '读图：自上而下为非晶 SiO₂ 网络、约 1 nm SiOₓ 过渡区与单晶 Si 晶格；热氧化向体硅内部消耗推进，把界面埋在洁净体相内，悬键与界面态密度 D_it 极低。教学示意非量测。',
    <>
      {T(180, 16, '热氧化 Si/SiO₂ 界面：原子级过渡与低缺陷', 13)}
      {R(26, 30, 194, 52, dielectric, 0.16)}
      {R(26, 82, 194, 16, accent, 0.18)}
      {R(26, 98, 194, 64, si, 0.55)}
      {L(26, 82, 220, 82, dielectric, 1, '3 3')}
      {L(26, 98, 220, 98, accent, 1.5)}

      {amBonds.map(([x1, y1, x2, y2], i) => <g key={`b-${i}`}>
        {L(x1, y1, x2, y2, dielectric, 1.2)}
        <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={2.2} fill={defect} />
      </g>)}
      {amSi.map(([x, y], i) => <circle key={`as-${i}`} cx={x} cy={y} r={3.2} fill={metal} />)}

      {siCols.map((x, i) => <g key={`tr-${x}`}>
        {L(x, 98, x, 88, accent, 1.4)}
        <circle cx={x} cy={88} r={2.4} fill={i === 3 ? defect : dielectric} />
      </g>)}

      {siRows.map(y => siCols.map(x => <g key={`c-${x}-${y}`}>
        {x < 194 && L(x, y, x + 30, y, white, 0.9)}
        {y < 152 && L(x, y, x, y + 20, white, 0.9)}
        <circle cx={x} cy={y} r={3.2} fill={white} opacity={0.85} />
      </g>))}
      {siCols.map(x => <g key={`sl-${x}`}>{L(x, 98, x, 112, white, 0.9)}</g>)}

      {A(14, 72, 14, 116, accent, 4)}
      {T(230, 48, '非晶 SiO₂ 网络', 12, dielectric, 'start')}
      {T(230, 65, '键角灵活释应力', 12, white, 'start')}
      {T(230, 94, '极薄 SiOₓ 过渡', 12, accent, 'start')}
      {T(230, 120, '规则单晶 Si', 12, metal, 'start')}
      {T(230, 138, '向内推进自生面', 12, white, 'start')}
      {T(230, 156, '悬键少 → 低 D_it', 12, doped, 'start')}
      {T(180, 180, '左箭头示界面随氧化向内推进；红点示偶发悬键', 12, light)}
    </>
  )
}

// 6.1 深挖：Si 与 SiC 热氧化界面对比
function s1DeepDive() {
  const carbonXs = [210, 232, 256, 282, 308, 326]
  return frame(
    '左：Si 氧化仅生成致密 SiO2，界面平整低 D_it；右：SiC 氧化释放 CO/CO2，界面残留碳簇与近界面陷阱致 D_it 偏高',
    '读图：左为 Si 热氧化（无碳副产物，界面平滑）；右为 SiC 热氧化（须经 CO/CO₂ 逸出排碳，未排净者在界面聚成碳簇与近界面陷阱，导致高 D_it）。教学示意非量测。',
    <>
      {T(180, 16, 'Si 与 SiC 热氧化对比：排碳副产物难题', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, 'Si + O₂ → SiO₂', 12, accent)}
      {A(92, 40, 92, 58, metal)}
      {T(100, 52, 'O₂', 12, metal, 'start')}
      {R(22, 62, 140, 42, dielectric, 0.85)}
      {T(92, 87, '致密 SiO₂', 12, dark)}
      {L(22, 104, 162, 104, doped, 2.5)}
      {R(22, 104, 140, 36, si)}
      {T(92, 126, '单晶 Si 衬底', 12, white)}
      {T(92, 158, '无气体副产物', 12, white)}
      {T(92, 176, '界面平整，D_it 极低', 12, doped)}

      {T(268, 34, '2SiC + 3O₂ → 2SiO₂ + 2CO↑', 12, defect)}
      {A(234, 60, 234, 40, defect)}
      {A(302, 60, 302, 40, defect)}
      {T(268, 54, 'CO / CO₂↑', 12, light)}
      {R(198, 62, 140, 42, dielectric, 0.85)}
      {T(268, 87, 'SiO₂', 12, dark)}
      {R(198, 104, 140, 36, gate, 0.55)}
      {carbonXs.map((x, i) => <circle key={x} cx={x} cy={104 + (i % 2 ? -2 : 2)} r={3.5} fill={defect} />)}
      {T(268, 126, 'SiC 衬底', 12, white)}
      {T(268, 158, '界面残留碳簇与陷阱', 12, defect)}
      {T(268, 176, 'D_it 偏高，常需 NO 钝化', 12, light)}
    </>
  )
}

// 6.2 工程：干氧与湿氧扩散机理对比
function s2Engineering() {
  return frame(
    '左：干氧 O2 在完整 Si-O-Si 网络中间隙慢速扩散，成膜致密；右：湿氧 H2O 打断 Si-O-Si 形成 Si-OH 通道，成膜快',
    '读图：左为干氧（O₂ 溶解度低、网络完整，速率慢但致密，用于薄栅氧）；右为湿氧（H₂O 溶解度远高于 O₂ 且打断 Si–O–Si 成 Si–OH，速率快，用于厚场氧）。教学示意非量测。',
    <>
      {T(180, 16, '干氧 (O₂) 与湿氧 (H₂O) 氧化机理对比', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, '干氧 O₂（慢而致密）', 12, accent)}
      <circle cx={86} cy={46} r={3.5} fill={accent} />
      <circle cx={94} cy={46} r={3.5} fill={accent} />
      {A(90, 52, 90, 68, accent)}
      {R(22, 62, 140, 48, dielectric, 0.2)}
      <rect x={22} y={62} width={140} height={48} fill="none" stroke={dielectric} strokeWidth={1.2} />
      {[42, 66, 90, 114, 138].map(x => <g key={`d-${x}`}>
        {L(x, 68, x, 104, dielectric, 1.1)}
        <circle cx={x} cy={86} r={2.2} fill={dielectric} />
      </g>)}
      {L(32, 86, 152, 86, dielectric, 1.1)}
      {R(22, 110, 140, 26, si)}
      {T(92, 127, 'Si 衬底', 12, white)}
      {T(92, 154, 'O₂ 溶解度低，网络完整', 12, white)}
      {T(92, 172, '致密高耐压 → 薄栅氧', 12, accent)}

      {T(268, 34, '湿氧 H₂O（快而疏松）', 12, metal)}
      {A(268, 42, 268, 68, metal)}
      {T(246, 54, 'H₂O', 12, metal, 'end')}
      {R(198, 62, 140, 48, water, 0.28)}
      <rect x={198} y={62} width={140} height={48} fill="none" stroke={metal} strokeWidth={1.2} />
      {L(208, 78, 236, 78, metal, 1.5)}
      {L(300, 78, 328, 78, metal, 1.5)}
      {L(208, 96, 236, 96, metal, 1.5)}
      {L(300, 96, 328, 96, metal, 1.5)}
      {T(268, 90, 'Si–OH 断桥开路', 12, light)}
      {R(198, 110, 140, 26, si)}
      {T(268, 127, 'Si 衬底', 12, white)}
      {T(268, 154, '溶解度高，通道更宽', 12, white)}
      {T(268, 172, '速率快 → 厚场氧/隔离', 12, metal)}
    </>
  )
}

// 6.2 深挖：体积膨胀 2.27× 与耗硅 44% 几何关系
function s2DeepDive() {
  const refY = 96
  return frame(
    '以原始硅表面虚线为基准，生成厚度 t_ox 的 SiO2 向下消耗 0.44 t_ox 的硅、向上膨胀 0.56 t_ox',
    '读图：虚线为氧化前原始 Si 表面；本图取 SiO₂ 与 Si 摩尔体积比 2.27（正文与练习按原书近似取 2.2，耗硅约 45%），长出总厚 t_ox 的氧化层会向下吃掉 0.44 t_ox 的硅、向上抬升 0.56 t_ox。教学示意非量测。',
    <>
      {T(180, 16, '氧化体积膨胀与 44% 耗硅几何关系', 13)}
      {T(70, 38, '氧化前', 12, white)}
      {R(26, refY, 88, 58, si)}
      {R(26, refY, 88, 26, defect, 0.38)}
      {L(26, refY + 26, 114, refY + 26, defect, 1.2, '3 3')}
      {T(70, refY + 17, '待消耗硅', 12, light)}
      {T(70, refY + 46, '未耗 Si', 12, white)}

      {T(140, 88, '热氧化', 12, accent)}
      {A(122, 102, 158, 102, accent, 5)}

      {T(216, 38, '氧化后（总厚 t_ox）', 12, dielectric)}
      {R(168, 62, 96, 60, dielectric)}
      {R(168, 122, 96, 32, si)}
      {L(16, refY, 274, refY, light, 1.5, '4 3')}
      {T(216, 83, '0.56 t_ox', 12, dark)}
      {T(216, 113, '0.44 t_ox', 12, dark)}
      {T(216, 142, '剩余 Si', 12, white)}

      {A(274, refY - 2, 274, 62, dielectric, 4)}
      {T(282, 82, '膨胀 56%', 12, dielectric, 'start')}
      {T(282, 100, '原 Si 面', 12, light, 'start')}
      {A(274, refY + 2, 274, 122, defect, 4)}
      {T(282, 118, '耗硅 44%', 12, defect, 'start')}

      {T(180, 176, 'V_m(SiO₂)/V_m(Si) ≈ 2.27 → 耗硅占比 1/2.27 ≈ 44%', 12, accent)}
    </>
  )
}

// 6.3 工程：Deal-Grove 三通量串联与氧化剂浓度分布
function s3Engineering() {
  const base = 136
  return frame(
    '氧化剂依次经历气相输运 F1、SiO2 层扩散 F2 与 Si/SiO2 界面反应 F3，稳态下三通量相等，浓度自 C_G 降至 C_i',
    '读图：折线示氧化剂浓度剖面 C(x)；氧化剂经气相边界层 F₁、穿过厚度 x_o 的氧化层扩散 F₂、在界面反应消耗 F₃。稳态 F₁=F₂=F₃，薄层由 F₃ 限速，厚层由 F₂ 限速。教学示意非量测。',
    <>
      {T(180, 16, 'Deal-Grove 三通量串联与浓度分布', 13)}
      {R(22, 42, 86, base - 42, water, 0.16)}
      {R(108, 42, 144, base - 42, dielectric, 0.18)}
      {R(252, 42, 86, base - 42, si, 0.55)}
      {L(108, 42, 108, base, dielectric, 1.5)}
      {L(252, 42, 252, base, accent, 1.8)}
      {L(22, base, 338, base, mask, 1.2)}

      {T(65, 36, 'F₁ 气相输运', 12, metal)}
      {T(180, 36, 'F₂ 氧化层扩散', 12, accent)}
      {T(295, 36, 'F₃ 界面反应', 12, defect)}

      <path d={poly([[30, 52], [108, 60]])} fill="none" stroke={metal} strokeWidth={2.2} />
      <path d={poly([[108, 68], [252, 114]])} fill="none" stroke={accent} strokeWidth={2.5} />
      {L(108, 60, 108, 68, light, 1.2, '2 2')}
      {L(252, 114, 252, base, defect, 1.5, '2 2')}
      <circle cx={108} cy={68} r={3.2} fill={accent} />
      <circle cx={252} cy={114} r={3.2} fill={defect} />
      {A(256, 114, 294, 114, defect, 4)}

      {T(34, 68, 'C_G', 12, metal, 'start')}
      {T(114, 66, 'C₀', 12, accent, 'start')}
      {T(246, 110, 'Cᵢ', 12, defect, 'end')}
      {T(196, 76, 'D(C₀−Cᵢ)/x_o', 12, accent)}
      {T(296, 104, 'k_s Cᵢ', 12, defect)}

      {T(65, 154, '气相区', 12, metal)}
      {T(180, 154, 'SiO₂（厚 x_o）', 12, dielectric)}
      {T(295, 154, 'Si 衬底', 12, white)}
      {T(180, 176, '稳态 F₁ = F₂ = F₃：薄层看 F₃，厚层看 F₂', 12, light)}
    </>
  )
}

// 6.3 深挖：Deal-Grove 无量纲双对数生长曲线
function s3DeepDive() {
  // Exact Deal-Grove: v^2 + 2v = u => v = sqrt(1 + u) - 1
  // where u = 4B(t+tau)/A^2, v = x_o/(A/2)
  const xOf = (lu: number) => 58 + (lu + 2) / 4 * 274
  const yOf = (lv: number) => 140 - (lv + 2.4) / 3.6 * 96
  const curvePts: [number, number][] = []
  for (let i = 0; i <= 48; i++) {
    const lu = -2 + i * 4 / 48
    const u = Math.pow(10, lu)
    const v = Math.sqrt(1 + u) - 1
    curvePts.push([xOf(lu), yOf(Math.log10(v))])
  }
  const linPts: [number, number][] = [
    [xOf(-2), yOf(Math.log10(0.01 / 2))],
    [xOf(0.8), yOf(Math.log10(Math.pow(10, 0.8) / 2))],
  ]
  const parPts: [number, number][] = [
    [xOf(-0.6), yOf(-0.3)],
    [xOf(2), yOf(1)],
  ]
  const tx = xOf(0), ty = yOf(Math.log10(Math.SQRT2 - 1))
  return frame(
    '归一化双对数 Deal-Grove 曲线：短时间斜率 1 为反应控速线性区，长时间斜率 1/2 为扩散控速抛物线区',
    '读图：按精确 Deal-Grove 方程 v²+2v=u（u=4B(t+τ)/A²，v=x_o/(A/2)）绘于双对数坐标。左段斜率 1（x∝(t+τ)，反应限速），右段斜率 1/2（x∝√(t+τ)，扩散限速）。教学示意非量测。',
    <>
      {T(180, 16, 'Deal-Grove 曲线：线性区向抛物线区过渡', 13)}
      {L(58, 42, 58, 140, white)}
      {L(58, 140, 334, 140, white)}
      {L(tx, 46, tx, 140, mask, 1, '3 3')}
      <path d={poly(linPts)} fill="none" stroke={metal} strokeWidth={1.4} strokeDasharray="4 3" />
      <path d={poly(parPts)} fill="none" stroke={dielectric} strokeWidth={1.4} strokeDasharray="4 3" />
      <path d={poly(curvePts)} fill="none" stroke={accent} strokeWidth={2.5} />
      <circle cx={tx} cy={ty} r={3.5} fill={light} />

      {T(58, 34, '归一化厚度 x_o/(A/2)', 12, white, 'start')}
      {T(52, yOf(1) + 4, '10¹', 12, white, 'end')}
      {T(52, yOf(0) + 4, '10⁰', 12, white, 'end')}
      {T(52, yOf(-1) + 4, '10⁻¹', 12, white, 'end')}
      {T(52, yOf(-2) + 4, '10⁻²', 12, white, 'end')}

      {T(xOf(-2), 156, '10⁻²', 12)}
      {T(tx, 156, '10⁰', 12, light)}
      {T(xOf(2), 156, '10²', 12)}
      {T(196, 176, '归一化时间 4B(t+τ)/A²（双对数）', 12)}

      {T(154, 132, '斜率 1（x∝(t+τ)）', 12, metal)}
      {T(262, 50, '斜率 1/2（x∝√(t+τ)）', 12, dielectric)}
      {T(tx + 8, ty + 14, '过渡区 u=1', 12, light, 'start')}
    </>
  )
}

// 6.4 工程：晶向 <111> 与 <100> 表面键密度与氧化速率
function s4Engineering() {
  const xOf = (t: number) => 204 + t / 10 * 134
  const dg = (t: number, k: number) => (-1 / k + Math.sqrt(1 / (k * k) + 4 * t)) / 2
  const yOf = (x: number) => 140 - x / 3.2 * 88
  const pts = (k: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 30; i++) {
      const t = i / 3
      out.push([xOf(t), yOf(dg(t, k))])
    }
    return out
  }
  return frame(
    '左：<111> 面硅原子键密度高于 <100>；右：薄层线性区 <111> 氧化更快，厚层抛物线区趋同',
    '读图：左示表面硅原子排布密度，(111) 键密度高故线性区 B/A 更大，但悬键也多；右示同 B 不同 B/A 的生长趋势，厚层均由非晶 SiO₂ 扩散决定而斜率趋同。教学示意非量测。',
    <>
      {T(180, 16, '晶向效应：(111) 与 (100) 键密度及增速', 13)}
      {L(184, 28, 184, 174, mask, 1, '3 3')}

      {T(94, 36, '(100)：键密度较低', 12, accent)}
      {R(22, 62, 144, 20, si)}
      {[40, 76, 112, 148].map(x => <g key={`o100-${x}`}>
        {L(x, 62, x, 50, accent, 1.5)}
        <circle cx={x} cy={62} r={4} fill={white} />
      </g>)}
      {T(94, 98, '悬键少 → MOSFET 首选', 12, doped)}

      {T(94, 118, '(111)：键密度更高', 12, dielectric)}
      {R(22, 142, 144, 20, si)}
      {[34, 58, 82, 106, 130, 154].map(x => <g key={`o111-${x}`}>
        {L(x, 142, x, 130, dielectric, 1.5)}
        <circle cx={x} cy={142} r={4} fill={white} />
      </g>)}
      {T(94, 176, '线性区反应速率更快', 12, dielectric)}

      {T(272, 36, '氧化厚度随时间趋势', 12, white)}
      {L(204, 48, 204, 140, white)}
      {L(204, 140, 342, 140, white)}
      <path d={poly(pts(1.68))} fill="none" stroke={dielectric} strokeWidth={2.2} />
      <path d={poly(pts(1.0))} fill="none" stroke={accent} strokeWidth={2.2} />
      {T(286, 62, '(111)', 12, dielectric)}
      {T(308, 92, '(100)', 12, accent)}
      {T(254, 126, '薄层看 B/A', 12, light)}
      {T(272, 156, '氧化时间 t', 12, white)}
      {T(272, 174, '厚层同由 B 控速', 12, white)}
    </>
  )
}

// 6.4 深挖：高压氧化 HiPOx 与热预算收益
function s4DeepDive() {
  const steps = [
    { y: 36, text: '提高压力 P (10–25 atm)', color: metal },
    { y: 78, text: '亨利定律 C* = H·P 线性增', color: accent },
    { y: 120, text: 'B 与 B/A 同比例加速', color: dielectric },
  ]
  return frame(
    '左：高压通过亨利定律同步放大 B 与 B/A；右：同等氧化层厚度下高压可显著降温，减小热预算与掺杂扩散',
    '读图：左为高压氧化物理链（P 升高线性提高 C*，使线性与抛物线常数同步增大）；右为同膜厚对比，高压低温可显著压缩热预算与 √(Dt) 结深扩散。教学示意非量测。',
    <>
      {T(180, 16, '高压氧化 (HiPOx)：增压提速降热预算', 13)}
      {L(184, 28, 184, 176, mask, 1, '3 3')}

      {steps.map((s, i) => <g key={s.y}>
        <rect x={16} y={s.y} width={156} height={26} rx={4} fill={dark} stroke={s.color} strokeWidth={1.5} />
        {T(94, s.y + 17, s.text, 12, s.color)}
        {i < 2 && A(94, s.y + 26, 94, s.y + 40, light, 4)}
      </g>)}
      {T(94, 168, '线性与扩散区同步提速', 12, light)}

      {T(270, 38, '相同目标厚度对比', 12, white)}
      {T(198, 60, '常压高温 (1 atm)', 12, defect, 'start')}
      {R(198, 66, 134, 20, defect, 0.78)}
      {T(265, 80, '热预算高 · 扩散大', 12, dark)}

      {T(198, 108, '高压低温 (HiPOx)', 12, doped, 'start')}
      {R(198, 114, 56, 20, doped, 0.85)}
      {T(260, 128, '降 T 保膜厚', 12, doped, 'start')}

      {T(270, 156, '抑制掺杂扩散 √(Dt)', 12, accent)}
      {T(270, 174, '减少氧化层错 (OSF)', 12, white)}
    </>
  )
}

// 6.5 工程：LOCOS 鸟嘴与 STI 浅沟槽隔离对比
function s5Engineering() {
  return frame(
    '左：LOCOS 中氧横向钻入氮化硅掩模下方形成鸟嘴侵占有源区；右：STI 刻蚀陡直沟槽并填充氧化层经 CMP 整平，无鸟嘴',
    '读图：左为 LOCOS，氧化剂经垫氧横向扩散顶起 Si₃N₄ 边缘形成鸟嘴，侵占有源区宽度；右为 STI，先刻浅槽再填 SiO₂ 并 CMP 齐平，边界陡直利于微缩。教学示意非量测。',
    <>
      {T(180, 16, '器件隔离对比：LOCOS 鸟嘴 vs STI 浅沟槽', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, 'LOCOS：横向钻氧生鸟嘴', 12, defect)}
      {R(16, 106, 150, 42, si)}
      <path d="M16 100 L64 100 Q86 98 104 78 L166 78 L166 120 L102 120 Q84 114 64 106 L16 106 Z" fill={dielectric} />
      <path d="M16 86 L62 86 Q76 86 90 76 L90 90 Q76 98 62 100 L16 100 Z" fill={gate} />
      {T(42, 97, 'Si₃N₄', 12, white)}
      {T(52, 132, '有源区 Si', 12, white)}
      {T(134, 103, '场氧', 12, dark)}
      {A(102, 56, 86, 94, defect, 4)}
      {T(106, 54, '鸟嘴侵占', 12, defect)}
      {T(92, 168, '横向占用大，限制微缩', 12, light)}

      {T(268, 34, 'STI：刻槽填氧 + CMP', 12, accent)}
      {R(194, 86, 150, 62, si)}
      <path d="M242 86 L296 86 L288 134 L250 134 Z" fill={dielectric} />
      {L(194, 86, 344, 86, accent, 1.5, '4 3')}
      {T(268, 74, 'CMP 平坦表面', 12, accent)}
      {T(218, 114, '有源', 12, white)}
      {T(320, 114, '有源', 12, white)}
      {T(269, 114, 'SiO₂', 12, dark)}
      {T(268, 168, '无鸟嘴、边界陡、密度高', 12, doped)}
    </>
  )
}

// 6.5 深挖：转角应力减薄与晶圆弓形翘曲
function s5DeepDive() {
  return frame(
    '左：氧化体积膨胀在硅转角处产生高应力，抑制反应并导致局部氧化层减薄；右：单面压应力氧化层使晶圆向氧化面凸起翘曲',
    '读图：左为沟槽转角局部放大，2.27× 膨胀在尖角积聚高应力，使角部氧化层变薄；右为晶圆尺度，正面 SiO₂ 受压应力、硅衬底受拉，产生凸翘曲 δ（由 Stoney 关系定量）。教学示意非量测。',
    <>
      {T(180, 16, '体积膨胀应力：转角减薄与晶圆翘曲', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, '转角：高应力致局部减薄', 12, defect)}
      <path d="M22 64 L96 64 Q108 64 112 80 L118 110 Q118 118 130 118 L160 118 L160 132 L106 132 L106 84 L22 84 Z" fill={dielectric} />
      <path d="M22 84 L106 84 L106 132 L160 132 L160 150 L22 150 Z" fill={si} />
      {T(56, 122, 'Si 凸台', 12, white)}
      {T(56, 78, 'SiO₂', 12, dark)}
      {A(124, 56, 107, 74, defect, 4)}
      {T(142, 56, '减薄', 12, defect)}
      {T(138, 102, '压应力', 12, light)}
      {T(92, 168, '高温黏滞流动可圆化释压', 12, white)}

      {T(268, 34, '晶圆级：单面氧化凸翘', 12, accent)}
      <path d="M198 106 Q268 70 338 106" fill="none" stroke={dielectric} strokeWidth={6} />
      <path d="M198 114 Q268 78 338 114" fill="none" stroke={si} strokeWidth={10} />
      {L(198, 118, 338, 118, mask, 1, '3 3')}
      {A(248, 78, 224, 88, dielectric, 4)}
      {A(288, 78, 312, 88, dielectric, 4)}
      {A(268, 118, 268, 96, light, 4)}
      {T(268, 64, 'SiO₂ 受压 (欲膨胀)', 12, dielectric)}
      {T(268, 134, 'Si 衬底受拉 · 翘曲 δ', 12, metal)}
      {T(268, 168, '热失配叠加，由 Stoney 估算', 12, white)}
    </>
  )
}

// 6.6 工程：Deal 四类电荷的位置与极性
function s6Engineering() {
  return frame(
    '从栅极到硅衬底横截面：体相内分布可动离子 Q_m(+) 与体陷阱 Q_ot(±)，距界面 2 nm 内为固定正电荷 Q_f(+)，界面处为界面态 Q_it(±)',
    '读图：横截面自左至右为栅极、SiO₂ 与 Si。Q_m 与 Q_ot 在氧化层体相，Q_f 紧贴 Si 界面呈正电，Q_it 位于界面处可随表面势充放电。教学示意非量测。',
    <>
      {T(180, 16, 'Si/SiO₂ 体系四类电荷的物理位置', 13)}
      {R(18, 52, 52, 84, gate, 0.78)}
      {R(70, 52, 174, 84, dielectric, 0.18)}
      {R(244, 52, 22, 84, accent, 0.22)}
      {R(266, 52, 76, 84, si)}
      <rect x={70} y={52} width={196} height={84} fill="none" stroke={dielectric} strokeWidth={1.2} />
      {L(244, 52, 244, 136, light, 1, '3 3')}
      {L(266, 52, 266, 136, white, 2)}

      {T(44, 98, '栅极', 12, white)}
      {T(304, 98, 'Si 衬底', 12, white)}

      {/* Q_m */}
      {[96, 126].map(x => <g key={`qm-${x}`}>
        <circle cx={x} cy={74} r={6} fill={defect} />
        {T(x, 78, '+', 12, dark)}
      </g>)}
      {A(104, 74, 118, 74, defect, 3.5)}
      {T(112, 42, 'Q_m 可动离子 (+)', 12, defect)}

      {/* Q_ot */}
      {[{ x: 162, s: '+' }, { x: 196, s: '−' }].map(q => <g key={`qot-${q.x}`}>
        <rect x={q.x - 6} y={104} width={12} height={12} fill={metal} />
        {T(q.x, 114, q.s, 12, dark)}
      </g>)}
      {T(172, 154, 'Q_ot 体陷阱 (±)', 12, metal)}

      {/* Q_f */}
      {[70, 94, 118].map(y => <g key={`qf-${y}`}>
        <circle cx={255} cy={y} r={5.5} fill={light} />
        {T(255, y + 4, '+', 12, dark)}
      </g>)}
      {T(256, 42, 'Q_f 固定正电 (+)', 12, light)}

      {/* Q_it */}
      {[82, 106].map((y, i) => <g key={`qit-${y}`}>
        <polygon points={`266,${y - 6} 272,${y} 266,${y + 6} 260,${y}`} fill={accent} />
        {T(282, y + 4, i === 0 ? '+' : '−', 12, accent)}
      </g>)}
      {T(292, 154, 'Q_it 界面态 (±)', 12, accent)}

      {T(180, 176, 'Q_f 紧贴界面不可动；Q_m 在热偏压下漂移', 12, white)}
    </>
  )
}

// 6.6 深挖：电荷位置权重与高频 C-V 平带偏移
function s6DeepDive() {
  const cv = (vg: number, shift: number, slope: number) => 0.28 + 0.68 / (1 + Math.exp((vg - shift) * slope))
  const xOf = (vg: number) => 202 + (vg + 3) / 6 * 136
  const yOf = (c: number) => 138 - c * 86
  const makeCurve = (shift: number, slope: number): [number, number][] => {
    const out: [number, number][] = []
    for (let i = 0; i <= 36; i++) {
      const vg = -3 + i * 6 / 36
      out.push([xOf(vg), yOf(cv(vg, shift, slope))])
    }
    return out
  }
  return frame(
    '左：氧化层电荷对平带电压偏移的权重随距栅极距离 x/t_ox 线性增大；右：正电荷使高频 C-V 曲线左移，界面态 Q_it 使斜率展宽',
    '读图：左示权重 w(x)=x/t_ox，电荷越靠近 Si 界面对 ΔV_FB 影响越大（栅极处为 0，界面处为 1）；右示高频 C–V 曲线，正电荷导致 ΔV_FB<0 左移，Q_it 拖缓过渡斜率。教学示意非量测。',
    <>
      {T(180, 16, '电荷位置权重与高频 C–V 平带偏移', 13)}
      {L(176, 28, 176, 176, mask, 1, '3 3')}

      {T(92, 34, '权重 w(x) = x / t_ox', 12, accent)}
      {L(28, 48, 28, 138, white)}
      {L(28, 138, 158, 138, white)}
      <polygon points="28,138 152,138 152,56" fill={accent} opacity={0.2} />
      {L(28, 138, 152, 56, accent, 2.2)}
      <circle cx={28} cy={138} r={3.2} fill={mask} />
      <circle cx={152} cy={56} r={3.5} fill={accent} />
      {T(18, 60, '1', 12, white, 'end')}
      {T(18, 141, '0', 12, white, 'end')}
      {T(34, 154, '栅极 0', 12, white, 'start')}
      {T(154, 154, '界面 t_ox', 12, accent, 'end')}
      {T(92, 174, '越近 Si 界面，杠杆越大', 12, light)}

      {T(268, 34, '高频 C–V（正电左移）', 12, white)}
      {L(202, 48, 202, 138, white)}
      {L(202, 138, 342, 138, white)}
      <path d={poly(makeCurve(0.6, 2.6))} fill="none" stroke={white} strokeWidth={1.8} strokeDasharray="4 3" />
      <path d={poly(makeCurve(-0.9, 2.6))} fill="none" stroke={accent} strokeWidth={2.2} />
      <path d={poly(makeCurve(-0.9, 1.0))} fill="none" stroke={defect} strokeWidth={1.8} />
      {A(xOf(0.5), yOf(0.62), xOf(-0.8), yOf(0.62), light, 4)}
      {T(xOf(-0.15), yOf(0.62) - 8, 'ΔV_FB', 12, light)}
      {T(208, 49, 'C_ox', 12, white, 'start')}
      {T(272, 154, '栅压 V_G', 12, white)}
      {T(196, 174, '虚:理想', 12, white, 'start')}
      {T(252, 174, '青:+Q_f', 12, accent, 'start')}
      {T(306, 174, '红:Q_it', 12, defect, 'start')}
    </>
  )
}

// 6.7 工程：直接隧穿与 Fowler-Nordheim 隧穿能带图
function s7Engineering() {
  return frame(
    '左：超薄栅氧中电子直接穿透整个梯形势垒（直接隧穿）；右：高电场厚氧势垒剧烈倾斜，电子仅穿透顶部三角形势垒（FN 隧穿）',
    '读图：左为直接隧穿（超薄 SiO₂，电子穿透全厚梯形势垒，漏电随厚度减薄指数激增）；右为 Fowler–Nordheim 隧穿（高电场拉斜导带，电子仅穿顶部三角区）。教学示意非量测。',
    <>
      {T(180, 16, '栅氧漏电机制：直接隧穿 vs FN 隧穿', 13)}
      {L(180, 28, 180, 178, mask, 1, '3 3')}

      {T(92, 34, '超薄栅氧：直接隧穿', 12, defect)}
      {R(20, 90, 44, 46, metal, 0.35)}
      {L(20, 90, 64, 90, metal, 1.8)}
      <polygon points="64,52 94,64 94,136 64,136" fill={dielectric} opacity={0.28} stroke={dielectric} strokeWidth={1.2} />
      {L(64, 52, 94, 64, dielectric, 2.2)}
      {L(94, 102, 162, 102, white, 1.6)}
      {L(94, 132, 162, 132, mask, 1.2)}
      {A(46, 90, 126, 90, defect, 4.5)}
      {T(138, 94, 'e⁻', 12, defect)}
      {T(42, 150, '栅极', 12, metal)}
      {T(79, 150, '薄氧', 12, dielectric)}
      {T(128, 150, 'Si', 12, white)}
      {T(92, 172, '穿透全厚度梯形势垒', 12, light)}

      {T(268, 34, '高电场厚氧：FN 隧穿', 12, accent)}
      {R(196, 82, 38, 54, metal, 0.35)}
      {L(196, 82, 234, 82, metal, 1.8)}
      <polygon points="234,48 298,116 298,136 234,136" fill={dielectric} opacity={0.28} stroke={dielectric} strokeWidth={1.2} />
      <polygon points="234,48 266,82 234,82" fill={accent} opacity={0.18} />
      {L(234, 48, 298, 116, dielectric, 2.2)}
      {L(298, 116, 344, 116, white, 1.6)}
      {L(298, 136, 344, 136, mask, 1.2)}
      {A(220, 82, 265, 82, accent, 4)}
      {A(268, 82, 298, 114, accent, 4)}
      {T(316, 111, 'e⁻', 12, accent)}
      {T(215, 150, '栅极', 12, metal)}
      {T(266, 150, '厚氧', 12, dielectric)}
      {T(320, 150, 'Si', 12, white)}
      {T(268, 172, '仅穿透顶部三角形势垒', 12, accent)}
    </>
  )
}

// 6.7 深挖：EOT 等效氧化层厚度与 High-k 抑漏原理
function s7DeepDive() {
  return frame(
    '左：k 约 3.9 的超薄 SiO2 物理极薄导致严重直接隧穿；右：k 约 20 的 High-k 在相同电容即相同 EOT 下物理加厚约 5 倍，显著抑制隧穿漏电',
    '读图：两结构底部 Si 沟道齐平且单位面积栅电容相同（同 EOT）。由 EOT = t_phys × (k_SiO₂/k_hk)，引入 High-k 可在保持高栅控电容的同时显著加厚物理势垒、指数级压低漏电。教学示意非量测。',
    <>
      {T(180, 16, '等效氧化层厚度 (EOT) 与 High-k 抑漏', 13)}
      {L(180, 28, 180, 146, mask, 1, '3 3')}

      {T(92, 34, 'SiO₂ (k ≈ 3.9)', 12, dielectric)}
      {T(92, 74, '物理极薄 → 漏电大', 12, defect)}
      {R(34, 88, 116, 18, gate, 0.85)}
      {T(92, 101, '多晶硅栅', 12, white)}
      {R(34, 106, 116, 10, dielectric)}
      {R(34, 116, 116, 24, si)}
      {T(92, 132, 'Si 沟道', 12, white)}
      {[60, 92, 124].map(x => <g key={`lk-${x}`}>{A(x, 100, x, 122, defect, 3.5)}</g>)}

      {T(268, 34, 'High-k (如 HfO₂, k ≈ 20)', 12, accent)}
      {R(210, 48, 116, 18, metal, 0.9)}
      {T(268, 61, '金属栅', 12, dark)}
      {R(210, 66, 116, 50, accent, 0.28)}
      <rect x={210} y={66} width={116} height={50} fill="none" stroke={accent} strokeWidth={1.4} />
      {T(268, 88, '物理厚 ≈ 5×', 12, white)}
      {T(268, 105, '隧穿被有效阻断', 12, doped)}
      {R(210, 116, 116, 24, si)}
      {T(268, 132, 'Si 沟道', 12, white)}

      {T(180, 160, 'EOT = t_phys × (k_SiO₂ / k_hk)', 12, accent)}
      {T(180, 178, '相同电容 (同 EOT) 下物理加厚，漏电指数下降', 12, light)}
    </>
  )
}

export default function Inline06({ id, kind }: { id: string; kind: 'engineering' | 'deepDive' }) {
  const figures: Record<string, Record<'engineering' | 'deepDive', () => ReactNode>> = {
    'ch06-s1': { engineering: s1Engineering, deepDive: s1DeepDive },
    'ch06-s2': { engineering: s2Engineering, deepDive: s2DeepDive },
    'ch06-s3': { engineering: s3Engineering, deepDive: s3DeepDive },
    'ch06-s4': { engineering: s4Engineering, deepDive: s4DeepDive },
    'ch06-s5': { engineering: s5Engineering, deepDive: s5DeepDive },
    'ch06-s6': { engineering: s6Engineering, deepDive: s6DeepDive },
    'ch06-s7': { engineering: s7Engineering, deepDive: s7DeepDive },
  }
  return figures[id]?.[kind]?.() ?? null
}
