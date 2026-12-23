// Separate idealized geometries share a lateral dimension, not a process recipe.
export function compareOpening(width: number) {
  const depth = 100
  const halfAngle = Math.atan(width / (2 * depth))
  const trench = Math.sin(halfAngle)
  return {
    aspect: depth / width,
    angle: halfAngle * 180 / Math.PI,
    trench,
    hole: trench ** 2,
    resistance: 1e-8 / (width * 1e-7) ** 2,
  }
}

export const stages = [
  { id: 'ch09-s4', source: '§9.9.4 · p.442–443', title: '刻蚀时，哪些方向能直达孔底？',
    prompt: '深度固定为 100 nm。把开口缩小一半，观察孔底中心能直接看到的范围。',
    explain: '从孔底中心连到孔口边缘，半角 θ = arctan(W / 2H)。虚线表示法线。这里只看直线路径，实际刻蚀还受角分布、再发射和表面反应影响。' },
  { id: 'ch10-s6', source: '§10.3.2 · p.503–504', title: '沉积时，长槽能代表圆孔吗？',
    prompt: '同深 100 nm、同开口 W。长槽沿长度方向敞开，圆孔四周都有壁。把 W 调到 25 nm 比较两者。',
    explain: '设入射辐亮度各向均匀，按投影余弦加权。底部中心直达通量相对无遮挡平面，长槽为 sin θ，圆孔为 sin² θ，θ = arctan(W / 2H)。忽略再发射和轮廓变化。原书图 10.42 用 n = 3、黏附系数 0.2 模拟膜厚，不能直接套用这些百分比。' },
  { id: 'ch11-s2', source: '§11.4.1 · p.537、539', title: '接触边长减半，电阻会翻几倍？',
    prompt: '换成金属与硅的正方形接触，固定比接触电阻 ρc = 10⁻⁸ Ω·cm²。对照边长 50 nm 和 25 nm。',
    explain: '假设电流均匀。25 nm = 2.5 × 10⁻⁶ cm，面积为 6.25 × 10⁻¹² cm²。Rc = ρc / A = 1600 Ω，是 50 nm 时的四倍。原书写约 1300 Ω，按所列数值无法复现。实际提取还要考虑电流拥挤与串联电阻。' },
]
