import { materials } from './materials'

const { si, dielectric, metal, gate, doped, plug, accent, white, dark, defect, resist, light, water, mask } = materials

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

const arrowUp = (x: number, y1: number, y2: number, stroke: string = accent) => (
  <path
    key={`au-${x}-${y1}-${y2}`}
    d={`M${x} ${y1} V${y2} l-4 6 M${x} ${y2} l4 6`}
    stroke={stroke}
    strokeWidth="2"
    fill="none"
  />
)

const arrowRight = (x1: number, x2: number, y: number, stroke: string = accent) => (
  <path
    key={`ar-${x1}-${x2}-${y}`}
    d={`M${x1} ${y} H${x2} l-6 -4 M${x2} ${y} l-6 4`}
    stroke={stroke}
    strokeWidth="2"
    fill="none"
  />
)

export const fabProcessScenes: Record<
  string,
  {
    title: string
    stages: { label: string; note: string }[]
    question: string
    answer: string
  }
> = {
  'ch03-s2': {
    title: 'CZ 单晶拉制与杂质分凝',
    stages: [
      { label: '熔硅引晶缩颈', note: '籽晶接触石英坩埚内的熔融硅，快速拉出细颈以消除初始位错。' },
      { label: '放肩与等径生长', note: '降低拉速并控温使晶锭放肩至目标直径，籽晶与坩埚反向旋转保持热场均匀。' },
      { label: '杂质分凝排斥', note: '常见掺杂剂分凝系数 k₀ = C_S / C_L < 1，凝固时杂质优先排斥回剩余熔体。' },
      { label: '轴向浓度梯度', note: '随凝固分数 g 增大，剩余熔体杂质富集，晶锭尾部掺杂浓度高于头部。' },
    ],
    question: '为什么分凝系数 k₀ < 1 的掺杂剂（如磷）会导致 CZ 单晶锭尾部电阻率低于头部？',
    answer: '因为 k₀ = C_S / C_L < 1，凝固时杂质优先留在熔体中；随凝固分数 g 增大，熔体浓度持续升高，使后凝固的尾部掺杂浓度更高、电阻率更低。',
  },
  'ch03-s5': {
    title: '晶体缺陷分类：点、线、面缺陷',
    stages: [
      { label: '0D 点缺陷', note: '空位（格点缺原子）与间隙原子（原子挤入间隙）引起局部晶格畸变。' },
      { label: '1D 线缺陷', note: '刃型位错相当于晶体中多插半片原子面，位错核心周围存在强应力场。' },
      { label: '2D 面缺陷', note: '晶界是不同取向晶粒间的二维失配界面，破坏晶格周期性并易富集杂质。' },
    ],
    question: '晶格中的点、线、面缺陷为什么会恶化半导体器件的电学性能？',
    answer: '缺陷破坏晶体周期性势场，在禁带中引入深能级复合中心降低少子寿命；位错与晶界还会富集金属杂质，引发结漏电增大甚至软击穿。',
  },
  'ch03-s6': {
    title: '晶圆加工：切片、研磨、蚀刻与抛光',
    stages: [
      { label: '多线锯切片', note: '金刚石线锯将单晶硅棒切成薄片，表面留有锯痕及较深亚表层机械损伤。' },
      { label: '双面研磨', note: '上下研磨盘配合磨料去除锯痕并改善厚度均匀性，但仍残留浅层微裂纹。' },
      { label: '化学蚀刻', note: '化学蚀刻均匀溶解表层硅，有效去除机械加工引入的亚表层晶格损伤。' },
      { label: '化学机械抛光', note: '化学软化与纳米磨料轻度机械去除协同作用，获得亚纳米级平整镜面。' },
    ],
    question: '为什么硅片在切片与双面研磨之后，通常要先经过化学蚀刻再进行镜面抛光？',
    answer: '切片和研磨会在硅片表面引入微裂纹与亚表层晶格损伤；先化学蚀刻可快速均匀地去除损伤层，既避免器件漏电，又大幅缩短抛光时间。',
  },
  'ch04-s2': {
    title: '洁净室高效过滤与垂直单向气流',
    stages: [
      { label: 'ULPA 纤维捕集', note: '高效滤网靠惯性撞击、纤维拦截与布朗扩散三大机理捕集不同粒径微粒。' },
      { label: '非单向流涡旋', note: '局部送风遇到机台易产生回流涡旋，微粒在晶圆上方盘旋滞留、难以排出。' },
      { label: '垂直单向层流', note: '顶棚满布 FFU/ULPA 均匀下吹，配合高架穿孔地板排风与正压防倒灌。' },
    ],
    question: '高等级晶圆厂洁净室为什么采用满布顶棚的垂直单向流和高架穿孔地板？',
    answer: '垂直单向流以平行活塞式气流将微粒沿最短路径压向底部穿孔地板排走，抑制横向扩散和回流涡旋，显著降低颗粒在晶圆表面的沉降概率。',
  },
  'ch04-s3': {
    title: 'RCA 清洗：颗粒与金属去除机制',
    stages: [
      { label: '清洗前污染态', note: '晶圆表面同时存在有机污膜、亚微米颗粒及过渡金属离子污染。' },
      { label: '颗粒底切与排斥', note: '氧化并剥离有机膜，同时微刻蚀底切托起颗粒，靠同号负电荷静电排斥防再吸附。' },
      { label: '金属络合溶解', note: '酸性氧化与络合体系将残留金属转化为可溶性络合物，脱离表面进入液相。' },
      { label: '洁净亲水钝化', note: '颗粒与金属污染大幅降低，表面形成均匀超薄化学氧化层，保护洁净硅表面。' },
    ],
    question: 'RCA 清洗中去除表面微粒主要依靠哪两种协同物理化学机制？',
    answer: '一是表面轻微氧化与微刻蚀对颗粒底部形成底切剥离，二是使硅表面与颗粒均带同号负电荷，依靠静电排斥阻止颗粒重新吸附。',
  },
  'ch04-s4': {
    title: '内吸杂（IG）与表层洁净区（DZ）',
    stages: [
      { label: '初始过饱和氧', note: 'CZ 硅片因石英坩埚溶解含有均匀分布的过饱和间隙氧，并伴随微量金属杂质。' },
      { label: '高温氧外扩散', note: '高温退火使近表层间隙氧向外逸出，表层氧浓度降至形核阈值以下。' },
      { label: '体内氧沉淀长大', note: '低温成核加高温长大，体相形成 SiOₓ 沉淀与位错环，表层形成氧沉淀贫化洁净区（DZ）。' },
      { label: '吸杂捕获金属', note: '后续热过程中快速扩散的过渡金属迁移至体内缺陷区被捕获，保护上方有源区。' },
    ],
    question: '内吸杂工艺为什么必须先进行高温外扩散，才能在表面形成洁净区（DZ）？',
    answer: '高温外扩散降低近表层间隙氧浓度至形核阈值以下，使后续热处理主要在体内析出氧沉淀，显著抑制表层有源器件区的氧沉淀与伴生位错。',
  },
  'ch10-s2': {
    title: 'CVD 沉积机制：表面反应限制与传质限制',
    stages: [
      { label: '低温表面反应限制', note: '前驱体充足到达表面但反应较慢，膜厚均匀且深沟槽保形性优异。' },
      { label: '高温传质扩散限制', note: '表面反应极快、速率受限于气相扩散，沟槽口部消耗过多导致顶部偏厚。' },
      { label: 'Arrhenius 速率区', note: 'ln G 对 1/T 曲线明确区分低温陡降反应区与高温平缓传质区。' },
    ],
    question: '在高深宽比深沟槽沉积薄膜时，CVD 通常更希望工作在哪个速率限制区？为什么？',
    answer: '表面反应限制区。因为表面反应速率较慢、前驱体黏附概率低，分子能充分扩散至沟槽底部再反应，从而获得优良的保形性。',
  },
  'ch10-s4': {
    title: '原子层沉积（ALD）：双前驱体脉冲与吹扫四步',
    stages: [
      { label: '① 前驱体 A 脉冲', note: '前驱体 A 与表面活性基团发生自限制化学吸附，位点占满后自动停止。' },
      { label: '② 惰性气体吹扫', note: '通入惰性气体充分吹走过量前驱体 A 与气相副产物，避免寄生气相反应。' },
      { label: '③ 前驱体 B 脉冲', note: '共反应物 B 与吸附的 A 发生自限制配体交换，生成目标薄膜并再生表面基团。' },
      { label: '④ 二次吹扫成膜', note: '吹扫清除过量 B 与副产物，完成 1 个周期，每周期增厚 GPC（常小于一单层，视化学体系而定）。' },
    ],
    question: 'ALD 工艺中如果两次前驱体脉冲之间的吹扫不充分，会造成什么后果？',
    answer: '残留前驱体 A 与新通入的前驱体 B 会在气相直接相遇发生寄生 CVD 反应，破坏自限制生长，导致膜厚失控、产生颗粒且保形性恶化。',
  },
}

