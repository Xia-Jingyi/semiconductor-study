export const triageModules = ['FEOL 器件', '光刻图形', '刻蚀与 CMP', '薄膜与互连'] as const

export type TriageEntry = {
  module: typeof triageModules[number]
  title: string
  symptom: string
  firstChecks: string
  mechanisms: string[]
  studioLab?: string
  caseLink?: string
}

export const triage: TriageEntry[] = [
  {
    module:'薄膜与互连', title:'M1 线阻上涨',
    symptom:'WAT 四端线阻升高。若毯膜片阻 Rs 稳定，关注 Inline 沟槽底宽、深度及抛后铜厚。',
    firstChecks:'同温同线长复测，扣除阻挡层占用，用有效铜截面积反推电阻比。对照抛前槽形与抛后凹陷，几何解释不足再查电阻率。',
    mechanisms:['ch11-s3','ch09-s6','ch11-s1'], studioLab:'cmp', caseLink:'#/bcd?chain=beol-yield-chain&case=beol',
  },
  {
    module:'刻蚀与 CMP', title:'Via 链阻高或间歇开路',
    symptom:'WAT 通孔链阻长尾或复测跳变，Inline 孔口正常而孔底可能缩窄。',
    firstChecks:'换针位复测，扣除金属走线并按孔数归一。用单孔 Kelvin 定位，再比对良差点孔底残留、阻挡层厚度与填充空洞。',
    mechanisms:['ch09-s4','ch11-s3','ch10-s5'], studioLab:'etch', caseLink:'#/bcd?chain=beol-yield-chain&case=via',
  },
  {
    module:'薄膜与互连', title:'铜电迁移 EM 寿命缩短',
    symptom:'WAT 初阻正常，独立加速应力试验中平均失效时间 MTTF 提前。Inline 局部铜截面偏小。',
    firstChecks:'统一失效判据，按最窄截面重算电流密度，校正自热线温。匹配两者后若寿命仍短，沿失效点查盖层界面与空洞分布。',
    mechanisms:['ch11-s6','ch11-s3'], studioLab:'wire', caseLink:'#/bcd?chain=beol-yield-chain&case=reliability',
  },
  {
    module:'薄膜与互连', title:'沟槽或通孔 Keyhole 空洞',
    symptom:'Inline 断面可见颈缩下方空腔。导电填充可能伴随 WAT 链阻离散，介质填充需另查绝缘。',
    firstChecks:'邻近切片排除制样假象，区分实心接缝。分段截面比较 CVD 上下侧壁保形度，铜电镀 ECP 则查种子连续性与底部超填前沿。',
    mechanisms:['ch10-s6','ch11-s5'], studioLab:'film', caseLink:'#/bcd?case=via',
  },
  {
    module:'刻蚀与 CMP', title:'CMP Dishing 与局部金属残留',
    symptom:'Inline 宽线内凹或场区残铜，WAT 分别可能出现线阻升高或梳齿间漏电。',
    firstChecks:'先核对入片铜厚，按线宽和图形密度分组。以场区为基准分开量线内凹陷和阵列侵蚀，用过抛时间 Split 找残铜清除与铜损交集。',
    mechanisms:['ch09-s6','ch11-s3'], studioLab:'cmp', caseLink:'#/bcd?case=beol',
  },
  {
    module:'光刻图形', title:'CD 漂移或套刻 OVL 超差',
    symptom:'Inline 临界尺寸随场内位置变化，或整组孔中心偏移。WAT 接触链阻可能随落点偏移上升。',
    firstChecks:'复测标记排除量测偏差。将焦距–剂量矩阵与局部台阶配对，检查当前 NA 下的焦深余量。若尺寸稳而矢量同向，查对准残差。',
    mechanisms:['ch05-s3','ch05-s8'], studioLab:'litho',
  },
  {
    module:'FEOL 器件', title:'晶圆边缘阈值电压 Vt 漂移',
    symptom:'WAT 边缘环状偏移，Inline 注入监控片退火后片阻或栅氧厚度呈径向变化。',
    firstChecks:'固定温度和提取法，同片同点跨机台配对复测。排除栅氧差异后，按方位查注入角度和遮挡，交叉配对注入机与退火腔验证热均匀性。',
    mechanisms:['ch08-s3','ch08-s5','ch06-s6'], studioLab:'implant', caseLink:'#/bcd?chain=feol-integration-chain&case=wat',
  },
  {
    module:'FEOL 器件', title:'STI 边缘结漏电升高',
    symptom:'WAT 反偏结漏电随隔离周长增长，Inline 沟槽角部异常或填充有缝。',
    firstChecks:'同面积变周长并扫描栅压，分离边沟道。对照角部应力、衬氧界面缺陷与填充截面。LOCOS 鸟嘴可用来理解氧化应力，不能直接据此判定 STI 缺陷。',
    mechanisms:['ch06-s5','ch06-s6','ch10-s6'], studioLab:'oxide',
  },
  {
    module:'FEOL 器件', title:'LDMOS 导通电阻 Ron 升高',
    symptom:'同栅压下 WAT 导通压降上升，Inline 漂移区监控片阻或热氧化膜厚偏移。',
    firstChecks:'匹配结温和脉冲条件，用 Kelvin 扣除接触电阻。按漂移区长度比较电阻斜率查掺杂，再配对栅氧厚度和阈值检查栅控，复核击穿裕量。',
    mechanisms:['ch07-s1','ch06-s3','ch11-s2'], studioLab:'diffusion', caseLink:'#/bcd?chain=feol-integration-chain&case=device',
  },
]
