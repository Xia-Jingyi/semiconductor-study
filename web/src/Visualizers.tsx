import { useEffect, useMemo, useState } from 'react'
import { CrystalWaferViz, DamasceneViz, DepositionViz, DiffusionViz, EtchCmpViz, IonImplantViz, OxidationViz } from './VisualizersExtra'

/* =========================================================
   CH01: Transistor Evolution Interactive Cross-Section
   ========================================================= */
const ERAS = [
  {
    id: 'planar',
    year: '1990s–2000s',
    node: '平面 MOS (≥65 nm)',
    wrap: '1 面控制（仅顶部）',
    leakPct: 78,
    summary: '栅极像一块平板盖在硅沟道顶上。尺寸大时管得住；越缩越短后，漏极电场从底部“抄近道”，关断漏电飙升。',
  },
  {
    id: 'hkmg',
    year: '2007 · 45 nm',
    node: '高k金属栅 (HKMG)',
    wrap: '1 面控制 + 加厚高k墙',
    leakPct: 48,
    summary: '二氧化硅薄到 1.2 nm 挡不住电子穿墙（量子隧穿）。换用高k材料（HfO₂）把墙砌厚 3 倍，既保电容又堵栅漏电。',
  },
  {
    id: 'finfet',
    year: '2011 · 22–5 nm',
    node: 'FinFET 立体鳍',
    wrap: '3 面包裹（顶 + 左右）',
    leakPct: 22,
    summary: '把平铺的硅沟道立起来变成“鱼鳍”，栅极从三面紧紧夹住它！短沟道漏电暴降，开启电流大增。',
  },
  {
    id: 'gaa',
    year: '2022+ · 3 nm 及以下',
    node: 'GAA 全环绕纳米片',
    wrap: '4 面 360° 全包裹',
    leakPct: 8,
    summary: '把鱼鳍切成多层悬空薄片，栅极 360° 四面八方完全裹住沟道，实现终极静电控制！',
  },
] as const