export function FabProcessDiagram({ id, step, caption, quiz }: { quiz?: boolean; id: string; step: number; caption: string }) {
  const txt = quiz ? () => null : lessonText
  const svg = { display: 'block', width: '100%', height: 'auto', background: dark, borderRadius: 8 }
  let drawing

  switch (id) {
    case 'ch03-s2': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 熔硅与引晶缩颈（消除位错）'
              : s === 1
                ? '② 放肩与等径单晶生长'
                : s === 2
                  ? '③ 杂质分凝：k₀ = C_S / C_L < 1'
                  : '④ 晶锭轴向掺杂浓度分布（Scheil）',
            white,
            13,
          )}
          {s < 3 ? (
            <>
              {/* 石英坩埚外壳 */}
              <path d="M98 92 V146 Q98 158 112 158 H248 Q262 158 262 146 V92" fill="none" stroke={plug} strokeWidth="4" />
              {txt(54, 138, '石英坩埚', plug)}
              {s === 0 && (
                <>
                  {/* 高液面熔硅 */}
                  <path d="M102 104 H258 V146 Q258 154 248 154 H112 Q102 154 102 146 Z" fill={defect} opacity="0.72" />
                  {rect(175, 34, 10, 48, metal)}
                  {rect(178, 82, 4, 22, accent)}
                  {arrowUp(146, 78, 44, accent)}
                  {path('M162 46 Q180 38 198 46', light, undefined, 1.8)}
                  {txt(244, 52, '籽晶旋转上提', light)}
                  {txt(244, 88, '细颈排位错', accent)}
                  {txt(180, 134, '熔融多晶硅', dark)}
                </>
              )}
              {s === 1 && (
                <>
                  {/* 中液面熔硅 */}
                  <path d="M102 118 H258 V146 Q258 154 248 154 H112 Q102 154 102 146 Z" fill={defect} opacity="0.72" />
                  {rect(176, 30, 8, 16, metal)}
                  <path d="M178 46 H182 L206 66 V118 H154 V66 Z" fill={si} stroke={white} strokeWidth="1.5" />
                  {arrowUp(134, 90, 52, accent)}
                  {path('M156 162 Q180 169 204 162', light, undefined, 1.8)}
                  {txt(272, 62, '放肩→等径', white)}
                  {txt(272, 92, '单晶硅锭', accent)}
                  {txt(180, 140, '反旋熔体', dark)}
                </>
              )}
              {s === 2 && (
                <>
                  {/* 低液面高浓熔硅 */}
                  <path d="M102 132 H258 V146 Q258 154 248 154 H112 Q102 154 102 146 Z" fill={defect} opacity="0.88" />
                  <path d="M178 30 H182 L206 46 V132 H154 V46 Z" fill={si} stroke={white} strokeWidth="1.5" />
                  {/* 晶锭内稀疏杂质 */}
                  {[
                    [168, 66],
                    [190, 84],
                    [172, 104],
                    [188, 118],
                  ].map(([x, y]) => (
                    <circle key={`cs-${x}-${y}`} cx={x} cy={y} r="2.6" fill={light} />
                  ))}
                  {/* 熔体内密集杂质 */}
                  {[
                    [116, 140],
                    [132, 146],
                    [148, 139],
                    [164, 147],
                    [180, 140],
                    [196, 147],
                    [212, 139],
                    [228, 146],
                    [244, 140],
                  ].map(([x, y]) => (
                    <circle key={`cl-${x}-${y}`} cx={x} cy={y} r="3" fill={light} />
                  ))}
                  {arrowDown(168, 122, 136, light)}
                  {arrowDown(192, 122, 136, light)}
                  {txt(54, 78, 'C_S 较低', accent)}
                  {txt(294, 80, '杂质排斥', light)}
                  {txt(294, 100, '回剩余熔体', light)}
                  {txt(294, 144, 'C_L 升高', defect)}
                </>
              )}
            </>
          ) : (
            <>
              {/* 左侧单晶锭头尾浓度示意 */}
              <path d="M40 76 L58 58 H140 L156 76 L140 94 H58 Z" fill={si} stroke={white} strokeWidth="1.5" />
              {rect(108, 59, 32, 34, doped)}
              {[
                [68, 70],
                [82, 82],
                [98, 70],
                [114, 68],
                [118, 82],
                [128, 66],
                [132, 78],
                [138, 86],
              ].map(([x, y]) => (
                <circle key={`g-${x}-${y}`} cx={x} cy={y} r="2.6" fill={light} />
              ))}
              {txt(58, 112, '头部低浓', accent)}
              {txt(138, 112, '尾部高浓', defect)}
              {txt(98, 134, 'g = 0 → 1', white)}
              {/* 右侧 Scheil 曲线 */}
              {path('M196 42 V146 H334', white, undefined, 1.8)}
              {path('M196 132 Q278 126 322 50', accent, undefined, 2.5)}
              {path('M196 112 H330', plug, '4 3', 1.2)}
              {txt(214, 52, 'C_S', white)}
              {txt(306, 160, '凝固分数 g', white)}
              {txt(222, 108, 'C₀', plug)}
              {txt(272, 76, 'k₀ < 1 递增', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '细颈使热应力位错滑移至表面，有利于后续低位错单晶生长'
              : s === 1
                ? '拉速与加热功率协同控制等径圆柱形单晶锭生长'
                : s === 2
                  ? '固液界面持续把掺杂剂排回熔体，剩余熔体浓度升高'
                  : '单晶锭轴向浓度沿头向尾升高，影响不同片位电阻率',
            white,
          )}
        </>
      )
      break
    }

    case 'ch03-s5': {
      const s = Math.max(0, Math.min(step, 2))
      const cols = [60, 108, 156, 204, 252, 300]
      const rows = [52, 84, 116, 148]
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '0D 点缺陷：空位与间隙原子'
              : s === 1
                ? '1D 线缺陷：刃型位错（半原子面）'
                : '2D 面缺陷：晶界（取向失配界面）',
            white,
            13,
          )}
          {s === 0 && (
            <>
              {rows.map((y) => (
                <path key={`hr-${y}`} d={`M60 ${y} H300`} stroke={plug} strokeWidth={1} fill="none" />
              ))}
              {cols.map((x) => (
                <path key={`vc-${x}`} d={`M${x} 52 V148`} stroke={plug} strokeWidth={1} fill="none" />
              ))}
              {rows.flatMap((y, rIdx) =>
                cols.map((x, cIdx) => {
                  const isVacancy = rIdx === 1 && cIdx === 1
                  if (isVacancy) {
                    return (
                      <circle
                        key={`v-${x}-${y}`}
                        cx={x}
                        cy={y}
                        r="8"
                        fill={dark}
                        stroke={defect}
                        strokeWidth="2"
                        strokeDasharray="3 2"
                      />
                    )
                  }
                  return <circle key={`a-${x}-${y}`} cx={x} cy={y} r="7" fill={si} stroke={white} strokeWidth="1.2" />
                }),
              )}
              <circle cx={228} cy={100} r="6.5" fill={accent} stroke={white} strokeWidth="1.2" />
              {txt(108, 106, '空位', defect)}
              {txt(228, 72, '间隙原子', accent)}
            </>
          )}
          {s === 1 && (
            <>
              {/* 左侧 2 列与右侧 2 列贯通 */}
              {[68, 114, 246, 292].map((x) => (
                <g key={`ec-${x}`}>
                  {path(`M${x} 48 V148`, plug, undefined, 1.2)}
                  {[48, 82, 116, 148].map((y) => (
                    <circle key={`ea-${x}-${y}`} cx={x} cy={y} r="6.5" fill={si} stroke={white} strokeWidth="1.2" />
                  ))}
                </g>
              ))}
              {/* 中间弯曲列 */}
              {path('M156 48 Q160 100 166 148', plug, undefined, 1.2)}
              {path('M204 48 Q200 100 194 148', plug, undefined, 1.2)}
              {[
                [156, 48],
                [159, 82],
                [163, 116],
                [166, 148],
                [204, 48],
                [201, 82],
                [197, 116],
                [194, 148],
              ].map(([x, y]) => (
                <circle key={`eb-${x}-${y}`} cx={x} cy={y} r="6.5" fill={si} stroke={white} strokeWidth="1.2" />
              ))}
              {/* 多出的半原子面 */}
              {path('M180 44 V94', defect, undefined, 2)}
              {[48, 76].map((y) => (
                <circle key={`eh-${y}`} cx={180} cy={y} r="7" fill={defect} stroke={white} strokeWidth="1.2" />
              ))}
              {path('M170 108 H190 M180 96 V108', light, undefined, 2.5)}
              {txt(180, 130, '位错核心 ⊥', light)}
              {txt(286, 40, '多出半原子面', defect)}
            </>
          )}
          {s === 2 && (
            <>
              {/* 左侧水平取向晶粒 */}
              {[54, 82, 110, 138].flatMap((y) =>
                [46, 76, 106, 136].map((x) => (
                  <circle key={`gl-${x}-${y}`} cx={x} cy={y} r="6.5" fill={si} stroke={white} strokeWidth="1.2" />
                )),
              )}
              {/* 晶界线 */}
              {path('M176 46 Q166 98 184 148', defect, undefined, 3)}
              {/* 右侧倾斜取向晶粒 */}
              {[0, 1, 2, 3].flatMap((r) =>
                [0, 1, 2, 3].map((c) => {
                  const x = 206 + c * 28 + r * 8
                  const y = 78 + r * 23 - c * 6
                  return <circle key={`gr-${r}-${c}`} cx={x} cy={y} r="6.5" fill={metal} stroke={white} strokeWidth="1.2" />
                }),
              )}
              {txt(92, 36, '晶粒 A', white)}
              {txt(266, 36, '晶粒 B（取向不同）', metal)}
              {txt(180, 162, '二维晶界', defect)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '点缺陷在高温扩散中主导杂质迁移，并引起局部晶格畸变'
              : s === 1
                ? '位错线周围应力场易吸附金属，形成器件漏电通道'
                : '晶界处悬挂键与失配严重，单晶硅片需避免出现晶界',
            white,
          )}
        </>
      )
      break
    }

    case 'ch03-s6': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 多线锯切片：切出硅片伴随锯痕与深损伤'
              : s === 1
                ? '② 双面研磨：改善平整度并减薄损伤层'
                : s === 2
                  ? '③ 化学蚀刻：均匀去除亚表层机械损伤'
                  : '④ 化学机械抛光（CMP）：获得镜面硅片',
            white,
            13,
          )}
          {s === 0 && (
            <>
              {/* 单晶硅棒与多线锯 */}
              {rect(56, 36, 120, 32, si)}
              {[80, 102, 124, 146].map((x) => (
                <path key={`ws-${x}`} d={`M${x} 30 V74`} stroke={accent} strokeWidth={1.8} strokeDasharray="3 2" fill="none" />
              ))}
              {txt(248, 56, '金刚石多线锯切割', accent)}
              {/* 下方放大剖面 */}
              <path
                d="M44 102 L58 96 L72 104 L88 95 L104 103 L120 96 L136 104 L152 96 L168 103 L184 95 L200 104 L216 96 L232 103 L248 96 L264 104 L280 96 L296 103 L316 98 V152 H44 Z"
                fill={si}
              />
              {rect(44, 104, 272, 16, defect)}
              {txt(180, 116, '亚表层微裂纹损伤层（较深）', dark)}
              {txt(180, 140, '单晶硅基体', white)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(52, 42, 256, 22, mask)}
              {txt(180, 57, '上研磨盘', dark)}
              {rect(52, 134, 256, 22, mask)}
              {txt(180, 149, '下研磨盘', dark)}
              {/* 游离磨料 */}
              {[72, 112, 152, 192, 232, 272].map((x) => (
                <g key={`ab-${x}`}>
                  <circle cx={x} cy={70} r="3" fill={light} />
                  <circle cx={x + 12} cy={128} r="3" fill={light} />
                </g>
              ))}
              {rect(64, 76, 232, 46, si)}
              {rect(64, 76, 232, 7, defect)}
              {rect(64, 115, 232, 7, defect)}
              {txt(180, 103, '硅片（锯痕消除，残留浅损伤）', white)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(36, 44, 288, 112, water)}
              {rect(70, 82, 220, 42, si)}
              {[104, 142, 180, 218, 256].map((x) => (
                <g key={`et-${x}`}>
                  {arrowDown(x, 56, 78, accent)}
                  {arrowUp(x, 148, 128, accent)}
                </g>
              ))}
              {txt(180, 107, '硅片表层被均匀溶解', white)}
              {txt(180, 40, '化学蚀刻槽液', accent)}
            </>
          )}
          {s === 3 && (
            <>
              {rect(108, 36, 144, 22, metal)}
              {txt(180, 51, '抛光压头（旋转加压）', dark)}
              {rect(52, 62, 256, 16, dielectric)}
              {txt(180, 74, '抛光垫 + 纳米磨料抛光液', dark)}
              {[84, 124, 164, 204, 244, 276].map((x) => (
                <circle key={`sl-${x}`} cx={x} cy={83} r="2.6" fill={accent} />
              ))}
              {rect(52, 88, 256, 54, si)}
              {path('M52 88 H308', accent, undefined, 3)}
              {txt(180, 118, '镜面单晶硅片（极低损伤、高平坦）', white)}
              {txt(180, 156, '表面粗糙度 Ra 达亚纳米级', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '机械切割效率高，但表面起伏大且存在深层晶格损伤'
              : s === 1
                ? '双面研磨显著降低总厚度偏差（TTV）并展平翘曲'
                : s === 2
                  ? '化学蚀刻有效去除微裂纹，降低残余应力与器件失效风险'
                  : '化学软化与机械微去除协同，达到光刻所需的镜面平整度',
            white,
          )}
        </>
      )
      break
    }

    case 'ch04-s2': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① ULPA 滤网：撞击、拦截与扩散捕集微粒'
              : s === 1
                ? '② 非单向紊流：机台上方形成涡旋滞留'
                : '③ 垂直单向层流 + 高架穿孔地板 + 正压',
            white,
            13,
          )}
          {s === 0 && (
            <>
              {/* 纤维截面 */}
              <circle cx={176} cy={60} r="14" fill={mask} stroke={white} strokeWidth="1.5" />
              <circle cx={196} cy={112} r="16" fill={mask} stroke={white} strokeWidth="1.5" />
              <circle cx={166} cy={146} r="11" fill={mask} stroke={white} strokeWidth="1.5" />
              {/* 大颗粒惯性撞击 */}
              {path('M44 60 H156', defect, undefined, 2)}
              <circle cx={158} cy={60} r="5" fill={defect} />
              {txt(94, 52, '大颗粒：惯性撞击', defect)}
              {/* 中颗粒拦截 */}
              {path('M44 98 Q120 98 178 96', light, undefined, 2)}
              <circle cx={182} cy={97} r="3.5" fill={light} />
              {txt(94, 90, '中颗粒：纤维拦截', light)}
              {/* 小颗粒布朗扩散 */}
              {path('M44 140 L74 134 L98 148 L126 136 L152 144', accent, undefined, 2)}
              <circle cx={154} cy={145} r="2.5" fill={accent} />
              {txt(94, 162, '超小颗粒：布朗扩散', accent)}
              {/* 右侧洁净气流 */}
              {[66, 102, 138].map((y) => arrowRight(236, 326, y, metal))}
              {txt(284, 50, '洁净气流', metal)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(28, 32, 304, 124, '#1e2c48')}
              {rect(136, 32, 88, 12, metal)}
              {txt(180, 42, '局部送风口', dark)}
              {rect(126, 114, 108, 42, si)}
              {txt(180, 140, '工艺机台', white)}
              {arrowDown(180, 46, 102, metal)}
              {/* 两侧回流涡旋 */}
              {path('M170 96 C128 96 108 64 142 58 C158 55 162 76 146 82', defect, undefined, 2)}
              {path('M190 96 C232 96 252 64 218 58 C202 55 198 76 214 82', defect, undefined, 2)}
              {[
                [132, 72],
                [146, 84],
                [228, 74],
                [214, 86],
              ].map(([x, y]) => (
                <circle key={`vp-${x}-${y}`} cx={x} cy={y} r="3" fill={defect} />
              ))}
              {txt(80, 82, '回流涡旋', defect)}
              {txt(280, 82, '颗粒滞留', defect)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(28, 30, 260, 16, metal)}
              {txt(158, 42, '满布顶棚 FFU + ULPA 滤网', dark)}
              {/* 垂直平行层流 */}
              {[58, 98, 138, 178, 218, 258].map((x) => arrowDown(x, 50, 134, accent))}
              {rect(118, 94, 80, 34, si)}
              {txt(158, 115, '机台/晶圆', white)}
              {/* 高架穿孔地板 */}
              {rect(28, 140, 260, 10, plug)}
              {[48, 78, 108, 138, 168, 198, 228, 258].map((x) => (
                <rect key={`pf-${x}`} x={x} y={140} width={10} height={10} fill={dark} />
              ))}
              {txt(158, 163, '高架穿孔地板回风', plug)}
              {/* 正压防倒灌 */}
              {path('M288 30 V150', white, '4 3', 1.5)}
              {arrowRight(292, 336, 90, light)}
              {txt(322, 74, '正压', light)}
              {txt(322, 114, '防倒灌', light)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '三种捕集机理覆盖宽粒径范围，过滤效率极高'
              : s === 1
                ? '紊流易把微粒卷回晶圆上方，造成良率损失'
                : '平行单向流迅速将颗粒向下压出，维持超净微环境',
            white,
          )}
        </>
      )
      break
    }

    case 'ch04-s3': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 清洗前：有机物、颗粒与金属共存'
              : s === 1
                ? '② SC-1 机理：氧化底切 + 静电排斥去颗粒'
                : s === 2
                  ? '③ SC-2 机理：氧化络合溶解去金属'
                  : '④ 清洗后：超薄亲水化学氧化层保护',
            white,
            13,
          )}
          {rect(30, 122, 300, 38, si)}
          {txt(180, 146, '单晶硅衬底', white)}
          {s === 0 && (
            <>
              {/* 有机污膜 */}
              <path d="M46 122 Q82 106 118 122 Q150 112 178 122 Z" fill={resist} opacity="0.85" />
              {txt(106, 102, '有机污膜', resist)}
              {/* 颗粒 */}
              <circle cx={210} cy={112} r="10" fill={defect} />
              <circle cx={268} cy={114} r="8" fill={defect} />
              {txt(238, 92, '亚微米颗粒', defect)}
              {/* 金属离子 */}
              {[136, 174, 242, 298].map((x) => (
                <circle key={`m0-${x}`} cx={x} cy={118} r="4" fill={light} />
              ))}
              {txt(296, 104, '金属离子', light)}
            </>
          )}
          {s === 1 && (
            <>
              {/* 表面薄氧化层与微底切 */}
              {rect(30, 114, 300, 8, dielectric)}
              {rect(198, 114, 24, 6, dark)}
              {rect(258, 114, 20, 6, dark)}
              {/* 颗粒带负电上浮 */}
              <circle cx={210} cy={76} r="10" fill={defect} />
              <circle cx={268} cy={80} r="8" fill={defect} />
              {lessonText(210, 80, '−', dark, 13)}
              {lessonText(268, 84, '−', dark, 13)}
              {arrowUp(210, 106, 88, accent)}
              {arrowUp(268, 106, 90, accent)}
              {[70, 120, 170, 210, 268, 308].map((x) => (
                <text key={`neg-${x}`} x={x} y={111} fill={accent} textAnchor="middle" fontSize="13">
                  −
                </text>
              ))}
              {/* 残留金属 */}
              {[136, 298].map((x) => (
                <circle key={`m1-${x}`} cx={x} cy={112} r="4" fill={light} />
              ))}
              {txt(110, 68, '微刻蚀底切 + 同号排斥', accent)}
              {txt(110, 88, '有机膜同步氧化剥离', white)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(30, 114, 300, 8, dielectric)}
              {/* 金属离子被络合带走 */}
              {[106, 180, 254].map((x) => (
                <g key={`cm-${x}`}>
                  <circle cx={x} cy={72} r="12" fill="none" stroke={doped} strokeWidth="2" strokeDasharray="3 2" />
                  <circle cx={x} cy={72} r="4.5" fill={light} />
                  {arrowUp(x, 108, 86, doped)}
                </g>
              ))}
              {txt(180, 46, '金属离子形成可溶性络合物脱离表面', doped)}
            </>
          )}
          {s === 3 && (
            <>
              {rect(30, 112, 300, 10, dielectric)}
              {path('M30 112 H330', accent, undefined, 2)}
              {txt(180, 80, '低颗粒 · 低金属 · 均匀亲水氧化层', accent)}
              {txt(180, 104, '超薄化学氧化层（SiO₂）', dielectric)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '表面污染物会破坏栅氧完整性并引入器件漏电'
              : s === 1
                ? '底切松动颗粒，同号负电荷阻止颗粒重新回落'
                : s === 2
                  ? '过渡金属被氧化并络合溶解，避免后续热过程向体内扩散'
                  : '薄氧化层提供洁净钝化界面，便于后续成膜或氧化',
            white,
          )}
        </>
      )
      break
    }

    case 'ch04-s4': {
      const s = Math.max(0, Math.min(step, 3))
      const topO = [
        [62, 56],
        [106, 66],
        [154, 54],
        [204, 64],
        [252, 56],
        [298, 66],
      ]
      const bulkO = [
        [56, 104],
        [96, 128],
        [136, 108],
        [176, 134],
        [218, 106],
        [262, 130],
        [302, 110],
        [74, 146],
        [154, 148],
        [236, 146],
        [292, 146],
      ]
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 初始 CZ 硅片：过饱和间隙氧均匀分布'
              : s === 1
                ? '② 高温外扩散：近表层间隙氧逸出'
                : s === 2
                  ? '③ 体内成核长大：形成洁净区与氧沉淀区'
                  : '④ 内吸杂效应：金属杂质被体内缺陷捕获',
            white,
            13,
          )}
          {rect(28, 44, 304, 116, si)}
          {s === 0 && (
            <>
              {[...topO, ...bulkO].map(([x, y]) => (
                <circle key={`o0-${x}-${y}`} cx={x} cy={y} r="3" fill={metal} />
              ))}
              {[
                [128, 60],
                [230, 66],
                [190, 114],
              ].map(([x, y]) => (
                <circle key={`me0-${x}-${y}`} cx={x} cy={y} r="4" fill={defect} />
              ))}
              {txt(110, 38, '蓝点: 过饱和间隙氧', metal)}
              {txt(264, 38, '红点: 金属杂质', defect)}
            </>
          )}
          {s === 1 && (
            <>
              {[76, 128, 180, 232, 284].map((x) => arrowUp(x, 68, 30, metal))}
              {path('M28 84 H332', accent, '5 3', 1.5)}
              {bulkO.map(([x, y]) => (
                <circle key={`o1-${x}-${y}`} cx={x} cy={y} r="3" fill={metal} />
              ))}
              {txt(180, 76, '近表层氧浓度显著降低', accent)}
              {txt(180, 128, '体相仍保持过饱和氧', white)}
            </>
          )}
          {s === 2 && (
            <>
              {path('M28 84 H332', accent, '5 3', 1.5)}
              {txt(180, 68, '表层洁净区 DZ（氧沉淀贫化区）', accent)}
              {/* 体内 SiOx 沉淀与位错环 */}
              {[
                [82, 114],
                [150, 132],
                [214, 112],
                [276, 134],
              ].map(([x, y]) => (
                <g key={`bmd-${x}-${y}`}>
                  <polygon points={`${x},${y - 9} ${x + 11},${y} ${x},${y + 9} ${x - 11},${y}`} fill={dielectric} />
                  <ellipse cx={x} cy={y} rx="16" ry="11" fill="none" stroke={plug} strokeWidth="1.2" strokeDasharray="3 2" />
                </g>
              ))}
              {txt(180, 154, '体相 SiOₓ 氧沉淀与位错环（BMD）', dielectric)}
            </>
          )}
          {s === 3 && (
            <>
              {path('M28 84 H332', accent, '5 3', 1.5)}
              {/* 表层有源器件示意 */}
              {rect(90, 44, 46, 12, doped)}
              {rect(224, 44, 46, 12, doped)}
              {rect(144, 34, 72, 10, gate)}
              {txt(180, 72, '洁净有源区（极低金属污染）', accent)}
              {/* 金属向下迁移至体内沉淀 */}
              {[86, 180, 274].map((x) => arrowDown(x, 60, 100, defect))}
              {[
                [86, 122],
                [180, 128],
                [274, 122],
              ].map(([x, y]) => (
                <g key={`cap-${x}-${y}`}>
                  <polygon points={`${x},${y - 9} ${x + 11},${y} ${x},${y + 9} ${x - 11},${y}`} fill={dielectric} />
                  <circle cx={x - 12} cy={y - 4} r="3.5" fill={defect} />
                  <circle cx={x + 12} cy={y + 4} r="3.5" fill={defect} />
                  <circle cx={x} cy={y + 12} r="3.5" fill={defect} />
                </g>
              ))}
              {txt(180, 154, '金属杂质被体内氧沉淀牢牢捕获', defect)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '间隙氧本身无害，可经热处理调控转化为体内吸杂中心'
              : s === 1
                ? '高温外扩散使近表层氧浓度低于形核阈值，抑制氧沉淀析出'
                : s === 2
                  ? '表层为氧沉淀贫化区、体内密布吸杂中心，形成双区结构'
                  : '体内 BMD 充当金属陷阱，保障表层晶体管低漏电',
            white,
          )}
        </>
      )
      break
    }

    case 'ch10-s2': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 低温：表面反应限制（保形性优异）'
              : s === 1
                ? '② 高温：传质扩散限制（口部易过厚）'
                : '③ Arrhenius 曲线：两类限制区对比',
            white,
            13,
          )}
          {s < 2 ? (
            <>
              {/* 边界层与气相 */}
              {path('M28 62 H332', plug, '5 3', 1.5)}
              {txt(78, 42, '主流气相 C_g', metal)}
              {txt(286, 56, '边界层', plug)}
              {/* 硅片深沟槽 */}
              <path d="M28 96 H142 V154 H218 V96 H332 V162 H28 Z" fill={si} />
              {s === 0 && (
                <>
                  {/* 均匀共形薄膜 */}
                  <path
                    d="M28 88 H150 V146 H210 V88 H332 V96 H218 V154 H142 V96 H28 Z"
                    fill={dielectric}
                  />
                  {/* 前驱体充分进入槽底 */}
                  {[162, 180, 198].map((x) => arrowDown(x, 46, 130, accent))}
                  {[166, 180, 194].map((x) => (
                    <circle key={`p0-${x}`} cx={x} cy={138} r="3" fill={accent} />
                  ))}
                  {txt(84, 126, 'k_s ≪ h_g', accent)}
                  {txt(276, 126, 'C_s ≈ C_g', accent)}
                  {txt(276, 146, '等厚共形', white)}
                </>
              )}
              {s === 1 && (
                <>
                  {/* 口部厚、底部薄的非共形膜 */}
                  <path
                    d="M28 82 H152 Q158 98 148 118 L146 150 H214 L212 118 Q202 98 208 82 H332 V96 H218 V154 H142 V96 H28 Z"
                    fill={defect}
                  />
                  {[158, 180, 202].map((x) => arrowDown(x, 46, 78, light))}
                  <circle cx={180} cy={138} r="2.5" fill={plug} />
                  {txt(84, 126, 'h_g ≪ k_s', defect)}
                  {txt(276, 126, 'C_s ≈ 0', defect)}
                  {txt(276, 146, '口部悬垂变厚', white)}
                </>
              )}
            </>
          ) : (
            <>
              {/* Arrhenius 坐标图 */}
              {path('M56 38 V148 H326', white, undefined, 1.8)}
              {/* 左侧高温传质限制（平缓） */}
              {path('M76 58 L176 66', accent, undefined, 3)}
              {/* 右侧低温反应限制（陡降） */}
              {path('M176 66 L304 140', dielectric, undefined, 3)}
              {/* 转折虚线 */}
              {path('M176 42 V148', plug, '4 3', 1.4)}
              {txt(40, 48, 'ln G', white)}
              {txt(312, 162, '1 / T →', white)}
              {txt(124, 48, '传质限制', accent)}
              {txt(124, 90, '高温 · 控气流', accent)}
              {txt(272, 62, '表面反应限制', dielectric)}
              {txt(276, 80, '低温 · 保形性好', dielectric)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '表面反应慢，分子充分扩散至槽底再沉积，台阶覆盖优异'
              : s === 1
                ? '表面瞬间消耗前驱体，受气相扩散限制且深槽底部变薄'
                : '工业沉积依据薄膜保形性与产能需求选择对应温区',
            white,
          )}
        </>
      )
      break
    }

    case 'ch10-s4': {
      const s = Math.max(0, Math.min(step, 3))
      const sites = [68, 112, 156, 200, 244, 288]
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 前驱体 A 脉冲：自限制化学吸附'
              : s === 1
                ? '② 惰性气体吹扫：清除过量 A 与副产物'
                : s === 2
                  ? '③ 前驱体 B 脉冲：配体交换成膜并再生基团'
                  : '④ 二次吹扫完成 1 周期（每周期增厚 GPC）',
            white,
            13,
          )}
          {rect(32, 128, 296, 32, si)}
          {txt(180, 149, '衬底表面', white)}
          {s === 0 && (
            <>
              {/* 吸附到表面的前驱体 A */}
              {sites.map((x) => (
                <g key={`a0-${x}`}>
                  {path(`M${x} 128 V114`, plug, undefined, 2)}
                  <circle cx={x} cy={108} r="7" fill={accent} stroke={white} strokeWidth="1.2" />
                </g>
              ))}
              {/* 气相中过量 A */}
              {[90, 178, 266].map((x) => (
                <g key={`ex0-${x}`}>
                  <circle cx={x} cy={62} r="6" fill={accent} opacity="0.8" />
                  {arrowDown(x, 70, 92, accent)}
                </g>
              ))}
              {txt(180, 44, '前驱体 A 占满全部表面位点即停止', accent)}
            </>
          )}
          {s === 1 && (
            <>
              {sites.map((x) => (
                <g key={`a1-${x}`}>
                  {path(`M${x} 128 V114`, plug, undefined, 2)}
                  <circle cx={x} cy={108} r="7" fill={accent} stroke={white} strokeWidth="1.2" />
                </g>
              ))}
              {/* 吹扫气流带走多余气体 */}
              {[52, 74].map((y) => arrowRight(52, 316, y, metal))}
              {[256, 286].map((x) => (
                <circle key={`pg1-${x}`} cx={x} cy={62} r="4.5" fill={defect} opacity="0.85" />
              ))}
              {txt(152, 44, 'N₂ / Ar 吹扫排走过量 A 与副产物', metal)}
            </>
          )}
          {s === 2 && (
            <>
              {/* 形成新薄膜层并再生表面羟基 */}
              {rect(32, 114, 296, 14, dielectric)}
              {sites.map((x) => (
                <g key={`b2-${x}`}>
                  {path(`M${x} 114 V103`, white, undefined, 1.5)}
                  <circle cx={x} cy={98} r="4.5" fill={doped} />
                </g>
              ))}
              {/* 前驱体 B 下来反应 */}
              {[112, 200, 288].map((x) => arrowDown(x, 54, 86, light))}
              {[156, 244].map((x) => (
                <circle key={`by2-${x}`} cx={x} cy={68} r="4.5" fill={defect} />
              ))}
              {txt(180, 44, '前驱体 B 与吸附层 A 反应生成目标膜', light)}
              {txt(180, 125, '新生薄膜（单周期 GPC）', dark)}
            </>
          )}
          {s === 3 && (
            <>
              {rect(32, 114, 296, 14, dielectric)}
              {sites.map((x) => (
                <g key={`b3-${x}`}>
                  {path(`M${x} 114 V103`, white, undefined, 1.5)}
                  <circle cx={x} cy={98} r="4.5" fill={doped} />
                </g>
              ))}
              {arrowRight(52, 316, 76, metal)}
              {/* 顶部四步脉冲时序条 */}
              {rect(44, 34, 56, 20, accent)}
              {txt(72, 48, '脉冲 A', dark)}
              {rect(108, 34, 56, 20, metal)}
              {txt(136, 48, '吹扫', dark)}
              {rect(172, 34, 56, 20, light)}
              {txt(200, 48, '脉冲 B', dark)}
              {rect(236, 34, 56, 20, metal)}
              {txt(264, 48, '吹扫', dark)}
              {txt(320, 48, '循环', white)}
              {txt(180, 125, '+1 周期 GPC（常小于一单层，视化学体系而定）', dark, 11)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '第一半反应自限制饱和，避免局部过厚'
              : s === 1
                ? '充分吹扫隔离两种前驱体，抑制气相寄生沉积'
                : s === 2
                  ? '第二半反应完成成膜并恢复活性表面基团'
                  : '每周期增厚 GPC 常小于一单层（视化学体系而定），按周期累加',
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
