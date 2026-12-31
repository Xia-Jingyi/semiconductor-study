import { materials } from './materials'

const { si, dielectric, metal, gate, doped, plug, accent, white, dark, defect, light, mask } = materials

const rect = (x: number, y: number, w: number, h: number, fill: string) => (
  <rect x={x} y={y} width={w} height={h} fill={fill} />
)

const lessonText = (x: number, y: number, value: string, fill: string = white, size: number = 12) => (
  <text x={x} y={y} fill={fill} textAnchor="middle" fontSize={size}>
    {value}
  </text>
)

const path = (d: string, stroke: string = white, dash?: string, width: number = 2) => (
  <path d={d} stroke={stroke} strokeWidth={width} strokeDasharray={dash} fill="none" />
)

const arrowDown = (x: number, y1: number, y2: number, stroke: string = accent) => (
  <path
    key={`ad-${x}-${y1}-${y2}`}
    d={`M${x} ${y1} V${y2} l-4 -6 M${x} ${y2} l4 -6`}
    stroke={stroke}
    strokeWidth="2"
    fill="none"
  />
)

export const pilotScenes: Record<
  string,
  {
    title: string
    stages: { label: string; note: string }[]
    question: string
    answer: string
  }
> = {
  'ch09-s1': {
    title: '刻蚀剖面：各向同性、定向与晶向湿蚀',
    stages: [
      { label: '各向同性湿蚀', note: '横向与纵向速率相等，掩模下方产生约等于深度 d 的圆弧下钻。' },
      { label: '定向各向异性', note: '垂直离子轰击主导纵向刻蚀，理想示意下侧壁垂直、关键尺寸保真。' },
      { label: '晶向选择湿蚀', note: 'KOH 对 (100) 快、(111) 极慢，沿 (111) 面刻出 54.7° 固定倾角。' },
    ],
    question: '相同刻蚀深度 d 下，为什么各向同性湿蚀难以用于密排细线条图形转移？',
    answer: '因为横向与纵向速率相等（R_L = R_V），掩模两侧各产生约等于深度 d 的下钻，容易掏空相邻细线或导致掩模剥落。',
  },
  'ch09-s2': {
    title: '等离子体鞘层加速与气压碰撞散射',
    stages: [
      { label: '鞘层电场建立', note: '射频电极形成负直流自偏压 −V_dc，在鞘层内建立垂直向下的强电场。' },
      { label: '低压无碰撞', note: '低压下自由程 λ_i ≫ d_s，离子直穿鞘层、入射更趋垂直，侧壁易保持垂直但非必然。' },
      { label: '高压碰撞散射', note: '气压升高使 λ_i < d_s，鞘层内多次碰撞增大入射角展宽，增加侧壁鼓肚风险。' },
    ],
    question: '提高腔室气压为什么会同时降低离子垂直轰击能量并削弱各向异性？',
    answer: '气压升高缩短离子平均自由程 λ_i，使离子穿过鞘层时与中性分子发生碰撞，既损失动能又产生横向偏转角。',
  },
  'ch09-s3': {
    title: 'Bosch 循环刻蚀：钝化、底部打开与扇贝侧壁',
    stages: [
      { label: 'SF₆ 刻蚀', note: '氟自由基对暴露硅进行短时各向同性刻蚀，挖出浅弧坑。' },
      { label: 'C₄F₈ 钝化', note: '切换气体在掩模、侧壁与槽底共形沉积氟碳聚合物保护膜。' },
      { label: '底部打开', note: '定向离子轰击清除槽底钝化膜，同时保留侧壁保护层以继续向下刻蚀。' },
      { label: '扇贝侧壁', note: '多轮“钝化—刻蚀”循环推进，形成高深宽比深槽与周期性扇贝纹。' },
    ],
    question: 'Bosch 工艺侧壁出现周期性扇贝纹的根本原因是什么？缩短单步周期有何权衡？',
    answer: '每轮刻蚀步都包含短时各向同性横向微刻蚀，多轮叠加形成扇贝弧；缩短单步周期可减小粗糙度，但常以牺牲整体刻蚀速率为代价。',
  },
  'ch09-s5': {
    title: '原子层刻蚀（ALE）：吸附饱和与低能移除',
    stages: [
      { label: '化学吸附改性', note: '反应气体（如 Cl₂）吸附到最表层硅原子上，削弱表层化学键。' },
      { label: '自限制饱和', note: '表层位点趋于饱和后反应变慢，再经主动吹扫移除残余气体，力求约 1 个原子层改性。' },
      { label: '低能离子移除', note: 'Ar⁺ 能量卡在双阈值窗口内，仅剥离改性层并在未改性体硅处自动停止。' },
    ],
    question: '如果移除步骤中 Ar⁺ 能量超过体硅溅射阈值，ALE 会失去什么核心优势？',
    answer: '会失去自限制特性：改性单层剥离后离子将继续物理溅射下方体硅，导致刻蚀深度不可控并引入晶格损伤。',
  },
  'ch11-s1': {
    title: '互连线的分布 RC 网络与长线延迟',
    stages: [
      { label: '短线 RC 响应', note: '短互连电阻 R₀ 与电容 C₀ 均较小，阶跃信号到达末端上升快。' },
      { label: '长线分布 RC', note: '长线等效为多段分布 r、c 梯形网络，R 与 C 均正比于 L，延迟按 L² 恶化。' },
      { label: '插入中继器', note: '用缓冲器切分为 k 段；仅当段数随 L 成比例增加且段长不变时，延迟才近随 L 线性增长，固定段数仍为平方律。' },
    ],
    question: '在截面不变的前提下将长互连线长度加倍，不加中继器时本征 RC 延迟约变为原来的几倍？',
    answer: '约 4 倍。因为总电阻 R 和总电容 C 均随长度 L 线性加倍，分布 RC 延迟 τ ≈ ½rcL² 正比于 L²。',
  },
  'ch11-s3': {
    title: '铜双大马士革工艺（Via-First）流程',
    stages: [
      { label: '通孔刻蚀', note: '先在层间介质（IMD）中刻出深通孔 Via，停在下层金属顶部的刻蚀停止层。' },
      { label: '沟槽开槽', note: '二次光刻刻蚀上层沟槽 Trench，并打开通孔底部停止层以暴露 M1。' },
      { label: '阻挡层与填铜', note: '共形沉积 TaN/Ta 阻挡层与种子层后，用电镀一次填满通孔与沟槽。' },
      { label: 'CMP 平坦化', note: '化学机械抛光去除表面过镀铜与阻挡层，形成平整的 M2 与通孔（M2 与 Via 相连）。' },
    ],
    question: '铜双大马士革工艺为什么必须在电镀填铜前沉积 TaN/Ta 阻挡层？',
    answer: '铜在硅和氧化硅介质中扩散极快，会引发介质漏电与器件退化；阻挡层同时阻隔铜扩散并提升铜与介质的黏附力。',
  },
  'ch11-s7': {
    title: '先进异构封装：2D、2.5D 与 3D（含 TSV）',
    stages: [
      { label: '2D 有机基板', note: '芯粒并排焊在有机基板上，靠基板内长走线互联，线距粗、带宽受限。' },
      { label: '2.5D 硅中介层', note: '芯粒经微凸点落在硅中介层上高密横向互联，再由 TSV 贯通到底部基板。' },
      { label: '3D 垂直堆叠', note: '芯粒直接纵向堆叠，靠穿硅通孔（TSV）垂直直连，互连路径短、密度高（需配合键合）。' },
    ],
    question: '相比传统 2D 封装，2.5D 与 3D 封装中 TSV（硅通孔）的核心作用是什么？',
    answer: 'TSV 在硅中介层或有源芯粒内部建立垂直导电通道，显著缩短纵向信号与供电路径并大幅提升互连密度。',
  },
}

