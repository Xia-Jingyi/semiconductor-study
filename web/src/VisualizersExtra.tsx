import { useEffect, useState } from 'react'

/* =========================================================
   CH03: CZ Crystal Puller + (100) vs (111) Crystal Planes
   ========================================================= */
const CZ_STEPS = [
  { name: '1. 熔融多晶硅', desc: '将 11 个 9 纯度的电子级多晶硅在石英坩埚中加热至 1420°C 熔成硅液，并加入微量掺杂剂。', ingotH: 0, neck: false },
  { name: '2. 籽晶浸入与 Dash 缩颈', desc: '伸入定向单晶籽晶，先快速拉出直径仅 3–4 mm 的细颈，把热冲击产生的位错全部“甩”出表面！', ingotH: 26, neck: true },
  { name: '3. 放肩与等径拉晶', desc: '降低拉速并反向旋转坩埚与籽晶，像拉拔糖丝一样长出直径 300 mm、重达百公斤的完美单晶硅锭。', ingotH: 72, neck: true },
]

export function CrystalWaferViz() {
  const [tab, setTab] = useState<'cz' | 'plane'>('cz')
  const [step, setStep] = useState(2)

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动图解 · 晶圆诞生</span>
        <strong>单晶硅锭怎么拉出来？为什么偏爱 (100) 晶面？</strong>
      </div>
      <div className="viz-tabs">
        <button type="button" className={tab === 'cz' ? 'active' : ''} onClick={() => setTab('cz')}>CZ 直拉单晶炉</button>
        <button type="button" className={tab === 'plane' ? 'active' : ''} onClick={() => setTab('plane')}>(100) vs (111) 晶面</button>
      </div>

      {tab === 'cz' ? (
        <>
          <div className="viz-stage">
            <svg viewBox="0 0 360 190" className="viz-svg" role="img" aria-label={CZ_STEPS[step].name}>
              {/* Quartz Crucible */}
              <path d="M 95 112 L 95 162 Q 95 176 115 176 L 245 176 Q 265 176 265 162 L 265 112" fill="none" stroke="#94a3b8" strokeWidth="4" />
              {/* Molten Silicon */}
              <path d="M 98 134 L 98 160 Q 98 173 116 173 L 244 173 Q 262 173 262 160 L 262 134 Z" fill="#f97316" opacity="0.78" />
              <text x="180" y="160" textAnchor="middle" fontSize="10.5" fill="#fff" fontWeight="700">1420°C 熔融硅液</text>
              {/* Heaters */}
              <rect x="76" y="122" width="12" height="46" rx="3" fill="#ef4444" opacity="0.8" />
              <rect x="272" y="122" width="12" height="46" rx="3" fill="#ef4444" opacity="0.8" />
              {/* Pull Rod & Seed */}
              <line x1="180" y1="8" x2="180" y2={134 - CZ_STEPS[step].ingotH - 18} stroke="#64748b" strokeWidth="3" />
              <rect x="174" y={134 - CZ_STEPS[step].ingotH - 18} width="12" height="18" fill="#3b82f6" />
              <text x="230" y="24" fontSize="10" fill="currentColor">↑ 旋转提拉</text>
              {/* Neck */}
              {CZ_STEPS[step].neck && (
                <rect x="177" y={134 - CZ_STEPS[step].ingotH} width="6" height="22" fill="#60a5fa" />
              )}
              {/* Main Ingot */}
              {step === 2 && (
                <>
                  <path d="M 177 84 L 146 98 L 146 134 L 214 134 L 214 98 L 183 84 Z" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.5" />
                  <text x="180" y="118" textAnchor="middle" fontSize="10.5" fill="#fff" fontWeight="700">300mm 单晶硅锭</text>
                </>
              )}
            </svg>
          </div>
          <div className="viz-step-bar">
            <button type="button" className="quiet" disabled={step === 0} onClick={() => setStep(s => s - 1)}>← 上一步</button>
            <span className="muted">{step + 1} / {CZ_STEPS.length}</span>
            <button type="button" className="quiet" disabled={step === CZ_STEPS.length - 1} onClick={() => setStep(s => s + 1)}>下一步 →</button>
          </div>
          <p className="viz-caption"><strong>{CZ_STEPS[step].name}：</strong>{CZ_STEPS[step].desc}</p>
        </>
      ) : (
        <>
          <div className="viz-stage">
            <svg viewBox="0 0 360 170" className="viz-svg" role="img" aria-label="(100)与(111)晶面对比">
              {/* (100) */}
              <rect x="14" y="14" width="156" height="142" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
              <text x="92" y="34" textAnchor="middle" fontSize="11.5" fill="var(--accent)" fontWeight="700">(100) 晶面 · CMOS 首选</text>
              {[58, 92, 126].map(x => [62, 96, 130].map(y => (
                <circle key={`a-${x}-${y}`} cx={x} cy={y} r="7" fill="#3b82f6" />
              )))}
              <text x="92" y="150" textAnchor="middle" fontSize="9.5" fill="currentColor">原子较疏 → 悬挂键少 → 界面陷阱少</text>
              {/* (111) */}
              <rect x="190" y="14" width="156" height="142" rx="10" fill="var(--surface)" stroke="var(--edge)" strokeWidth="1.5" />
              <text x="268" y="34" textAnchor="middle" fontSize="11.5" fill="currentColor" fontWeight="700">(111) 晶面 · 密排面</text>
              {[222, 252, 282, 312].map((x, ix) => [60, 86, 112, 132].map((y, iy) => (
                <circle key={`b-${ix}-${iy}`} cx={x + (iy % 2 ? 12 : 0) - 6} cy={y} r="6.5" fill="#f59e0b" />
              )))}
              <text x="268" y="150" textAnchor="middle" fontSize="9.5" fill="currentColor">原子最密 → 悬挂键多 → 氧化更快</text>
            </svg>
          </div>
          <p className="viz-caption"><strong>为什么 CMOS 几乎全用 (100) 硅片？</strong>因为表面原子间距更舒展、未配对的“悬挂键”最少，长出 SiO₂ 后界面缺陷极低，电子在沟道里跑得更顺畅！</p>
        </>
      )}
    </div>
  )
}

