export const drillGroups = ['光刻图形', '热工艺与掺杂', '互连与可靠性', '量测与 SPC'] as const

function template<T extends string>(id: T, group: number, title: string, unit: string, sectionId: string, studioLab: string) {
  return { id, group: drillGroups[group], title, unit, sectionId, studioLab }
}

export const drills = [
  template('rayleigh-cd', 0, '瑞利最小特征尺寸 CD', 'nm', 'ch05-s3', 'litho'),
  template('rayleigh-dof', 0, '瑞利焦深 DOF', 'nm', 'ch05-s3', 'litho'),
  template('deal-grove', 1, 'Deal-Grove 热氧化厚度', 'nm', 'ch06-s3', 'oxide'),
  template('arrhenius-diff', 1, 'Arrhenius 扩散系数比', '倍', 'ch07-s2', 'diffusion'),
  template('diffusion-length', 1, '特征扩散长度', 'nm', 'ch07-s3', 'diffusion'),
  template('implant-peak', 1, '高斯注入峰值浓度', '×10¹⁸ cm⁻³', 'ch08-s2', 'implant'),
  template('sheet-res', 2, '金属薄层电阻', 'mΩ/sq', 'ch11-s1', 'wire'),
  template('line-res-area', 2, 'M1 铜线截面积与线阻', 'Ω', 'ch11-s3', 'cmp'),
  template('via-chain-rc', 2, 'Via 孔阻提取 · Via Chain', 'mΩ', 'ch11-s3', 'etch'),
  template('black-mttf', 2, 'Black 电迁移寿命比', '倍', 'ch11-s6', 'wire'),
  template('rc-delay', 3, 'RC 集总延迟', 'ps', 'ch11-s1', 'wire'),
  template('spc-cpk', 3, 'Cpk 制程能力指数', '无量纲', 'ch04-s6', 'cmp'),
]
export type DrillId = typeof drills[number]['id']
