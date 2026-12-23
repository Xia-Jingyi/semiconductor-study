type Stop = {
  first: string
  second: string
  prompt: string
  control: string
  unit: string
  min: number
  max: number
  start: number
  result: (x: number) => string
}

export const stops: Record<string, Stop> = {
  'ch05-s8': {
    first: '光子的产生与传输', second: '随机起伏和套刻误差',
    prompt: '曝光剂量相同，观察区扩大后，计数噪声和图形偏移会一起减小吗？',
    control: '观察区平均光子数', unit: ' 个', min: 25, max: 400, start: 100,
    result: n => '泊松计数的相对标准差为 ' + (100 / Math.sqrt(n)).toFixed(1) + '%。光子数增至四倍，计数起伏占比减半。两层的固定偏移不会由此消失。',
  },
  'ch06-s6': {
    first: '氧化层电荷与界面钝化', second: '用 C–V 位移判断电荷变化',
    prompt: '设单位面积氧化层电容为 0.1 μF/cm²。改变等效固定电荷，比较同一电容处的电压。',
    control: '新增等效电荷', unit: ' nC/cm²', min: -40, max: 40, start: 20,
    result: q => '平带电压变化 ' + (-q / 100).toFixed(2) + ' V。按 ΔV = −ΔQ/Cₒₓ 计算。此处仅模拟刚性平移，曲线拉伸还需要检查界面态。',
  },
  'ch07-s6': {
    first: '间隙与空位两条扩散路径', second: '晶界和化合物中的扩散',
    prompt: '假设间隙浓度为平衡值的 4 倍，空位为 1/4。调节间隙机制的权重，找出净增强的分界。',
    control: '间隙机制权重', unit: '%', min: 0, max: 100, start: 60,
    result: x => '有效扩散系数为平衡值的 ' + (0.25 + 3.75 * x / 100).toFixed(3) + ' 倍。权重 20% 时两条路径的变化正好抵消。',
  },
  'ch08-s6': {
    first: '缺陷释放与瞬态扩散', second: '隔离、剥离与浸没注入',
    prompt: '用指数衰减近似额外扩散系数。瞬时增强减弱时，之前积累的展宽会消失吗？',
    control: '退火时间（缺陷寿命的百分比）', unit: '%', min: 0, max: 500, start: 100,
    result: t => '剩余增强为初始值的 ' + (100 * Math.exp(-t / 100)).toFixed(1) + '%，累计额外扩散预算达到极限的 ' + (100 * (1 - Math.exp(-t / 100))).toFixed(1) + '%。累计量不会倒退。',
  },
  'ch09-s3': {
    first: '反应产物与离子协同', second: '入射角与侧壁损伤',
    prompt: '固定入射能量，只改变离子与表面法线的夹角。法向能量分量如何变化？',
    control: '偏离法线', unit: '°', min: 0, max: 80, start: 45,
    result: a => '法向动能占比为 cos²θ，即 ' + (100 * Math.cos(a * Math.PI / 180) ** 2).toFixed(1) + '%。这里只分解速度，不能直接推断溅射产额。',
  },
  'ch11-s6': {
    first: '电迁移与寿命', second: '窄线电阻与材料选择',
    prompt: '槽宽 20 nm，假设只扣除两侧的阻挡层，铜厚、电流与电阻率固定。铜芯变窄后，电流密度如何变化？',
    control: '单侧阻挡层厚度', unit: ' nm', min: 0, max: 8, start: 3,
    result: t => '铜芯宽 ' + (20 - 2*t) + ' nm。相对无阻挡层的理想基准，电流密度和线电阻都变为 ' + (20 / (20 - 2*t)).toFixed(2) + ' 倍。未计入散射及衬层导电。',
  },
}