export function TransistorEvolutionViz() {
  const [idx, setIdx] = useState(0)
  const era = ERAS[idx]

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动图解 · 拖动看进化</span>
        <strong>晶体管如何从平面走向 3D 全环绕？</strong>
      </div>

      <div className="viz-tabs" role="tablist" aria-label="晶体管演进阶段">
        {ERAS.map((e, i) => (
          <button
            key={e.id}
            type="button"
            role="tab"
            aria-selected={idx === i}
            className={idx === i ? 'active' : ''}
            onClick={() => setIdx(i)}
          >
            {e.id === 'planar' ? '平面' : e.id === 'hkmg' ? 'HKMG' : e.id === 'finfet' ? 'FinFET' : 'GAA'}
          </button>
        ))}
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 190" className="viz-svg" role="img" aria-label={era.node}>
          {/* Silicon Substrate */}
          <rect x="20" y="128" width="320" height="46" rx="6" fill="#6b8f7a" opacity="0.35" stroke="#4a7c59" strokeWidth="1.5" />
          <text x="180" y="160" textAnchor="middle" fontSize="11" fill="currentColor" opacity="0.8">硅衬底 (Silicon Substrate)</text>

          {era.id === 'planar' && (
            <>
              {/* Source / Drain */}
              <rect x="40" y="106" width="70" height="24" rx="4" fill="#3b82f6" opacity="0.85" />
              <text x="75" y="122" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">源极 S</text>
              <rect x="250" y="106" width="70" height="24" rx="4" fill="#3b82f6" opacity="0.85" />
              <text x="285" y="122" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">漏极 D</text>
              {/* Thin SiO2 */}
              <rect x="115" y="96" width="130" height="10" fill="#fbbf24" />
              <text x="295" y="103" fontSize="9.5" fill="currentColor" opacity="0.85">极薄 SiO₂</text>
              {/* Poly Gate */}
              <rect x="125" y="54" width="110" height="42" rx="4" fill="#ef4444" opacity="0.85" />
              <text x="180" y="79" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="700">多晶硅栅极 (1面)</text>
              {/* Leakage arrows */}
              <path d="M 112 122 Q 180 144 248 122" fill="none" stroke="#ef4444" strokeWidth="2.2" strokeDasharray="5 4" />
              <text x="180" y="143" textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="700">⚠ 底部漏电通道</text>
            </>
          )}

          {era.id === 'hkmg' && (
            <>
              <rect x="40" y="106" width="70" height="24" rx="4" fill="#3b82f6" opacity="0.85" />
              <text x="75" y="122" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">源极 S</text>
              <rect x="250" y="106" width="70" height="24" rx="4" fill="#3b82f6" opacity="0.85" />
              <text x="285" y="122" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">漏极 D</text>
              {/* Thick High-K */}
              <rect x="115" y="84" width="130" height="22" rx="2" fill="#f59e0b" />
              <text x="180" y="99" textAnchor="middle" fontSize="10.5" fill="#17251d" fontWeight="700">加厚 High-K (HfO₂)</text>
              {/* Metal Gate */}
              <rect x="125" y="42" width="110" height="42" rx="4" fill="#8b5cf6" opacity="0.9" />
              <text x="180" y="67" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="700">金属栅极 (HKMG)</text>
              {/* Blocked tunneling */}
              <text x="180" y="124" textAnchor="middle" fontSize="10" fill="#276846" fontWeight="700">✓ 栅极隧穿漏电骤降</text>
            </>
          )}

          {era.id === 'finfet' && (
            <>
              {/* 3D Cross-section looking along channel: Gate wraps 3 sides of Fin */}
              {/* Gate U-shape wrapping fin */}
              <path d="M 108 128 L 108 42 L 252 42 L 252 128 L 214 128 L 214 68 L 146 68 L 146 128 Z" fill="#8b5cf6" opacity="0.88" />
              {/* High-K liner */}
              <path d="M 146 128 L 146 68 L 214 68 L 214 128 L 204 128 L 204 78 L 156 78 L 156 128 Z" fill="#f59e0b" />
              {/* Vertical Silicon Fin */}
              <rect x="156" y="78" width="48" height="52" fill="#3b82f6" />
              <text x="180" y="109" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">硅鱼鳍</text>
              <text x="180" y="58" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">金属栅 (三面夹紧)</text>
              {/* Clamp arrows */}
              <text x="86" y="96" fontSize="13" fill="#8b5cf6" fontWeight="800">→</text>
              <text x="262" y="96" fontSize="13" fill="#8b5cf6" fontWeight="800">←</text>
              <text x="180" y="34" textAnchor="middle" fontSize="13" fill="#8b5cf6" fontWeight="800">↓</text>
            </>
          )}

          {era.id === 'gaa' && (
            <>
              {/* Gate completely surrounds 3 stacked nanosheets */}
              <rect x="108" y="30" width="144" height="98" rx="8" fill="#8b5cf6" opacity="0.88" />
              {[44, 72, 100].map((y, i) => (
                <g key={i}>
                  <rect x="134" y={y - 3} width="92" height="18" rx="4" fill="#f59e0b" />
                  <rect x="138" y={y} width="84" height="12" rx="3" fill="#3b82f6" />
                </g>
              ))}
              <text x="180" y="23" textAnchor="middle" fontSize="10.5" fill="currentColor" fontWeight="700">360° 全环绕金属栅 + 3层硅纳米片</text>
              <text x="84" y="84" fontSize="10" fill="currentColor" opacity="0.8">四面锁死</text>
              <text x="276" y="84" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.8">漏电极低</text>
            </>
          )}
        </svg>
      </div>

      <div className="viz-metrics">
        <div><span>时期</span><strong>{era.year}</strong></div>
        <div><span>栅极包裹</span><strong>{era.wrap}</strong></div>
        <div><span>漏电风险</span><strong>{era.leakPct < 25 ? '极低' : era.leakPct < 55 ? '中等' : '偏高'}</strong></div>
      </div>
      <p className="viz-caption">{era.summary}</p>
    </div>
  )
}

