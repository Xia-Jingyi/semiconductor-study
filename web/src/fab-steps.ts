// 虚拟晶圆数据：简化平面 NMOS 十步教学流程（非量产流程）。
// 图例颜色由 MaterialLegend 从 materials.ts 查表；此处 legendKeys 按显示步累加。
export type MaterialKey = 'si' | 'dielectric' | 'gate' | 'doped' | 'plug' | 'metal'

export type FabStep = {
  step: number
  title: string
  change: string
  purpose: string
  fault: { question: string; answer: string }
  sectionId: string
  legendKeys: MaterialKey[]
}

const si: MaterialKey[] = ['si']
const siOx: MaterialKey[] = ['si', 'dielectric']
const gate: MaterialKey[] = ['si', 'dielectric', 'gate']
const doped: MaterialKey[] = ['si', 'dielectric', 'gate', 'doped']
const plug: MaterialKey[] = ['si', 'dielectric', 'gate', 'doped', 'plug']
const metal: MaterialKey[] = ['si', 'dielectric', 'gate', 'doped', 'plug', 'metal']

export const fabSteps: FabStep[] = [
  {
    step: 0,
    title: 'P型硅衬底',
    change: '给出轻掺杂 p 型单晶硅衬底，作为后续全部结构的载体。',
    purpose: '提供可控的体硅与背栅电位，并确定后续氧化、注入和互连的起始表面；教学流程不画阱注入与外延层。',
    fault: {
      question: '若同一批次的阈值电压整体漂移，为什么先查衬底规格而不是先改栅压？',
      answer: '衬底掺杂浓度与电阻率直接决定体因子、耗尽层宽度和结电容，进而改变阈值电压与漏电。应先核对衬底电阻率／掺杂规格、晶向与批次记录，再回看栅氧厚度和注入剂量；用栅压补偿只会掩盖来料偏差。',
    },
    sectionId: 'ch02-s1',
    legendKeys: si,
  },
  {
    step: 1,
    title: 'STI隔离',
    change: '刻出浅沟槽、填充氧化物并 CMP 平坦化，界定出有源区。',
    purpose: '电学隔离相邻器件，抑制寄生漏电与闩锁通路，同时为后续层提供平坦起点。',
    fault: {
      question: '隔离区边缘出现异常漏电，优先查哪些工艺结果？',
      answer: '先看沟槽刻蚀轮廓、衬垫氧化与填充是否有空洞或缝隙，再看 CMP 后 STI 边缘的凹陷与介质损失；STI 顶角形貌会造成边缘电场集中和寄生沟道。此时改源漏注入能量不对症。',
    },
    sectionId: 'ch02-s2',
    legendKeys: siOx,
  },
  {
    step: 2,
    title: '栅介质和多晶硅栅',
    change: '热生长栅氧，沉积并图形化多晶硅栅，形成栅叠层。',
    purpose: '用栅压控制沟道反型；多晶硅栅同时充当下一步自对准注入的掩模。此处为简化平面 NMOS，不用高 k 金属栅或伪栅。',
    fault: {
      question: '栅漏电偏大且阈值不稳，排查顺序怎么排？',
      answer: '先核对栅氧厚度、界面电荷与污染／热氧化热预算记录，再查栅刻蚀后的 CD、残膜与栅氧损失；多晶硅栅图形若失真，自对准注入的边界也会一起偏移。',
    },
    sectionId: 'ch02-s3',
    legendKeys: gate,
  },
  {
    step: 3,
    title: '自对准n+源漏与退火',
    change: '以多晶硅栅为掩模注入 n 型杂质，退火激活并修复损伤，形成自对准 n+ 源漏浅结。',
    purpose: '降低源漏串联电阻，并把栅—源漏重叠限制在注入横向展宽范围内；退火决定激活率与结深。',
    fault: {
      question: '结深偏大、短沟道效应加重，或与栅的重叠失控，先查什么？',
      answer: '先查栅极 CD、注入能量／剂量与倾斜角带来的横向展宽，再核算退火的温度—时间热预算（杂质扩散与瞬态增强扩散）；自对准源漏以栅边为界，沟道长度由栅 CD、横向展宽与退火扩散共同决定，而非光刻套刻直接给定。',
    },
    sectionId: 'ch08-s5',
    legendKeys: doped,
  },
  {
    step: 4,
    title: '层间介质覆盖平坦化',
    change: '沉积层间介质（ILD）覆盖栅与源漏，并用 CMP 做全局平坦化。',
    purpose: '隔离器件与上层金属，为后续接触孔光刻和刻蚀提供均匀的介质厚度与平坦表面。',
    fault: {
      question: '后续接触孔在不同区域出现残膜与过刻并存，为什么先怀疑 CMP？',
      answer: 'CMP 的碟形凹陷和阵列侵蚀与图形密度相关，会让 ILD 厚度在片内分布不均；同一刻蚀时间下厚区清膜不足、薄区已打到下层。应先把厚度分布作为刻蚀窗口的输入，而不是统一加长过刻蚀。',
    },
    sectionId: 'ch09-s6',
    legendKeys: doped,
  },
  {
    step: 5,
    title: '源漏接触孔刻蚀',
    change: '光刻定义接触孔，各向异性刻蚀 ILD 直至露出 n+ 源漏表面；本截面不含栅接触。',
    purpose: '打开上下层导通窗口；高深宽比下要求孔底清膜、侧壁陡直，且尽量少损失下层材料。',
    fault: {
      question: '密集孔区底部有残膜、开阔区停层已变薄，怎样找工艺窗口？',
      answer: '按图形密度分别量清膜时间与停层余厚，检查负载效应／微负载和刻蚀选择比，再用分区时间 Split 找能同时清膜并保住停层的窗口；全局延长刻蚀时间只会加剧开阔区损耗。',
    },
    sectionId: 'ch09-s4',
    legendKeys: doped,
  },
  {
    step: 6,
    title: '钨塞填充CMP',
    change: '沉积阻挡层并填充钨，再用 CMP 去除表面多余金属，留下孔内钨塞。',
    purpose: '形成低阻垂直接触，依靠重掺杂 n+ 表面降低接触电阻，并把表面重新整平以便布 M1。',
    fault: {
      question: '接触电阻偏高，可能是哪些环节？',
      answer: '先看孔底清洗、阻挡层覆盖与钨填充的台阶覆盖率（是否提前封口形成空洞／缝隙），再看 n+ 表面掺杂浓度与欧姆接触质量；钨 CMP 过抛造成的塞顶凹陷也会减小有效接触截面。',
    },
    sectionId: 'ch11-s2',
    legendKeys: plug,
  },
  {
    step: 7,
    title: 'M1金属连线',
    change: '沉积并图形化第一层金属，分别引出源极与漏极各自的钨塞，形成两条不相连的局部互连线。',
    purpose: '把器件端点引到可布线的第一层网络；线宽、厚度与阻挡层决定线电阻和电迁移余量。',
    fault: {
      question: 'M1 线电阻偏高或早期开路，按什么顺序定位？',
      answer: '先量刻蚀后线宽／厚度与截面，核对电迁移电流密度和金属／阻挡层附着，再查金属填充与 CMP 后的凹陷或残留；局部断线属图形与填充问题，直接加宽整层设计会掩盖根因。',
    },
    sectionId: 'ch11-s3',
    legendKeys: metal,
  },
  {
    step: 8,
    title: '层间介质和Via开孔',
    change: '再沉积层间介质（低 k IMD），光刻并刻出 Via 通孔，露出 M1 表面。',
    purpose: '隔离 M1 与 M2 并定义层间垂直连接窗口；低 k 介质降低线间电容，但机械强度与吸湿敏感。',
    fault: {
      question: '低 k 介质开裂或 Via 未开通，哪些量测最有用？',
      answer: '先做 Via 截面与底部残膜量测、套刻偏差检查，并回顾刻蚀后清洗与低 k 的机械／吸湿损伤；CMP 与刻蚀引入的应力也要一并核对，脆弱低 k 上的过刻蚀会放大损伤。',
    },
    sectionId: 'ch11-s4',
    legendKeys: metal,
  },
  {
    step: 9,
    title: 'Via填充和M2',
    change: '填充钨 Via 并 CMP 整平，再图形化第二层金属，形成双层互连。',
    purpose: '完成层间导通与电源／信号布线，验证高深宽比填充无空洞、上下层对准且接触可靠。',
    fault: {
      question: 'Via 电阻高甚至开路，怎样判断是填充还是对准问题？',
      answer: '先看 Via 截面有无封口空洞／缝隙（keyhole）及 CMP 后的塞顶状态，再核对 Via 与 M1／M2 的套刻对准和孔底接触；对准偏差会缩小有效接触面积，空洞会抬高电阻甚至开路，应分别量测确认。',
    },
    sectionId: 'ch11-s5',
    legendKeys: metal,
  },
]

export function isFabStepIndex(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < fabSteps.length
}