/* =========================================================
   CH06: Thermal Oxidation "Eat Silicon, Grow Glass" Slider
   ========================================================= */
export function OxidationViz() {
  const [time, setTime] = useState(40) // 0..100 min
  const [wet, setWet] = useState(false)

  // Deal-Grove qualitative curve: thin = linear, thick = sqrt(t)
  const scale = wet ? 1.85 : 0.72
  const toxNm = Math.round(scale * (Math.sqrt(1 + time * 1.4) - 1) * 42)
  const consumed = Math.round(toxNm * 0.45)
  const expanded = toxNm - consumed
  const pxScale = Math.min(72, toxNm * 0.14)
  const pxDown = pxScale * 0.45
  const pxUp = pxScale * 0.55
  const origY = 104

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动图解 · 拖动时间轴</span>
        <strong>热氧化怎么“吃掉硅、长出玻璃”？</strong>
      </div>

      <div className="viz-toggle-row">
        <span>气氛选择：</span>
        <button type="button" className={`pill ${!wet ? 'on' : ''}`} onClick={() => setWet(false)}>干氧（O₂ · 慢而极致密）</button>
        <button type="button" className={`pill ${wet ? 'on' : ''}`} onClick={() => setWet(true)}>湿氧（H₂O · 快 5–10 倍）</button>
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 175" className="viz-svg" role="img" aria-label="热氧化体积膨胀剖面图">
          {/* Silicon below interface */}
          <rect x="30" y={origY + pxDown} width="300" height={160 - (origY + pxDown)} fill="#64748b" opacity="0.38" />
          {/* Grown SiO2 */}
          {pxScale > 1 && (
            <rect x="30" y={origY - pxUp} width="300" height={pxScale} fill="#fbbf24" opacity="0.82" stroke="#b45309" strokeWidth="1.2" />
          )}
          {/* Original silicon surface dashed line */}
          <line x1="20" y1={origY} x2="340" y2={origY} stroke="#ef4444" strokeWidth="1.6" strokeDasharray="5 4" />
          <text x="335" y={origY - 4} textAnchor="end" fontSize="9.5" fill="#ef4444" fontWeight="700">原始硅表面基准线</text>
          {/* Labels */}
          {pxScale > 14 && (
            <text x="180" y={origY - pxUp + pxScale / 2 + 4} textAnchor="middle" fontSize="11" fill="#17251d" fontWeight="700">
              新长出的 SiO₂ 玻璃（45% 向下吃硅 / 55% 向上隆起）
            </text>
          )}
          <text x="180" y="150" textAnchor="middle" fontSize="10.5" fill="currentColor">单晶硅衬底 (Si)</text>
          <text x="180" y="24" textAnchor="middle" fontSize="10" fill="var(--accent)" fontWeight="700">
            ↓ {wet ? 'H₂O 分子穿过已有氧化层向硅界面扩散' : 'O₂ 分子穿过已有氧化层向硅界面扩散'} ↓
          </text>
        </svg>
      </div>

      <div className="viz-controls" style={{ marginTop: 10 }}>
        <label>
          <span>高温氧化时间 (1000°C)：<strong>{time} 分钟</strong></span>
          <input type="range" min={0} max={100} value={time} onChange={e => setTime(Number(e.target.value))} />
        </label>
      </div>

      <div className="viz-metrics">
        <div><span>总氧化层厚度</span><strong>{toxNm} nm</strong></div>
        <div><span>向下消耗硅 (45%)</span><strong>{consumed} nm</strong></div>
        <div><span>向上隆起 (55%)</span><strong>{expanded} nm</strong></div>
        <div><span>主导瓶颈</span><strong>{toxNm < 50 ? '界面反应 (线性)' : '氧气扩散 (变慢)'}</strong></div>
      </div>
      <p className="viz-caption">氧化越厚，氧气就越难钻到底层硅界面，所以生长“先快后慢”（Deal-Grove 模型），且每消耗 1 份硅会膨胀出 2.2 份二氧化硅！</p>
    </div>
  )
}