/* =========================================================
   CH02: CMOS Layer-by-Layer Stepper Player
   ========================================================= */
const CMOS_STEPS = [
  { title: '1. 裸单晶硅片', desc: '从一块极其纯净、镜面抛光的 P 型单晶硅晶圆出发，它是整栋芯片大楼的地基。' },
  { title: '2. 浅沟槽隔离 (STI)', desc: '先挖出绝缘沟槽填满二氧化硅，把未来相邻的晶体管隔成独立“单间”，防止串电。' },
  { title: '3. 双阱注入 (N-Well / P-Well)', desc: '用离子注入分别造出 N 阱和 P 阱：N 阱里盖 PMOS，P 阱里盖 NMOS，组成 CMOS 黄金搭档。' },
  { title: '4. 多晶硅伪栅 (Dummy Gate)', desc: '竖起临时的多晶硅“灯塔”占位，靠它天然遮挡来帮左右源漏实现精准自对准。' },
  { title: '5. 侧墙与源漏注入', desc: '在栅极两侧贴上绝缘侧墙（Spacer），再重掺杂打入源极和漏极，并经毫秒退火激活。' },
  { title: '6. 高k金属栅 (HKMG)', desc: '把临时多晶硅伪栅掏空，换上高k介质（HfO₂）与金属栅，既不漏电又免受高温损伤。' },
  { title: '7. 后道多层铜互连 (BEOL)', desc: '在晶体管上方盖起十几层“空中立交桥”，用铜线和通孔把几十亿个开关连成完整芯片！' },
]