const resistor = (x: number, y: number, w: number, stroke: string = white) => {
  const s = w / 6
  const d = `M${x} ${y} l${s * 0.5} -5 l${s} 10 l${s} -10 l${s} 10 l${s} -10 l${s} 10 l${s * 0.5} -5`
  return path(d, stroke)
}

const capGnd = (x: number, y: number, stroke: string = white) => (
  <g key={`cg-${x}-${y}`}>
    {path(`M${x} ${y} V${y + 14}`, stroke)}
    {path(`M${x - 7} ${y + 14} H${x + 7} M${x - 7} ${y + 20} H${x + 7}`, stroke)}
    {path(`M${x} ${y + 20} V${y + 32} M${x - 7} ${y + 32} H${x + 7} M${x - 4} ${y + 36} H${x + 4}`, stroke)}
  </g>
)

export function PilotDiagram({ id, step, caption, quiz }: { quiz?: boolean; id: string; step: number; caption: string }) {
  const txt = quiz && id === 'ch09-s1' ? () => null : lessonText
  const svg = { display: 'block', width: '100%', height: 'auto', background: dark, borderRadius: 8 }
  let drawing

  switch (id) {
    case 'ch09-s1': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0 ? '各向同性湿蚀：R_L = R_V' : s === 1 ? '定向干法刻蚀：R_V ≫ R_L' : '晶向湿蚀（KOH）：R(100) ≫ R(111)',
            white,
            13,
          )}
          {rect(28, 56, 304, 104, si)}
          {rect(28, 42, 102, 14, mask)}
          {rect(230, 42, 102, 14, mask)}
          {txt(79, 53, '掩模', dark)}
          {txt(281, 53, '掩模', dark)}
          {s === 0 && (
            <>
              <path d="M68 56 A62 62 0 0 0 130 118 H230 A62 62 0 0 0 292 56 Z" fill={dark} />
              {path('M130 56 V118', white, '4 3', 1.5)}
              {path('M230 56 V118', white, '4 3', 1.5)}
              {path('M70 72 H128', defect, undefined, 2)}
              {txt(180, 92, '横向 = 纵向', white)}
              {txt(100, 146, '下钻 u ≈ d', defect)}
              {txt(272, 146, 'Si 衬底', white)}
            </>
          )}
          {s === 1 && (
            <>
              {[155, 180, 205].map((x) => arrowDown(x, 26, 50, accent))}
              {rect(130, 56, 100, 62, dark)}
              {txt(180, 92, '理想示意：侧壁垂直', accent)}
              {txt(180, 146, 'u ≈ 0，关键尺寸保真', white)}
            </>
          )}
          {s === 2 && (
            <>
              <path d="M130 56 L174 118 H186 L230 56 Z" fill={dark} />
              {path('M130 56 L174 118', accent, undefined, 2.5)}
              {path('M230 56 L186 118', accent, undefined, 2.5)}
              {txt(96, 98, '54.7°', accent)}
              {txt(272, 98, '(111) 慢面', accent)}
              {txt(180, 146, 'Si (100) 衬底', white)}
            </>
          )}
          {path('M28 118 H332', white, '4 4', 1.2)}
          {txt(44, 113, '深度 d', white)}
          {txt(
            180,
            180,
            s === 0
              ? '相同刻蚀深度 d 下，掩模两侧被明显掏空'
              : s === 1
                ? '离子定向轰击抑制横向刻蚀，转移图形精准'
                : '(111) 面刻蚀较慢，侧壁倾角约 54.7°',
            white,
          )}
        </>
      )
      break
    }

    case 'ch09-s2': {
      const s = Math.max(0, Math.min(step, 2))
      const neutrals =
        s === 1
          ? [
              [105, 84],
              [238, 106],
              [124, 112],
            ]
          : [
              [96, 76],
              [124, 96],
              [158, 82],
              [176, 102],
              [194, 78],
              [216, 108],
              [142, 114],
              [232, 86],
              [184, 116],
              [110, 116],
            ]
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0 ? '射频偏压建立鞘层垂直电场' : s === 1 ? '低压：自由程 λ_i ≫ 鞘层厚度 d_s' : '高压：自由程 λ_i < 鞘层厚度 d_s',
            white,
            13,
          )}
          {rect(24, 28, 312, 34, '#2b3e63')}
          {txt(180, 49, '等离子体主体（准中性）', white)}
          {path('M24 62 H336', accent, '5 3', 1.5)}
          {txt(56, 98, '鞘层 d_s', white)}
          {rect(24, 126, 312, 30, si)}
          {rect(24, 156, 312, 6, metal)}
          {s === 0 && (
            <>
              {[126, 180, 234].map((x) => arrowDown(x, 70, 118, accent))}
              {txt(290, 98, '强电场 E ↓', accent)}
              {txt(180, 145, '晶圆（负自偏压 −V_dc）', white)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(152, 126, 56, 26, dark)}
              {neutrals.map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill={plug} />
              ))}
              {[164, 180, 196].map((x) => arrowDown(x, 66, 148, accent))}
              {txt(288, 88, '无碰撞直穿', accent)}
              {txt(288, 108, '垂直入射', white)}
              {txt(86, 145, '硅片', white)}
              {txt(274, 145, '趋于垂直', accent)}
            </>
          )}
          {s === 2 && (
            <>
              <path d="M152 126 Q142 139 152 152 H208 Q218 139 208 126 Z" fill={dark} />
              {neutrals.map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill={plug} />
              ))}
              {path('M162 66 L158 82 L172 104 L148 138', defect, undefined, 2)}
              {path('M182 66 L176 102 L192 118 L210 138', defect, undefined, 2)}
              {path('M198 66 L194 78 L214 108 L194 148', defect, undefined, 2)}
              {txt(288, 88, '鞘层内散射', defect)}
              {txt(288, 108, '角展宽 Δθ↑', defect)}
              {txt(86, 145, '硅片', white)}
              {txt(274, 145, '鼓肚风险↑', defect)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '鞘层电势降把正离子垂直拉向晶圆表面'
              : s === 1
                ? '低气压保持高能量与高方向性，利于精细图形刻蚀'
                : '高气压增加碰撞散射，降低垂直能量并削弱各向异性',
            white,
          )}
        </>
      )
      break
    }

    case 'ch09-s3': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① SF₆ 刻蚀：氟自由基各向同性浅刻'
              : s === 1
                ? '② C₄F₈ 钝化：全表面共形沉积保护膜'
                : s === 2
                  ? '③ 底部打开：离子定向轰击击穿槽底'
                  : '④ 多轮循环：高深宽比与扇贝侧壁',
            white,
            13,
          )}
          {rect(28, 56, 304, 106, si)}
          {rect(28, 40, 100, 16, mask)}
          {rect(232, 40, 100, 16, mask)}
          {txt(78, 52, '掩模', dark)}
          {txt(282, 52, '掩模', dark)}
          {s === 0 && (
            <>
              <path d="M122 56 Q122 86 150 86 H210 Q238 86 238 56 Z" fill={dark} />
              {[152, 180, 208].map((x) => (
                <circle key={x} cx={x} cy={68} r="3" fill={accent} />
              ))}
              {txt(180, 35, 'SF₆ 自由基', accent)}
              {txt(180, 118, '各向同性浅弧坑', white)}
            </>
          )}
          {s === 1 && (
            <>
              <path d="M122 56 Q122 86 150 86 H210 Q238 86 238 56 Z" fill={dark} />
              {path('M28 40 H128 V56 Q122 86 150 86 H210 Q238 86 238 56 V40 H332', accent, undefined, 3.5)}
              {txt(180, 35, 'C₄F₈ 氟碳钝化', accent)}
              {txt(180, 118, '侧壁与槽底均覆盖保护膜', accent)}
            </>
          )}
          {s === 2 && (
            <>
              <path
                d="M122 56 Q122 86 144 86 Q144 108 164 108 H196 Q216 108 216 86 Q238 86 238 56 Z"
                fill={dark}
              />
              {path('M128 56 Q122 86 144 86', accent, undefined, 3.5)}
              {path('M232 56 Q238 86 216 86', accent, undefined, 3.5)}
              {[162, 180, 198].map((x) => arrowDown(x, 28, 78, light))}
              {txt(180, 134, '槽底钝化已打开，侧壁受保护', light)}
            </>
          )}
          {s === 3 && (
            <>
              <path
                d="M128 56 Q116 68 128 80 Q116 92 128 104 Q116 116 128 128 Q116 140 128 152 H232 Q244 140 232 128 Q244 116 232 104 Q244 92 232 80 Q244 68 232 56 Z"
                fill={dark}
              />
              {path('M96 104 H118 l-5 -4 M118 104 l-5 4', defect, undefined, 2)}
              {txt(64, 108, '扇贝纹', defect)}
              {txt(288, 108, '高深宽比', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '纯化学刻蚀速率快，但会向掩模下方轻微横向扩展'
              : s === 1
                ? '聚合物保护膜暂缓侧壁被后续氟自由基横向掏蚀'
                : s === 2
                  ? '垂直离子优先溅射槽底，实现纵向推进'
                  : '交替循环切出深硅槽，侧壁残留周期性扇贝弧',
            white,
          )}
        </>
      )
      break
    }

    case 'ch09-s5': {
      const s = Math.max(0, Math.min(step, 2))
      const xs = [64, 97, 130, 163, 196, 229, 262, 295]
      const partialSet = new Set([64, 97, 163, 229, 262])
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '半周期 A：Cl₂ 吸附弱化最表层硅键'
              : s === 1
                ? '表面改性饱和后吹扫'
                : '半周期 B：低能 Ar⁺ 选择性移除改性层',
            white,
            13,
          )}
          {[120, 146].map((y) =>
            xs.map((x) => (
              <circle key={`b-${x}-${y}`} cx={x} cy={y} r="9" fill={si} stroke={white} strokeWidth="1.5" />
            )),
          )}
          {s === 0 && (
            <>
              {xs.map((x) => {
                const mod = partialSet.has(x)
                return (
                  <g key={`t0-${x}`}>
                    <circle cx={x} cy={94} r="9" fill={mod ? doped : si} stroke={white} strokeWidth="1.5" />
                    {mod && <circle cx={x} cy={80} r="4" fill={accent} />}
                  </g>
                )
              })}
              {[130, 196, 295].map((x) => arrowDown(x, 44, 74, accent))}
              {txt(180, 38, 'Cl₂ 反应气体持续吸附', accent)}
            </>
          )}
          {s === 1 && (
            <>
              {xs.map((x) => (
                <g key={`t1-${x}`}>
                  <circle cx={x} cy={94} r="9" fill={doped} stroke={white} strokeWidth="1.5" />
                  <circle cx={x} cy={80} r="4" fill={accent} />
                </g>
              ))}
              {path('M244 46 Q264 68 286 44 l-7 1 M286 44 l-2 7', defect, undefined, 2)}
              {txt(144, 54, '表层位点趋饱和 → 反应减慢', accent)}
            </>
          )}
          {s === 2 && (
            <>
              {[97, 180, 262].map((x) => arrowDown(x, 48, 86, light))}
              {[134, 224].map((x) => (
                <g key={`des-${x}`} opacity="0.75">
                  <circle cx={x} cy={66} r="7" fill={doped} stroke={white} strokeWidth="1" />
                  <circle cx={x} cy={55} r="3.5" fill={accent} />
                  {path(`M${x} 90 V75`, accent, '3 2', 1.5)}
                </g>
              ))}
              {txt(180, 38, 'E_改性 < E_Ar⁺ < E_体硅', light)}
              {txt(180, 104, '未改性体硅结合能高，刻蚀自动停止', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '绿球为氯化改性硅，键能降低更易被后续剥离'
              : s === 1
              ? '过量气体由主动吹扫带走，剂量波动对厚度影响较小'
              : '移除改性层，实际去除量依工艺而定',
            white,
          )}
        </>
      )
      break
    }

    case 'ch11-s1': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '短互连线：单段集总 RC 响应快'
              : s === 1
                ? '长互连线：分布 RC 导致延迟 ∝ L²'
                : '插入中继器：段数随 L 增且段长不变才近 ∝ L',
            white,
            13,
          )}
          {/* 右侧波形对比区 */}
          {path('M244 42 V98 H334', white, undefined, 1.5)}
          {path('M244 98 H254 V50 H332', white, '3 2', 1.5)}
          {s === 0 && path('M254 98 Q264 52 332 50', accent, undefined, 2.5)}
          {s === 1 && path('M254 98 Q298 92 332 58', defect, undefined, 2.5)}
          {s === 2 && (
            <>
              {path('M254 98 Q298 92 332 58', defect, '4 3', 1.8)}
              {path('M254 98 Q268 56 332 50', accent, undefined, 2.5)}
            </>
          )}
          {txt(290, 114, 'V_out 响应', white)}

          {/* 左侧电路与下方线长示意 */}
          {s === 0 && (
            <>
              {txt(38, 66, 'V_in', white)}
              {path('M56 62 H82', white)}
              {resistor(82, 62, 52, accent)}
              {path('M134 62 H186', white)}
              {capGnd(160, 62, metal)}
              {txt(108, 48, 'R₀', accent)}
              {txt(180, 86, 'C₀', metal)}
              {txt(206, 66, 'V_out', white)}
              {rect(130, 134, 100, 10, metal)}
              {txt(180, 160, '短线 L₀ → τ ≈ R₀C₀', accent)}
            </>
          )}
          {s === 1 && (
            <>
              {txt(32, 66, 'V_in', white)}
              {path('M48 62 H58', white)}
              {resistor(58, 62, 32, defect)}
              {path('M90 62 H108', white)}
              {capGnd(99, 62, metal)}
              {resistor(108, 62, 32, defect)}
              {path('M140 62 H158', white)}
              {capGnd(149, 62, metal)}
              {resistor(158, 62, 32, defect)}
              {path('M190 62 H214', white)}
              {capGnd(199, 62, metal)}
              {txt(126, 46, '多段分布 r、c 级联', defect)}
              {rect(40, 134, 280, 10, metal)}
              {txt(180, 160, 'R∝L 且 C∝L → τ ≈ ½rcL²', defect)}
            </>
          )}
          {s === 2 && (
            <>
              {txt(32, 66, 'V_in', white)}
              {path('M48 62 H56', white)}
              {resistor(56, 62, 32, accent)}
              {path('M88 62 H114', white)}
              {capGnd(100, 62, metal)}
              <polygon points="114,52 114,72 134,62" fill={accent} />
              {path('M134 62 H146', white)}
              {resistor(146, 62, 32, accent)}
              {path('M178 62 H212', white)}
              {capGnd(192, 62, metal)}
              {txt(124, 44, '中继缓冲器', accent)}
              {rect(40, 134, 122, 10, metal)}
              <polygon points="170,130 170,148 188,139" fill={accent} />
              {rect(198, 134, 122, 10, metal)}
              {txt(180, 160, '每段长 L/k：每段延迟 ∝ (L/k)²', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '虚线为输入阶跃，短线末端波形快速跟上'
              : s === 1
                ? '前段电阻要给全部后段电容充电，末端明显拖尾'
                : '中继器隔断级联 RC，段数随 L 增时近线性；固定段数仍为平方律',
            white,
          )}
        </>
      )
      break
    }

    case 'ch11-s3': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {!quiz && txt(
            180,
            19,
            s === 0
              ? '① 通孔刻蚀（Via-First）'
              : s === 1
                ? '② 沟槽开槽并打开停止层'
                : s === 2
                  ? '③ TaN/Ta 阻挡层 + ECP 一次填铜'
                  : '④ 铜 CMP 平坦化形成 M2 + Via',
            white,
            13,
          )}
          {rect(28, 140, 82, 20, si)}
          {rect(250, 140, 82, 20, si)}
          {rect(110, 140, 140, 20, metal)}
          {txt(180, 155, 'M1', dark)}
          {rect(28, 134, 304, 6, gate)}
          {rect(28, 58, 304, 76, dielectric)}
          {s === 0 && (
            <>
              {rect(162, 58, 36, 76, dark)}
              {txt(86, 100, 'IMD 介质', dark)}
              {txt(180, 96, 'Via', white)}
              {txt(282, 128, '停止层 ESL', dark)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(104, 58, 152, 38, dark)}
              {rect(162, 96, 36, 44, dark)}
              {txt(180, 81, '沟槽 Trench', white)}
              {txt(66, 118, 'IMD', dark)}
              {txt(280, 118, quiz ? 'ESL' : 'ESL 已打开', dark)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(28, 40, 304, 18, metal)}
              {rect(104, 58, 152, 38, metal)}
              {rect(162, 96, 36, 44, metal)}
              {path('M28 58 H104 V96 H162 V140 H198 V96 H256 V58 H332', accent, undefined, 3)}
              {txt(180, 53, '过镀铜（Overburden）', dark)}
              {txt(282, 118, '青线: 阻挡层', dark)}
            </>
          )}
          {s === 3 && (
            <>
              {rect(104, 58, 152, 38, metal)}
              {rect(162, 96, 36, 44, metal)}
              {path('M104 58 V96 H162 V140 H198 V96 H256 V58', accent, undefined, 3)}
              {path('M24 58 H336', white, '4 3', 1.5)}
              {txt(180, 48, 'CMP 抛光基准面', white)}
              {txt(180, 81, 'M2', dark)}
              {txt(180, 122, 'Via', dark)}
            </>
          )}
          {!quiz && txt(
            180,
            180,
            s === 0
              ? '先在介质中刻通孔，ESL 保护下层 M1 不被过刻'
              : s === 1
                ? '刻出上层布线槽并打通 Via 底部，形成 T 形空腔'
                : s === 2
                  ? '阻挡层防铜扩散，电镀一次填满通孔与沟槽'
                  : '去除表面多余铜与阻挡层，实现 M2 与 M1 无缝互联',
            white,
          )}
        </>
      )
      break
    }

    case 'ch11-s7': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '2D 封装：有机基板并排互联'
              : s === 1
                ? '2.5D 封装：硅中介层 + 微凸点 + TSV'
                : '3D 封装：垂直堆叠 + 有源芯片 TSV',
            white,
            13,
          )}
          {rect(28, 138, 304, 22, mask)}
          {txt(180, 153, '有机封装基板', dark)}
          {s === 0 && (
            <>
              {rect(52, 74, 102, 38, gate)}
              {txt(103, 97, '逻辑芯粒', white)}
              {rect(206, 74, 102, 38, doped)}
              {txt(257, 97, '存储芯粒', dark)}
              {[72, 103, 134, 226, 257, 288].map((x) => (
                <circle key={x} cx={x} cy={125} r="5" fill={plug} />
              ))}
              {path('M134 130 V144 H226 V130', defect, undefined, 2.5)}
              {txt(180, 56, '基板长走线（线距粗、延迟大）', defect)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(54, 52, 102, 34, gate)}
              {txt(105, 73, '逻辑芯粒', white)}
              {rect(204, 52, 102, 34, doped)}
              {txt(255, 73, '存储芯粒', dark)}
              {[72, 92, 112, 132, 146, 214, 228, 248, 268, 288].map((x) => (
                <circle key={x} cx={x} cy={92} r="2.5" fill={accent} />
              ))}
              {rect(42, 98, 276, 26, si)}
              {path('M146 101 H214', accent, undefined, 2.5)}
              {[70, 110, 246, 286].map((x) => (
                <g key={x}>
                  {rect(x, 98, 5, 26, metal)}
                  <circle cx={x + 2.5} cy={131} r="4.5" fill={plug} />
                </g>
              ))}
              {txt(180, 116, '硅中介层', white)}
              {txt(180, 40, '高密短连线 + 穿硅 TSV', accent)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(100, 46, 160, 32, doped)}
              {txt(180, 66, '顶层存储芯粒', dark)}
              {[124, 152, 180, 208, 236].map((x) => (
                <circle key={x} cx={x} cy={85} r="2.5" fill={accent} />
              ))}
              {rect(82, 92, 196, 32, gate)}
              {[108, 134, 222, 248].map((x) => (
                <g key={x}>
                  {rect(x, 92, 5, 32, metal)}
                  <circle cx={x + 2.5} cy={131} r="4.5" fill={plug} />
                </g>
              ))}
              {txt(180, 112, '底层逻辑', white)}
              {path('M294 108 H258 l5 -4 M258 108 l5 4', metal, undefined, 2)}
              {txt(314, 112, 'TSV', metal)}
              {txt(180, 36, '垂直直连路径短 · 配合键合提升密度', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? 'C4 凸点间距粗，芯粒间信号须绕行有机基板'
              : s === 1
                ? '微凸点提升横向连线密度，TSV 贯通中介层供电与引出'
                : 'TSV 穿透有源芯粒实现垂直堆叠，同时带来散热挑战',
            white,
          )}
        </>
      )
      break
    }

    default:
      return null
  }

  return (
    <svg viewBox="0 0 360 190" role="img" aria-label={caption} style={svg}>
      {drawing}
    </svg>
  )
}