/* =========================================================
   CH07: Interactive Diffusion Profile Simulator (erfc vs Gaussian)
   ========================================================= */
export function DiffusionViz() {
  const [source, setSource] = useState<'const' | 'limited'>('const')
  const [temp, setTemp] = useState(1000) // 900..1150 C
  const [minutes, setMinutes] = useState(40) // 10..120

  // Relative diffusion length L = sqrt(D*t)
  const Drel = Math.exp(((temp - 1000) / 1000) * 18)
  const L = Math.max(0.18, Math.min(2.4, Math.sqrt(Drel * (minutes / 40)) * 0.62))

  // Build SVG path for x in [0, 3.0] um mapped to xPx [36, 336], yPx [146 down to 26]
  const pts: string[] = []
  let xj = 0
  const bgLevel = 0.14
  for (let i = 0; i <= 60; i++) {
    const x = (i / 60) * 3.0
    let val: number
    if (source === 'const') {
      // Approximation of erfc(x / (2L))
      const z = x / (1.4 * L)
      val = 1 / (1 + 0.278 * z + 0.23 * z * z + 0.00097 * z ** 3 + 0.078 * z ** 4) ** 4
    } else {
      // Gaussian with conserved area (peak drops as 1/L)
      const peak = Math.min(1.0, 0.55 / Math.max(0.45, L))
      val = peak * Math.exp(-(x * x) / (2 * L * L))
    }
    if (val >= bgLevel) xj = x
    const px = 36 + (x / 3.0) * 300
    const py = 146 - val * 116
    pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`)
  }
  const xjPx = 36 + (xj / 3.0) * 300
  const bgPy = 146 - bgLevel * 116

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动模拟器 · 扩散曲线</span>
        <strong>持续供料 vs 一次投料：掺杂剖面怎么变化？</strong>
      </div>

      <div className="viz-tabs">
        <button type="button" className={source === 'const' ? 'active' : ''} onClick={() => setSource('const')}>持续供料 (erfc 恒定表面)</button>
        <button type="button" className={source === 'limited' ? 'active' : ''} onClick={() => setSource('limited')}>一次投料 (Gaussian 推进)</button>
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 170" className="viz-svg" role="img" aria-label="掺杂扩散浓度分布曲线">
          {/* Axes */}
          <line x1="36" y1="22" x2="36" y2="146" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <line x1="36" y1="146" x2="342" y2="146" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <text x="18" y="84" fontSize="9.5" fill="currentColor" transform="rotate(-90 18 84)" textAnchor="middle">掺杂浓度 C(x)</text>
          <text x="190" y="164" fontSize="9.5" fill="currentColor" textAnchor="middle">进入硅片的深度 x (μm) →</text>
          {/* Background doping line */}
          <line x1="36" y1={bgPy} x2="338" y2={bgPy} stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="4 4" />
          <text x="336" y={bgPy - 4} textAnchor="end" fontSize="9" fill="#d97706" fontWeight="700">衬底背景浓度 C_B</text>
          {/* Profile curve */}
          <path d={pts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="3" />
          {/* Junction Depth marker */}
          <circle cx={xjPx} cy={bgPy} r="4.5" fill="#ef4444" />
          <line x1={xjPx} y1={bgPy} x2={xjPx} y2="146" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x={Math.min(310, xjPx + 6)} y={bgPy + 14} fontSize="9.5" fill="#ef4444" fontWeight="700">结深 x_j ≈ {xj.toFixed(2)} μm</text>
        </svg>
      </div>

      <div className="viz-controls" style={{ marginTop: 10 }}>
        <label>
          <span>炉管温度 T：<strong>{temp} °C</strong>（温度对扩散影响是指数级的！）</span>
          <input type="range" min={900} max={1120} step={10} value={temp} onChange={e => setTemp(Number(e.target.value))} />
        </label>
        <label>
          <span>加热时间 t：<strong>{minutes} 分钟</strong></span>
          <input type="range" min={10} max={120} step={5} value={minutes} onChange={e => setMinutes(Number(e.target.value))} />
        </label>
      </div>
      <p className="viz-caption">
        {source === 'const'
          ? '持续供料时表面浓度牢牢钉在最高值，杂质不断向深处渗透；试着升温 50°C，看看结深暴涨有多快！'
          : '一次投料后表面封闭不再补料：随着热推进，总原子数守恒，曲线一边往深处摊宽、表面峰值一边往下掉！'}
      </p>
    </div>
  )
}

/* =========================================================
   CH08: Interactive Ion Implantation Simulator (B/P/As + Channeling)
   ========================================================= */
const IONS = [
  { id: 'B', label: '硼 B (轻 · 穿得深)', mass: 11, rpScale: 2.6, straggle: 0.34, color: '#3b82f6' },
  { id: 'P', label: '磷 P (中 · 适中)', mass: 31, rpScale: 1.3, straggle: 0.25, color: '#10b981' },
  { id: 'As', label: '砷 As (重 · 超浅结)', mass: 75, rpScale: 0.65, straggle: 0.16, color: '#8b5cf6' },
] as const

export function IonImplantViz() {
  const [ionIdx, setIonIdx] = useState(0)
  const [energy, setEnergy] = useState(40) // keV
  const [dose, setDose] = useState(65) // relative height
  const [tilt, setTilt] = useState(true) // 7 deg tilt prevents channeling

  const ion = IONS[ionIdx]
  const rpNm = Math.round(energy * ion.rpScale)
  const drpNm = Math.max(8, Math.round(rpNm * ion.straggle))

  // Build SVG profile for depth 0..350 nm
  const maxDepth = 350
  const pts: string[] = []
  for (let i = 0; i <= 70; i++) {
    const d = (i / 70) * maxDepth
    const gauss = Math.exp(-((d - rpNm) ** 2) / (2 * drpNm * drpNm))
    const tail = !tilt && d > rpNm ? 0.32 * Math.exp(-(d - rpNm) / (drpNm * 3.4)) : 0
    const yVal = Math.min(1, (dose / 100) * (gauss + tail))
    const px = 36 + (d / maxDepth) * 300
    const py = 146 - yVal * 114
    pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`)
  }
  const rpPx = 36 + Math.min(1, rpNm / maxDepth) * 300

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动模拟器 · 离子大炮</span>
        <strong>能量定深度、剂量定浓度、倾角防沟道！</strong>
      </div>

      <div className="viz-tabs">
        {IONS.map((item, i) => (
          <button key={item.id} type="button" className={ionIdx === i ? 'active' : ''} onClick={() => setIonIdx(i)}>{item.label}</button>
        ))}
      </div>

      <div className="viz-toggle-row">
        <span>晶圆入射倾角：</span>
        <button type="button" className={`pill ${tilt ? 'on' : ''}`} onClick={() => setTilt(true)}>7° 倾角（关掉沟道效应 ✓）</button>
        <button type="button" className={`pill ${!tilt ? 'on' : ''}`} onClick={() => setTilt(false)}>0° 垂直（出现深尾 ⚠）</button>
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 170" className="viz-svg" role="img" aria-label="离子注入深度分布曲线">
          <line x1="36" y1="22" x2="36" y2="146" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <line x1="36" y1="146" x2="342" y2="146" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <text x="18" y="84" fontSize="9.5" fill="currentColor" transform="rotate(-90 18 84)" textAnchor="middle">注入浓度</text>
          <text x="190" y="164" fontSize="9.5" fill="currentColor" textAnchor="middle">进入硅片深度 (0 ~ 350 nm) →</text>
          <path d={pts.join(' ')} fill="none" stroke={ion.color} strokeWidth="3" />
          <line x1={rpPx} y1="28" x2={rpPx} y2="146" stroke={ion.color} strokeWidth="1.2" strokeDasharray="3 3" />
          <text x={Math.min(285, rpPx + 5)} y="36" fontSize="9.5" fill={ion.color} fontWeight="700">平均射程 Rp ≈ {rpNm} nm</text>
          {!tilt && <text x="295" y="114" textAnchor="end" fontSize="9.5" fill="#ef4444" fontWeight="700">⚠ 沿晶格走廊穿出深尾！</text>}
        </svg>
      </div>

      <div className="viz-controls" style={{ marginTop: 10 }}>
        <label>
          <span>加速能量：<strong>{energy} keV</strong>（决定打多深）</span>
          <input type="range" min={10} max={100} step={5} value={energy} onChange={e => setEnergy(Number(e.target.value))} />
        </label>
        <label>
          <span>注入剂量：<strong>{dose}% 相对强度</strong>（决定打多少颗）</span>
          <input type="range" min={25} max={100} step={5} value={dose} onChange={e => setDose(Number(e.target.value))} />
        </label>
      </div>
      <p className="viz-caption">同样 40 keV 能量下，轻巧的<strong>硼（B）</strong>一头扎进 100 nm 深处，沉重的<strong>砷（As）</strong>刚进表面 26 nm 就停下——所以做超浅源漏首选砷！</p>
    </div>
  )
}

