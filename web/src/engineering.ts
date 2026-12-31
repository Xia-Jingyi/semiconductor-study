type Decision = {
  prompt: string
  choices: [string, string, string]
  correct: number
  feedback: [string, string, string]
}

type Calculation = {
  prompt: string
  expected: number
  unit: string
  precision: number
  tolerance?: number
  hint: string
  solution: string
}

export type Incident = {
  id: string
  topic: string
  title: string
  scope: string
  source: string
  table: string[][]
  calculation: Calculation
  diagnosis: Decision
  validation: Decision
  ruledOut: string
  notRuledOut: string
  nextValidation: string
}

export const chains = [{
  id: 'beol-yield-chain',
  title: '65nm BCD BEOL 异常追踪链',
  stages: [
    {caseId: 'beol', stage: '初始现象与假设', handoff: '先用四端线阻和铜截面积拆分 M1 线阻上涨，判断几何变化能解释多少增量。', lab: {id: 'cmp', name: 'CMP'}},
    {caseId: 'via', stage: '选择补测', handoff: '完成 M1 几何拆因后，再扣除走线贡献，检查通孔链是否仍有额外压降。', lab: {id: 'etch', name: '刻蚀'}},
    {caseId: 'reliability', stage: '解读可靠性证据', handoff: '通孔链平均异常仍需分布与界面证据。同时评估局部电流密度与线温，区分电流和热对寿命的影响。', lab: {id: 'wire', name: '互连'}},
    {caseId: 'transfer', stage: '决定是否继续验证', handoff: '确认寿命推算的证据边界后，按预设条件检查跨批偏移和尾部，再决定是否继续验证。'},
  ],
}, {
  id: 'feol-integration-chain',
  title: '65nm BCD 前道归因与 DOE 验证链',
  stages: [
    {caseId: 'wat', stage: '量测与片内趋势剥离', handoff: '先用同片同点配对复测分离机台偏差和径向趋势。注入分布只是候选原因，不能由边缘越线直接定因。', lab: {id: 'implant', name: '离子注入'}},
    {caseId: 'device', stage: '器件本体与串联路径拆因', handoff: '明确量测偏差后，换用端口与 Kelvin 压降拆分导通损失。栅氧可能影响栅控，先核算本体增量能解释多少。', lab: {id: 'oxide', name: '热氧化'}},
    {caseId: 'doe', stage: '交互作用与 Split 重复验证', handoff: '沿串联路径检查清洗与填充的交互，用独立批次复验。将同一设计迁移到前道时，可用扩散模型先比较温度与时间的组合。', lab: {id: 'diffusion', name: '扩散'}},
    {caseId: 'transfer', stage: '跨线均值与尾部放行决策', handoff: '把复验后的候选条件带入跨线验收，按预设门槛同时核对逐批均值差和尾部风险，再决定能否放行。'},
  ],
}]

export function validEngineeringProgress(value: unknown): value is Record<string,number> {
  return !!value && typeof value === 'object' && !Array.isArray(value) &&
    Object.entries(value).every(([key,v]) => incidents.some(c => c.id === key) &&
      Number.isInteger(v) && v >= 1 && v <= 3)
}

export function matchesResult(raw: string, {expected, precision, tolerance}: Calculation) {
  const text = raw.trim().replace('−','-')
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) return false
  const margin = tolerance ?? Math.max(0.5 * 10 ** -precision, Math.abs(expected) * 0.01)
  return Math.abs(Number(text) - expected) <= margin + Number.EPSILON * Math.max(1, Math.abs(expected))
}

export function decisionOrder(incident: Incident, step: 'diagnosis' | 'validation') {
  return optionOrder(incident.id + ':' + step, incident[step].choices)
}

