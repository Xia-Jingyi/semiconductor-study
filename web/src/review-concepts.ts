import type { Chapter, Progress } from './course'

// 图索引按章节顺序纳入 72 节（含第 1 章入门互动图 6 节、第 5 章 8 节、第 2/6 章器件互动图 8 节、第 7/8 章掺杂互动图 7 节、第 3/4/10 章工艺互动图 8 节）。
export const figureConcepts = [
  { id:'planar-process', name:'平面工艺与光刻图形化', sections:['ch01-s1'] },
  { id:'nmos-cmos-switch', name:'NMOS 沟道与 CMOS 开关', sections:['ch01-s2'] },
  { id:'moore-dennard', name:'摩尔定律与 Dennard 理想缩放', sections:['ch01-s3'] },
  { id:'subthreshold-limit', name:'亚阈值摆幅与理想缩放终结', sections:['ch01-s4'] },
  { id:'finfet-gaa-evolution', name:'应变硅、HKMG 与 FinFET/GAA 演进', sections:['ch01-s5'] },
  { id:'chiplet-integration', name:'3D 堆叠与异构集成', sections:['ch01-s6'] },
  { id:'cmos-stack', name:'器件、接触与互连', sections:['ch02-s1'] },
  { id:'sti-twin-well', name:'浅沟槽隔离与双阱注入', sections:['ch02-s2'] },
  { id:'dummy-gate', name:'栅氧化与多晶硅伪栅', sections:['ch02-s3'] },
  { id:'halo-ldd-spacer', name:'Halo/LDD 与无光刻侧墙', sections:['ch02-s4'] },
  { id:'strain-silicide', name:'应变工程与金属硅化物', sections:['ch02-s5'] },
  { id:'hkmg-replacement-gate', name:'高k金属栅替代栅与铜互连', sections:['ch02-s6'] },
  { id:'finfet-gaa', name:'FinFET 与全环绕栅极', sections:['ch02-s7'] },
  { id:'silicon-purification', name:'硅提纯：从石英砂到电子级多晶硅', sections:['ch03-s1'] },
  { id:'cz-segregation', name:'直拉法与区熔法：杂质分凝', sections:['ch03-s2'] },
  { id:'oxygen-carbon', name:'硅片中的氧与碳', sections:['ch03-s3'] },
  { id:'miller-crystal', name:'晶体结构与密勒指数', sections:['ch03-s4'] },
  { id:'crystal-defects', name:'晶体缺陷谱系：点缺陷、位错与层错', sections:['ch03-s5'] },
  { id:'wafer-preparation', name:'晶圆切片研磨抛光与 SOI', sections:['ch03-s6'] },
  { id:'compound-semiconductor', name:'化合物半导体与宽禁带材料', sections:['ch03-s7'] },
  { id:'contamination-defense', name:'污染防线与良率爬坡', sections:['ch04-s1'] },
  { id:'cleanroom', name:'洁净室 ISO 分级与垂直层流', sections:['ch04-s2'] },
  { id:'rca-clean', name:'RCA 标准清洗与兆声波', sections:['ch04-s3'] },
  { id:'gettering', name:'吸杂：释放、扩散与捕集', sections:['ch04-s4'] },
  { id:'yield-model', name:'良率模型：泊松、墨菲与负二项', sections:['ch04-s5'] },
  { id:'process-capability', name:'制程能力 Cp/Cpk 与量产爬坡', sections:['ch04-s6'] },
  { id:'litho-flow', name:'光刻基本流程：曝光与显影', sections:['ch05-s1'] },
  { id:'litho-projection', name:'接触式与缩小投影曝光', sections:['ch05-s2'] },
  { id:'litho-focus', name:'焦深与对焦窗口', sections:['ch05-s3'] },
  { id:'litho-resist', name:'正胶与负胶', sections:['ch05-s4'] },
  { id:'litho-immersion', name:'浸没式光刻与数值孔径', sections:['ch05-s5'] },
  { id:'litho-phase-shift', name:'相移掩模与干涉增强', sections:['ch05-s6'] },
  { id:'litho-multipattern', name:'自对准多重图形化', sections:['ch05-s7'] },
  { id:'litho-overlay', name:'随机缺陷与套刻量测', sections:['ch05-s8'] },
  { id:'si-sio2-interface', name:'Si/SiO2 界面与硅的优势', sections:['ch06-s1'] },
  { id:'dry-wet-oxidation', name:'干氧与湿氧热氧化', sections:['ch06-s2'] },
  { id:'deal-grove', name:'Deal-Grove 氧化动力学', sections:['ch06-s3'] },
  { id:'oxidation-rate-tune', name:'氧化速率的晶向、掺杂与压力调控', sections:['ch06-s4'] },
  { id:'locos-sti', name:'LOCOS 鸟嘴与浅沟槽隔离演进', sections:['ch06-s5'] },
  { id:'oxide-charges', name:'氧化层与界面电荷', sections:['ch06-s6'] },
  { id:'tunneling-high-k', name:'量子隧穿与高k介质', sections:['ch06-s7'] },
  { id:'doping-sheet-resistance', name:'掺杂定位与薄层电阻', sections:['ch07-s1'] },
  { id:'diffusion-gradient', name:'浓度梯度与扩散通量', sections:['ch07-s2'] },
  { id:'constant-limited-source', name:'恒定源预沉积与有限源推进', sections:['ch07-s3'] },
  { id:'thermal-budget', name:'热预算分配与结深校验', sections:['ch07-s4'] },
  { id:'segregation-snowplow', name:'界面分凝与雪犁堆积', sections:['ch07-s5'] },
  { id:'point-defect-diffusion', name:'空位/间隙扩散与 OED/ORD', sections:['ch07-s6'] },
  { id:'implanter-beamline', name:'束线离子注入机与剂量计量', sections:['ch08-s1'] },
  { id:'implant-range-channeling', name:'投影射程、展宽与沟道效应', sections:['ch08-s2'] },
  { id:'implant-straggle', name:'离子注入横向展宽', sections:['ch08-s3'] },
  { id:'implant-stopping', name:'核阻止与电子阻止', sections:['ch08-s4'] },
  { id:'annealing-activation', name:'退火晶格修复与固相外延', sections:['ch08-s5'] },
  { id:'ultra-shallow-ted', name:'超浅结与瞬态增强扩散 TED', sections:['ch08-s6'] },
  { id:'etch-profiles', name:'湿法各向同性、晶面各向异性与干法刻蚀剖面', sections:['ch09-s1'] },
  { id:'plasma-sheath', name:'鞘层加速与气压散射', sections:['ch09-s2'] },
  { id:'bosch-etch', name:'Bosch 深硅交替刻蚀与扇贝纹', sections:['ch09-s3'] },
  { id:'etch-profile', name:'不同图形的刻蚀窗口', sections:['ch09-s4'] },
  { id:'atomic-layer-etch', name:'原子层刻蚀的自限循环', sections:['ch09-s5'] },
  { id:'cmp-topography', name:'凹陷与阵列侵蚀', sections:['ch09-s6'] },
  { id:'deposition-basics', name:'薄膜沉积的覆盖与保留目标', sections:['ch10-s1'] },
  { id:'cvd-transport', name:'CVD 传质-反应串联与 LPCVD', sections:['ch10-s2'] },
  { id:'epitaxy', name:'外延生长与晶格匹配', sections:['ch10-s3'] },
  { id:'ald-self-limiting', name:'PECVD 等离子体活化与 ALD 自限循环', sections:['ch10-s4'] },
  { id:'film-step-coverage', name:'台阶覆盖率', sections:['ch10-s5'] },
  { id:'gap-fill', name:'沟槽封口、空洞与超填', sections:['ch10-s6','ch11-s5'] },
  { id:'distributed-rc', name:'分布 RC 延迟与中继器', sections:['ch11-s1'] },
  { id:'metal-si-contact', name:'金属与硅接触', sections:['ch11-s2'] },
  { id:'dual-damascene', name:'铜双大马士革与扩散阻挡层', sections:['ch11-s3'] },
  { id:'low-k-mechanics', name:'低 k 介质与机械强度', sections:['ch11-s4'] },
  { id:'electromigration', name:'金属输运与空洞', sections:['ch11-s6'] },
  { id:'heterogeneous-packaging', name:'芯粒与 2.5D/3D 异构封装', sections:['ch11-s7'] },
]