/* =========================================================
   CH09: Wet vs Dry Etch Animation + CMP Planarization Slider
   ========================================================= */
export function EtchCmpViz() {
  const [tab, setTab] = useState<'etch' | 'cmp'>('etch')
  const [progress, setProgress] = useState(75) // 0..100

  const d = (progress / 100) * 54
  const under = d * 0.72 // wet lateral undercut

  // CMP: 0 = bumpy, 70 = flat, 100 = dishing
  const hillH = Math.max(0, (70 - progress) * 0.42)
  const dish = Math.max(0, (progress - 72) * 0.48)

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动图解 · 雕刻与磨平</span>
        <strong>湿法为什么会“钻洞”？CMP 为什么不能过抛？</strong>
      </div>
      <div className="viz-tabs">
        <button type="button" className={tab === 'etch' ? 'active' : ''} onClick={() => setTab('etch')}>湿法 vs 干法刻蚀</button>
        <button type="button" className={tab === 'cmp' ? 'active' : ''} onClick={() => setTab('cmp')}>CMP 平坦化与碟形凹陷</button>
      </div>

      {tab === 'etch' ? (
        <>
          <div className="viz-stage">
            <svg viewBox="0 0 360 175" className="viz-svg" role="img" aria-label="湿法与干法刻蚀对比">
              {/* Left: Wet Isotropic */}
              <text x="90" y="20" textAnchor="middle" fontSize="11" fill="currentColor" fontWeight="700">湿法刻蚀（各向同性钻蚀）</text>
              <rect x="20" y="68" width="140" height="86" fill="#60a5fa" opacity="0.7" />
              {/* Etched cavity with lateral undercut */}
              <path d={`M ${68 - under} 68 Q ${68 - under} ${68 + d} 90 ${68 + d} Q ${112 + under} ${68 + d} ${112 + under} 68 Z`} fill="var(--paper)" />
              {/* Mask */}
              <rect x="20" y="52" width="48" height="16" fill="#ec4899" />
              <rect x="112" y="52" width="48" height="16" fill="#ec4899" />
              <text x="90" y="166" textAnchor="middle" fontSize="9.5" fill="#ef4444">⚠ 往掩模底下横向钻蚀</text>

              {/* Right: Dry Anisotropic */}
              <text x="270" y="20" textAnchor="middle" fontSize="11" fill="var(--accent)" fontWeight="700">干法 RIE（垂直各向异性）</text>
              <rect x="200" y="68" width="140" height="86" fill="#60a5fa" opacity="0.7" />
              {/* Vertical etched trench */}
              <rect x="248" y="68" width="44" height={d} fill="var(--paper)" />
              {/* Sidewall passivation lines */}
              {d > 4 && <>
                <line x1="248" y1="68" x2="248" y2={68 + d} stroke="#f59e0b" strokeWidth="3" />
                <line x1="292" y1="68" x2="292" y2={68 + d} stroke="#f59e0b" strokeWidth="3" />
              </>}
              <rect x="200" y="52" width="48" height="16" fill="#ec4899" />
              <rect x="292" y="52" width="48" height="16" fill="#ec4899" />
              <text x="270" y="45" textAnchor="middle" fontSize="12" fill="var(--accent)" fontWeight="800">↓ ↓ ↓</text>
              <text x="270" y="166" textAnchor="middle" fontSize="9.5" fill="var(--accent)">✓ 侧壁钝化保护，线条笔直</text>
            </svg>
          </div>
          <div className="viz-controls" style={{ marginTop: 10 }}>
            <label>
              <span>拖动刻蚀进度：<strong>{progress}%</strong></span>
              <input type="range" min={10} max={100} value={progress} onChange={e => setProgress(Number(e.target.value))} />
            </label>
          </div>
        </>
      ) : (
        <>
          <div className="viz-stage">
            <svg viewBox="0 0 360 175" className="viz-svg" role="img" aria-label="CMP化学机械抛光过程">
              {/* Dielectric with wide copper trench */}
              <rect x="20" y="96" width="90" height="58" fill="#cbd5e1" stroke="#64748b" />
              <rect x="250" y="96" width="90" height="58" fill="#cbd5e1" stroke="#64748b" />
              <rect x="110" y="136" width="140" height="18" fill="#cbd5e1" stroke="#64748b" />
              {/* Copper fill */}
              {progress < 70 ? (
                <path d={`M 20 ${96 - hillH} L 110 ${96 - hillH} L 122 ${96 - hillH * 0.35} L 238 ${96 - hillH * 0.35} L 250 ${96 - hillH} L 340 ${96 - hillH} L 340 96 L 250 96 L 250 136 L 110 136 L 110 96 L 20 96 Z`} fill="#d97706" />
              ) : (
                <path d={`M 110 96 Q 180 ${96 + dish} 250 96 L 250 136 L 110 136 Z`} fill="#d97706" />
              )}
              {/* Polishing Pad */}
              <rect x="16" y={54 - hillH * 0.4} width="328" height="22" rx="4" fill="#334155" opacity="0.88" />
              <text x="180" y={69 - hillH * 0.4} textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">旋转抛光垫 + 化学磨料浆料</text>
              <text x="180" y="168" textAnchor="middle" fontSize="10" fill={dish > 4 ? '#ef4444' : 'var(--accent)'} fontWeight="700">
                {progress < 65 ? '正在磨除表面多余铜层…' : dish <= 4 ? '✓ 刚刚好！表面完美平坦（最佳终点）' : '⚠ 过抛了！软铜被磨出“碟形凹陷 (Dishing)”'}
              </text>
            </svg>
          </div>
          <div className="viz-controls" style={{ marginTop: 10 }}>
            <label>
              <span>抛光时间（试着拉到 70% 和 100%）：<strong>{progress}%</strong></span>
              <input type="range" min={0} max={100} value={progress} onChange={e => setProgress(Number(e.target.value))} />
            </label>
          </div>
        </>
      )}
    </div>
  )
}

