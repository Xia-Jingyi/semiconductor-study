type Lab = {
  title: string
  question: string
  control: string
  unit: string
  min: number
  max: number
  step: number
  start: number
  evaluate: (value: number) => Record<string, string>
  note: string
}

export const halfFocus = (lambdaNm: number, na: number) => 0.5 * lambdaNm / na ** 2

export const labs: Record<string, Lab> = {
  'ch04-s2': {
    title: '单位复算 · 水的电阻率',
    question: '固定迁移率，若正、负离子数密度同时翻倍，电阻率会如何变化？',
    control: '两种离子各自的数密度', unit: ' × 10¹³ cm⁻³', min: 6, max: 18, step: 1, start: 6,
    evaluate(n) {
      const mobility = (9.3e-5 + 5.3e-5) / 0.0259
      const conductivity = 1.6e-19 * mobility * n * 1e13
      return { '迁移率绝对值之和': (mobility * 1000).toFixed(2) + ' × 10⁻³ cm²/(V·s)', '电阻率': (1e-6 / conductivity).toFixed(2) + ' MΩ·cm' }
    },
    note: '初始值采用原例近似。滑块只演示电导率与载流子数密度的关系，改变后的数值不代表纯水平衡状态。',
  },
  'ch05-s3': {
    title: '同一数值孔径 · 比较两种波长',
    question: '把 NA 从 0.3 增大到 0.6，两种波长的半焦深是否都会缩小到原来的四分之一？',
    control: '数值孔径 NA', unit: '', min: 0.3, max: 0.8, step: 0.05, start: 0.6,
    evaluate: na => ({
      '193 nm 半焦深': '±' + halfFocus(193, na).toFixed(2) + ' nm',
      '13.5 nm 半焦深': '±' + halfFocus(13.5, na).toFixed(2) + ' nm',
    }),
    note: '只比较理想公式，固定 k₂ = 0.5。下方工艺实验另有线宽和焦深约束。',
  },
  'ch05-s4': {
    title: '显影前沿 · 胶底何时打开？',
    question: '上、下层各厚 60 nm，显影速度分别为 6 和 2 nm/s。试着找到刚好清胶的时间。',
    control: '显影时间', unit: ' s', min: 0, max: 50, step: 1, start: 25,
    evaluate(t) {
      const upper = Math.max(0, 60 - 6 * t)
      const lower = Math.max(0, 60 - 2 * Math.max(0, t - 10))
      return { '上层剩余': upper + ' nm', '下层剩余': lower + ' nm', '胶底状态': lower ? '未露底' : '已开口' }
    },
    note: '分层恒速教学模型。实际速率还会随潜像、显影液和传质条件变化。',
  },
  'ch07-s4': {
    title: '深阱反算 · 结深与推进时间',
    question: '把目标结深减半。保持表面浓度和背景浓度不变，比较所需剂量和推进时间。',
    control: '目标结深', unit: ' μm', min: 0.5, max: 5, step: 0.1, start: 3,
    evaluate(depth) {
      const dt = (depth * 1e-4) ** 2 / (4 * Math.log(4e17 / 1e15))
      return {
        '扩散热预算 Dt': (dt * 1e9).toFixed(3) + ' × 10⁻⁹ cm²',
        '1100°C 推进时间': (dt / 1.5e-13 / 3600).toFixed(2) + ' h',
        '初始剂量': (4e17 * Math.sqrt(Math.PI * dt) / 1e13).toFixed(2) + ' × 10¹³ cm⁻²',
      }
    },
    note: '采用有限源高斯近似，固定表面浓度 4 × 10¹⁷ cm⁻³ 和背景浓度 10¹⁵ cm⁻³。改变结深后不再固定片电阻。',
  },
  'ch10-s2': {
    title: '温度敏感度 · 同样升温 10°C',
    question: '表面反应控制时，起始温度越高，相同温差引起的速率相对变化会更大吗？',
    control: '起始温度', unit: '°C', min: 650, max: 1000, step: 10, start: 850,
    evaluate(celsius) {
      const t = celsius + 273.15
      const ratio = Math.exp(2 / 8.617333262e-5 * (1 / t - 1 / (t + 10)))
      return { '终点温度': celsius + 10 + '°C', '速率增幅': ((ratio - 1) * 100).toFixed(1) + '%' }
    },
    note: '活化能取 2 eV。只考察反应速率常数，假设浓度和前因子不变。传质受限时不适用。',
  },
  'ch11-s6': {
    title: '电迁移 · 电流密度与寿命',
    question: '同一互连结构中，若电流密度增加 50%，寿命还剩多少？比较两种拟合指数。',
    control: '电流密度相对基准', unit: ' 倍', min: 0.5, max: 3, step: 0.1, start: 1.5,
    evaluate: j => ({ 'n = 1 的相对寿命': (100 / j).toFixed(1) + '%', 'n = 2 的相对寿命': (100 / j ** 2).toFixed(1) + '%' }),
    note: '根据 Black 方程，固定线温和失效机理。指数用于比较灵敏度，实际值需由测试拟合。',
  },
}