export function optionOrder(id: string, options: readonly unknown[]) {
  let seed = 2166136261
  for (const char of id) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  const order = options.map((_, index) => index)
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor(seed / 2 ** 32 * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

const source = '课程原创教学合成数据。'

export const incidents: Incident[] = [
  {
    id:'device', topic:'Device', title:'功率开关压降升高',
    source,
    scope:'同面积 LDMOS 在相同栅压、结温下做短脉冲测试。端口压降含器件与串联路径，Kelvin 探针只测器件两端。',
    table:[['量测','参考','试验'],['电流 / A','2','2'],['端口 / mV','200','252'],['器件 / mV','164','168'],['击穿 / V','72','72']],
    calculation:{prompt:'试验组的串联路径电阻比参考组多多少？',expected:24,unit:'mΩ',precision:1,hint:'分别扣除器件压降，再用电流换算。',solution:'[(252−168)−(200−164)] / 2 = 24 mΩ。'},
    diagnosis:{prompt:'端口总电阻增加 26 mΩ，哪项解释最有依据？',choices:['漂移区单独贡献了全部端口增量','串联路径贡献了大部分增量','击穿未变，器件导通电阻也未变'],correct:1,feedback:['器件单独测得的增量只有 2 mΩ。','串联路径占增量的 24/26，约 92%。','击穿和导通是不同偏置下的指标。']},
    validation:{prompt:'如何区分接触和布线贡献？',choices:['分测 Kelvin 接触与等长线','加密关断击穿扫点，比较高压漏电','端口多次短脉冲复测，估计总阻波动'],correct:0,feedback:['分离接触压降与线电阻，并确认探针接触重复性。','击穿测试不能分离导通串联分量。','重复端口测量能估计波动，仍把两部分串在一起。']},
    ruledOut:'器件本体的增量仅为 2 mΩ，可排除其独自解释全部端口增量。',
    notRuledOut:'接触、布线及封装路径的贡献尚未分离，探针取样也可能引入偏差。',
    nextValidation:'核对 Kelvin 取样位置与重复性，再对照接触结构和等几何金属线。'
  },
  {
    id:'beol',topic:'BEOL',title:'M1 线阻上涨',
    source,
    scope:'同温、同线长、等效矩形铜截面。宽高已扣除阻挡层，四端线阻不含接触。先假设电阻率不变。',
    table:[['量测','参考','试验'],['铜宽 / nm','100','96'],['铜高 / nm','200','180'],['线阻 / Ω','54','63']],
    calculation:{prompt:'按截面积变化，试验线阻应为多少？',expected:62.5,unit:'Ω',precision:1,tolerance:0.2,hint:'R = ρL / (宽 × 高)，比较两组面积的倒数。',solution:'54 × (100 × 200) / (96 × 180) = 62.5 Ω。'},
    diagnosis:{prompt:'预测与实测相差 0.5 Ω，应如何解释？',choices:['小残差足以证实铜电阻率完全未变','端口接触退化贡献了大部分增量','截面积变化可解释主要线阻增量'],correct:2,feedback:['小残差也可能来自电阻率或量测误差。','四端取样已排除接触压降。','预测增加 8.5 Ω，实测增加 9 Ω。还需核查量测不确定度。']},
    validation:{prompt:'要查明铜高减少发生在哪一步，怎样取证？',choices:['加密终检线宽采点，比较片内径向趋势','同密度配对沟槽深度与抛光后铜高','按产品比较终测良率与开路失效分布'],correct:1,feedback:['缺少高度和时间顺序。','沟槽先天偏浅与抛光后铜凹陷可留下不同证据。','良率受多个模块影响，不能定位失高步骤。']},
    ruledOut:'四端线阻不包含端部接触压降，可排除它对该线阻增量的直接贡献。',
    notRuledOut:'截面近似、线温、散射与量测误差仍可贡献残差，CMP 根因尚未证实。',
    nextValidation:'配对同图形密度的抛光前沟槽深度和抛光后铜高，区分沟槽偏浅与铜凹陷。'
  },
  {
    id:'via',topic:'Via',title:'通孔链出现额外压降',
    source,
    scope:'每条链串联 200 个相同通孔，配套金属线结构可估计各自走线电阻。以下为单条样本。',
    table:[['电阻 / Ω','参考','试验'],['全链','60','84'],['走线','20','22']],
    calculation:{prompt:'平均每个通孔增加多少电阻？',expected:110,unit:'mΩ',precision:1,hint:'扣除走线后求差，再除以孔数。1 Ω = 1000 mΩ。',solution:'[(84−22)−(60−20)] / 200 × 1000 = 110 mΩ。'},
    diagnosis:{prompt:'用这两条链能否判断异常空间分布？',choices:['仅能估算每孔平均增量，分布未知','各孔均匀增加 110 mΩ，无位置差异','只有单孔增加 22 Ω，其余孔全正常'],correct:0,feedback:['均匀偏移和少数高阻点可产生相同串联总和。','只有总和，无法证明每个孔均匀变化。','单个高阻孔可以解释总和，但并非唯一解。']},
    validation:{prompt:'如何优先区分长尾与整体漂移？',choices:['汇总全片各位置链阻均值，按走线长度修正','在一条链上分档增加电流，观察压降曲线','跨位点测单孔 Kelvin 和不同链长分布'],correct:2,feedback:['均值会压缩长尾信息。','会引入自热，且依然缺少位置分辨。','比较中位数与高分位变化，再定位高阻点做截面。']},
    ruledOut:'扣除配套走线后仍差 22 Ω，走线电阻不足以解释全链增量。',
    notRuledOut:'整体漂移和少数高阻孔都可能产生相同链阻，底部残留、空洞或界面变化均待核查。',
    nextValidation:'同几何跨位点测单孔 Kelvin 和不同链长，比较中位数与高分位，再对高阻点及对照点取截面。'
  },
  {
    id:'wat',topic:'WAT',title:'边缘阈值越线',
    source,
    scope:'同一片 PCM 测试结构在两台测试机上配对复测。采用相同提取规则，教学上限 720 mV。',
    table:[['阈值 / mV','机台 A','机台 B'],['中心','685','707'],['中环','692','714'],['边缘','705','727']],
    calculation:{prompt:'三点的平均配对偏差 B−A 是多少？',expected:22,unit:'mV',precision:1,hint:'同位置相减，再取三个差的平均。',solution:'(22 + 22 + 22) / 3 = 22 mV。'},
    diagnosis:{prompt:'怎样同时解释边缘变化和越线？',choices:['径向趋势一致，说明两台机的绝对值可信','共同位置趋势叠加机台间偏差','边缘超限已足以确认注入均匀性异常'],correct:1,feedback:['趋势相同并不消除绝对偏差。','中心到边缘都增加 20 mV，机台间另差 22 mV。','同片同点两台结果不同，需要先处理量测差异。']},
    validation:{prompt:'下一步应先验证什么？',choices:['用本片偏差统一校正机台，再重算各片阈值','在同一机台加密边缘采点，复核径向分布','用标准片和多片交叉复测并平衡顺序'],correct:2,feedback:['三组配对无法证明恒定的校正值。','单机加点无法建立跨机台一致性。','同时检查探针、温度和程序版本，分离时间漂移与机台偏差。']},
    ruledOut:'可排除单靠片内径向趋势解释机台 B 的越线，因为同位置仍存在配对偏差。',
    notRuledOut:'共同趋势也可能受温控或探针影响，缺少独立参考时无法认定哪台更准确。',
    nextValidation:'用标准片与多片做交叉复测，平衡机台顺序，并检查探针、温度及程序版本。'
  },
  {
    id:'doe',topic:'DOE',title:'清洗效果为何反向',
    source,
    scope:'两种填充搭配两种清洗，完全交叉。每格仅一片，给出片内平均通孔电阻，越低越好。',
    table:[['电阻 / mΩ','清洗 A','清洗 B'],['填充 1','130','110'],['填充 2','100','112']],
    calculation:{prompt:'计算差值之差，即填充 2 的 B−A 减去填充 1 的 B−A。',expected:32,unit:'mΩ',precision:1,hint:'每行先右减左，保留正负号。',solution:'(112−100)−(110−130) = 12−(−20) = 32 mΩ。'},
    diagnosis:{prompt:'合并后 B 比 A 低 4 mΩ，能直接推广吗？',choices:['填充组合改变时，清洗效应也会变号','平均效应可用于两种填充，各改善 4 mΩ','合并差异很小，说明各组合均无清洗效应'],correct:0,feedback:['填充 1 降低 20，填充 2 反而升高 12。','平均效应会掩盖组合差异。','正负效应部分抵消仍可能有明显的条件效应。']},
    validation:{prompt:'怎样区分真实交互与单片波动？',choices:['在原四片上加密采样，细化片内电阻分布','按批次分组，随机重复四个组合','独立重做最低电阻组合，验证该点重复性'],correct:1,feedback:['片内测点不能充当独立工艺重复。','按批次分组，在批内随机分配并重复，估计片间误差与交互稳定性。','缺少其他组合，无法重算交互。']},
    ruledOut:'四个样本均值不符合两种填充共享同一清洗改善量的描述。',
    notRuledOut:'每格仅一片，无法区分真实交互与片间波动，也无法独立估计纯误差。',
    nextValidation:'在多个独立批次内随机分配并重复四个组合，用片间误差评估交互是否稳定。'
  },
  {
    id:'reliability',topic:'可靠性',title:'电迁移寿命骤降',
    source,
    scope:'同材料与几何，假设失效机制相同。仅用实际线温一致的组，按中位寿命 t ∝ J⁻ⁿ 估算电流指数。',
    table:[['组','相对 J（无量纲）','线温 / °C','t / h'],['A','1','175','800'],['B','2','190','120'],['C','2','175','200']],
    calculation:{prompt:'使用等线温组，电流指数 n 为多少？',expected:2,unit:'无量纲',precision:2,tolerance:0.01,hint:'找到同温两行。电流密度翻倍后，寿命之比是 2 的几次方？',solution:'取两组 175 °C 数据，800 h / 200 h = 4 = 2²，故 n = 2（无量纲）。'},
    diagnosis:{prompt:'若直接用 A 和 B 拟合会怎样？',choices:['低估电流指数，把寿命比算得偏小','两种应力的影响恰好互相抵消','高估电流指数，把热加速算进电流项'],correct:2,feedback:['寿命比从 4 变成约 6.67，拟合指数会升高。','高电流组的线温还升高了 15 °C。','把额外的热加速归到电流，得到约 2.74。']},
    validation:{prompt:'要外推使用条件寿命，还欠缺什么？',choices:['分档复测线温与电流，核对失效形貌','统一三组环境温度，按原电流档重复应力','合并三组中位寿命，以总样本量加权'],correct:0,feedback:['需要验证温度依赖、分布与失效机制，避免跨机制外推。','环境温度相同不能保证线温相同。','不同应力水平的平均值缺少目标工况含义。']},
    ruledOut:'同线温对照可排除组间线温差直接影响该组寿命比。',
    notRuledOut:'三个中位数不能确认低分位寿命、热激活关系或失效机制一致性。',
    nextValidation:'采用多线温和多电流组合做重复应力，用失效形貌验证机制后评估使用条件寿命。'
  },
  {
    id:'transfer',topic:'工艺匹配',title:'跨线均值接近就能通过吗',
    source,
    scope:'三批同源来料拆分到参考线和转入线。教学筛选要求每批配对均值差绝对值 ≤ 3 mΩ，且转入线每批 P95 ≤ 110 mΩ。',
    table:[['批次','参考均值 / mΩ','转入均值 / mΩ','转入 P95 / mΩ'],['L1','98','100','108'],['L2','101','99','106'],['L3','100','104','117']],
    calculation:{prompt:'三批中，转入均值与参考均值的绝对差最大是多少？表内单位均为 mΩ。',expected:4,unit:'mΩ',precision:1,hint:'逐行比较两个均值，暂时不要使用 P95。',solution:'三批绝对差分别为 2、2、4 mΩ，最大值在 L3。'},
    diagnosis:{prompt:'按预设筛选条件，该如何判定？',choices:['合并均值差低于限值，三批均可通过','L3 同时触发均值差和尾部限制','均值差均合格，仅 L3 的 P95 越线'],correct:1,feedback:['按批设限时，方向相反的偏差不能互相抵消。','L3 配对差为 4，转入 P95 为 117，两条都超限。','L3 的均值差也超过了 3 mΩ。']},
    validation:{prompt:'怎样形成可复核的匹配结论？',choices:['保留 L3，核查量测一致性并跨批复验','先剔除 L3，再按原判据复核剩余批次','用本轮分布更新尾部限值，再复算三批'],correct:0,feedback:['追溯批次、机台和位置，固定判据，确认足够的尾部样本后再评估。','没有独立证据就删掉不利批次会引入选择偏差。','事后用观测值改门槛会失去独立验证。']},
    ruledOut:'L3 的均值差和 P95 均越线，可排除按预设教学判据直接通过。',
    notRuledOut:'现有批次无法区分来料、机台与位置效应，尾部样本的代表性也待核实。',
    nextValidation:'保留 L3 并追溯来源，核对量测一致性和尾部样本量，按原判据跨批复验后再判断。'
  }
]

export function formatCaseSummary(item: Incident) {
  const conclusion = (d: Decision) => d.choices[d.correct] + '。' + d.feedback[d.correct]
  return [
    '排查纪要 · ' + item.title,
    '【范围】' + item.scope,
    item.source,
    '【量测现象】',
    ...item.table.map(row => row.join(' ｜ ')),
    '【量化计算】' + item.calculation.prompt + item.calculation.solution,
    '【核心诊断】' + conclusion(item.diagnosis),
    '【验证方案】' + conclusion(item.validation),
    '【可排除因素】' + item.ruledOut,
    '【不能排除因素】' + item.notRuledOut,
    '【下一步验证】' + item.nextValidation,
  ].join('\n')
}