export function CmosStepperViz() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setStep(s => {
        if (s >= CMOS_STEPS.length - 1) {
          setPlaying(false)
          return s
        }
        return s + 1
      })
    }, 1500)
    return () => clearInterval(timer)
  }, [playing])

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动演示 · 逐层盖楼</span>
        <strong>现代 CMOS 芯片是怎么一层层造出来的？</strong>
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 195" className="viz-svg" role="img" aria-label={CMOS_STEPS[step].title}>
          {/* Step 0+: Base Silicon Wafer */}
          <rect x="16" y="112" width="328" height="68" rx="6" fill="#64748b" opacity="0.32" stroke="#475569" strokeWidth="1.5" />
          <text x="180" y="170" textAnchor="middle" fontSize="10.5" fill="currentColor" opacity="0.8">P 型单晶硅衬底 (P-Substrate)</text>

          {/* Step 2+: Dual Wells */}
          {step >= 2 && (
            <>
              <rect x="34" y="112" width="136" height="44" rx="4" fill="#3b82f6" opacity="0.28" />
              <text x="102" y="148" textAnchor="middle" fontSize="10" fill="currentColor" fontWeight="700">P 阱 (放 NMOS)</text>
              <rect x="190" y="112" width="136" height="44" rx="4" fill="#ec4899" opacity="0.25" />
              <text x="258" y="148" textAnchor="middle" fontSize="10" fill="currentColor" fontWeight="700">N 阱 (放 PMOS)</text>
            </>
          )}

          {/* Step 1+: STI trenches */}
          {step >= 1 && (
            <>
              <polygon points="18,112 40,112 36,136 22,136" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
              <polygon points="164,112 196,112 190,138 170,138" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
              <polygon points="320,112 342,112 338,136 324,136" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
              <text x="180" y="128" textAnchor="middle" fontSize="9" fill="#17251d" fontWeight="700">STI</text>
            </>
          )}

          {/* Step 4+: Source/Drain + Spacers */}
          {step >= 4 && (
            <>
              {/* NMOS N+ S/D */}
              <rect x="46" y="112" width="34" height="16" rx="2" fill="#2563eb" />
              <rect x="124" y="112" width="34" height="16" rx="2" fill="#2563eb" />
              {/* PMOS P+ S/D */}
              <rect x="202" y="112" width="34" height="16" rx="2" fill="#db2777" />
              <rect x="280" y="112" width="34" height="16" rx="2" fill="#db2777" />
              {/* Spacers */}
              <path d="M 80 112 L 88 112 L 88 82 Q 80 90 80 112 Z" fill="#94a3b8" />
              <path d="M 124 112 L 116 112 L 116 82 Q 124 90 124 112 Z" fill="#94a3b8" />
              <path d="M 236 112 L 244 112 L 244 82 Q 236 90 236 112 Z" fill="#94a3b8" />
              <path d="M 280 112 L 272 112 L 272 82 Q 280 90 280 112 Z" fill="#94a3b8" />
            </>
          )}

          {/* Step 3-4: Poly Dummy Gate | Step 5+: HKMG Metal Gate */}
          {step >= 3 && (
            <>
              <rect x="88" y="106" width="28" height="6" fill={step >= 5 ? '#f59e0b' : '#fde047'} />
              <rect x="88" y="80" width="28" height="26" rx="2" fill={step >= 5 ? '#7c3aed' : '#ef4444'} />
              <rect x="244" y="106" width="28" height="6" fill={step >= 5 ? '#f59e0b' : '#fde047'} />
              <rect x="244" y="80" width="28" height="26" rx="2" fill={step >= 5 ? '#7c3aed' : '#ef4444'} />
              <text x="102" y="96" textAnchor="middle" fontSize="9" fill="#fff" fontWeight="700">{step >= 5 ? '金属栅' : '伪栅'}</text>
              <text x="258" y="96" textAnchor="middle" fontSize="9" fill="#fff" fontWeight="700">{step >= 5 ? '金属栅' : '伪栅'}</text>
            </>
          )}

          {/* Step 6: BEOL Copper Interconnects */}
          {step >= 6 && (
            <>
              {/* ILD background */}
              <rect x="24" y="18" width="312" height="58" rx="4" fill="#cbd5e1" opacity="0.24" stroke="#94a3b8" strokeDasharray="3 3" />
              {/* Tungsten Contacts */}
              <rect x="60" y="54" width="6" height="58" fill="#64748b" />
              <rect x="138" y="54" width="6" height="58" fill="#64748b" />
              <rect x="216" y="54" width="6" height="58" fill="#64748b" />
              <rect x="294" y="54" width="6" height="58" fill="#64748b" />
              {/* M1 Copper */}
              <rect x="48" y="46" width="110" height="10" rx="2" fill="#d97706" />
              <rect x="200" y="46" width="112" height="10" rx="2" fill="#d97706" />
              {/* Vias */}
              <rect x="100" y="32" width="7" height="14" fill="#d97706" />
              <rect x="254" y="32" width="7" height="14" fill="#d97706" />
              {/* M2 Copper */}
              <rect x="68" y="22" width="224" height="11" rx="2" fill="#ea580c" />
              <text x="180" y="31" textAnchor="middle" fontSize="8.5" fill="#fff" fontWeight="700">多层铜互连线 (M1 / M2 ... M12+)</text>
            </>
          )}
        </svg>
      </div>

      <div className="viz-step-bar">
        <button type="button" className="quiet" disabled={step === 0} onClick={() => { setPlaying(false); setStep(s => s - 1) }}>← 上一步</button>
        <button type="button" className="quiet" onClick={() => { if (step === CMOS_STEPS.length - 1) setStep(0); setPlaying(p => !p) }}>
          {playing ? '⏸ 暂停' : '▶ 自动演示'}
        </button>
        <button type="button" className="quiet" disabled={step === CMOS_STEPS.length - 1} onClick={() => { setPlaying(false); setStep(s => s + 1) }}>下一步 →</button>
      </div>

      <div className="viz-dots" aria-hidden="true">
        {CMOS_STEPS.map((_, i) => <span key={i} className={i === step ? 'on' : i < step ? 'done' : ''} onClick={() => { setPlaying(false); setStep(i) }} />)}
      </div>

      <p className="viz-caption"><strong>{CMOS_STEPS[step].title}：</strong>{CMOS_STEPS[step].desc}</p>
    </div>
  )
}

/* =========================================================
   CH04: Interactive 300mm Wafer Yield Simulator
   ========================================================= */
