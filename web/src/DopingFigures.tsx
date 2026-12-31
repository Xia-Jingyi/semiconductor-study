import { materials } from './materials'

const { si, dielectric, metal, doped, plug, accent, white, dark, defect, light, mask } = materials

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

const poly = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

// Abramowitz & Stegun 7.1.26 approximation for erfc(x) (x >= 0)
function erfc(x: number): number {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * z)
  const r =
    t *
    (0.254829592 +
      t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) *
    Math.exp(-z * z)
  return x >= 0 ? r : 2 - r
}

export const dopingScenes: Record<
  string,
  {
    title: string
    stages: { label: string; note: string }[]
    question: string
    answer: string
  }
> = {
  'ch07-s3': {
    title: '恒定源（erfc）与有限源（高斯）扩散对照',
    stages: [
      { label: '早期 t₁', note: '扩散刚启动时，恒定源与有限源杂质均集中在硅表面附近，浓度随深度迅速衰减。' },
      { label: '中期 t₂', note: '恒定源表面浓度 C_s 保持不变且总剂量增大；有限源无外部补充，表面浓度按 1/√(πDt) 下降。' },
      { label: '后期 t₃', note: '随时间延长，恒定源持续吸纳杂质；有限源曲线下面积（总剂量 Q）守恒，分布变宽变平。' },
    ],
    question: '在传统两步热扩散工艺中，为什么常先用恒定源预淀积，再用有限源推进（Drive-in）？',
    answer: '预淀积靠固溶度极限精确控制表面浓度并设定总剂量 Q；推进阶段切断外部源，在保持总剂量 Q 不变的同时独立调控最终结深 x_j 与表面浓度。',
  },
  'ch07-s5': {
    title: '热氧化界面分凝：耗尽（m < 1）与堆积（m > 1）',
    stages: [
      { label: '氧化前均匀分布', note: '热氧化开始时，SiO₂/Si 界面向硅内推进，硅中初始掺杂浓度均匀为 C₀。' },
      { label: 'm < 1 表面耗尽', note: '硼（B）分凝系数 m ≈ 0.3 < 1，更易溶于 SiO₂，氧化推进将硅表面硼吸出导致表面耗尽。' },
      { label: 'm > 1 表面堆积', note: '磷/砷（P/As）分凝系数 m ≈ 10 > 1，被生长的 SiO₂ 排斥回硅中，在界面硅侧形成高浓度堆积。' },
    ],
    question: '为什么 P 型硅衬底（硼掺杂）经栅氧热氧化后，NMOS 阈值电压往往偏低？',
    answer: '硼在 SiO₂/Si 界面的分凝系数 m < 1，热氧化会吸走硅表面附近的硼原子造成沟道表层耗尽，从而降低有效沟道掺杂浓度与阈值电压。',
  },
  'ch07-s6': {
    title: '替位杂质的空位辅助扩散机制',
    stages: [
      { label: '替位与邻近空位', note: '替位杂质被周围硅共价键束缚，必须等待邻近晶格位置出现热平衡空位 V 才能迁移。' },
      { label: '热激活跃迁', note: '当杂质原子获得超过迁移势垒 E_m 的热能时，跳入相邻空位并与空位互换晶格位置。' },
      { label: '空位浓度加速', note: '升高温度或重掺杂移动费米能级，会大幅增加带电空位浓度，使宏观扩散系数 D 显著增大。' },
    ],
    question: '为什么空位辅助扩散的激活能等于空位形成能 E_f 与迁移势垒 E_m 之和？',
    answer: '邻近格点出现热平衡空位的概率正比于 exp(−E_f/kT)，邻近已有空位时杂质单次跃迁概率正比于 exp(−E_m/kT)；宏观扩散系数 D 为两者乘积，故总激活能为 E_f + E_m。',
  },
  'ch08-s1': {
    title: '离子注入机：质量分析与法拉第杯剂量积分',
    stages: [
      { label: '电离与引出', note: '离子源将掺杂气体（如 BF₃）电离为多种组分，引出电场赋予相同电荷离子相同动能 qV。' },
      { label: '磁场质量分析', note: '磁场中偏转半径 r = √(2mV/q)/B，轻离子过弯、重离子欠弯，仅目标荷质比离子通过狭缝。' },
      { label: '法拉第杯积分', note: '纯化离子束扫描轰击晶圆，法拉第杯收集束流 I(t) 并积分 Q = (1/qA)∫I(t)dt 精准控制剂量。' },
    ],
    question: '法拉第杯进行剂量积分时，如果晶圆表面被轰击出大量二次电子并逃逸，会导致实测剂量偏高还是偏低？',
    answer: '会导致实测束流与计算剂量偏高（实际注入剂量偏低）。因为带负电的二次电子逃逸等效于额外的正电荷流入，因此法拉第杯常配负偏压抑制环挡回二次电子。',
  },
  'ch08-s2': {
    title: '离子射程深度分布：R_p、能量效应与沟道拖尾',
    stages: [
      { label: '近高斯射程分布', note: '离子经核阻止与电子阻止减速停下，深度浓度近似高斯分布，由投影射程 R_p 与展宽 ΔR_p 表征。' },
      { label: '提高注入能量', note: '增大注入能量 E 使 R_p 变深、ΔR_p 变宽；在注入剂量 Q 不变时，面积守恒导致峰值浓度 N_p 下降。' },
      { label: '沟道与 7° 倾角', note: '沿单晶主轴 0° 正入射易引发沟道深穿透拖尾，将晶圆倾斜约 7° 可打乱晶格通道，抑制沟道拖尾并恢复近高斯射程分布。' },
    ],
    question: '在保持注入剂量 Q 不变的前提下提高注入能量，为什么浓度分布峰值 N_p 反而会降低？',
    answer: '剂量 Q 等于浓度曲线 N(x) 对深度的积分面积，近似满足 N_p ≈ Q / (√(2π) ΔR_p)；能量升高使射程展宽 ΔR_p 增大，因此峰值 N_p 必然降低。',
  },
  'ch08-s5': {
    title: '注入后退火：固相外延修复与高温电激活',
    stages: [
      { label: '注入态晶格损伤', note: '高能离子碰撞打乱硅晶格形成非晶层与点缺陷，大量杂质停留在非电活性的间隙位置。' },
      { label: '固相外延再生', note: '约 550–650°C 低温退火时，以完好单晶衬底为籽晶，非晶/单晶界面向上推进重排晶格。' },
      { label: '高温替位激活', note: '900°C 以上高温驱动杂质迁入替位格点释放载流子，同时需抑制过度扩散与残余 EOR 缺陷。' },
    ],
    question: '为什么离子注入完成后不能直接测量出目标方块电阻，必须经过退火工艺？',
    answer: '注入态存在严重晶格损伤（载流子迁移率极低）且多数杂质位于间隙位未能电离；只有经退火修复晶格并让杂质进入替位后，才能形成高电导掺杂层。',
  },
  'ch08-s6': {
    title: '瞬态增强扩散（TED）与超浅结短时退火',
    stages: [
      { label: '过饱和自间隙释放', note: '注入损伤产生大量过饱和硅自间隙原子 I，退火初期聚集成 {311} 缺陷簇并向外释放。' },
      { label: '长时退火引发 TED', note: '自间隙与硼结合形成低势垒 B-I 对，常规长时退火下触发瞬态增强扩散，结深 x_j 显著外扩。' },
      { label: '毫秒尖峰锁浅结', note: '尖峰/毫秒激光退火以极高温度与极短驻留时间优先完成高激活能电激活，抑制低激活能 TED。' },
    ],
    question: '为什么“更高峰值温度 + 极短退火时间”能同时实现高电激活率与更浅结深？',
    answer: '杂质电激活所需激活能高于扩散与 TED 的激活能；提高温度使高激活能的电激活速率相对增长更快，而毫秒级极短时间大幅压缩了杂质扩散的物理时长。',
  },
}