export const conceptFor = (sectionId:string) => figureConcepts.find(c => c.sections.includes(sectionId))
function validOrigin(from: string | null | undefined, sectionId: string | undefined): from is string {
  return !!from && from !== sectionId && /^ch\d{2}-s\d+$/.test(from)
}

export function figureHref(sectionId: string, fromSectionId?: string) {
  const href = '#/' + sectionId.split('-s')[0] + '?section=' + encodeURIComponent(sectionId)
  return validOrigin(fromSectionId, sectionId) ? href + '&from=' + encodeURIComponent(fromSectionId) : href
}
export function courseRoute(view: string) {
  const target = readingTarget(view)
  const params = new URLSearchParams(view.slice(target.chapterPath.length))
  const coursePage = ['/atlas','/bcd','/studio','/tutor','/notes','/course','/pipeline','/glossary','/review'].includes(target.chapterPath)
  const chapter = params.get('chapter')
  const initialChapter = target.chapterPath === '/review' && chapter && /^ch(0[1-9]|1[0-1])$/.test(chapter) ? chapter : undefined
  return { ...target, params, coursePage, initialChapter }
}

export function readingTarget(view:string) {
  const [chapterPath, query] = view.split('?')
  const params = new URLSearchParams(query)
  const sectionId = params.get('section') ?? undefined
  const fromSectionId = params.get('from')
  return { chapterPath, sectionId, ...(validOrigin(fromSectionId, sectionId) ? { fromSectionId } : {}) }
}