/* =========================================================
   CH10: PVD vs CVD vs ALD Deep-Trench Step Coverage Comparison
   ========================================================= */
export function DepositionViz() {
  const [method, setMethod] = useState<'pvd' | 'cvd' | 'ald'>('pvd')
  const [fill, setFill] = useState(75)

  const t = (fill / 100) * 26

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动图解 · 深孔填膜对比</span>
        <strong>同样往深沟槽里镀膜，PVD / CVD / ALD 差别有多大？</strong>
      </div>

      <div className="viz-tabs">
        <button type="button" className={method === 'pvd' ? 'active' : ''} onClick={() => setMethod('pvd')}>PVD 溅射（直射）</button>
        <button type="button" className={method === 'cvd' ? 'active' : ''} onClick={() => setMethod('cvd')}>CVD 气相（包裹）</button>
        <button type="button" className={method === 'ald' ? 'active' : ''} onClick={() => setMethod('ald')}>ALD 原子层（逐层）</button>
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 175" className="viz-svg" role="img" aria-label="PVD CVD ALD深沟槽填充对比">
          {/* Base Trench Wall */}
          <path d="M 40 60 L 140 60 L 140 150 L 220 150 L 220 60 L 320 60 L 320 165 L 40 165 Z" fill="#64748b" opacity="0.4" stroke="#475569" strokeWidth="1.5" />

          {method === 'pvd' && (
            <>
              {/* Bread-loafing overhang at corners, thin bottom */}
              <rect x="40" y={60 - t} width={100 + t * 1.15} height={t} fill="#3b82f6" opacity="0.88" />
              <rect x={220 - t * 1.15} y={60 - t} width={100 + t * 1.15} height={t} fill="#3b82f6" opacity="0.88" />
              <rect x="140" y={150 - t * 0.35} width="80" height={t * 0.35} fill="#3b82f6" opacity="0.88" />
              <rect x="140" y="60" width={t * 0.35} height="90" fill="#3b82f6" opacity="0.7" />
              <rect x={220 - t * 0.35} y="60" width={t * 0.35} height="90" fill="#3b82f6" opacity="0.7" />
              {fill > 68 && <text x="180" y="114" textAnchor="middle" fontSize="10.5" fill="#ef4444" fontWeight="700">⚠ 沟口先封住 → 内部空洞!</text>}
            </>
          )}

          {method === 'cvd' && (
            <>
              {/* Conformal uniform film */}
              <path d={`M 40 ${60 - t} L 140 ${60 - t} L ${140 + t} 60 L ${140 + t} ${150 - t} L ${220 - t} ${150 - t} L ${220 - t} 60 L 220 ${60 - t} L 320 ${60 - t} L 320 60 L 220 60 L 220 150 L 140 150 L 140 60 L 40 60 Z`} fill="#10b981" opacity="0.82" />
              <text x="180" y="30" textAnchor="middle" fontSize="10" fill="var(--accent)" fontWeight="700">气体分子四处扩散 → 侧壁与孔底均匀覆盖</text>
            </>
          )}

          {method === 'ald' && (
            <>
              {[1, 2, 3, 4].map(layer => {
                const lt = (t * layer) / 4
                return (
                  <path
                    key={layer}
                    d={`M 40 ${60 - lt} L 140 ${60 - lt} L ${140 + lt} 60 L ${140 + lt} ${150 - lt} L ${220 - lt} ${150 - lt} L ${220 - lt} 60 L 220 ${60 - lt} L 320 ${60 - lt}`}
                    fill="none"
                    stroke={layer % 2 ? '#8b5cf6' : '#f59e0b'}
                    strokeWidth={Math.max(2, t / 4)}
                  />
                )
              })}
              <text x="180" y="28" textAnchor="middle" fontSize="10" fill="#7c3aed" fontWeight="700">A/B 交替自限反应 → 100% 完美共形，精度到单原子层！</text>
            </>
          )}
        </svg>
      </div>

      <div className="viz-controls" style={{ marginTop: 10 }}>
        <label>
          <span>沉积进度：<strong>{fill}%</strong></span>
          <input type="range" min={15} max={100} value={fill} onChange={e => setFill(Number(e.target.value))} />
        </label>
      </div>
      <p className="viz-caption">
        {method === 'pvd'
          ? 'PVD 像手电筒直射：沟口两边堆积成“面包头”，孔底却很薄，拉到 80% 就会提前封口留下致命空洞。'
          : method === 'cvd'
            ? 'CVD 像满屋蒸汽：气体分子钻进深沟槽发生表面化学反应，台阶覆盖率远胜 PVD，适合大多数介质与多晶硅膜。'
            : 'ALD 像一层层刷精准漆：每次只铺一个饱和原子层，不管沟槽多深多窄都能 100% 贴合，是 HfO₂ 高k栅介质的唯一选择！'}
      </p>
    </div>
  )
}

