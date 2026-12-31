import { flowCatalog } from './flow-catalog.ts'

type Inputs = [number, number, number, number]
type Stage = [name: string, sectionId: string, dial: string, unit: string, min: number, max: number, step: number]
type Window = [label: string, unit: string, low: number, high: number]
type Flow = {
  id: typeof flowCatalog[number]['id']
  title: string
  caseLink: string
  por: Inputs
  presets: [string, Inputs][]
  stages: Stage[]
  windows: Window[]
  calculate: (values: Inputs) => ReturnType<typeof copper | typeof junction>
}

// 固定线宽、长度和电流。用等效矩形近似凹陷后的截面，空洞率随深宽比上升。
function copper([depth, barrier, fill, dish]: Inputs) {
  const width = 120 - 2 * barrier
  const net = depth - barrier
  const height = net - dish
  const aspect = net / width
  const voidRate = Math.max(0, .82 + .08 * aspect - fill) * .8
  const area = width * height * (1 - voidRate)
  const relativeArea = area / (104 * 158)
  const resistance = 50 / relativeArea
  const delay = (.75 + .25 * height / 158) / relativeArea
  const em = relativeArea ** 2 * Math.min(1, barrier / 8) * (1 - voidRate) ** 2
  return { kind: 'cu' as const, depth, barrier, fill, width, net, height, aspect, voidRate, area,
    readings: [height, resistance, delay, em] }
}

// 固定剂量、退火时间与接触几何。用温度线性近似激活率，TED 增量随温度加速。
function junction([oxide, energy, temp, quality]: Inputs) {
  const initial = 8 + 3 * energy
  const thermal = (temp - 950) / 150
  const depth = initial + 3 + 18 * thermal ** 2
  const activation = .48 + .5 * thermal
  const sheet = 100 / activation
  const contact = 35 / quality
  const series = .4 * sheet + contact
  const margin = Math.min(1, oxide / 2.8) ** 2 / (1 + Math.max(0, depth - 30) / 24)
  return { kind: 'si' as const, oxide, initial, depth, activation, contact, quality,
    readings: [depth, sheet, series, margin] }
}

export const flows: Flow[] = [
  {
    ...flowCatalog[0], caseLink: '#/bcd?chain=beol-yield-chain&case=beol', calculate: copper,
    por: [180, 8, 1, 14],
    presets: [['过薄阻挡 + 空洞', [200, 4, .74, 14]], ['重度过抛 Dishing', [180, 8, 1, 45]]],
    stages: [
      ['M1 沟槽刻蚀', 'ch09-s4', '目标刻深', 'nm', 140, 220, 1],
      ['阻挡与种子层 PVD', 'ch11-s3', '阻挡层厚', 'nm', 4, 16, 1],
      ['电镀铜超填 ECP', 'ch11-s5', '超填余量系数', '', .7, 1.3, .01],
      ['铜抛光 CMP', 'ch09-s6', '过抛 Dishing 损失', 'nm', 0, 45, 1],
    ],
    windows: [
      ['最终有效 Cu 残厚', 'nm', 140, 180], ['M1 线阻 R_s', 'Ω', 43, 57],
      ['互连 RC 延迟倍率', '×', .85, 1.15], ['电迁移 EM 寿命指数', '×', .75, 3],
    ],
  },
  {
    ...flowCatalog[1], caseLink: '#/bcd?chain=feol-integration-chain&case=device', calculate: junction,
    por: [2.8, 5, 1020, 1],
    presets: [['高温退火 TED 推深', [2.8, 5, 1100, 1]], ['低温欠激活 + 接触劣化', [2.8, 5, 950, .65]]],
    stages: [
      ['栅氧热生长', 'ch06-s3', '栅氧厚', 'nm', 2, 4.5, .1],
      ['源漏浅结注入', 'ch08-s2', '注入能量', 'keV', 2, 10, .1],
      ['激活退火与 TED', 'ch08-s6', '峰值退火温度', '°C', 950, 1100, 1],
      ['硅化物与接触', 'ch11-s2', '接触界面品质系数', '', .6, 1.4, .01],
    ],
    windows: [
      ['最终结深 x_j', 'nm', 25, 36], ['源漏方阻 R_sh', 'Ω/sq', 115, 165],
      ['总串联电阻 R_sd', 'Ω·μm', 75, 105], ['短沟道 / 栅氧裕度指数', '', .8, 1],
    ],
  },
]

export function simulate(flow: Flow, values: Inputs) {
  const profile = flow.calculate(values)
  const baseline = flow.calculate(flow.por).readings
  const metrics = flow.windows.map(([label, unit, low, high], i) => {
    const value = profile.readings[i]
    return { label, unit, low, high, value, pass: value >= low && value <= high,
      delta: (value / baseline[i] - 1) * 100 }
  })
  const offsets = flow.stages.map(([, , , , min, max], i) => Math.abs(values[i] - flow.por[i]) / (max - min))
  const peak = Math.max(...offsets)
  return { profile, metrics, driver: peak ? offsets.indexOf(peak) : -1 }
}