// 按题 ID 人工匹配直接相关的原图；未列出的题只回原文，不回图。
// 允许跨小节：题目 sectionId 与所回图节可以不同。
// 5.4 只画正胶/负胶，不覆盖化学放大胶，故 ch05-q4 不映射。
export const questionFigure: Record<string,string> = {
  'ch01-q1': 'ch01-s1',   // SiO2 掺杂掩膜与表面钝化
  'ch01-q2': 'ch01-s2',   // N+ 源漏电子蓄水池与 NMOS 沟道
  'ch01-q5': 'ch01-s3',   // Dennard 恒定电场缩放
  'ch01-q6': 'ch01-s4',   // 60 mV/dec 亚阈值摆幅与漏电墙
  'ch01-q8': 'ch01-s6',   // 芯粒与异构集成
  'ch02-q2': 'ch02-s2',   // STI 薄衬垫氧化层与 2.2 倍体积膨胀
  'ch02-q4': 'ch02-s4',   // LDD/无光刻侧墙定位深源漏
  'ch02-q6': 'ch02-s6',   // 高k金属栅后栅（Gate-Last）替换
  'ch02-q9': 'ch02-s3',   // 伪栅定位
  'ch02-q10': 'ch02-s5',  // 应变与硅化物
  'ch07-q9': 'ch07-s2',   // 梯度与通量
  'ch11-q9': 'ch11-s6',   // 电迁移失效
  'ch02-q8': 'ch02-s7',   // FinFET 三面栅控击败 UTB-SOI，迈向 GAA
  'ch03-q1': 'ch03-s1',   // 硅提纯：三氯氢硅中间步骤
  'ch03-q3': 'ch03-s2',   // CZ 分凝系数 k0<1：尾部浓度更高
  'ch03-q4': 'ch03-s3',   // 硅片中氧的积极作用
  'ch03-q5': 'ch03-s4',   // (100) 与 (111) 晶面 / 密勒指数
  'ch03-q6': 'ch03-s5',   // 重掺杂移动费米能级放大总点缺陷浓度
  'ch03-q7': 'ch05-s3',   // 晶圆平坦度 → 焦深/失焦图
  'ch03-q8': 'ch03-s7',   // GaN 外延在 Si(111) / 宽禁带材料
  'ch04-q1': 'ch04-s1',   // 开发期 vs 量产期主导缺陷
  'ch04-q2': 'ch04-s2',   // 洁净室人体微粒源与 FOUP 隔离
  'ch04-q4': 'ch04-s3',   // RCA 清洗中 H2O2 主导氧化防止反镀
  'ch04-q6': 'ch04-s4',   // 垂直功率器件改用背面外吸杂
  'ch04-q7': 'ch04-s5',   // 泊松模型低估良率
  'ch04-q8': 'ch04-s6',   // Cp 与 Cpk 背离
  'ch05-q2': 'ch05-s2',   // 接触式 vs 缩小投影
  'ch05-q3': 'ch05-s3',   // NA 翻倍与焦深
  'ch05-q5': 'ch05-s5',   // 浸没式突破 NA=1
  'ch05-q6': 'ch05-s6',   // 相移掩模相消干涉
  'ch05-q7': 'ch05-s7',   // SADP 自对准侧墙
  'ch05-q9': 'ch05-s8',   // EUV 随机漏印
  'ch05-q10': 'ch05-s8',  // 套刻偏差与返工
  'ch06-q1': 'ch06-s1',   // 硅 vs Ge/GaAs：Si/SiO2 界面
  'ch06-q2': 'ch06-s2',   // 2.2 倍体积膨胀消耗硅厚度
  'ch06-q4': 'ch06-s3',   // Deal-Grove 厚氧化层扩散限速
  'ch06-q5': 'ch06-s4',   // 重掺杂加速氧化
  'ch06-q6': 'ch06-s5',   // LOCOS 鸟嘴演进到 STI
  'ch06-q7': 'ch06-s6',   // 合成气体退火钝化 Qit
  'ch06-q8': 'ch06-s7',   // 高 k 介质阻断隧穿并保持 EOT
  'ch07-q1': 'ch07-s1',   // 重掺杂表面浓度与薄层电阻
  'ch07-q2': 'ch07-s3',   // 有限源推进：剂量守恒与半高斯展宽
  'ch07-q3': 'ch07-s4',   // 深阱推进与热预算排序
  'ch07-q5': 'ch07-s5',   // Si/SiO2 界面偏析：硼耗尽与磷雪犁堆积
  'ch07-q6': 'ch07-s6',   // 热氧化注入 I 致 B/P 的 OED 与 Sb 的 ORD
  'ch07-q7': 'ch07-s6',   // 点缺陷梯度驱动沟道硼上坡扩散（RSCE）
  'ch08-q1': 'ch08-s1',   // 质量分析与能量分配实现浅结
  'ch08-q2': 'ch08-s2',   // 沟道深尾与倾角抑制
  'ch08-q4': 'ch08-s4',   // 核阻止 vs 电子阻止
  'ch08-q5': 'ch08-s5',   // PAI 后 SPE 再生与 EOR 位错环代价
  'ch08-q6': 'ch08-s6',   // 低温 {311} 溶解缓慢致 TED 展宽更大
  'ch08-q7': 'ch08-s6',   // 毫秒闪光/激光退火高激活并抑制 TED
  'ch09-q1': 'ch09-s1',   // 选择比高但各向同性钻蚀
  'ch09-q2': 'ch09-s1',   // KOH (100) 停在 {111} 的 54.7° 与硬掩模
  'ch09-q3': 'ch09-s2',   // ICP 源功率与偏压双旋钮解耦
  'ch09-q5': 'ch09-s3',   // Bosch 交替循环留下扇贝纹
  'ch09-q7': 'ch09-s5',   // ALE 自限窗口的 EPC 饱和平台
  'ch09-q8': 'ch09-s6',   // 碟形凹陷与侵蚀
  'ch10-q1': 'ch10-s5',   // 深孔台阶覆盖率（跨节 s1→s5）
  'ch10-q2': 'ch10-s2',   // CVD 表面反应受限区：温度敏感、流场不敏感
  'ch10-q3': 'ch10-s2',   // LPCVD 降压使传质系数暴增
  'ch10-q4': 'ch10-s3',   // SiGe 外延应力与晶格匹配
  'ch10-q5': 'ch10-s4',   // ALD 饱和后加长曝光不改变 GPC
  'ch10-q6': 'ch10-s5',   // IMP/SIP 改善孔底覆盖
  'ch10-q8': 'ch10-s6',   // 3D 通孔 Keyhole 空洞
  'ch11-q1': 'ch11-s1',   // 分布 RC 长度平方与中继器
  'ch11-q2': 'ch11-s2',   // 重掺杂欧姆接触
  'ch11-q4': 'ch11-s3',   // 双大马士革 TaN/Ta 扩散阻挡层
  'ch11-q5': 'ch11-s4',   // 多孔低 k 集成风险
  'ch11-q6': 'ch11-s5',   // 铜电镀超填添加剂
  'ch11-q8': 'ch11-s7',   // 混合键合节距与互连密度平方反比
}
export const figureForQuestion = (questionId:string) => questionFigure[questionId]

export function getReviewItems(chapters:(Chapter|null)[], progress:Progress, recent:Record<string,number>, now=Date.now()) {
  return chapters.flatMap(c => c ? c.quiz.flatMap(q => {
    const wrong = Boolean(progress.mistakes[q.id])
    if (!wrong && recent[q.id] === undefined) return []
    return [{ c, q, due: wrong && (progress.history?.[q.id]?.due ?? 0) <= now, answeredHere: recent[q.id] !== undefined }]
  }) : [])
}

// Keep feedback for this round, without spending a slot on early practice.
// On the next round, serve untouched items before retries after a hint.
export function dueRound(items: ReturnType<typeof getReviewItems>, minutes: number,
  answered: ReadonlySet<string>, retries: ReadonlySet<string>) {
  const pool = items.filter(({q, due}) => due || answered.has(q.id))
  const ordered = [...pool.filter(i => !retries.has(i.q.id)), ...pool.filter(i => retries.has(i.q.id))]
  const cards = minutes ? ordered.slice(0, Math.floor(minutes / 2)) : ordered
  const done = cards.filter(i => answered.has(i.q.id)).length
  return { cards, done, total: pool.length }
}