/* =========================================================
   CH11: Copper Dual Damascene 5-Step Cross-Section Player
   ========================================================= */
const DAM_STEPS = [
  { title: '1. 在低k介质中刻出通孔与线槽', desc: '铜很难像铝那样直接干法刻蚀，所以反其道而行之：先在绝缘介质里挖好“地下通道（通孔）”和“马路沟槽”。' },
  { title: '2. 铺 Ta/TaN 阻挡层 + 铜种子层', desc: '铜原子极易钻进硅里毒害晶体管！先用 PVD/ALD 铺一层超薄 Ta/TaN“防渗墙”，再铺一层导电铜种子层。' },
  { title: '3. 底部优先电镀（Superfill 超填）', desc: '通电电镀铜，靠添加剂（加速剂+抑制剂）让铜从沟底快速往上长，彻底避免沟口先封死产生空洞！' },
  { title: '4. CMP 化学机械抛光磨平余铜', desc: '用 CMP 把表面多余的铜和阻挡层全部磨掉，只留下精确镶嵌在槽里的铜导线——这就是“大马士革镶嵌工艺”。' },
  { title: '5. 覆盖钝化盖层，准备盖下一层', desc: '顶部盖上氮化硅/SiCN 盖层锁住铜并抑制电迁移，然后把以上 5 步重复十几遍，建成芯片的 3D 空中立交桥！' },
]