export function WaferYieldViz() {
  const [dieSize, setDieSize] = useState(22) // px side in 160px diameter wafer
  const [defectsCount, setDefectsCount] = useState(8)
  const [seed, setSeed] = useState(1)

  const { dies, defects, goodCount } = useMemo(() => {
    const cx = 100, cy = 95, r = 82
    // Deterministic pseudo-random defects inside wafer circle
    const pts: { x: number; y: number }[] = []
    let s = seed * 9301 + 49297
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }
    for (let i = 0; i < defectsCount; i++) {
      const ang = rand() * Math.PI * 2
      const rad = Math.sqrt(rand()) * (r - 6)
      pts.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad })
    }

    const list: { x: number; y: number; bad: boolean }[] = []
    const step = dieSize + 2
    for (let x = cx - r; x < cx + r; x += step) {
      for (let y = cy - r; y < cy + r; y += step) {
        const corners = [
          [x, y], [x + dieSize, y], [x, y + dieSize], [x + dieSize, y + dieSize],
        ]
        if (corners.every(([px, py]) => Math.hypot(px - cx, py - cy) <= r - 2)) {
          const bad = pts.some(p => p.x >= x && p.x <= x + dieSize && p.y >= y && p.y <= y + dieSize)
          list.push({ x, y, bad })
        }
      }
    }
    return { dies: list, defects: pts, goodCount: list.filter(d => !d.bad).length }
  }, [dieSize, defectsCount, seed])

  const yieldPct = dies.length ? Math.round((goodCount / dies.length) * 100) : 0

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动模拟器 · 拖滑块试一试</span>
        <strong>为什么芯片越大，一颗灰尘越致命？</strong>
      </div>

      <div className="viz-stage viz-split">
        <svg viewBox="0 0 200 190" className="viz-svg" style={{ maxWidth: 210 }} role="img" aria-label="晶圆良率分布图">
          <circle cx="100" cy="95" r="84" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          {/* Wafer Notch */}
          <polygon points="96,179 104,179 100,173" fill="var(--paper)" />
          {dies.map((d, i) => (
            <rect
              key={i}
              x={d.x}
              y={d.y}
              width={dieSize}
              height={dieSize}
              rx="1.5"
              fill={d.bad ? '#ef4444' : '#22c55e'}
              opacity={d.bad ? 0.85 : 0.78}
            />
          ))}
          {defects.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="2.6" fill="#fef08a" stroke="#7f1d1d" strokeWidth="0.9" />
          ))}
        </svg>

        <div className="viz-controls">
          <label>
            <span>单颗芯片大小：<strong>{dieSize <= 14 ? '小芯粒 (Chiplet)' : dieSize <= 26 ? '手机 SoC' : '巨无霸 GPU'}</strong></span>
            <input type="range" min={12} max={42} step={2} value={dieSize} onChange={e => setDieSize(Number(e.target.value))} />
          </label>
          <label>
            <span>晶圆落尘数：<strong>{defectsCount} 颗</strong></span>
            <input type="range" min={0} max={25} value={defectsCount} onChange={e => setDefectsCount(Number(e.target.value))} />
          </label>
          <div className="viz-metrics compact">
            <div><span>合格芯片</span><strong>{goodCount} / {dies.length}</strong></div>
            <div><span>实时良率</span><strong style={{ color: yieldPct >= 70 ? '#276846' : '#dc2626' }}>{yieldPct}%</strong></div>
          </div>
          <button type="button" className="quiet" onClick={() => setSeed(s => s + 1)}>🎲 重新随机撒灰尘</button>
        </div>
      </div>

      <p className="viz-caption">
        试试把“芯片大小”拉到最大：同样只有 {defectsCount} 颗灰尘，巨无霸芯片几乎全军覆没；切成小芯粒（Chiplet）后，良率瞬间拉回高位！
      </p>
    </div>
  )
}

/* =========================================================
   CH05: Lithography 5-Step Animation + Positive/Negative + Rayleigh
   ========================================================= */
