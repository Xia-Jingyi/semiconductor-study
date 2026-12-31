import { drills, type DrillId } from './drill-catalog.ts'

type Given = [label: string, value: number, unit: string]
const k = 8.617333262e-5
const thermal: Given = ['kB', k, 'eV/K']
const kelvin = 'K = °C + 273.15，温度先换为绝对温度。'

export function generateDrill(id: DrillId, seed: number) {
  const meta = drills.find(d => d.id === id)!
  let state = seed | 0
  // Mulberry32. Alternate the first draw's parity so adjacent seeds always change a given.
  let first = true
  function draw(min: number, count: number, scale = 1) {
    let t = state += 0x6D2B79F5
    t = Math.imul(t ^ t >>> 15, t | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    const r = ((t ^ t >>> 14) >>> 0) / 2 ** 32
    const offset = first ? 2 * Math.floor(r * (count / 2)) + (seed & 1) : Math.floor(r * count)
    first = false
    return (min + offset) / scale
  }
  function problem(prompt: string, givens: Given[], formulaHint: string, stepHint: string, answer: number, detail: string) {
    const decimals = answer < 1 ? 4 : answer < 10 ? 3 : 2
    return { ...meta, prompt, givens, formulaHint, stepHint, answer, decimals,
      tolerance: Math.abs(answer) * 0.015,
      solution: [formulaHint, stepHint, detail, `结果约为 ${answer.toFixed(decimals)} ${meta.unit}`],
    }
  }
  switch (id) {
    case 'rayleigh-cd':
    case 'rayleigh-dof': {
      const cd = id === 'rayleigh-cd'
      const na = draw(80, 12, 100), factor = draw(cd ? 28 : 45, 21, 100)
      return problem(cd ? '估算 ArF 干式曝光能分辨的最小线宽。' : '按给定焦深系数估算 ArF 干式曝光的焦深。',
        [['λ', 193, 'nm'], ['NA', na, ''], [cd ? 'k₁' : 'k₂', factor, '']],
        (cd ? 'CD = k₁ λ / NA' : 'DOF = k₂ λ / NA²') + '，波长以 nm 代入。',
        `${factor} × 193 / ${na}${cd ? '' : '²'}`, factor * 193 / na ** (cd ? 1 : 2),
        cd ? '固定波长和系数时，增大 NA 能减小最小线宽。' : 'NA 增大时焦深按平方反比缩小。')
    }
    case 'deal-grove': {
      const b = draw(8, 12, 1000), rate = draw(25, 36, 1000), t = draw(5, 26, 10)
      const a = b / rate
      return problem('忽略初始氧化层，计算恒温热氧化后的膜厚。',
        [['B', b, 'μm²/h'], ['B/A', rate, 'μm/h'], ['t', t, 'h']],
        'A = B / (B/A)，x = A/2 × (√(1 + 4Bt/A²) − 1)。μm 乘 1000 得 nm。',
        `A = ${b} / ${rate} μm，x = 500A × (√(1 + 4 × ${b} × ${t} / A²) − 1) nm`,
        500 * a * (Math.sqrt(1 + 4 * b * t / a ** 2) - 1), `A ≈ ${a.toFixed(5)} μm。取 x² + Ax = Bt 的正根。`)
    }
    case 'arrhenius-diff':
    case 'black-mttf': {
      const black = id === 'black-mttf'
      const c = draw(black ? 100 : 900, 40), hot = c + draw(10, black ? 21 : 71)
      const ea = black ? draw(65, 26, 100) : draw(30, 11, 10)
      const givens: Given[] = [['T₁', c, '°C'], ['T₂', hot, '°C'], ['Ea', ea, 'eV'], thermal]
      const a = c + 273.15, b = hot + 273.15
      const exponent = ea / k * (1 / a - 1 / b)
      if (!black) return problem('假设指前因子不变，升温后 D₂ 是 D₁ 的多少倍？', givens,
        'D₂/D₁ = exp[(Ea/kB)(1/T₁ − 1/T₂)]。' + kelvin,
        `exp[(${ea}/kB) × (1/${a} − 1/${b})]`, Math.exp(exponent),
        `指数约为 ${exponent.toFixed(5)}，升温使扩散加快。`)
      const j = draw(11, 9, 10), n = draw(10, 11, 10)
      return problem('电流密度与结温同时升高，求 MTTF₂ / MTTF₁。',
        [...givens, ['J₁', 1, 'MA/cm²'], ['J₂', j, 'MA/cm²'], ['n', n, '']],
        '寿命比 = (J₁/J₂)ⁿ × exp[(Ea/kB)(1/T₂ − 1/T₁)]。' + kelvin,
        `(1/${j})^${n} × exp[(${ea}/kB) × (1/${b} − 1/${a})]`,
        j ** -n * Math.exp(-exponent), `温度项的指数约为 −${exponent.toFixed(5)}，两项均缩短寿命。`)
    }
    case 'diffusion-length': {
      const d = draw(10, 80, 10), t = draw(5, 56)
      return problem('假设 D 恒定，求退火期间的特征扩散长度。',
        [['D', d, '×10⁻¹⁴ cm²/s'], ['t', t, 'min']],
        'L = 2√(Dt)，分钟乘 60 得秒，cm 乘 10⁷ 得 nm。',
        `2√(${d} × 10⁻¹⁴ × ${t * 60 / 1000} × 10³) × 10⁷`, 2 * Math.sqrt(d * t * 60),
        '根号内的 10⁻¹⁴ 开方后与长度换算因子相消。')
    }
    case 'implant-peak': {
      const dose = draw(10, 90, 10), spread = draw(10, 41)
      return problem('按理想高斯分布估算注入后峰值浓度，只填指定量级的系数。',
        [['Q', dose, '×10¹³ cm⁻²'], ['ΔRp', spread, 'nm']],
        'Np = Q / (√(2π) ΔRp)，nm 乘 10⁻⁷ 得 cm。',
        `${dose} × 10¹³ / (√(2π) × ${spread} × 10⁻⁷) / 10¹⁸`,
        dose * 100 / (Math.sqrt(2 * Math.PI) * spread), '合并十次幂得到 10²，再除以展宽和高斯归一化因子。')
    }
    case 'sheet-res': {
      const rho = draw(18, 16, 10), t = draw(100, 401)
      return problem('金属膜厚均匀，求方块电阻。', [['ρ', rho, 'μΩ·cm'], ['t', t, 'nm']],
        'Rs = ρ / t，nm 乘 10⁻⁷ 得 cm，μΩ 除以 1000 得 mΩ。',
        `${rho} / (${t} × 10⁻⁷) / 1000`, rho * 1e4 / t, '合并换算因子得 10⁴，膜越厚，方阻越小。')
    }
    case 'line-res-area': {
      const r = draw(20, 80, 10), w = draw(100, 81), h = draw(180, 81)
      const w2 = w - draw(3, 15), h2 = h - draw(5, 21)
      return problem('线长与电阻率不变，求线宽和厚度缩减后的 M1 电阻。',
        [['R₁', r, 'Ω'], ['W₁', w, 'nm'], ['H₁', h, 'nm'], ['W₂', w2, 'nm'], ['H₂', h2, 'nm']],
        'R₂ = R₁ × W₁H₁ / (W₂H₂)，面积单位相消。',
        `${r} × (${w} × ${h}) / (${w2} × ${h2})`, r * w * h / (w2 * h2),
        `截面积从 ${w*h} 降到 ${w2*h2} nm²，线阻上升。`)
    }
    case 'via-chain-rc': {
      const total = draw(80, 120, 10), line = draw(10, 41, 10), count = draw(5, 16) * 10
      return problem('串联链总阻包含引线，求平均单孔电阻。',
        [['Rtot', total, 'Ω'], ['Rline', line, 'Ω'], ['N', count, '孔']],
        'Rvia = (Rtot − Rline) / N，Ω 乘 1000 得 mΩ。',
        `(${total} − ${line}) × 1000 / ${count}`, (total - line) * 1000 / count,
        `扣除引线后，全部孔的串联电阻为 ${(total-line).toFixed(1)} Ω。`)
    }
    case 'rc-delay': {
      const r = draw(3, 12, 100), c = draw(12, 17, 100), l = draw(5, 26) * 100
      return problem('忽略驱动与负载，求线长 L 对应的集总时间常数。',
        [['单位线阻', r, 'Ω/μm'], ['单位线容', c, 'fF/μm'], ['L', l, 'μm']],
        'τ = RC = (rL)(cL)，Ω·fF 为 fs，除以 1000 得 ps。',
        `(${r} × ${l}) × (${c} × ${l}) / 1000`, r * c * l ** 2 / 1000,
        `总阻 ${Math.round(r*l)} Ω，总容 ${Math.round(c*l)} fF，延迟随线长平方增长。`)
    }
    case 'spc-cpk': {
      const mean = draw(96, 10), sigma = draw(101, 199, 100)
      const gap = Math.min(110 - mean, mean - 90)
      return problem('稳定制程的线宽服从正态分布，求双侧规格下的 Cpk。',
        [['USL', 110, 'nm'], ['LSL', 90, 'nm'], ['μ', mean, 'nm'], ['σ', sigma, 'nm']],
        'Cpk = min(USL − μ, μ − LSL) / (3σ)，长度单位相消。',
        `min(110 − ${mean}, ${mean} − 90) / (3 × ${sigma})`, gap / (3 * sigma),
        `最近规格限距离为 ${gap} nm。中心偏移度 Ca = (μ − 100) / 10 = ${(mean-100)/10}（带符号）。`)
    }
  }
}

export function gradeDrill(rawInput: string, instance: ReturnType<typeof generateDrill>) {
  const raw = rawInput.trim()
  const value = Number(raw)
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(value))
    return { valid: false, ok: false, value: null, relErrorPct: null } as const
  const error = Math.abs(value - instance.answer)
  const relErrorPct = error / instance.answer * 100
  if (!Number.isFinite(relErrorPct))
    return { valid: false, ok: false, value: null, relErrorPct: null } as const
  return { valid: true, ok: error <= instance.tolerance, value, relErrorPct } as const
}
