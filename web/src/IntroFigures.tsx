import { materials } from './materials'

const { si, dielectric, metal, gate, doped, accent, white, dark, defect, light, mask, resist } = materials

const rect = (x: number, y: number, w: number, h: number, fill: string) => (
  <rect x={x} y={y} width={w} height={h} fill={fill} />
)

const txt = (x: number, y: number, value: string, fill: string = white, size: number = 12) => (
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

// 半对数教学坐标：V_GS ∈ [−0.1, 0.8] V，log10(I_D) ∈ [−12, −3]
const xVg = (vg: number) => 48 + ((vg + 0.1) / 0.9) * 276
const yLog = (logI: number) => 126 - ((logI + 12) / 9) * 86
const idLog = (vg: number, vth: number, ss: number) => {
  const d = vg - vth
  const raw = d <= 0 ? -6 + d / ss : -6 + 1.6 * Math.log10(1 + d / 0.012)
  return Math.max(-12, Math.min(-3, raw))
}
const semiCurve = (vth: number, ss: number) => {
  const pts: string[] = []
  for (let i = 0; i <= 48; i++) {
    const vg = -0.1 + (i * 0.9) / 48
    pts.push(`${i ? 'L' : 'M'}${xVg(vg).toFixed(1)} ${yLog(idLog(vg, vth, ss)).toFixed(1)}`)
  }
  return pts.join(' ')
}

export const introScenes: Record<
  string,
  {
    title: string
    stages: { label: string; note: string }[]
    question: string
    answer: string
  }
> = {
  'ch01-s1': {
    title: '平面工艺：热氧化、开窗、扩散与表面互连',
    stages: [
      {
        label: '热氧化：生长 SiO₂ 掩膜与钝化层',
        note: '硅表面热氧化生成致密 SiO₂；B、P 等掺杂剂在 SiO₂ 中的扩散系数远小于单晶硅，故可兼作掺杂掩膜与表面钝化层，让 PN 结不再裸露。',
      },
      {
        label: '光刻开窗：选择性刻蚀 SiO₂',
        note: '涂覆光刻胶、经掩膜曝光显影后刻蚀 SiO₂ 打开掺杂窗口，其余区域仍被氧化层严密掩蔽。',
      },
      {
        label: '窗口扩散：形成受保护的 PN 结',
        note: '经窗口扩散（现代多用离子注入加退火）掺入硼或磷，在窗口下形成 PN 结；氧化层阻挡非窗口区掺杂并钝化结表面。',
      },
      {
        label: '表面金属互连：多器件集成',
        note: '再生长绝缘介质并刻出接触孔，在表面沉积金属导线连接不同器件的接触区，实现同一硅片上的批量互连。',
      },
    ],
    question: '为什么硅能凭借热氧化 SiO₂ 击败锗成为平面工艺的主流材料？',
    answer:
      'SiO₂ 致密稳定、界面缺陷少，B、P、As 等掺杂剂在其中的扩散系数远小于在单晶硅中，既能做选择性掺杂掩膜，又能钝化硅表面、保护 PN 结不裸露；而 GeO₂ 水溶且热不稳定，无法承担这一角色。',
  },
  'ch01-s2': {
    title: 'NMOS：栅压电场如何形成反型沟道',
    stages: [
      {
        label: 'V_GS = 0：无沟道，两个 PN 结背靠背阻断',
        note: 'P 型衬底表面的空穴未被推开，N⁺ 源、漏与 P 衬底形成背靠背 PN 结，源漏之间没有可导电的电子通道。',
      },
      {
        label: '小正栅压：表面空穴被推开（耗尽）',
        note: '栅氧上的正电压建立垂直电场，把表面多数载流子空穴排斥进衬底，留下带负电的受主离子形成耗尽层，但仍未导通。',
      },
      {
        label: 'V_GS > V_TH：强反型，电子沟道连通源漏',
        note: '电场继续吸引少数载流子电子到 Si/SiO₂ 界面，表面电子浓度超过空穴形成反型层，把 N⁺ 源与 N⁺ 漏连成低阻沟道。',
      },
      {
        label: '加 V_DS：电子沿沟道高速流动',
        note: 'N⁺ 源漏充当电子蓄水池，电子由源经反型层流向漏（传统电流方向相反）；栅极被氧化层绝缘，稳态几乎不取直流电流。',
      },
    ],
    question: '为什么 NMOS 必须在 P 型衬底上做重掺杂 N⁺ 源漏，而不能只靠衬底自身提供电子？',
    answer:
      'P 型衬底中电子是少数载流子、浓度极低，若依赖热产生与复合建立反型层，开关会慢到毫秒甚至秒级；N⁺ 源漏富含电子，可瞬间向沟道注入或抽走电子，使开关达到皮秒级，同时栅极绝缘使稳态控制电流近乎为零。',
  },
  'ch01-s4': {
    title: '阈值电压、亚阈值摆幅与关断漏电',
    stages: [
      {
        label: '半对数坐标：SS 决定关断区斜率',
        note: 'V_GS < V_TH 时 I_D 随栅压指数增长，log I_D 对 V_GS 近似直线；室温 SS = n(kT/q)ln10 ≈ n·60 mV/dec，理想 n = 1 时下限为 60 mV/dec。',
      },
      {
        label: '降低 V_TH：曲线左移，I_OFF 指数上升',
        note: 'SS 不变时把阈值降低 ΔV_TH，关态（V_GS = 0）漏极电流按 10^(ΔV_TH/SS) 倍增，芯片静态功耗随之飙升。',
      },
      {
        label: '减小 SS：同等阈值下压低漏电',
        note: '保持 V_TH 不变，让 SS 由 120 逼近 60 mV/dec（减小 n），关态漏电可下降超过两个数量级，而强反型区的 I_ON 基本不变。',
      },
      {
        label: '设计折中：低 V_TH 与低 I_OFF 需兼得',
        note: '单纯抬高 V_TH 虽能抑漏却牺牲 I_ON；靠高 k 金属栅与多面栅增强静电控制、使 SS 逼近 60 mV/dec，才能同时满足低阈值与低漏电。',
      },
    ],
    question:
      '在 SS 保持 75 mV/dec 不变时，把 NMOS 阈值电压从 0.40 V 降到 0.25 V，V_GS = 0 处的亚阈值漏电约变为原来的多少倍？',
    answer:
      '约 100 倍。亚阈值区 I_D ∝ 10^(V_GS/SS)，阈值降低 ΔV_TH = 0.15 V 等效于在 V_GS = 0 处把栅压提高 0.15 V，故 I_OFF 增大 10^(0.15/0.075) = 10² = 100 倍；若 SS 同时恶化则增幅更大。',
  },
  'ch01-s5': {
    title: '栅控结构演进：平面 → FinFET → GAA',
    stages: [
      {
        label: '平面 MOSFET：单面栅控，底部漏电路径',
        note: '栅极只从沟道顶面施加电场；短沟道时漏极电场易穿透沟道下方体硅，产生 DIBL 与亚阈值漏电。',
      },
      {
        label: 'FinFET：栅极三面包裹直立硅鳍',
        note: '沟道立起成薄鳍，栅介质与金属栅从顶面及左右两侧三面包夹，静电控制显著增强，但鳍底部仍与衬底相连。',
      },
      {
        label: 'GAA 纳米片：四面全环绕栅控',
        note: '横截面（电流方向垂直纸面）：硅纳米片被高 k 介质与金属栅 360° 四面包覆，显著抑制体硅亚表面漏电，并可堆叠多片提升有效沟道宽度。',
      },
      {
        label: '包覆面数增加 → 栅控压过漏极电场',
        note: '栅包围沟道的面数由 1 → 3 → 4，器件特征自然长度 λ 缩短，栅极对沟道电势的屏蔽强于漏极电场，短沟道漏电逐级下降。',
      },
    ],
    question: '从平面 MOSFET 到 FinFET 再到 GAA，栅控能力持续增强的本质几何原因是什么？',
    answer:
      '栅极围绕沟道的包覆面数从 1 面增至 3 面再到 4 面全环绕，且沟道厚度/宽度缩小，使静电特征长度 λ 减小；栅电场对沟道电势的控制强过漏极电场的穿透，从而抑制 DIBL 与亚阈值漏电。',
  },
}

export function IntroDiagram({ id, step, caption }: { id: string; step: number; caption: string }) {
  const svg = { display: 'block', width: '100%', height: 'auto', background: dark, borderRadius: 8 }
  let drawing

  switch (id) {
    case 'ch01-s1': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            20,
            s === 0
              ? '① 热氧化：生长致密 SiO₂'
              : s === 1
                ? '② 光刻开窗：刻蚀 SiO₂ 暴露硅'
                : s === 2
                  ? '③ 窗口扩散：掺杂成结'
                  : '④ 表面金属互连',
            white,
            13,
          )}
          {rect(28, 118, 304, 40, si)}
          {s === 0 && (
            <>
              {rect(28, 106, 304, 12, dielectric)}
              {arrowDown(90, 32, 100, accent)}
              {arrowDown(270, 32, 100, accent)}
              {txt(180, 56, 'O₂ / H₂O 氧化剂', accent)}
              {txt(180, 96, 'SiO₂：掩膜 + 钝化', light)}
              {txt(180, 140, 'P 型 Si 衬底', white)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(28, 106, 104, 12, dielectric)}
              {rect(228, 106, 104, 12, dielectric)}
              {rect(28, 92, 104, 14, resist)}
              {rect(228, 92, 104, 14, resist)}
              {arrowDown(76, 32, 86, light)}
              {arrowDown(284, 32, 86, light)}
              {txt(180, 56, '光刻胶显影后开窗', accent)}
              {txt(180, 100, '窗口', white)}
              {txt(180, 140, 'P 型 Si 衬底', white)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(28, 106, 104, 12, dielectric)}
              {rect(228, 106, 104, 12, dielectric)}
              <path d="M126 118 H234 V134 Q234 146 216 146 H144 Q126 146 126 134 Z" fill={doped} />
              {arrowDown(146, 66, 108, doped)}
              {arrowDown(214, 66, 108, doped)}
              {txt(90, 56, '掺杂剂', accent)}
              {txt(270, 56, 'SiO₂ 阻挡', light)}
              {txt(180, 138, 'N⁺ 扩散区 / PN 结', dark)}
              {txt(72, 150, 'P 型 Si 衬底', white, 11)}
            </>
          )}
          {s === 3 && (
            <>
              {rect(28, 106, 304, 12, dielectric)}
              {rect(56, 118, 62, 20, doped)}
              {rect(242, 118, 62, 20, doped)}
              {rect(80, 88, 14, 30, metal)}
              {rect(266, 88, 14, 30, metal)}
              {rect(60, 76, 240, 12, metal)}
              {txt(180, 56, '表面金属导线连接两个独立器件的接触区', accent)}
              {txt(180, 100, '绝缘介质隔离', light, 10)}
              {txt(87, 132, '接触区 A', dark, 9)}
              {txt(273, 132, '接触区 B', dark, 9)}
              {txt(180, 150, 'P 型 Si 衬底', white, 11)}
            </>
          )}
          {txt(
            180,
            178,
            s === 0
              ? 'SiO₂ 阻挡掺杂并钝化表面，PN 结不再裸露'
              : s === 1
                ? '仅在开窗处暴露硅，其余仍由氧化层掩蔽'
                : s === 2
                  ? '非窗口区被 SiO₂ 掩蔽，结区位于钝化层下'
                  : '刻接触孔并沉积金属，在绝缘层上实现互连',
            white,
          )}
        </>
      )
      break
    }

    case 'ch01-s2': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            20,
            s === 0
              ? '① V_GS = 0：无电子沟道'
              : s === 1
                ? '② 小正栅压：表面耗尽'
                : s === 2
                  ? '③ V_GS > V_TH：形成反型沟道'
                  : '④ 加 V_DS：电子沿沟道流动',
            white,
            13,
          )}
          {rect(24, 112, 312, 44, si)}
          {rect(36, 112, 74, 20, doped)}
          {rect(250, 112, 74, 20, doped)}
          {rect(110, 104, 140, 8, dielectric)}
          {rect(110, 80, 140, 24, gate)}
          {txt(180, 97, '栅极', white)}
          {txt(73, 98, 'N⁺ 源', dark)}
          {txt(287, 98, 'N⁺ 漏', dark)}
          {s === 0 && (
            <>
              {[122, 146, 170, 194, 218, 242].map((x) => (
                <circle key={`h-${x}`} cx={x} cy={120} r="4.5" fill={white} opacity="0.6" />
              ))}
              {txt(180, 56, 'V_GS = 0 V，无栅电场', accent)}
              {txt(180, 142, 'P 型衬底：空穴多数', white)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(110, 112, 140, 24, '#2b3e63')}
              {[132, 156, 180, 204, 228].map((x) => (
                <circle key={`ion-${x}`} cx={x} cy={126} r="3" fill={defect} />
              ))}
              {[142, 218].map((x) => (
                <path key={`ef-${x}`} d={`M${x} 96 V108`} stroke={accent} strokeWidth="1.6" fill="none" />
              ))}
              {txt(180, 56, 'V_GS > 0：排斥表面空穴', accent)}
              {txt(180, 142, '表面耗尽层，仍未反型', white)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(110, 112, 140, 28, '#2b3e63')}
              {rect(110, 112, 140, 7, accent)}
              {[142, 218].map((x) => (
                <path key={`ef-${x}`} d={`M${x} 96 V110`} stroke={accent} strokeWidth="1.6" fill="none" />
              ))}
              {txt(180, 56, 'V_GS > V_TH：强反型，电子沟道形成', accent)}
              {txt(180, 142, '电子反型层连通源漏', accent)}
            </>
          )}
          {s === 3 && (
            <>
              {rect(110, 112, 140, 28, '#2b3e63')}
              {rect(110, 112, 140, 7, accent)}
              {rect(64, 104, 18, 8, metal)}
              {rect(278, 104, 18, 8, metal)}
              {[126, 150, 174, 198, 222].map((x) => (
                <circle key={`el-${x}`} cx={x} cy={116} r="3" fill={light} />
              ))}
              {path('M124 128 H236 l-6 -4 M236 128 l-6 4', light, undefined, 2)}
              {txt(180, 56, 'V_GS > V_TH 且 V_DS > 0', accent)}
              {txt(180, 142, '电子由源流向漏，栅极无直流电流', light)}
            </>
          )}
          {txt(
            180,
            178,
            s === 0
              ? '背靠背 PN 结阻断电流，源漏间不存在电子通道'
              : s === 1
                ? '垂直电场推开空穴，留下负受主离子形成耗尽区'
                : s === 2
                  ? '栅氧绝缘，栅压隔空把电子吸引到硅表面形成沟道'
                  : 'N⁺ 源漏提供电子蓄水池，实现皮秒级高速开关',
            white,
          )}
        </>
      )
      break
    }

    case 'ch01-s4': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            20,
            s === 0
              ? '① 半对数坐标：SS 决定关断斜率'
              : s === 1
                ? '② 降低阈值：曲线左移，漏电上升'
                : s === 2
                  ? '③ 陡峭 SS：同等阈值压低漏电'
                  : '④ 低阈值与低漏电的设计窗口',
            white,
            13,
          )}
          {path('M48 38 V126 H328', white, undefined, 1.5)}
          {path(`M${xVg(0).toFixed(1)} 38 V126`, mask, '4 3', 1)}
          {txt(79, 138, '0', white)}
          {txt(171, 138, '0.3 V', white)}
          {txt(263, 138, '0.6 V', white)}
          {txt(316, 138, 'V_GS', white)}
          {s === 0 && (
            <>
              {path(semiCurve(0.30, 0.060), accent, undefined, 2.4)}
              {path(semiCurve(0.30, 0.120), defect, undefined, 2.4)}
              {txt(112, 58, '60 mV/dec', accent)}
              {txt(250, 98, '120 mV/dec', defect)}
            </>
          )}
          {s === 1 && (
            <>
              {path(semiCurve(0.40, 0.075), defect, '5 3', 2)}
              {path(semiCurve(0.25, 0.075), accent, undefined, 2.4)}
              {path('M198 70 H158 l6 -4 M158 70 l6 4', light, undefined, 2)}
              {path('M95 100 V119 l-4 -6 M95 119 l4 -6', light, undefined, 2)}
              {txt(100, 58, '降低 V_TH：左移', accent)}
              {txt(250, 98, '同 SS 下 I_OFF ×100', light)}
            </>
          )}
          {s === 2 && (
            <>
              {path(semiCurve(0.25, 0.120), defect, undefined, 2.4)}
              {path(semiCurve(0.25, 0.060), accent, undefined, 2.4)}
              {path('M95 88 V108 l-4 -6 M95 108 l4 -6', light, undefined, 2)}
              {txt(100, 58, 'V_TH 不变', light)}
              {txt(250, 98, 'I_OFF 差逾百倍', accent)}
            </>
          )}
          {s === 3 && (
            <>
              {path('M48 106 H328', light, '4 3', 1.2)}
              {path(semiCurve(0.40, 0.060), white, '4 3', 1.8)}
              {path(semiCurve(0.25, 0.120), defect, undefined, 2.2)}
              {path(semiCurve(0.25, 0.060), accent, undefined, 2.4)}
              {txt(96, 58, '低 V_TH + 陡 SS', accent)}
              {txt(260, 98, 'I_OFF 上限', light)}
            </>
          )}
          {txt(
            180,
            178,
            s === 0
              ? '纵轴 log I_D，横轴 V_GS；SS = n·60 mV/dec'
              : s === 1
                ? 'V_TH 降 0.15 V（SS = 75）→ I_OFF 增大 100 倍'
                : s === 2
                  ? 'SS 120→60 mV/dec：同等 V_TH 下漏电降约百倍'
                  : '抬 V_TH 抑漏会牺牲 I_ON；SS 逼近 60 方可兼得',
            white,
          )}
        </>
      )
      break
    }

    case 'ch01-s5': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            20,
            s === 0
              ? '① 平面 MOSFET：单面栅控'
              : s === 1
                ? '② FinFET：三面包裹硅鳍'
                : s === 2
                  ? '③ GAA 横截面：四面全环绕纳米片'
                  : '④ 栅控包覆面数与漏电趋势',
            white,
            13,
          )}
          {s === 0 && (
            <>
              {rect(28, 114, 304, 42, si)}
              {rect(48, 114, 76, 18, doped)}
              {rect(236, 114, 76, 18, doped)}
              {rect(124, 106, 112, 8, dielectric)}
              {rect(124, 82, 112, 24, gate)}
              {rect(124, 114, 112, 7, accent)}
              {path('M240 148 H120 l6 -4 M120 148 l6 4', defect, '4 3', 2)}
              {txt(180, 56, '栅极仅从顶面单面控栅', accent)}
              {txt(86, 98, 'N⁺ 源', dark)}
              {txt(180, 98, '栅极', white)}
              {txt(274, 98, 'N⁺ 漏', dark)}
              {txt(180, 136, '体硅亚表面漏电路径', defect)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(28, 140, 304, 16, si)}
              {rect(156, 82, 48, 58, si)}
              {rect(152, 76, 56, 6, dielectric)}
              {rect(150, 82, 6, 58, dielectric)}
              {rect(204, 82, 6, 58, dielectric)}
              {rect(112, 72, 136, 12, gate)}
              {rect(112, 84, 38, 56, gate)}
              {rect(210, 84, 38, 56, gate)}
              {[
                'M180 76 V84',
                'M132 108 H148 l-5 -4 M148 108 l-5 4',
                'M228 108 H212 l5 -4 M212 108 l5 4',
              ].map((d, i) => (
                <path key={`fg-${i}`} d={d} stroke={accent} strokeWidth="1.6" fill="none" />
              ))}
              {txt(180, 56, 'FinFET：三面包裹硅鳍', accent)}
              {txt(78, 98, '三面栅控', white)}
              {txt(180, 98, '硅鳍 Fin', white)}
              {txt(282, 98, '顶部与两侧', white)}
              {txt(180, 134, '鳍底仍连体硅，存在漏电死角', defect)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(112, 70, 136, 84, gate)}
              {rect(124, 82, 112, 60, dielectric)}
              {rect(136, 94, 88, 36, si)}
              {txt(180, 56, 'GAA 横截面：栅极四面 360° 全环绕', accent)}
              {txt(180, 116, '实心 Si 纳米片', white, 11)}
              {path('M92 98 H130', light, undefined, 1)}
              {txt(66, 101, '高 k 介质', light, 10)}
              {path('M88 128 H118', white, undefined, 1)}
              {txt(66, 131, '金属栅', white, 10)}
              <circle cx={290} cy={98} r="7" fill="none" stroke={accent} strokeWidth="1.6" />
              <circle cx={290} cy={98} r="2.2" fill={accent} />
              {txt(290, 122, '电流垂直纸面', accent, 10)}
            </>
          )}
          {s === 3 && (
            <>
              {txt(70, 56, '平面 · 1 面', white)}
              {txt(180, 56, 'FinFET · 3 面', white)}
              {txt(290, 56, 'GAA · 4 面', white)}
              {rect(44, 106, 52, 18, si)}
              {rect(48, 106, 12, 8, doped)}
              {rect(80, 106, 12, 8, doped)}
              {rect(62, 102, 24, 4, dielectric)}
              {rect(62, 90, 24, 12, gate)}
              {path('M92 118 H48 l5 -3 M48 118 l5 3', defect, undefined, 1.5)}
              {rect(154, 118, 52, 10, si)}
              {rect(172, 84, 16, 34, si)}
              {rect(158, 76, 44, 8, gate)}
              {rect(158, 84, 14, 34, gate)}
              {rect(188, 84, 14, 34, gate)}
              {rect(264, 118, 52, 10, si)}
              {rect(272, 80, 36, 38, gate)}
              {rect(276, 88, 28, 6, si)}
              {rect(276, 104, 28, 6, si)}
              {rect(266, 86, 6, 32, doped)}
              {rect(308, 86, 6, 32, doped)}
              {txt(70, 138, '漏电高', defect)}
              {txt(180, 138, '漏电降', light)}
              {txt(290, 138, '漏电更低', accent)}
            </>
          )}
          {txt(
            180,
            178,
            s === 0
              ? '漏极电场穿透下方体硅，引发 DIBL 与亚阈值漏电'
              : s === 1
                ? '三面电场夹持薄鳍，静电控制与漏电均优于平面器件'
                : s === 2
                  ? 'ALD 保形包覆介质与金属栅，四面栅控增强静电控制、抑制漏电'
                  : '包覆 1→3→4 面使 λ 缩短，栅控压过漏极电场',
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