const LITHO_STEPS = [
  { name: '1. 旋涂光刻胶', desc: '在氧化层表面高速旋涂一层均匀的感光材料（光刻胶）。' },
  { name: '2. 掩模对准曝光', desc: '紫外光穿过掩模镂空区照在光刻胶上，被照区域发生光化学反应。' },
  { name: '3. 显影洗胶', desc: '用显影液冲洗：正胶洗掉“见光处”，负胶洗掉“未见光处”！' },
  { name: '4. 刻蚀图形转移', desc: '用刻蚀把没被光刻胶保护的氧化层挖掉，图案正式刻进硅片。' },
  { name: '5. 剥离去胶完工', desc: '洗掉残留光刻胶，电路图形完美留在芯片表面！' },
]

export function LithographyViz() {
  const [tab, setTab] = useState<'flow' | 'rayleigh'>('flow')
  const [step, setStep] = useState(1)
  const [positive, setPositive] = useState(true)

  // Rayleigh sliders
  const [wl, setWl] = useState(193) // 365, 248, 193, 13.5
  const [na, setNa] = useState(1.2)
  const k1 = 0.35
  const cd = Math.round((k1 * wl) / na)
  const dof = Math.round((0.5 * wl) / (na * na))

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动图解 · 光刻核心</span>
        <strong>光刻如何“印”出纳米电路？</strong>
      </div>

      <div className="viz-tabs">
        <button type="button" className={tab === 'flow' ? 'active' : ''} onClick={() => setTab('flow')}>光刻 5 步剖面</button>
        <button type="button" className={tab === 'rayleigh' ? 'active' : ''} onClick={() => setTab('rayleigh')}>瑞利判据滑块</button>
      </div>

      {tab === 'flow' ? (
        <>
          <div className="viz-toggle-row">
            <span>光刻胶类型：</span>
            <button type="button" className={`pill ${positive ? 'on' : ''}`} onClick={() => setPositive(true)}>正胶（见光溶解）</button>
            <button type="button" className={`pill ${!positive ? 'on' : ''}`} onClick={() => setPositive(false)}>负胶（见光变硬）</button>
          </div>

          <div className="viz-stage">
            <svg viewBox="0 0 360 185" className="viz-svg" role="img" aria-label={LITHO_STEPS[step].name}>
              {/* Silicon Substrate */}
              <rect x="20" y="138" width="320" height="36" rx="4" fill="#64748b" opacity="0.35" />
              <text x="180" y="160" textAnchor="middle" fontSize="10.5" fill="currentColor" opacity="0.8">硅衬底</text>

              {/* Oxide Layer to pattern */}
              {step < 3 ? (
                <rect x="20" y="110" width="320" height="28" fill="#fbbf24" opacity="0.85" />
              ) : positive ? (
                <>
                  <rect x="20" y="110" width="100" height="28" fill="#fbbf24" opacity="0.85" />
                  <rect x="240" y="110" width="100" height="28" fill="#fbbf24" opacity="0.85" />
                </>
              ) : (
                <rect x="120" y="110" width="120" height="28" fill="#fbbf24" opacity="0.85" />
              )}
              <text x="58" y="128" textAnchor="middle" fontSize="9.5" fill="#17251d" fontWeight="700">氧化层</text>

              {/* Photoresist Layer */}
              {step <= 1 && (
                <>
                  <rect x="20" y="84" width="320" height="26" fill="#ec4899" opacity="0.78" />
                  {step === 1 && <rect x="120" y="84" width="120" height="26" fill="#a855f7" opacity="0.9" />}
                </>
              )}
              {(step === 2 || step === 3) && (positive ? (
                <>
                  <rect x="20" y="84" width="100" height="26" fill="#ec4899" opacity="0.82" />
                  <rect x="240" y="84" width="100" height="26" fill="#ec4899" opacity="0.82" />
                </>
              ) : (
                <rect x="120" y="84" width="120" height="26" fill="#a855f7" opacity="0.88" />
              ))}

              {/* Mask + UV Light on Step 1 */}
              {step === 1 && (
                <>
                  <rect x="20" y="28" width="100" height="10" fill="#1e293b" />
                  <rect x="240" y="28" width="100" height="10" fill="#1e293b" />
                  <text x="70" y="22" textAnchor="middle" fontSize="9.5" fill="currentColor">掩模挡光区</text>
                  <text x="180" y="22" textAnchor="middle" fontSize="9.5" fill="#8b5cf6" fontWeight="700">UV 光穿过开口</text>
                  {[135, 165, 195, 225].map(x => (
                    <line key={x} x1={x} y1="26" x2={x} y2="82" stroke="#a855f7" strokeWidth="2.5" strokeDasharray="4 3" />
                  ))}
                </>
              )}

              {/* Etch Arrows on Step 3 */}
              {step === 3 && (
                positive
                  ? [140, 180, 220].map(x => <text key={x} x={x} y="76" textAnchor="middle" fontSize="14" fill="#ef4444" fontWeight="800">↓</text>)
                  : [60, 300].map(x => <text key={x} x={x} y="76" textAnchor="middle" fontSize="14" fill="#ef4444" fontWeight="800">↓</text>)
              )}
            </svg>
          </div>

          <div className="viz-step-bar">
            <button type="button" className="quiet" disabled={step === 0} onClick={() => setStep(s => s - 1)}>← 上一步</button>
            <span className="muted">{step + 1} / {LITHO_STEPS.length}</span>
            <button type="button" className="quiet" disabled={step === LITHO_STEPS.length - 1} onClick={() => setStep(s => s + 1)}>下一步 →</button>
          </div>
          <p className="viz-caption"><strong>{LITHO_STEPS[step].name}：</strong>{LITHO_STEPS[step].desc}</p>
        </>
      ) : (
        <div className="viz-controls" style={{ padding: '8px 0' }}>
          <div className="viz-toggle-row">
            <span>选光源波长 λ：</span>
            {[365, 248, 193, 13.5].map(v => (
              <button key={v} type="button" className={`pill ${wl === v ? 'on' : ''}`} onClick={() => { setWl(v); if (v === 13.5 && na > 0.55) setNa(0.33) }}>
                {v === 13.5 ? 'EUV 13.5nm' : `${v}nm`}
              </button>
            ))}
          </div>
          <label>
            <span>透镜数值孔径 NA：<strong>{na.toFixed(2)}</strong> {na > 1 ? '（浸没式加水！）' : ''}</span>
            <input type="range" min={0.25} max={wl === 13.5 ? 0.55 : 1.35} step={0.05} value={na} onChange={e => setNa(Number(e.target.value))} />
          </label>
          <div className="viz-metrics">
            <div><span>最小线宽 CD</span><strong>≈ {cd} nm</strong></div>
            <div><span>焦深 DOF</span><strong style={{ color: dof < 80 ? '#dc2626' : '#276846' }}>≈ {dof} nm</strong></div>
          </div>
          <p className="viz-caption">
            <strong>发现拉锯战了吗？</strong>把 NA 调大，线宽变细（更清晰），但焦深 DOF 按 1 / NA² 暴跌——晶圆哪怕起伏几十纳米就会失焦，这正是必须用 CMP 磨得像镜子一样平的原因！
          </p>
        </div>
      )}
    </div>
  )
}

export function ChapterVisualizer({ chapterId }: { chapterId: string }) {
  if (chapterId === 'ch01') return <TransistorEvolutionViz />
  if (chapterId === 'ch02') return <CmosStepperViz />
  if (chapterId === 'ch03') return <CrystalWaferViz />
  if (chapterId === 'ch04') return <WaferYieldViz />
  if (chapterId === 'ch05') return <LithographyViz />
  if (chapterId === 'ch06') return <OxidationViz />
  if (chapterId === 'ch07') return <DiffusionViz />
  if (chapterId === 'ch08') return <IonImplantViz />
  if (chapterId === 'ch09') return <EtchCmpViz />
  if (chapterId === 'ch10') return <DepositionViz />
  if (chapterId === 'ch11') return <DamasceneViz />
  return null
}
