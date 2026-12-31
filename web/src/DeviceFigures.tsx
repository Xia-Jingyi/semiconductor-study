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

export const deviceScenes: Record<
  string,
  {
    title: string
    stages: { label: string; note: string }[]
    question: string
    answer: string
  }
> = {
  'ch02-s2': {
    title: '浅沟槽隔离（STI）工艺流程',
    stages: [
      {
        label: '硬掩模与浅槽刻蚀',
        note: '先长垫氧（Pad Oxide）缓冲应力并沉积 Si₃N₄ 硬掩模，再用定向干法刻蚀切出带微倾角的硅浅沟槽。',
      },
      {
        label: '热衬氧与介质填槽',
        note: '槽内热氧化生成衬氧（Liner Oxide）以修复损伤并圆化拐角，随后用 HDP-CVD/FCVD 过填充 SiO₂。',
      },
      {
        label: 'CMP 止于氮化硅',
        note: '化学机械抛光去除槽外多余 SiO₂，以高硬度 Si₃N₄ 为抛光停止层实现全局平坦化。',
      },
      {
        label: '去氮化硅与孤岛成形',
        note: '热磷酸选择性剥离 Si₃N₄ 并轻蚀垫氧，暴露出平整的有源区（AA）硅孤岛与 STI 隔离区。',
      },
    ],
    question: 'STI 填槽前为什么要先做槽内热衬氧（Liner Oxide）并圆化沟槽拐角？',
    answer:
      '热衬氧可修复干法刻蚀造成的侧壁晶格损伤并降低界面态，同时圆化沟槽顶/底拐角以削弱电场集中，避免寄生拐角导通引起的亚阈值“驼峰”漏电（Kink Effect）。',
  },
  'ch02-s4': {
    title: 'Halo、LDD、侧墙与重掺源漏自对准',
    stages: [
      {
        label: '大倾角 Halo 注入',
        note: '先以栅极为掩模大倾角注入与衬底同型的 P⁺ 杂质（Halo/Pocket）至沟道边缘下方，提高局部掺杂以抑制短沟道效应与穿通。',
      },
      {
        label: '轻掺漏 LDD 注入',
        note: '随后垂直低能轻掺注入形成浅结 N⁻ LDD，叠加在 Halo 上方，缓和漏端横向峰值电场。',
      },
      {
        label: '侧墙（Spacer）形成',
        note: '全表面共形沉积 Si₃N₄/SiO₂ 后无掩模各向异性回刻，在栅两侧保留精确宽度的绝缘侧墙。',
      },
      {
        label: '重掺源漏（HDD）注入',
        note: '以栅极加侧墙为掩模进行高剂量 N⁺ 注入，将深结推离沟道同时显著降低外源漏串联电阻。',
      },
    ],
    question: '为什么先进 MOSFET 要先做轻掺 LDD、再做侧墙和重掺源漏（HDD），而不是直接一次重掺？',
    answer:
      '直接重掺会在栅边形成陡峭深结，加剧短沟道效应与热载流子注入（HCI）；LDD 缓和栅边电场，侧墙将重掺深结推离沟道，兼顾可靠性与低接触电阻。',
  },
  'ch02-s6': {
    title: '替代金属栅（Gate Last / RMG）流程',
    stages: [
      {
        label: '伪栅与高温激活',
        note: '先用伪多晶硅栅（Dummy Poly）完成侧墙、源漏注入及约 1000°C 尖峰退火，避开高温对高 k 与金属栅的破坏。',
      },
      {
        label: 'ILD0 沉积与 CMP 露顶',
        note: '沉积层间介质 ILD0 包埋器件，经 CMP 精确平坦化至伪多晶硅栅顶面完全暴露。',
      },
      {
        label: '选择性掏空伪栅',
        note: '用高选择比刻蚀移除伪多晶硅，保留侧墙与 ILD0 围成的精准栅沟槽。',
      },
      {
        label: '低温沉积 HKMG 与 CMP',
        note: '在沟槽内低温共形沉积高 k 介质、功函数金属（WFM）与低阻填充金属，经金属 CMP 平坦化成形。',
      },
    ],
    question: '为什么高 k 金属栅（HKMG）主流采用 Gate Last（先源漏后换栅）而非 Gate First？',
    answer:
      '源漏激活需约 1000°C 高温退火，若提前做好 HKMG 会引发高 k 结晶、界面层增厚与功函数漂移（导致 V_th 失控）；Gate Last 将 HKMG 移至高温退火之后，有效规避高温退火阶段的热预算冲突。',
  },
  'ch02-s7': {
    title: '沟道演进：平面、FinFET 与 GAA 纳米片',
    stages: [
      {
        label: '平面 MOSFET（单面栅控）',
        note: '栅极仅从沟道正上方单面控栅，短沟道下漏极电场易穿透下方体硅引发 DIBL 与亚阈值漏电。',
      },
      {
        label: 'FinFET（三面鳍式包围）',
        note: '硅沟道立起为薄鳍（Fin），栅极从顶部与左右三面包围沟道，显著增强静电控制力。',
      },
      {
        label: 'GAA 纳米片（四面全环绕）',
        note: '堆叠水平硅纳米片被高 k 与金属栅四面 360° 全包围，强力抑制底部漏电路径并提供更高有效沟道宽度。',
      },
    ],
    question: '从平面器件到 FinFET 再到 GAA 纳米片，栅控能力持续提升的本质几何原因是什么？',
    answer:
      '栅极包围沟道的面数从 1 面增至 3 面再增至 4 面（全环绕），特征自然长度 λ 不断缩短，栅电场对沟道电势的静电屏蔽远强于漏极电场，从而强力抑制短沟道效应。',
  },
  'ch06-s2': {
    title: '干氧/湿氧热氧化：耗硅厚度约占氧化层 44%',
    stages: [
      {
        label: '原始硅表面基准',
        note: '氧化前硅片表面位于基准线 y₀；热氧化并非外加薄膜沉积，而是消耗表层单晶硅向内生长 SiO₂。',
      },
      {
        label: '干氧氧化（O₂，致密慢长）',
        note: 'Si + O₂ → SiO₂，生长慢但氧化层致密、界面态低，同样遵循耗硅厚度约占氧化层 44%、56% 高出原表面的规律，适合高质量薄栅氧与垫氧。',
      },
      {
        label: '湿氧氧化（H₂O，快速生长）',
        note: 'Si + 2H₂O → SiO₂ + 2H₂，速率快数倍；与干氧均适用同一体积膨胀比例：每长厚度 x_ox 约消耗 0.44 x_ox 硅，0.56 x_ox 高出原表面。',
      },
    ],
    question: '热氧化生长 100 nm 的 SiO₂ 会消耗多少纳米的硅？为什么新氧化层总厚度超过被消耗硅的厚度？',
    answer:
      '消耗约 44 nm 的硅（另有 56 nm 位于原硅表面之上）。因为 SiO₂ 的摩尔体积约为单晶硅的 2.27 倍（1 / 0.44），氧化反应伴随明显的体积膨胀。',
  },
  'ch06-s3': {
    title: 'Deal-Grove 模型：反应限制向扩散限制过渡',
    stages: [
      {
        label: '薄氧化层：界面反应限制',
        note: '氧化层极薄时（x ≪ A），氧化剂几乎无阻穿过，C_i ≈ C*，速率由界面反应主导，厚度线性增长（x ∝ t）。',
      },
      {
        label: '过渡区：扩散与反应共同制约',
        note: '随氧化层增厚，氧化剂穿过 SiO₂ 的扩散阻力增大，界面浓度 C_i 明显下降，氧化速率逐渐放缓。',
      },
      {
        label: '厚氧化层：扩散限制（抛物线律）',
        note: '氧化层很厚时（x ≫ A），扩散远慢于界面反应，C_i → 0，厚度转入抛物线增长（x² ≈ Bt，即 x ∝ √t）。',
      },
    ],
    question: '根据 Deal-Grove 模型，为什么热氧化层越厚，继续增厚相同厚度所需的时间就越长？',
    answer:
      '新氧化反应发生在 SiO₂/Si 界面，氧化剂必须穿过已有 SiO₂ 扩散到达界面；膜越厚，浓度梯度 (C* − C_i)/x_ox 越小、扩散通量越低，最终进入 x ∝ √t 的抛物线扩散限制区。',
  },
  'ch06-s5': {
    title: 'LOCOS 局部氧化与“鸟嘴”（Bird’s Beak）发展',
    stages: [
      {
        label: '垫氧与氮化硅图形化',
        note: '先长薄垫氧缓冲应力，再沉积并刻蚀 Si₃N₄ 阻挡层，仅暴露两侧隔离场区的硅表面。',
      },
      {
        label: '氧化剂沿垫氧横向侵入',
        note: '高温湿氧时，Si₃N₄ 阻挡垂直氧化，但 H₂O 沿下方垫氧向 Si₃N₄ 边缘内侧横向扩散。',
      },
      {
        label: '鸟嘴楔形生长与氮化硅翘起',
        note: '氧化体积膨胀（2.27 倍）顶起 Si₃N₄ 边缘，在有源区两侧形成楔形氧化侵入——“鸟嘴”。',
      },
      {
        label: '去氮化硅与有源区变窄',
        note: '剥离 Si₃N₄ 后，厚场氧留下明显台阶且鸟嘴大幅侵占设计有源区宽度，制约先进节点微缩。',
      },
    ],
    question: 'LOCOS 工艺中的“鸟嘴”是如何形成的？为什么它在深亚微米节点最终被 STI 取代？',
    answer:
      '氧化剂通过 Si₃N₄ 下方的垫氧横向扩散并氧化硅，体积膨胀顶起氮化硅边缘形成楔形鸟嘴；鸟嘴侵占有源区且厚场氧表面起伏大，无法满足高密度隔离与光刻景深要求，因此被平坦的 STI 取代。',
  },
  'ch06-s7': {
    title: '栅介质减薄、直接隧穿与 High-k 破局',
    stages: [
      {
        label: '厚 SiO₂：势垒宽、漏电低',
        note: '早期 SiO₂ 厚度大于 3 nm，电子波函数在宽势垒内迅速指数衰减，栅极隧穿漏电可忽略。',
      },
      {
        label: '超薄 SiO₂（~1.2 nm）：直接隧穿暴增',
        note: '微缩至 ~1.2 nm（仅数层原子）时，电子直接量子隧穿势垒，栅漏电呈指数级暴增、功耗失控。',
      },
      {
        label: 'High-k（HfO₂）：同 EOT 更厚物理厚度',
        note: '采用高 k 介质（k ≈ 20，约 SiO₂ 的 5 倍），保持同等电容（EOT）却大幅增厚物理厚度，指数压低隧穿漏电。',
      },
    ],
    question: '在相同等效氧化层厚度（EOT）下，为什么 High-k 介质能把栅极直接隧穿漏电降低数个数量级？',
    answer:
      '由 t_phys = (k_hk / k_SiO2) · EOT 可知，高 k 材料在保持相同栅电容的同时，物理厚度可增厚数倍；量子直接隧穿概率随物理厚度呈指数衰减，因此漏电骤降。',
  },
}

