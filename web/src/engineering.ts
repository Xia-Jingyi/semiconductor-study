type Decision = {
  prompt: string
  choices: [string, string, string]
  correct: number
  feedback: [string, string, string]
}

export type Incident = {
  id: string
  topic: string
  title: string
  scope: string
  table: string[][]
  calculation: { prompt: string; expected: number; unit: string; hint: string; solution: string }
  diagnosis: Decision
  validation: Decision
  limits: string
}

export function validEngineeringProgress(value: unknown): value is Record<string,number> {
  return !!value && typeof value === 'object' && !Array.isArray(value) &&
    Object.entries(value).every(([key,v]) => incidents.some(c => c.id === key) &&
      Number.isInteger(v) && v >= 1 && v <= 3)
}

export function matchesResult(raw: string, expected: number) {
  const text = raw.trim().replace('−','-')
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && Math.abs(Number(text) - expected) < 0.051
}

export const incidents: Incident[] = [
  {
    id:'device', topic:'Device', title:'功率开关压降升高',
    scope:'同面积 LDMOS 在相同栅压、结温下做短脉冲测试。端口压降含器件与串联路径，Kelvin 探针只测器件两端。',
    table:[['量测','参考','试验'],['电流 / A','2','2'],['端口 / mV','200','252'],['器件 / mV','164','168'],['击穿 / V','72','72']],
    calculation:{prompt:'试验组的串联路径电阻比参考组多多少？',expected:24,unit:'mΩ',hint:'分别扣除器件压降，再用电流换算。',solution:'[(252−168)−(200−164)] / 2 = 24 mΩ。'},
    diagnosis:{prompt:'端口总电阻增加 26 mΩ，哪项解释最有依据？',choices:['漂移区电阻增加 26 mΩ','串联路径贡献了大部分增量','击穿不变，器件导通电阻也不变'],correct:1,feedback:['器件单独测得的增量只有 2 mΩ。','串联路径占增量的 24/26，约 92%。','击穿和导通是不同偏置下的指标。']},
    validation:{prompt:'如何区分接触和布线贡献？',choices:['对比接触 Kelvin 结构与等几何金属线','增加关断击穿测试的扫描点数','只在端口重复相同电流测试'],correct:0,feedback:['分离接触压降与线电阻，并确认探针接触重复性。','击穿测试不能分离导通串联分量。','重复端口测量能估计波动，仍把两部分串在一起。']},
    limits:'先确认取样点位置和探针接触，再追查接触、金属及封装路径。'
  },
  {
    id:'beol',topic:'BEOL',title:'M1 线阻上涨',
    scope:'同温、同线长、等效矩形铜截面。宽高已扣除阻挡层，四端线阻不含接触。先假设电阻率不变。',
    table:[['量测','参考','试验'],['铜宽 / nm','100','96'],['铜高 / nm','200','180'],['线阻 / Ω','54','63']],
    calculation:{prompt:'按截面积变化，试验线阻应为多少？',expected:62.5,unit:'Ω',hint:'R = ρL / (宽 × 高)，比较两组面积的倒数。',solution:'54 × (100 × 200) / (96 × 180) = 62.5 Ω。'},
    diagnosis:{prompt:'预测与实测相差 0.5 Ω，应如何解释？',choices:['已经证实铜电阻率完全未变','线阻变化主要来自接触退化','几何变化可解释大部分线阻增量'],correct:2,feedback:['小残差也可能来自电阻率或量测误差。','四端取样已排除接触压降。','预测增加 8.5 Ω，实测增加 9 Ω。还需核查量测不确定度。']},
    validation:{prompt:'要查明铜高减少发生在哪一步，怎样取证？',choices:['只测终检线宽分布','同图形密度配对核对沟槽深度和 CMP 后截面','只比较两组最终良率'],correct:1,feedback:['缺少高度和时间顺序。','沟槽先天偏浅与抛光后铜凹陷可留下不同证据。','良率受多个模块影响，不能定位失高步骤。']},
    limits:'截面形状、线温和散射都会影响等效电阻率。几何拟合本身无法证明 CMP 是根因。'
  },
  {
    id:'via',topic:'Via',title:'通孔链出现额外压降',
    scope:'每条链串联 200 个相同通孔，配套金属线结构可估计各自走线电阻。以下为单条样本。',
    table:[['电阻 / Ω','参考','试验'],['全链','60','84'],['走线','20','22']],
    calculation:{prompt:'平均每个通孔增加多少电阻？',expected:110,unit:'mΩ',hint:'扣除走线后求差，再除以孔数。1 Ω = 1000 mΩ。',solution:'[(84−22)−(60−20)] / 200 × 1000 = 110 mΩ。'},
    diagnosis:{prompt:'用这两条链能否判断异常空间分布？',choices:['只能得到每孔平均增量','每个孔一定增加 110 mΩ','必然只有一个孔增加 22 Ω'],correct:0,feedback:['均匀偏移和少数高阻点可产生相同串联总和。','只有总和，无法证明每个孔均匀变化。','单个高阻孔可以解释总和，但并非唯一解。']},
    validation:{prompt:'如何优先区分长尾与整体漂移？',choices:['把所有链合并成一个均值','对一条链增加测量电流','跨位置抽样单孔 Kelvin 和不同链长的分布'],correct:2,feedback:['均值会压缩长尾信息。','会引入自热，且依然缺少位置分辨。','比较中位数与高分位变化，再定位高阻点做截面。']},
    limits:'链长对比应控制几何和取样位置。高阻点可能涉及底部残留、空洞或界面变化。'
  },
  {
    id:'wat',topic:'WAT',title:'边缘阈值越线',
    scope:'同一片 PCM 测试结构在两台测试机上配对复测。采用相同提取规则，教学上限 720 mV。',
    table:[['阈值 / mV','机台 A','机台 B'],['中心','685','707'],['中环','692','714'],['边缘','705','727']],
    calculation:{prompt:'三点的平均配对偏差 B−A 是多少？',expected:22,unit:'mV',hint:'同位置相减，再取三个差的平均。',solution:'(22 + 22 + 22) / 3 = 22 mV。'},
    diagnosis:{prompt:'怎样同时解释边缘变化和越线？',choices:['两台都有边缘升高，故量测完全可靠','存在共同位置趋势，叠加机台间偏差','B 的边缘越线已证明注入异常'],correct:1,feedback:['趋势相同并不消除绝对偏差。','中心到边缘都增加 20 mV，机台间另差 22 mV。','同片同点两台结果不同，需要先处理量测差异。']},
    validation:{prompt:'下一步应先验证什么？',choices:['直接将 B 所有数据减去 22 mV','仅在 B 上增加边缘采点','标准片与多片交叉复测，平衡机台先后顺序'],correct:2,feedback:['三组配对无法证明恒定的校正值。','单机加点无法建立跨机台一致性。','同时检查探针、温度和程序版本，分离时间漂移与机台偏差。']},
    limits:'共同的径向趋势也可能来自温控或探针条件。没有独立参考时，无法认定 A 或 B 哪台准确。'
  },
  {
    id:'doe',topic:'DOE',title:'清洗效果为何反向',
    scope:'两种填充搭配两种清洗，完全交叉。每格仅一片，给出片内平均通孔电阻，越低越好。',
    table:[['电阻 / mΩ','清洗 A','清洗 B'],['填充 1','130','110'],['填充 2','100','112']],
    calculation:{prompt:'计算差值之差，即填充 2 的 B−A 减去填充 1 的 B−A。',expected:32,unit:'mΩ',hint:'每行先右减左，保留正负号。',solution:'(112−100)−(110−130) = 12−(−20) = 32 mΩ。'},
    diagnosis:{prompt:'合并后 B 比 A 低 4 mΩ，能直接推广吗？',choices:['不能，清洗效应随填充变号','可以，两种填充都改善 4 mΩ','不能，清洗对两种填充均无影响'],correct:0,feedback:['填充 1 降低 20，填充 2 反而升高 12。','平均效应会掩盖组合差异。','正负效应部分抵消仍可能有明显的条件效应。']},
    validation:{prompt:'怎样区分真实交互与单片波动？',choices:['只在原来四片上多测 100 个点','在独立批次内随机重复四个组合','只重复最低电阻的组合'],correct:1,feedback:['片内测点不能充当独立工艺重复。','按批次分组，在批内随机分配并重复，估计片间误差与交互稳定性。','缺少其他组合，无法重算交互。']},
    limits:'这里计算原单位的差值之差。单片格均值不能提供独立的纯误差估计。'
  },
  {
    id:'reliability',topic:'可靠性',title:'电迁移寿命骤降',
    scope:'同材料与几何，假设失效机制相同。仅用实际线温一致的组，按中位寿命 t ∝ J⁻ⁿ 估算电流指数。',
    table:[['组','相对 J','线温 / °C','t / h'],['A','1','175','800'],['B','2','190','120'],['C','2','175','200']],
    calculation:{prompt:'使用等线温组，电流指数 n 为多少？',expected:2,unit:'无量纲',hint:'找到同温两行。电流密度翻倍后，寿命之比是 2 的几次方？',solution:'A 与 C 线温相同，800 / 200 = 4 = 2²，故 n = 2。'},
    diagnosis:{prompt:'若直接用 A 和 B 拟合会怎样？',choices:['低估电流指数','正好抵消温度影响','高估电流指数'],correct:2,feedback:['寿命比从 4 变成约 6.67，拟合指数会升高。','B 线温比 A 高 15 °C。','把额外的热加速归到电流，得到约 2.74。']},
    validation:{prompt:'要外推使用条件寿命，还欠缺什么？',choices:['多线温、多电流重复应力与失效形貌核对','只确认三组环境温度一致','将三组中位寿命直接求均值'],correct:0,feedback:['需要验证温度依赖、分布与失效机制，避免跨机制外推。','环境温度相同不能保证线温相同。','不同应力水平的平均值缺少目标工况含义。']},
    limits:'三个中位数仅供估算，不能据此给出使用寿命承诺或低分位失效率。'
  },
  {
    id:'transfer',topic:'工艺匹配',title:'跨线均值接近就能通过吗',
    scope:'三批同源来料拆分到参考线和转入线。教学筛选要求每批配对均值差绝对值 ≤ 3 mΩ，且转入线每批 P95 ≤ 110 mΩ。',
    table:[['批次','参考均值','转入均值','转入 P95'],['L1','98','100','108'],['L2','101','99','106'],['L3','100','104','117']],
    calculation:{prompt:'三批中，转入均值与参考均值的绝对差最大是多少？表内单位均为 mΩ。',expected:4,unit:'mΩ',hint:'逐行比较两个均值，暂时不要使用 P95。',solution:'三批绝对差分别为 2、2、4 mΩ，最大值在 L3。'},
    diagnosis:{prompt:'按预设筛选条件，该如何判定？',choices:['总均值差小于 3，全部通过','L3 同时触发均值差和尾部限制','只有 L3 的 P95 超限'],correct:1,feedback:['按批设限时，方向相反的偏差不能互相抵消。','L3 配对差为 4，转入 P95 为 117，两条都超限。','L3 的均值差也超过了 3 mΩ。']},
    validation:{prompt:'怎样形成可复核的匹配结论？',choices:['保留 L3，核查量测一致性并跨批复验','剔除 L3 后沿用旧判据宣布通过','根据本轮 P95 重新放宽限值'],correct:0,feedback:['追溯批次、机台和位置，固定判据，确认足够的尾部样本后再评估。','没有独立证据就删掉不利批次会引入选择偏差。','事后用观测值改门槛会失去独立验证。']},
    limits:'教学筛选只决定是否补查。正式匹配还需要事先定义等效界限、样本量与不确定度。'
  }
]