export function DamasceneViz() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setStep(s => {
        if (s >= DAM_STEPS.length - 1) { setPlaying(false); return s }
        return s + 1
      })
    }, 1500)
    return () => clearInterval(timer)
  }, [playing])

  return (
    <div className="viz-card">
      <div className="viz-head">
        <span className="viz-badge">互动演示 · 铜互连核心</span>
        <strong>双大马士革工艺：为什么铜线要先挖槽、再镶嵌？</strong>
      </div>

      <div className="viz-stage">
        <svg viewBox="0 0 360 185" className="viz-svg" role="img" aria-label={DAM_STEPS[step].title}>
          {/* Lower Metal Layer M1 */}
          <rect x="24" y="142" width="312" height="28" fill="#cbd5e1" opacity="0.5" />
          <rect x="120" y="142" width="120" height="28" fill="#b45309" />
          <text x="180" y="160" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">下层铜线 (M1)</text>

          {/* Low-k ILD with Via + Trench cut out */}
          <path d="M 24 62 L 96 62 L 96 106 L 154 106 L 154 142 L 24 142 Z" fill="#93c5fd" opacity="0.45" stroke="#3b82f6" />
          <path d="M 264 62 L 336 62 L 336 142 L 206 142 L 206 106 L 264 106 Z" fill="#93c5fd" opacity="0.45" stroke="#3b82f6" />
          <text x="60" y="106" textAnchor="middle" fontSize="9.5" fill="currentColor">低k介质</text>
          <text x="300" y="106" textAnchor="middle" fontSize="9.5" fill="currentColor">低k介质</text>

          {/* Step 1+: Barrier Layer Ta/TaN */}
          {step >= 1 && (
            <path
              d={step >= 3
                ? 'M 96 62 L 96 106 L 154 106 L 154 142 L 206 142 L 206 106 L 264 106 L 264 62'
                : 'M 24 62 L 96 62 L 96 106 L 154 106 L 154 142 L 206 142 L 206 106 L 264 106 L 264 62 L 336 62'}
              fill="none"
              stroke="#1e293b"
              strokeWidth="4"
            />
          )}

          {/* Step 2: Electroplated Copper Overburden */}
          {step === 2 && (
            <path d="M 24 40 L 336 40 L 336 60 L 262 60 L 262 104 L 204 104 L 204 140 L 156 140 L 156 104 L 98 104 L 98 60 L 24 60 Z" fill="#ea580c" opacity="0.9" />
          )}

          {/* Step 3+: CMP Planarized Copper */}
          {step >= 3 && (
            <path d="M 98 62 L 262 62 L 262 104 L 204 104 L 204 140 L 156 140 L 156 104 L 98 104 Z" fill="#ea580c" />
          )}

          {/* Step 4: Top Cap Layer */}
          {step >= 4 && (
            <>
              <rect x="24" y="48" width="312" height="14" fill="#10b981" opacity="0.82" />
              <text x="180" y="59" textAnchor="middle" fontSize="9.5" fill="#fff" fontWeight="700">SiCN 盖层（锁铜 + 抗电迁移）</text>
            </>
          )}

          {step === 2 && <text x="180" y="54" textAnchor="middle" fontSize="9.5" fill="#fff" fontWeight="700">电镀填满（含表面多余铜层）</text>}
          {step >= 3 && <text x="180" y="88" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">M2 铜线 + 通孔 (Via)</text>}
        </svg>
      </div>

      <div className="viz-step-bar">
        <button type="button" className="quiet" disabled={step === 0} onClick={() => { setPlaying(false); setStep(s => s - 1) }}>← 上一步</button>
        <button type="button" className="quiet" onClick={() => { if (step === DAM_STEPS.length - 1) setStep(0); setPlaying(p => !p) }}>
          {playing ? '⏸ 暂停' : '▶ 自动演示'}
        </button>
        <button type="button" className="quiet" disabled={step === DAM_STEPS.length - 1} onClick={() => { setPlaying(false); setStep(s => s + 1) }}>下一步 →</button>
      </div>
      <div className="viz-dots" aria-hidden="true">
        {DAM_STEPS.map((_, i) => <span key={i} className={i === step ? 'on' : i < step ? 'done' : ''} onClick={() => { setPlaying(false); setStep(i) }} />)}
      </div>
      <p className="viz-caption"><strong>{DAM_STEPS[step].title}：</strong>{DAM_STEPS[step].desc}</p>
    </div>
  )
}