export function DeviceDiagram({ id, step, caption, quiz }: { quiz?: boolean; id: string; step: number; caption: string }) {
  const txt = quiz && (id === 'ch02-s2' || id === 'ch02-s4') ? () => null : lessonText
  const svg = { display: 'block', width: '100%', height: 'auto', background: dark, borderRadius: 8 }
  let drawing

  switch (id) {
    case 'ch02-s2': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 垫氧 + Si₃N₄ 硬掩模与浅槽刻蚀'
              : s === 1
                ? '② 槽内热衬氧与 SiO₂ 过填充'
                : s === 2
                  ? '③ CMP 平坦化止于 Si₃N₄ 顶面'
                  : '④ 剥离 Si₃N₄，有源区孤岛成形',
            white,
            13,
          )}
          {rect(24, 82, 312, 78, si)}
          {s < 3 && (
            <>
              {rect(24, 75, 94, 7, dielectric)}
              {rect(242, 75, 94, 7, dielectric)}
              {rect(24, 58, 94, 17, gate)}
              {rect(242, 58, 94, 17, gate)}
            </>
          )}
          {s === 0 && (
            <>
              <path d="M118 82 L134 144 H226 L242 82 Z" fill={dark} />
              {[156, 180, 204].map((x) => (
                <g key={`sti-e-${x}`}>{arrowDown(x, 32, 66, accent)}</g>
              ))}
              {txt(71, 71, 'Si₃N₄', white)}
              {txt(289, 71, 'Si₃N₄', white)}
              {txt(180, 118, '硅浅沟槽', white)}
              {txt(71, 128, 'Si 衬底', white)}
              {txt(289, 128, '微倾侧壁', accent)}
            </>
          )}
          {s === 1 && (
            <>
              <path
                d="M24 44 H118 Q180 52 242 44 H336 V58 H242 V82 L226 144 H134 L118 82 V58 H24 Z"
                fill={dielectric}
              />
              {path('M118 82 L134 144 H226 L242 82', accent, undefined, 3)}
              {txt(180, 38, '过填充 SiO₂', light)}
              {txt(71, 71, 'Si₃N₄', white)}
              {txt(289, 71, 'Si₃N₄', white)}
              {txt(180, 108, 'SiO₂ 填槽', dark)}
              {txt(180, 134, '青线: 衬氧', dark)}
              {txt(71, 128, 'Si 衬底', white)}
            </>
          )}
          {s === 2 && (
            <>
              <path d="M118 58 H242 V82 L226 144 H134 L118 82 Z" fill={dielectric} />
              {path('M118 82 L134 144 H226 L242 82', accent, undefined, 3)}
              {path('M20 58 H340', white, '4 3', 1.5)}
              {txt(180, 46, 'CMP 抛光停止面', accent)}
              {txt(71, 71, 'Si₃N₄', white)}
              {txt(289, 71, 'Si₃N₄', white)}
              {txt(180, 112, '平坦 SiO₂', dark)}
              {txt(71, 128, 'Si 衬底', white)}
            </>
          )}
          {s === 3 && (
            <>
              <path d="M118 76 H242 V82 L226 144 H134 L118 82 Z" fill={dielectric} />
              {path('M118 82 L134 144 H226 L242 82', accent, undefined, 2.5)}
              {path('M24 82 H118 M242 82 H336', doped, undefined, 3)}
              {txt(71, 68, '有源区 AA', doped)}
              {txt(289, 68, '有源区 AA', doped)}
              {txt(180, 114, 'STI 隔离', dark)}
              {txt(71, 128, 'Si 衬底', white)}
              {txt(289, 128, 'Si 衬底', white)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '垫氧缓冲氮化硅应力，干法刻出微倾侧壁利于后续填充'
              : s === 1
                ? '热衬氧圆化拐角防尖端漏电，介质过填充确保无空洞'
                : s === 2
                  ? 'Si₃N₄ 作为 CMP 停止层，消除高低台阶实现全局平坦'
                  : '去除氮化硅与垫氧后，隔离区与有源区边界清晰平整',
            white,
          )}
        </>
      )
      break
    }

    case 'ch02-s4': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 栅极自对准：大倾角 Halo 注入'
              : s === 1
                ? '② 低能轻掺 LDD 注入（叠加于 Halo 上方）'
                : s === 2
                  ? '③ 共形沉积并无掩模回刻形成侧墙'
                  : '④ 侧墙掩蔽：重掺深源漏（HDD）注入',
            white,
            13,
          )}
          {rect(24, 96, 312, 64, si)}
          {rect(144, 90, 72, 6, dielectric)}
          {rect(144, 54, 72, 36, gate)}
          {txt(180, 76, '栅极', white)}

          {/* 大倾角 Halo（首帧即存在） */}
          <path d="M122 111 Q146 135 168 111 Z" fill={defect} />
          <path d="M192 111 Q214 135 238 111 Z" fill={defect} />

          {s === 0 && (
            <>
              {path('M76 36 L124 88 m-7 -2 l7 2 l-1 -7', defect, undefined, 2)}
              {path('M102 36 L142 80 m-7 -2 l7 2 l-1 -7', defect, undefined, 2)}
              {path('M284 36 L236 88 m7 -2 l-7 2 l1 -7', defect, undefined, 2)}
              {path('M258 36 L218 80 m7 -2 l-7 2 l1 -7', defect, undefined, 2)}
              {txt(180, 42, '大倾角 P⁺ Halo 注入', defect)}
              {txt(144, 144, 'Halo', defect)}
              {txt(216, 144, 'Halo', defect)}
              {txt(68, 128, 'P-Si 衬底', white)}
            </>
          )}

          {/* 浅结 LDD（第二帧起与 Halo 并存） */}
          {s >= 1 && (
            <>
              {rect(24, 96, 124, 15, accent)}
              {rect(212, 96, 124, 15, accent)}
            </>
          )}

          {s === 1 && (
            <>
              {[62, 96, 128, 232, 264, 298].map((x) => (
                <g key={`ldd-${x}`}>{arrowDown(x, 32, 82, accent)}</g>
              ))}
              {txt(180, 42, '低能 N⁻ 垂直注入', accent)}
              {txt(82, 108, 'N⁻ LDD', dark)}
              {txt(278, 108, 'N⁻ LDD', dark)}
              {txt(144, 144, 'Halo', defect)}
              {txt(216, 144, 'Halo', defect)}
            </>
          )}

          {s >= 2 && (
            <>
              <path d="M144 56 Q116 62 114 96 H144 Z" fill={mask} />
              <path d="M216 56 Q244 62 246 96 H216 Z" fill={mask} />
            </>
          )}

          {s === 2 && (
            <>
              {[66, 294].map((x) => (
                <g key={`sp-${x}`}>{arrowDown(x, 34, 78, light)}</g>
              ))}
              {txt(180, 42, '各向异性回刻留出侧墙', light)}
              {txt(94, 86, '侧墙', mask)}
              {txt(266, 86, '侧墙', mask)}
              {txt(68, 108, 'N⁻', dark)}
              {txt(292, 108, 'N⁻', dark)}
              {txt(180, 146, 'Halo + P-Si', white)}
            </>
          )}

          {s === 3 && (
            <>
              {rect(24, 96, 90, 34, doped)}
              {rect(246, 96, 90, 34, doped)}
              {[54, 88, 272, 306].map((x) => (
                <g key={`hdd-${x}`}>{arrowDown(x, 32, 82, doped)}</g>
              ))}
              {txt(180, 42, '高剂量 N⁺ 源漏注入', doped)}
              {txt(69, 118, 'N⁺ 源极', dark)}
              {txt(291, 118, 'N⁺ 漏极', dark)}
              {txt(131, 108, 'LDD', dark)}
              {txt(229, 108, 'LDD', dark)}
              {txt(180, 146, 'Halo 抑穿通', defect)}
            </>
          )}

          {txt(
            180,
            180,
            s === 0
              ? '大倾角 Halo 局部提高沟道边缘掺杂，抑制 DIBL 与穿通'
              : s === 1
                ? '浅结轻掺 LDD 叠加在 Halo 上方，缓和栅边电场'
                : s === 2
                  ? '侧墙精确界定重掺源漏与沟道之间的横向偏移量'
                  : '外侧重掺降串联电阻，内侧 LDD+Halo 护住短沟道',
            white,
          )}
        </>
      )
      break
    }

    case 'ch02-s6': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '① 伪多晶硅栅 + 约 1000°C 源漏退火'
              : s === 1
                ? '② 沉积 ILD0 并 CMP 暴露伪栅顶面'
                : s === 2
                  ? '③ 高选择比刻蚀掏空伪多晶硅栅'
                  : '④ 低温沉积 HKMG 与金属 CMP 成形',
            white,
            13,
          )}
          {rect(24, 112, 312, 48, si)}
          {rect(24, 112, 92, 24, doped)}
          {rect(244, 112, 92, 24, doped)}
          {txt(70, 129, 'S', dark)}
          {txt(290, 129, 'D', dark)}

          {/* 侧墙 */}
          <path d="M138 62 H122 L116 112 H138 Z" fill={mask} />
          <path d="M222 62 H238 L244 112 H222 Z" fill={mask} />

          {s === 0 && (
            <>
              {rect(138, 107, 84, 5, dielectric)}
              {rect(138, 62, 84, 45, plug)}
              {txt(180, 89, '伪多晶硅', dark)}
              {[136, 180, 224].map((x) => (
                <path
                  key={`heat-${x}`}
                  d={`M${x} 54 q-4 -5 0 -10 q4 -5 0 -10`}
                  stroke={defect}
                  strokeWidth="2"
                  fill="none"
                />
              ))}
              {txt(74, 48, '~1000°C 激活', defect)}
              {txt(286, 48, '源漏已完成', doped)}
              {txt(180, 149, 'Si 衬底', white)}
            </>
          )}

          {s >= 1 && (
            <>
              <path d="M24 62 H122 L116 112 H24 Z" fill={dielectric} />
              <path d="M238 62 H336 V112 H244 Z" fill={dielectric} />
              {txt(68, 91, 'ILD0', dark)}
              {txt(292, 91, 'ILD0', dark)}
            </>
          )}

          {s === 1 && (
            <>
              {rect(138, 107, 84, 5, dielectric)}
              {rect(138, 62, 84, 45, plug)}
              {path('M20 62 H340', white, '4 3', 1.5)}
              {txt(180, 48, 'CMP 精确停于伪栅顶面', accent)}
              {txt(180, 89, '伪多晶硅', dark)}
              {txt(180, 149, 'Si 衬底', white)}
            </>
          )}

          {s === 2 && (
            <>
              {rect(138, 62, 84, 50, dark)}
              {[162, 180, 198].map((x) => (
                <path
                  key={`up-${x}`}
                  d={`M${x} 82 V46 l-4 6 M${x} 46 l4 6`}
                  stroke={defect}
                  strokeWidth="2"
                  fill="none"
                />
              ))}
              {txt(180, 38, '选择性移除伪栅', defect)}
              {txt(180, 102, '栅沟槽', white)}
              {txt(180, 149, '侧墙界定精准沟长', white)}
            </>
          )}

          {s === 3 && (
            <>
              {/* High-k U 型外衬 + WFM U 型 + 低阻金属核心 */}
              {rect(138, 62, 84, 50, accent)}
              {rect(144, 62, 72, 44, gate)}
              {rect(154, 62, 52, 34, metal)}
              {path('M20 62 H340', white, '4 3', 1.5)}
              {txt(180, 48, '金属 CMP 抛光基准', accent)}
              {txt(180, 84, '金属', dark)}
              {txt(180, 149, '青: High-k  紫: WFM', white)}
            </>
          )}

          {txt(
            180,
            180,
            s === 0
              ? '高温源漏退火在伪栅阶段完成，保护后续高 k 与金属'
              : s === 1
                ? 'ILD0 支撑周围结构，CMP 打开伪多晶硅刻蚀窗口'
                : s === 2
                  ? '伪栅掏空后形成干净沟槽，等待低温填栅'
                  : '低温沉积 HKMG 避免功函数漂移与高 k 结晶退化',
            white,
          )}
        </>
      )
      break
    }

    case 'ch02-s7': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '平面 MOSFET：仅顶部单面栅控'
              : s === 1
                ? 'FinFET：栅极三面包围立起硅鳍'
                : 'GAA 纳米片：四面 360° 全环绕栅控',
            white,
            13,
          )}
          {s === 0 && (
            <>
              {rect(44, 100, 272, 60, si)}
              {rect(108, 100, 144, 10, doped)}
              {rect(108, 92, 144, 8, accent)}
              {rect(108, 52, 144, 40, gate)}
              {[136, 180, 224].map((x) => (
                <g key={`pl-${x}`}>{arrowDown(x, 76, 98, light)}</g>
              ))}
              {path('M114 134 H246 l-6 -4 M246 134 l-6 4', defect, '5 3', 2)}
              {txt(180, 70, '栅极（1 面）', white)}
              {txt(180, 123, '反型沟道', doped)}
              {txt(180, 151, '下方体硅易现漏电', defect)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(44, 134, 272, 26, si)}
              {rect(44, 114, 106, 20, dielectric)}
              {rect(210, 114, 106, 20, dielectric)}
              {rect(116, 40, 128, 74, gate)}
              {rect(152, 62, 56, 52, accent)}
              {rect(158, 68, 44, 66, si)}
              {path('M158 114 V68 H202 V114', doped, undefined, 3)}
              {arrowDown(180, 42, 62, light)}
              {path('M124 90 H150 l-5 -4 M150 90 l-5 4', light, undefined, 2)}
              {path('M236 90 H210 l5 -4 M210 90 l5 4', light, undefined, 2)}
              {txt(78, 76, '栅极', white)}
              {path('M96 72 H116', white, undefined, 1.5)}
              {txt(180, 104, 'Si Fin', white)}
              {txt(94, 128, 'STI', dark)}
              {txt(266, 128, 'STI', dark)}
              {txt(296, 76, '三面栅控', accent)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(44, 144, 272, 16, si)}
              {rect(44, 136, 272, 8, dielectric)}
              {rect(92, 36, 176, 100, gate)}
              {[48, 78, 108].map((y) => (
                <g key={`ns-${y}`}>
                  {rect(114, y - 3, 132, 20, accent)}
                  {rect(118, y, 124, 14, si)}
                  {txt(180, y + 11, 'Si 纳米片', white)}
                </g>
              ))}
              {txt(56, 88, '金属栅', white)}
              {path('M78 84 H92', white, undefined, 1.5)}
              {txt(312, 82, '360°', accent)}
              {txt(312, 98, '全包围', accent)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '单面控栅难以屏蔽短沟道漏极电场，DIBL 与漏电恶化'
              : s === 1
                ? 'FinFET 从顶面与两侧夹持沟道，大幅压低亚阈值摆幅'
                : 'GAA 四面全环绕显著抑制底部漏电，并可按需调节片宽',
            white,
          )}
        </>
      )
      break
    }

    case 'ch06-s2': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '氧化前：单晶硅表面基准线 y₀'
              : s === 1
                ? '干氧（O₂）：生长慢、致密（同样耗硅 44%）'
                : '湿氧（H₂O）：快长（干湿氧均耗硅 44%）',
            white,
            13,
          )}
          {s === 0 && (
            <>
              {rect(44, 92, 272, 68, si)}
              {path('M24 92 H336', white, '5 3', 1.5)}
              {txt(180, 56, '反应气体待通入', plug)}
              {txt(180, 82, '原始硅表面 y₀', accent)}
              {txt(180, 132, '单晶 Si 衬底', white)}
            </>
          )}
          {s === 1 && (
            <>
              {rect(44, 103, 272, 57, si)}
              {rect(44, 78, 272, 25, dielectric)}
              {path('M38 92 H328', white, '5 3', 1.5)}
              {[76, 284].map((x) => (
                <g key={`dry-${x}`}>{arrowDown(x, 46, 72, accent)}</g>
              ))}
              {txt(180, 38, 'O₂ 干氧（低缺陷、适合薄栅氧）', accent)}
              {txt(26, 96, 'y₀', white)}
              {txt(180, 69, '致密薄 SiO₂', dielectric)}
              {txt(180, 138, 'Si 衬底', white)}
            </>
          )}
          {s === 2 && (
            <>
              {rect(44, 125, 212, 35, si)}
              {rect(44, 50, 212, 75, dielectric)}
              {path('M38 92 H262', white, '5 3', 1.5)}
              {[96, 150, 204].map((x) => (
                <g key={`wet-${x}`}>{arrowDown(x, 26, 46, light)}</g>
              ))}
              {txt(24, 96, 'y₀', white)}
              {txt(150, 76, 'SiO₂（高出原面）', dark)}
              {txt(150, 113, '消耗硅区', dark)}
              {txt(150, 148, '剩余 Si 衬底', white)}
              {/* 右侧 56% / 44% 定量标尺 */}
              {path('M268 50 H276 V90 H268', accent, undefined, 1.8)}
              {path('M268 94 H276 V125 H268', defect, undefined, 1.8)}
              {txt(314, 74, '0.56 x_ox', accent)}
              {txt(314, 114, '0.44 x_ox', defect)}
            </>
          )}
          {txt(
            180,
            180,
            s === 0
              ? '热氧化消耗硅片自身表层，界面随氧化进行不断下移'
              : s === 1
                ? 'O₂ 溶解度与扩散通量较小，生长慢但界面优异，耗硅同样约 44%'
                : '干湿氧均适用：每长 100 nm 氧化层约耗硅 44 nm、56 nm 高出原面',
            white,
          )}
        </>
      )
      break
    }

    case 'ch06-s3': {
      const s = Math.max(0, Math.min(step, 2))
      const oxW = s === 0 ? 28 : s === 1 ? 66 : 104
      const siX = 64 + oxW
      const ciY = s === 0 ? 64 : s === 1 ? 98 : 134
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '薄氧化层：界面反应限制（x ∝ t）'
              : s === 1
                ? '过渡区：扩散阻力上升，C_i 下降'
                : '厚氧化层：扩散限制（x ∝ √t）',
            white,
            13,
          )}

          {/* 左侧剖面 + 氧化剂浓度分布 C(x) */}
          {rect(24, 42, 40, 100, '#263552')}
          {rect(64, 42, oxW, 100, dielectric)}
          {rect(siX, 42, 206 - siX, 100, si)}
          {path('M24 142 H206', white, undefined, 1.5)}

          {/* 浓度曲线 */}
          {path('M24 56 H64', accent, undefined, 2.5)}
          {path(`M64 56 L${siX} ${ciY}`, defect, undefined, 2.5)}
          <circle cx={siX} cy={ciY} r="4" fill={defect} />
          {txt(44, 51, 'C*', accent)}
          {txt(Math.min(siX + 18, 192), ciY + 4, 'C_i', white)}

          {txt(42, 158, '气相', white)}
          {txt(64 + oxW / 2, 158, 'SiO₂', dielectric)}
          {txt(siX + (206 - siX) / 2, 158, 'Si', white)}

          {/* 右侧 Deal-Grove 生长曲线 x_ox(t) */}
          {path('M236 46 V142 H340', white, undefined, 1.5)}
          {txt(236, 40, 'x_ox', white)}
          {txt(336, 158, 't', white)}
          {path('M236 142 Q266 94 336 60', plug, '4 3', 1.8)}

          {s === 0 && (
            <>
              {path('M236 142 L262 106', accent, undefined, 3)}
              <circle cx="262" cy="106" r="4" fill={accent} />
              {txt(296, 104, 'x ∝ t', accent)}
              {txt(296, 124, '线性区', white)}
            </>
          )}
          {s === 1 && (
            <>
              {path('M236 142 Q256 108 286 84', light, undefined, 3)}
              <circle cx="286" cy="84" r="4" fill={light} />
              {txt(304, 110, '过渡区', light)}
              {txt(304, 128, '速率变缓', white)}
            </>
          )}
          {s === 2 && (
            <>
              {path('M236 142 Q266 94 336 60', defect, undefined, 3)}
              <circle cx="326" cy="65" r="4" fill={defect} />
              {txt(298, 104, 'x ∝ √t', defect)}
              {txt(298, 124, '抛物线区', white)}
            </>
          )}

          {txt(
            180,
            180,
            s === 0
              ? '膜极薄时氧化剂直达界面，C_i ≈ C*，生长呈线性'
              : s === 1
                ? '氧化层变厚拉长扩散路程，界面浓度 C_i 明显跌落'
                : '膜很厚时扩散成为瓶颈，C_i → 0，生长按平方根放缓',
            white,
          )}
        </>
      )
      break
    }

    case 'ch06-s5': {
      const s = Math.max(0, Math.min(step, 3))
      drawing = (
        <>
          {!quiz && txt(
            180,
            19,
            s === 0
              ? '① 垫氧 + Si₃N₄ 图形化界定有源区'
              : s === 1
                ? '② 湿氧沿垫氧向 Si₃N₄ 下方横向侵入'
                : s === 2
                  ? '③ 体积膨胀顶起 Si₃N₄，鸟嘴成形'
                  : '④ 去 Si₃N₄ 后有源区变窄且台阶高',
            white,
            13,
          )}

          {s === 0 && (
            <>
              {rect(24, 96, 312, 64, si)}
              {rect(116, 89, 128, 7, dielectric)}
              {rect(116, 73, 128, 16, gate)}
              {path('M116 52 V154 M244 52 V154', white, '4 3', 1.2)}
              {txt(180, 85, 'Si₃N₄', white)}
              {txt(70, 84, '暴露场区', light)}
              {txt(290, 84, '暴露场区', light)}
              {txt(180, 134, '设计有源区 AA', accent)}
            </>
          )}

          {s === 1 && (
            <>
              <path d="M24 106 H112 L134 96 H226 L248 106 H336 V160 H24 Z" fill={si} />
              <path
                d="M24 80 H112 L136 89 H224 L248 80 H336 V106 H248 L226 96 H134 L112 106 H24 Z"
                fill={dielectric}
              />
              <path
                d="M114 70 Q126 73 138 73 H222 Q234 73 246 70 V86 Q234 89 222 89 H138 Q126 89 114 86 Z"
                fill={gate}
              />
              {arrowDown(66, 38, 74, light)}
              {arrowDown(294, 38, 74, light)}
              {path('M102 93 H130 l-5 -3 M130 93 l-5 3', defect, undefined, 2)}
              {path('M258 93 H230 l5 -3 M230 93 l5 3', defect, undefined, 2)}
              {!quiz && txt(180, 56, '沿垫氧横向扩散', defect)}
              {txt(180, 85, 'Si₃N₄', white)}
              {txt(180, 136, 'Si 衬底', white)}
            </>
          )}

          {s === 2 && (
            <>
              <path d="M24 118 H108 Q134 114 154 96 H206 Q226 114 252 118 H336 V160 H24 Z" fill={si} />
              <path
                d="M24 64 H108 Q132 82 154 89 H206 Q228 82 252 64 H336 V118 H252 Q226 114 206 96 H154 Q134 114 108 118 H24 Z"
                fill={dielectric}
              />
              <path
                d="M108 52 Q132 73 154 73 H206 Q228 73 252 52 L256 66 Q228 89 206 89 H154 Q132 89 104 66 Z"
                fill={gate}
              />
              {path('M116 48 V154 M244 48 V154', white, '4 3', 1.2)}
              {txt(180, 46, quiz ? 'Si₃N₄' : 'Si₃N₄ 边缘被顶起', white)}
              {txt(64, 96, '场氧', dark)}
              {txt(296, 96, '场氧', dark)}
              {txt(136, 136, '鸟嘴', defect)}
              {txt(224, 136, '鸟嘴', defect)}
            </>
          )}

          {s === 3 && (
            <>
              <path d="M24 118 H108 Q134 114 154 96 H206 Q226 114 252 118 H336 V160 H24 Z" fill={si} />
              <path
                d="M24 64 H108 Q132 82 154 96 H116 L108 118 H24 Z"
                fill={dielectric}
              />
              <path
                d="M252 64 H336 V118 H252 L244 96 H206 Q228 82 252 64 Z"
                fill={dielectric}
              />
              {/* 补齐鸟嘴下楔 */}
              <path d="M108 118 Q134 114 154 96 H116 Z" fill={dielectric} />
              <path d="M252 118 Q226 114 206 96 H244 Z" fill={dielectric} />
              {path('M154 96 H206', doped, undefined, 3)}
              {path('M116 48 V154 M244 48 V154', white, '4 3', 1.2)}
              {path('M154 78 H206', accent, undefined, 2)}
              {txt(180, 70, quiz ? 'AA' : '实际 AA 变窄', accent)}
              {txt(64, 96, '厚场氧', dark)}
              {txt(296, 96, '厚场氧', dark)}
              {!quiz && txt(66, 54, '表面台阶高', defect)}
              {txt(180, 144, 'Si 衬底', white)}
            </>
          )}

          {!quiz && txt(
            180,
            180,
            s === 0
              ? '虚线为光刻设计的有源区边界，Si₃N₄ 保护中间硅区'
              : s === 1
                ? '氮化硅下方垫氧成为氧化剂横向渗透的通道'
                : s === 2
                  ? '横向氧化伴随体积膨胀，挤翘氮化硅形成典型鸟嘴'
                  : '鸟嘴侵占有效有源区且场氧起伏大，最终被 STI 取代',
            white,
          )}
        </>
      )
      break
    }

    case 'ch06-s7': {
      const s = Math.max(0, Math.min(step, 2))
      drawing = (
        <>
          {txt(
            180,
            19,
            s === 0
              ? '厚 SiO₂（>3 nm）：势垒宽，隧穿可忽略'
              : s === 1
                ? '超薄 SiO₂（~1.2 nm）：直接隧穿漏电暴增'
                : 'High-k（HfO₂）：同 EOT 更厚物理厚度',
            white,
            13,
          )}

          {s === 0 && (
            <>
              {rect(28, 92, 80, 64, gate)}
              {rect(108, 46, 124, 110, dielectric)}
              {rect(232, 102, 100, 54, si)}
              {/* 入射波与势垒内快速指数衰减 */}
              {path('M36 108 q9 -12 18 0 t18 0 t18 0 t18 0', accent, undefined, 2.2)}
              {path('M108 108 Q128 119 170 120', accent, undefined, 2.2)}
              {txt(68, 134, '栅极', white)}
              {txt(170, 68, 'SiO₂ (k ≈ 3.9)', dark)}
              {txt(170, 96, '电子被宽势垒阻挡', dark)}
              {txt(170, 144, '物理厚度大', dark)}
              {txt(282, 134, 'Si 沟道', white)}
            </>
          )}

          {s === 1 && (
            <>
              {rect(28, 92, 120, 64, gate)}
              {rect(148, 46, 28, 110, dielectric)}
              {rect(176, 102, 156, 54, si)}
              {/* 强直接隧穿波穿透超薄势垒 */}
              {path('M36 108 q9 -12 18 0 t18 0 t18 0 t18 0 t18 0 t22 0', defect, undefined, 2.2)}
              {path('M148 108 L176 113', defect, undefined, 2.2)}
              {path('M176 113 q11 -9 22 0 t22 0 t22 0 t22 0 t22 0 t22 0', defect, undefined, 2.2)}
              {path('M308 113 l-7 -4 M308 113 l-7 4', defect, undefined, 2)}
              {txt(88, 138, '栅极', white)}
              {txt(162, 38, 'SiO₂ ~1.2 nm', defect)}
              {txt(254, 86, '直接隧穿漏电 J_g ↑↑', defect)}
              {txt(254, 142, 'Si 沟道', white)}
            </>
          )}

          {s === 2 && (
            <>
              {rect(28, 92, 80, 64, gate)}
              {rect(108, 56, 124, 100, accent)}
              {rect(232, 102, 100, 54, si)}
              {/* 左侧虚线框标出相同 EOT 对应的超薄 SiO₂ 厚度 */}
              {path('M136 56 V156', dark, '4 3', 1.8)}
              {path('M36 108 q9 -12 18 0 t18 0 t18 0 t18 0', light, undefined, 2.2)}
              {path('M108 108 Q134 119 182 120', light, undefined, 2.2)}
              {txt(68, 134, '金属栅', white)}
              {txt(170, 44, 'High-k（HfO₂, k ≈ 20）', accent)}
              {txt(122, 74, 'EOT', dark)}
              {txt(184, 84, 't_phys ≈ 5× EOT', dark)}
              {txt(184, 144, '物理势垒加厚', dark)}
              {txt(282, 84, '漏电骤降', accent)}
              {txt(282, 134, 'Si 沟道', white)}
            </>
          )}

          {txt(
            180,
            180,
            s === 0
              ? '势垒较宽时量子隧穿概率极低，栅电容与漏电可控'
              : s === 1
                ? '超薄 SiO₂ 仅剩数层原子，直接隧穿使静态功耗失控'
                : '高 k 在同等电容下成倍加厚物理层，指数压低栅漏电',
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