export function DopingDiagram({ id, step, caption, quiz }: { quiz?: boolean; id: string; step: number; caption: string }) {
  const txt = quiz ? () => null : lessonText
  const svg = { display: 'block', width: '100%', height: 'auto', background: dark, borderRadius: 8 }
  let drawing

  switch (id) {
    case 'ch07-s3': {
      const s = Math.max(0, Math.min(step, 2))
      const yOf = (v: number) => 140 - v * 76
      const erfcCurve = (L: number) =>
        poly(
          Array.from({ length: 41 }, (_, i) => {
            const u = i / 40
            return [34 + u * 128, yOf(erfc(u / L))] as [number, number]
          }),
        )
      const gaussCurve = (sig: number) =>
        poly(
          Array.from({ length: 41 }, (_, i) => {
            const u = i / 40
            const v = (0.15 / sig) * Math.exp(-(u * u) / (2 * sig * sig))
            return [204 + u * 128, yOf(v)] as [number, number]
          }),
        )
      const e1 = erfcCurve(0.2)
      const e2 = erfcCurve(0.38)
      const e3 = erfcCurve(0.58)
      const g1 = gaussCurve(0.15)
      const g2 = gaussCurve(0.26)
      const g3 = gaussCurve(0.4)

      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '早期 t₁：两类扩散均集中在近表面'
              : s === 1
                ? '中期 t₂：恒定源 C_s 不变，有限源表面下降'
                : '后期 t₃：恒定源 Q 持续增大，有限源 Q 守恒',
            white,
            13,
          )}
          {/* 左侧：恒定源 erfc */}
          {txt(100, 36, '恒定源（erfc）', accent)}
          {path('M34 40 V140 H166', white, undefined, 1.5)}
          {txt(22, 42, 'C', white)}
          {txt(171, 144, 'x', white)}
          {path('M34 64 H162', plug, '3 3', 1.2)}
          {txt(18, 68, 'C_s', accent)}
          {s === 0 && (
            <>
              {path(e1, accent, undefined, 2.5)}
              {txt(72, 104, 't₁', accent)}
            </>
          )}
          {s === 1 && (
            <>
              {path(e1, plug, '3 3', 1.5)}
              {path(e2, accent, undefined, 2.5)}
              {path('M58 106 H82 l-5 -4 M82 106 l-5 4', light, undefined, 1.8)}
              {txt(96, 102, 't₂', accent)}
            </>
          )}
          {s === 2 && (
            <>
              {path(e1, plug, '3 3', 1.3)}
              {path(e2, plug, '3 3', 1.5)}
              {path(e3, accent, undefined, 2.5)}
              {path('M34 126 H164', light, '4 3', 1.3)}
              {txt(154, 120, 'C_B', light)}
              {txt(108, 92, 't₃', accent)}
            </>
          )}
          {txt(100, 158, s === 0 ? 'C_s 恒定，浅层推进' : s === 1 ? 'C_s 不变，总剂量 Q↑' : '结深 x_j 随 √t 深入', accent)}

          {/* 右侧：有限源 高斯 */}
          {txt(270, 36, '有限源（高斯）', doped)}
          {path('M204 40 V140 H336', white, undefined, 1.5)}
          {txt(192, 42, 'C', white)}
          {txt(341, 144, 'x', white)}
          {s === 0 && (
            <>
              {path(g1, doped, undefined, 2.5)}
              {txt(244, 104, 't₁', doped)}
            </>
          )}
          {s === 1 && (
            <>
              {path(g1, plug, '3 3', 1.5)}
              {path(g2, doped, undefined, 2.5)}
              {path('M212 66 V92 l-3 -5 M212 92 l3 -5', defect, undefined, 1.8)}
              {txt(272, 102, 't₂', doped)}
            </>
          )}
          {s === 2 && (
            <>
              {path(g1, plug, '3 3', 1.3)}
              {path(g2, plug, '3 3', 1.5)}
              {path(g3, doped, undefined, 2.5)}
              {path('M204 126 H334', light, '4 3', 1.3)}
              {path('M212 66 V108 l-3 -5 M212 108 l3 -5', defect, undefined, 1.8)}
              {txt(322, 120, 'C_B', light)}
              {txt(284, 102, 't₃', doped)}
            </>
          )}
          {txt(270, 158, s === 0 ? '初始总剂量 Q 固定' : s === 1 ? '表面下降，分布变宽' : '面积 Q 守恒，分布变平', doped)}

          {txt(
            180,
            180,
            s === 0
              ? '相同初始扩散时间，两者浓度均随深度快速衰减'
              : s === 1
                ? '有限源无外部补充，表面浓度按 1/√(πDt) 降低'
                : '工艺上常先预淀积（恒定源），再推进（有限源）',
            white,
          )}
        </>
      )
      break
    }

    case 'ch07-s5': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '热氧化开始：SiO₂/Si 界面向硅内推进'
              : s === 1
                ? 'm = C_Si / C_SiO2 < 1（硼 B）：硅表面耗尽'
                : 'm = C_Si / C_SiO2 > 1（磷/砷）：硅表面堆积',
            white,
            13,
          )}
          {/* 浓度坐标系与基线 */}
          {path('M36 38 V130 H326', white, undefined, 1.4)}
          {path('M36 86 H324', plug, '4 3', 1.2)}
          {txt(22, 90, 'C₀', plug)}
          {txt(22, 48, 'C', white)}

          {s === 0 && (
            <>
              {rect(36, 134, 42, 22, dielectric)}
              {rect(78, 134, 248, 22, si)}
              {txt(57, 149, 'SiO₂', dark)}
              {txt(202, 149, '均匀掺杂 Si 衬底', white)}
              {path('M78 38 V156', white, '4 3', 1.5)}
              {path('M78 86 H322', doped, undefined, 2.5)}
              {path('M86 112 H144 l-6 -4 M144 112 l-6 4', accent, undefined, 2)}
              {txt(124, 104, '氧化界面推进', accent)}
              {txt(236, 74, '初始均匀浓度 C₀', doped)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(36, 134, 120, 22, dielectric)}
              {rect(156, 134, 170, 22, si)}
              {txt(96, 149, 'SiO₂（吸硼）', dark)}
              {txt(241, 149, 'Si（表面耗尽）', white)}
              {path('M156 38 V156', white, '4 3', 1.5)}
              {path('M36 58 Q110 60 156 52', defect, undefined, 2.5)}
              {path('M156 52 V116', defect, '3 2', 1.4)}
              {path('M156 116 Q186 90 250 86 H322', accent, undefined, 2.5)}
              {txt(96, 48, 'C_SiO2 升高', defect)}
              {txt(228, 116, '硅侧表面耗尽', accent)}
              {txt(272, 74, '体硅仍为 C₀', plug)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(36, 134, 120, 22, dielectric)}
              {rect(156, 134, 170, 22, si)}
              {txt(96, 149, 'SiO₂（排磷/砷）', dark)}
              {txt(241, 149, 'Si（表面堆积）', white)}
              {path('M156 38 V156', white, '4 3', 1.5)}
              {path('M36 118 Q110 116 156 114', metal, undefined, 2.5)}
              {path('M156 114 V50', doped, '3 2', 1.4)}
              {path('M156 50 Q184 82 248 86 H322', doped, undefined, 2.5)}
              {txt(96, 106, 'C_SiO2 很低', metal)}
              {txt(244, 58, '硅侧表面堆积', doped)}
              {txt(272, 104, '体硅仍为 C₀', plug)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '热氧化消耗硅并移动界面，杂质按分凝系数 m 重分布'
              : s === 1
                ? '硼偏爱氧化层被吸出硅表面，易使 NMOS 阈值偏低'
                : '磷与砷被氧化层排斥，在硅界面处形成高浓度堆积',
            white,
          )}
        </>
      )
      break
    }

    case 'ch07-s6': {
      const s = Math.max(0, Math.min(step, 2))
      const xs = [70, 125, 180, 235, 290]
      const ys = [68, 114]
      const vacancies =
        s === 0
          ? new Set(['180-114'])
          : s === 1
            ? new Set(['125-114'])
            : new Set(['125-68', '180-114', '290-114'])
      const dopantPos = s === 0 ? '125-114' : s === 1 ? '180-114' : '235-114'

      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '替位掺杂：杂质原子占据硅晶格点位'
              : s === 1
                ? '热激活跃迁：杂质克服势垒 E_m 跳入空位'
                : '空位浓度提升：高温与重掺杂显著加速扩散',
            white,
            13,
          )}
          {txt(
            180,
            42,
            s === 0
              ? '周围硅键束缚强，需邻近空位 V 作为迁移媒介'
              : s === 1
                ? '杂质向右跳入空位，同时原晶格点留下新空位'
                : '带电空位 [V⁻] 增多 → 连续跳跃速率大幅提高',
            s === 0 ? white : s === 1 ? light : accent,
          )}
          {/* 晶格连线 */}
          {ys.map((y) => (
            <path key={`h-${y}`} d={`M70 ${y} H290`} stroke="#334a6e" strokeWidth="1.8" fill="none" />
          ))}
          {xs.map((x) => (
            <path key={`v-${x}`} d={`M${x} 68 V114`} stroke="#334a6e" strokeWidth="1.8" fill="none" />
          ))}
          {/* 跳跃轨迹箭头 */}
          {s === 1 && (
            <>
              {path('M128 98 Q152 80 176 98 l-6 -2 M176 98 l-2 -6', doped, undefined, 2.5)}
              {path('M174 130 Q152 144 130 130 l6 1 M130 130 l2 6', accent, '3 2', 1.8)}
            </>
          )}
          {s === 2 && (
            <>
              {path('M128 100 Q152 84 176 100', doped, '3 2', 2)}
              {path('M184 98 Q208 80 232 98 l-6 -2 M232 98 l-2 -6', doped, undefined, 2.5)}
              {path('M240 130 Q262 142 284 130 l-6 1 M284 130 l-2 6', accent, '3 2', 1.8)}
            </>
          )}
          {/* 晶格原子、空位与杂质 */}
          {ys.map((y) =>
            xs.map((x) => {
              const idKey = `${x}-${y}`
              if (idKey === dopantPos) {
                return (
                  <g key={idKey}>
                    <circle cx={x} cy={y} r="12" fill={doped} stroke={white} strokeWidth="1.5" />
                    {txt(x, y + 4, '杂', dark)}
                  </g>
                )
              }
              if (vacancies.has(idKey)) {
                return (
                  <g key={idKey}>
                    <circle cx={x} cy={y} r="12" fill={dark} stroke={accent} strokeWidth="2" strokeDasharray="3 2" />
                    {txt(x, y + 4, s === 2 ? 'V⁻' : 'V', accent)}
                  </g>
                )
              }
              return (
                <g key={idKey}>
                  <circle cx={x} cy={y} r="11" fill={si} stroke={plug} strokeWidth="1.2" />
                  {txt(x, y + 4, 'Si', white)}
                </g>
              )
            }),
          )}
          {txt(
            180,
            156,
            s === 0
              ? '绿球：替位杂质　虚线圆：晶格空位 V'
              : s === 1
                ? '邻近有空位时单跳 ∝ exp(−E_m/kT)'
                : '重掺杂移动费米能级，带电空位浓度成倍增加',
            s === 1 ? light : white,
          )}
          {txt(
            180,
            180,
            s === 0
              ? '无空位时替位杂质难以直接换位，扩散极慢'
              : s === 1
                ? '空位比例 ∝ exp(−E_f/kT)，宏观 D ∝ exp(−(E_f+E_m)/kT)'
                : '高温或重掺杂下，空位辅助扩散速率显著加快',
            white,
          )}
        </>
      )
      break
    }

    case 'ch08-s1': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 离子源电离与高压引出混合束'
              : s === 1
                ? '② 质量分析磁铁按荷质比筛选纯束'
                : '③ 扫描注入与法拉第杯剂量积分',
            white,
            13,
          )}
          {s === 0 && (
            <>
              <rect x="24" y="56" width="76" height="68" rx="6" fill="#243554" stroke={metal} strokeWidth="2" />
              {txt(62, 84, '离子源', white)}
              {txt(62, 104, 'BF₃ 气体', accent)}
              {rect(114, 52, 8, 24, mask)}
              {rect(114, 104, 8, 24, mask)}
              {txt(126, 44, '引出加速 V', light)}
              {path('M100 76 H246 l-6 -4 M246 76 l-6 4', accent, undefined, 2.5)}
              {path('M100 90 H246 l-6 -4 M246 90 l-6 4', defect, undefined, 2.5)}
              {path('M100 104 H246 l-6 -4 M246 104 l-6 4', doped, undefined, 2.5)}
              {txt(296, 78, 'B⁺ (11)', accent)}
              {txt(296, 94, 'F⁺ (19)', defect)}
              {txt(296, 110, 'BF₂⁺ (49)', doped)}
              {txt(180, 150, '同加速电压下，混合组分获得相同动能 qV', white)}
            </>
          )}
          {s === 1 && (
            <>
              <rect x="94" y="38" width="132" height="114" rx="10" fill="#243554" stroke={metal} strokeWidth="1.8" />
              {txt(160, 54, '偏转磁场 B ⊗', metal)}
              {path('M24 118 H94', white, undefined, 2.5)}
              {txt(56, 108, '混合束', white)}
              {path('M94 118 Q134 118 144 64', defect, '4 3', 2)}
              {txt(118, 74, '轻离子', defect)}
              {path('M94 118 Q166 118 216 78 H332 l-6 -4 M332 78 l-6 4', accent, undefined, 2.8)}
              {path('M94 118 Q174 118 242 102', doped, '4 3', 2)}
              {txt(186, 134, '重离子 r 大', doped)}
              {rect(244, 42, 8, 26, mask)}
              {rect(244, 88, 8, 56, mask)}
              {txt(286, 104, '分析狭缝', white)}
              {txt(294, 68, '纯化目标束', accent)}
            </>
          )}
          {s === 2 && (
            <>
              {path('M24 90 H86', accent, undefined, 2.5)}
              {txt(52, 80, '纯离子束', accent)}
              {rect(86, 66, 30, 8, mask)}
              {rect(86, 106, 30, 8, mask)}
              {txt(101, 56, '扫描偏转', light)}
              {[60, 78, 98, 116].map((y) => (
                <path
                  key={`scan-${y}`}
                  d={`M116 90 L186 ${y}`}
                  stroke={accent}
                  strokeWidth="1.8"
                  fill="none"
                />
              ))}
              {path('M166 44 H210 V136 H166', metal, undefined, 3)}
              {rect(188, 54, 8, 72, si)}
              {txt(192, 38, '法拉第杯', metal)}
              {txt(178, 152, '晶圆', white)}
              {path('M210 90 H248 l-5 -4 M248 90 l-5 4', light, undefined, 2)}
              {txt(229, 80, 'I(t)', light)}
              <rect x="248" y="64" width="90" height="52" rx="6" fill="#243554" stroke={accent} strokeWidth="2" />
              {txt(293, 84, '束流积分器', accent)}
              {txt(293, 104, 'Q = ∫I dt/qA', white)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '源气体电离含多种杂离子，须经质量分析提纯'
              : s === 1
                ? '偏转半径 r ∝ √(m/q)，调磁场只让目标离子出射'
                : '实时积分束流与时间，精确控制晶圆注入总剂量',
            white,
          )}
        </>
      )
      break
    }

    case 'ch08-s2': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '离子射程分布：投影射程 R_p 与展宽 ΔR_p'
              : s === 1
                ? '能量效应：提高能量使分布更深更宽'
                : '沟道效应：0° 注入出现深尾，7° 倾角抑制',
            white,
            13,
          )}
          {path('M46 40 V142 H330', white, undefined, 1.5)}
          {txt(26, 50, 'N(x)', white)}
          {txt(316, 158, '深度 x', white)}
          {s === 0 && (
            <>
              <path
                d="M80 142 C110 142 126 56 156 56 C186 56 202 142 232 142 Z"
                fill="#57ddc224"
                stroke={accent}
                strokeWidth="2.5"
              />
              {path('M156 56 V142', accent, '4 3', 1.5)}
              {txt(156, 48, '峰值 N_p', white)}
              {txt(156, 158, 'R_p', accent)}
              {path('M126 98 H186', light, undefined, 2)}
              {path('M126 94 V102 M186 94 V102', light, undefined, 2)}
              {txt(222, 98, '2ΔR_p', light)}
            </>
          )}
          {s === 1 && (
            <>
              {path('M68 142 C94 142 106 54 128 54 C150 54 162 142 188 142', plug, '4 3', 1.8)}
              {txt(116, 46, '低能 E₁', plug)}
              <path
                d="M122 142 C164 142 186 82 224 82 C262 82 284 142 324 142 Z"
                fill="#8bd45024"
                stroke={doped}
                strokeWidth="2.5"
              />
              {path('M140 62 L204 78 l-7 -4 M204 78 l-7 3', light, undefined, 1.8)}
              {txt(234, 72, '高能 E₂', doped)}
              {txt(180, 158, 'R_p↑，ΔR_p↑，等剂量 N_p↓', doped)}
            </>
          )}
          {s === 2 && (
            <>
              {path('M80 142 C108 142 122 56 146 56 C170 56 184 142 212 142', accent, undefined, 2.5)}
              {txt(124, 48, '7° 倾角（抑制）', accent)}
              {path('M80 142 C108 142 124 66 146 66 C176 66 206 116 318 140', defect, undefined, 2.5)}
              {path('M258 106 L246 122 l7 -2 M246 122 l1 -7', defect, undefined, 1.8)}
              {txt(264, 98, '0° 沟道拖尾', defect)}
              {txt(184, 158, '晶向通道导致深穿透', defect)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '核碰撞与电子阻止共同决定离子停止深度分布'
              : s === 1
                ? '剂量相同时曲线下面积守恒，展宽增大使峰值降低'
                : '晶圆偏转约 7° 可抑制沟道效应，使射程分布更可控',
            white,
          )}
        </>
      )
      break
    }

    case 'ch08-s5': {
      const s = Math.max(0, Math.min(step, 2))
      const xs = [64, 102, 140, 178, 216, 254, 292]
      const disorderedSi = [
        [68, 62],
        [96, 74],
        [136, 58],
        [170, 72],
        [214, 60],
        [248, 76],
        [286, 62],
        [78, 96],
        [124, 92],
        [162, 100],
        [204, 94],
        [258, 98],
        [296, 92],
      ]
      const interstitials = [
        [114, 66],
        [192, 68],
        [146, 86],
        [232, 84],
      ]

      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 注入态：晶格非晶损伤，杂质处间隙位'
              : s === 1
                ? '② 固相外延（SPE）：单晶界面向上修复'
                : '③ 高温激活：杂质迁入替位并释放载流子',
            white,
            13,
          )}
          {/* 底部完好单晶衬底 */}
          {rect(36, 112, 288, 42, '#22324f')}
          {xs.map((x) => (
            <circle key={`sub-${x}`} cx={x} cy={130} r="7" fill={si} stroke={plug} strokeWidth="1.2" />
          ))}
          {txt(180, 150, '完好单晶硅衬底（籽晶）', white)}

          {s === 0 && (
            <>
              {rect(36, 46, 288, 66, '#3a273c')}
              {path('M36 112 Q96 106 156 112 T276 112 T324 112', defect, undefined, 2)}
              {disorderedSi.map(([x, y]) => (
                <circle key={`dis-${x}-${y}`} cx={x} cy={y} r="6" fill={si} stroke={defect} strokeWidth="1" />
              ))}
              {interstitials.map(([x, y]) => (
                <circle key={`int-${x}-${y}`} cx={x} cy={y} r="5.5" fill={doped} stroke={white} strokeWidth="1" />
              ))}
              {txt(106, 40, '非晶/点缺陷层', defect)}
              {txt(254, 40, '间隙杂质（未激活）', doped)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(36, 46, 288, 34, '#3a273c')}
              {rect(36, 80, 288, 32, '#22324f')}
              {disorderedSi.slice(0, 7).map(([x, y]) => (
                <circle key={`am-${x}-${y}`} cx={x} cy={y - 4} r="6" fill={si} stroke={defect} strokeWidth="1" />
              ))}
              {xs.map((x) => (
                <circle key={`reg-${x}`} cx={x} cy={98} r="7" fill={si} stroke={accent} strokeWidth="1.4" />
              ))}
              {path('M36 80 H324', accent, '5 3', 2)}
              {[102, 178, 254].map((x) => (
                <path key={`up-${x}`} d={`M${x} 106 V68 l-4 6 M${x} 68 l4 6`} stroke={accent} strokeWidth="2" fill="none" />
              ))}
              {txt(180, 40, '550–650°C：a/c 界面向上外延重排', accent)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(36, 46, 288, 66, '#22324f')}
              {[64, 96].map((y) =>
                xs.map((x) => {
                  const isDopant =
                    (y === 64 && (x === 102 || x === 178 || x === 254)) || (y === 96 && x === 140)
                  return (
                    <circle
                      key={`act-${x}-${y}`}
                      cx={x}
                      cy={y}
                      r="7"
                      fill={isDopant ? doped : si}
                      stroke={isDopant ? light : plug}
                      strokeWidth={isDopant ? '2' : '1.2'}
                    />
                  )
                }),
              )}
              {[86, 206, 272].map((x) => (
                <ellipse key={`eor-${x}`} cx={x} cy={112} rx="8" ry="3.5" fill="none" stroke={defect} strokeWidth="1.8" />
              ))}
              {txt(126, 40, '替位杂质已电激活', doped)}
              {txt(268, 40, '红环: EOR 缺陷', defect)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '注入态晶格混乱且未电离，测得方块电阻极高'
              : s === 1
                ? '低温固相外延快速恢复单晶结构，但激活尚不充分'
                : '高温提升替位激活率，同时需平衡扩散与 EOR 残余缺陷',
            white,
          )}
        </>
      )
      break
    }

    case 'ch08-s6': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? 'TED 根源：注入损伤释放过饱和自间隙 I'
              : s === 1
                ? '长时退火：B-I 对驱动瞬态增强扩散'
                : '超浅结退火：高温毫秒尖峰兼顾激活与浅结',
            white,
            13,
          )}
          {/* 右侧公共坐标系：硼浓度深度分布 */}
          {path('M186 44 V142 H334', white, undefined, 1.5)}
          {txt(214, 42, 'B 浓度', white)}
          {txt(316, 158, '深度 x', white)}
          {path('M228 48 V142', accent, '3 3', 1.3)}
          {txt(228, 158, '目标 x_j', accent)}

          {s === 0 && (
            <>
              {/* 左侧物理机理 */}
              {rect(24, 46, 134, 96, '#243554')}
              {txt(91, 40, '硅内点缺陷分布', light)}
              {[48, 76, 106, 134].map((x) => (
                <circle key={`b0-${x}`} cx={x} cy={62} r="5.5" fill={doped} />
              ))}
              {txt(91, 78, '浅层硼 B', doped)}
              <ellipse cx="91" cy="116" rx="34" ry="12" fill="#ff8f8e26" stroke={defect} strokeWidth="1.8" />
              {[72, 85, 98, 110].map((x) => (
                <circle key={`i0-${x}`} cx={x} cy={116} r="3" fill={defect} />
              ))}
              {[70, 112].map((x) => (
                <path key={`rel-${x}`} d={`M${x} 104 V84 l-3 5 M${x} 84 l3 5`} stroke={defect} strokeWidth="1.8" fill="none" />
              ))}
              {txt(91, 138, '{311} 释放自间隙 I', defect)}
              {/* 右侧初始分布 */}
              {path('M186 54 Q212 58 228 140', doped, undefined, 2.5)}
              {txt(284, 86, '注入初始浅结', doped)}
            </>
          )}
          {s === 1 && (
            <>
              {/* 左侧长时退火 T(t) */}
              {txt(91, 42, '常规/长时退火 T(t)', defect)}
              {path('M34 52 V132 H152', white, undefined, 1.4)}
              {path('M34 132 L56 72 H122 L144 132', defect, undefined, 2.5)}
              {txt(89, 106, '热预算大', defect)}
              {txt(148, 146, 't', white)}
              {/* 右侧 TED 外扩 */}
              {path('M186 54 Q212 58 228 140', plug, '3 3', 1.6)}
              {path('M186 76 Q248 82 308 140', defect, undefined, 2.5)}
              {path('M232 112 H286 l-6 -4 M286 112 l-6 4', defect, undefined, 2)}
              {txt(282, 72, 'TED 结深外扩', defect)}
            </>
          )}
          {s === 2 && (
            <>
              {/* 左侧毫秒尖峰退火 T(t) */}
              {txt(91, 42, '尖峰/毫秒激光退火', accent)}
              {path('M34 52 V132 H152', white, undefined, 1.4)}
              {path('M34 132 L56 78 H122 L144 132', plug, '3 3', 1.4)}
              {path('M70 132 L88 50 L106 132', accent, undefined, 2.6)}
              {txt(92, 148, '高温极短时', accent)}
              {/* 右侧超浅结锁定 */}
              {path('M186 76 Q248 82 308 140', defect, '3 3', 1.5)}
              {path('M186 52 Q216 58 236 140', accent, undefined, 2.6)}
              {txt(284, 72, '高激活 + 超浅结', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '注入损伤留下大量过饱和自间隙 I，是 TED 的驱动源'
              : s === 1
                ? '低势垒 B-I 对快速扩散，使硼结深远超热平衡预期'
                : '电激活势垒高于扩散势垒，极短高温退火可锁住浅结',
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
