import { materials } from './materials'
const { si, dielectric, metal, gate, doped, accent, mask, defect, white } = materials
const ink = materials.dark
const rect = (x:number,y:number,w:number,h:number,fill:string,o=1) => <rect x={x} y={y} width={w} height={h} fill={fill} opacity={o}/>
const txt = (x:number,y:number,value:string,fill:string=white,size=13,anchor:'middle'|'start'|'end'='middle') =>
  <text x={x} y={y} fill={fill} textAnchor={anchor} fontSize={size}>{value}</text>
const path = (d:string,stroke:string=white,dash?:string,width=2) => <path d={d} stroke={stroke} strokeWidth={width} strokeDasharray={dash} fill="none"/>
const dot = (x:number,y:number,r:number,fill:string,o=1) => <circle cx={x} cy={y} r={r} fill={fill} opacity={o}/>

type Scene = { title: string; stages: { label: string; note: string }[]; question: string; answer: string }

export const foundationScenes: Record<string, Scene> = {
  'ch01-s3': {
    title:'1.3 摩尔定律与 Dennard 理想缩放：密度与功耗密度',
    stages:[
      {label:'0.7× 节点', note:'同一块芯片面积内，特征线宽缩为 0.7 倍，单元面积约 0.7² ≈ 0.5 倍，器件数翻倍；这是摩尔定律的几何节奏，示意非按比例。'},
      {label:'κ=2 缩放', note:'Dennard 恒定电场缩放示例：尺寸、电压、电流、电容、延迟减半，单管功耗降为 1/4，只有单位面积功耗密度不变（青色条）。与 0.7× 节点节奏不是同一次缩放。'},
    ],
    question:'「κ=2 缩放」帧里哪根条没有变矮？结合「0.7× 节点」帧解释为什么器件变密而单位面积发热不增加。',
    answer:'青色的单位面积功耗密度条仍是满高 1。尺寸缩小后同面积可容纳更多器件（κ=2 时为 4 倍），而单管功耗降为 1/4，4 × 1/4 = 1，所以功耗密度不变；图只画教材给出的缩放比例，不是量测数据。',
  },
  'ch01-s6': {
    title:'1.6 芯片的未来：3D 堆叠与芯粒异构集成',
    stages:[
      {label:'竖向堆叠', note:'平面 NAND 把单元横铺在表面；3D NAND 把存储单元竖着叠成多层，靠垂直沉积与高深宽比各向异性刻蚀打穿通孔再回填，绕开平面微缩瓶颈。'},
      {label:'拆成芯粒', note:'单片大 SoC 一处缺陷就报废整片；拆成小芯粒后缺陷只影响其中一颗，还可按模块选工艺节点，经硅中介层、微凸点与 TSV 互连。立体堆叠仍带来散热挑战。'},
    ],
    question:'「拆成芯粒」帧里，同样的缺陷点在单片 SoC 与芯粒方案中报废范围有何不同？图中靠什么把芯粒连起来？',
    answer:'单片 SoC 上的红点使整颗大裸片报废（左）；芯粒方案里红点只落在中间一颗小裸片上（右），其余芯粒仍可用。图中小裸片经微凸点落在硅中介层上互连。',
  },
  'ch02-s3': {
    title:'2.3 栅氧化与多晶硅伪栅：自对准与刻蚀窗口',
    stages:[
      {label:'自对准注入', note:'先立栅再注入：栅极与薄栅氧挡住垂直入射离子，源漏区外侧边缘由栅边缘直接决定，寄生重叠电容小。'},
      {label:'伪栅刻蚀', note:'高而窄的多晶硅伪栅需各向异性干法刻蚀获得竖直侧壁，并靠高选择比在极薄栅氧上停住；伪栅耐高温，最后才被高k金属栅替换。'},
    ],
    question:'「自对准注入」帧里栅极正下方为什么没有注入箭头？源漏边缘靠什么对齐？',
    answer:'栅极连同薄栅氧把垂直注入离子挡在沟道之外，所以两条虚线之间（栅下）没有箭头，也没有浅色注入区；两侧注入区的内缘正好与栅两侧虚线对齐，靠栅极自对准，无需另一次光刻对准。',
  },
  'ch02-s5': {
    title:'2.5 沟道应变工程与自对准金属硅化物',
    stages:[
      {label:'压/张应变', note:'PMOS 源漏凹槽内嵌 SiGe（晶格更大）挤压沟道、提空穴迁移率；NMOS 嵌 SiC（晶格更小）拉扯沟道、提电子迁移率；箭头只示意应力方向。'},
      {label:'硅化物', note:'溅射金属后低温退火，只在裸露源漏硅上生成低阻硅化物；侧墙、STI 与伪栅硬掩模处无可反应硅，未反应金属被选择性洗除，全程不用光刻。'},
    ],
    question:'「硅化物」帧里红色硅化物层留在哪几处顶面？为什么中间栅极顶上没有？',
    answer:'只在左右两处裸露源漏区顶面；中间多晶硅伪栅顶有硬掩模保护，两侧是侧墙与 STI 绝缘层，没有自由硅可反应，金属被洗掉。因此不需要光刻对准。',
  },
  'ch03-s1': {
    title:'3.1 从石英砂到电子级多晶硅：提纯链与纯度数量级',
    stages:[
      {label:'三步装置', note:'碳热还原（电弧炉，约 2000°C）得冶金级硅 MGS；转成常温液态 SiHCl₃ 后按沸点差分馏；再用 CVD 氢还原沉积出电子级多晶硅 EGS 棒。'},
      {label:'纯度阶梯', note:'教材给出的数量级：EGS 残余杂质在 ppb 量级，相比石英砂提纯约 8 个数量级；阶梯只表示数量级递减，不是浓度量测值。'},
    ],
    question:'「三步装置」帧里哪一步靠液态实现提纯？「纯度阶梯」帧里 EGS 落在阶梯的哪一端？',
    answer:'中间精馏塔那步：SiHCl₃ 常温为液体，按沸点差分馏去掉杂质氯化物；EGS 落在最右最低端（标注 ppb），整条阶梯约下降 8 个数量级。',
  },
  'ch03-s3': {
    title:'3.3 CZ 硅中的氧与碳：来源、三种角色与内吸杂',
    stages:[
      {label:'氧碳来源', note:'氧来自石英坩埚溶入硅液（部分以 SiO 挥发）；挥发的 SiO 与石墨件反应生成 CO 回到熔体，把碳带进单晶。'},
      {label:'氧的三种角色', note:'间隙氧 Si-O-Si 固溶强化；400–500°C 聚成 SiO₄ 热施主干扰电阻率（>500°C 可消除）；过饱和氧在体区析出 SiO₂ 沉淀并伴生位错，用于内吸杂。碳沉淀收缩可缓冲氧沉淀的膨胀应力。'},
      {label:'洁净区与体区', note:'器件只做在表层几微米；高温外扩散形成无沉淀洁净区 DZ，体区沉淀当陷阱，把漏网重金属锁在远离器件的地方。'},
    ],
    question:'「氧碳来源」帧里两条气流箭头分别是什么？「洁净区与体区」帧里红点被锁在哪一层？',
    answer:'SiO(g) 从硅液挥发到石墨件，CO(g) 从石墨件回到熔体，后者带来碳；氧则直接由石英坩埚溶入。红点（重金属）被锁在最下面的体区沉淀层，表层器件层与 DZ 洁净区内没有红点。',
  },
  'ch03-s4': {
    title:'3.4 晶体结构与密勒指数：为什么 CMOS 偏爱 (100)',
    stages:[
      {label:'金刚石立方', note:'硅是两套面心立方子晶格沿 x/y/z 各错开 a/4 套构而成，每个硅原子与 4 个近邻成键；GaAs 为同骨架闪锌矿，GaN 为六方晶格。密勒指数用 [hkl]、<hkl>、(hkl)、{hkl} 区分方向与晶面。'},
      {label:'表面对比', note:'{100} 面单位面积原子数最低、悬挂键最少，Si/SiO₂ 界面态最低；{111} 面最密、悬挂键多、热氧化更快。圆点与红短线只作排布示意。'},
    ],
    question:'「表面对比」帧里哪一侧圆点更密、红色悬挂键标记更多？CMOS 选另一侧的理由是什么？',
    answer:'(111) 侧（右）圆点更密、红短线更多；CMOS 选 (100) 侧，因为原子面密度最低、悬挂键最少，Si/SiO₂ 界面态最低，MOS 沟道紧贴在界面下方。图上点数与红标记可直接比较，但不是密度量测值。',
  },
  'ch03-s7': {
    title:'3.7 化合物半导体：LEC、升华法与 GaN 异质外延',
    stages:[
      {label:'长晶装置', note:'GaAs/InP 熔点下 As/P 易挥发，用 B₂O₃ 液封直拉（LEC）压住；SiC 常压无液相，靠 2300–2400°C 粉源升华气相输运到籽晶结晶（改良 Lely）。'},
      {label:'异质外延堆叠', note:'GaN 高温易分解、体单晶昂贵且小，主流在 Si(111) 上异质外延；Si(111) 表层原子呈六方对称，可当模板，靠 AlN 籽晶层与 AlGaN/GaN 缓冲层缓解失配。'},
    ],
    question:'「长晶装置」帧里哪一侧有液态熔体、哪一侧只有气相箭头？「异质外延堆叠」帧里紧贴 Si(111) 的是哪一层？',
    answer:'左侧 LEC 有 GaAs 熔体且顶部盖 B₂O₃ 液封层；右侧 Lely 无液相，只有从粉源向上的气相箭头。堆叠帧里 Si(111) 之上先是 AlN 籽晶层，再往上才是超晶格缓冲层与 GaN 外延层。',
  },
  'ch04-s1': {
    title:'4.1 工艺爬坡与三级污染防线',
    stages:[
      {label:'十年爬坡', note:'从基础研究、路径探索、工艺定义到开发爬坡再到量产约十年；开发期主导系统性缺陷，靠短循环剥洋葱式消除，量产期主导随机缺陷。'},
      {label:'三级防线', note:'洁净室（ISO 1、HEPA 垂直层流、FOUP）→ 晶圆清洗（RCA、兆声波）→ 吸杂（把漏网重金属锁进体区）；Na⁺/K⁺ 可动离子漂移 V_TH，Fe/Cu/Au 深能级陷阱毁 DRAM 保持时间。'},
    ],
    question:'「十年爬坡」帧里量产（0 年）阶段主导哪类缺陷？「三级防线」帧里漏网重金属最后被锁在哪一层？',
    answer:'量产期由随机缺陷（蓝色虚线基线）主导，系统性缺陷红曲线在爬坡期已降到基线以下；三级防线最内一层吸杂把红点重金属锁在体区沉淀层，表层器件层与洁净区没有红点。',
  },
  'ch04-s5': {
    title:'4.5 功能良率建模：致命面积、团簇与模型曲线',
    stages:[
      {label:'切块模型', note:'同一组随机缺陷落在同一片区域：切成许多小裸片时只毁掉少数格；切成少数大裸片时多数格中招。真正敏感的是致命面积 A_C，不是裸片总面积。'},
      {label:'模型曲线', note:'泊松模型假设缺陷均匀随机，对大芯片最悲观；缺陷团簇使更多芯片幸免，负二项模型用团簇因子 C（典型约 2）统一泊松（C→∞）与 Seeds（C→1）两个极限。'},
    ],
    question:'「模型曲线」帧里最下面（良率最低）的是哪条曲线？结合「切块模型」帧说明为什么拆小裸片能救良率。',
    answer:'最下面是红色泊松曲线；切块帧里同一组红点在小网格只毁少数格、在大网格覆盖多数格，说明致命面积越大越容易中招，把大裸片拆成芯粒可显著提高好裸片比例。青色负二项与蓝色 Seeds 高于泊松，对应缺陷团簇。',
  },
  'ch04-s6': {
    title:'4.6 参数良率、Cp/Cpk 与良率爬坡经济学',
    stages:[
      {label:'打靶与 Cpk', note:'参数良率管速度、功耗是否落在规格窗内。Cp 看分布有多窄（σ）；Cpk 还看均值是否居中，均值偏移时 Cpk < Cp。工程上常要求 Cp > 1.33，六西格玛要求 Cp ≥ 2。'},
      {label:'爬坡与成本', note:'晶圆成本基本固定，单颗好裸片成本 ≈ 晶圆成本 /(裸片数 × 功能良率 × 参数良率)；教材算例中良率从 20% 升到 80%，单颗成本降为 1/4，爬坡速度决定市场窗口利润。'},
    ],
    question:'「打靶与 Cpk」帧里两幅图分布宽度相近，为什么右图 Cpk 更低？「爬坡与成本」帧里良率 20%→80% 时相对成本变成多少？',
    answer:'右图分布整体偏向 LSL、均值离开靶心，最小值由靠规格限的一侧决定，所以 Cpk < Cp；爬坡帧里两根成本条从 4 降到 1，即约 1/4（晶圆成本固定、好裸片数变 4 倍）。',
  },
}

type MaterialKey = keyof typeof materials
type LegendSpec = { keys: MaterialKey[]; labels?: Partial<Record<MaterialKey, string>> }
export const foundationLegends: Record<string, LegendSpec | LegendSpec[]> = {
  'ch01-s6': [
    { keys: ['si', 'dielectric', 'metal'], labels: { si: '硅衬底', dielectric: '堆叠层', metal: '垂直沟道' } },
    { keys: ['dielectric', 'metal', 'si', 'accent'], labels: { dielectric: '单片 SoC', metal: '芯粒', si: '硅中介层', accent: '微凸点' } },
  ],
  'ch02-s3': [
    { keys: ['si', 'doped', 'gate', 'dielectric'], labels: { si: '硅衬底', doped: '源漏注入区', gate: '栅', dielectric: '栅氧' } },
    { keys: ['si', 'dielectric', 'gate', 'mask'], labels: { si: '硅衬底', dielectric: '薄栅氧', gate: '伪栅', mask: '硬掩模' } },
  ],
  'ch02-s5': [
    { keys: ['si', 'doped', 'accent', 'gate', 'dielectric'], labels: { si: '硅衬底', doped: 'SiGe 源漏', accent: 'SiC 源漏', gate: '栅', dielectric: '栅氧' } },
    { keys: ['si', 'dielectric', 'gate', 'mask', 'doped', 'defect'], labels: { si: '硅衬底', dielectric: 'STI / 侧墙 / 栅氧', gate: '伪栅', mask: '硬掩模', doped: '源漏硅', defect: '硅化物' } },
  ],
  'ch03-s7': [
    { keys: ['si', 'dielectric', 'metal', 'defect'], labels: { si: 'GaAs 熔体', dielectric: 'B₂O₃ 液封层', metal: '籽晶', defect: 'SiC 粉源' } },
    { keys: ['si', 'dielectric', 'metal', 'accent'], labels: { si: 'Si (111) 衬底', dielectric: 'AlN 籽晶层', metal: '缓冲层', accent: 'GaN 外延层' } },
  ],
}

export function FoundationDiagram({id, step, caption}:{id:string; step:number; caption:string}) {
  const count = foundationScenes[id]?.stages.length ?? 1
  const s = Math.min(Math.max(Math.trunc(step) || 0, 0), count - 1)
  let drawing
  switch(id) {
    case 'ch01-s3': {
      if (s === 0) drawing = <>
        {txt(180,24,'0.7× 节点：线宽缩小、同面积器件数翻倍')}
        {rect(28,44,304,52,si)}{rect(28,108,304,52,si)}
        {[86,222].map(x => rect(x,32,52,12,metal))}
        {path('M180 44 V96',white,'4 3')}
        {txt(180,76,'上一代：2 个器件单元',white,12)}
        {[63,141,219,297].map(x => rect(x,96,26,12,metal))}
        {[104,180,256].map(x => path(`M${x} 108 V160`,white,'4 3'))}
        {txt(180,140,'下一代：4 个器件单元',white,12)}
        {txt(180,180,'单元边长 ×0.7 → 面积 ≈ ×0.5 → 密度 ×2（示意，非按比例）',white,10)}
      </>
      else {
        const bars = [
          {x:53,h:45,c:metal,v:'1/2',label:'尺寸'},
          {x:113,h:45,c:metal,v:'1/2',label:'电压'},
          {x:173,h:45,c:metal,v:'1/2',label:'延迟'},
          {x:233,h:22.5,c:metal,v:'1/4',label:'单管功耗'},
          {x:293,h:90,c:accent,v:'1',label:'功耗密度'},
        ]
        drawing = <>
          {txt(180,24,'κ=2 恒定电场缩放：相对上一代的比例')}
          {path('M36 150 H336')}
          {bars.map(b => <>
            {rect(b.x,150-b.h,34,b.h,b.c)}
            {txt(b.x+17,150-b.h-6,b.v,b.c,11)}
            {txt(b.x+17,166,b.label,white,10)}
          </>)}
          {txt(180,184,'比例示意（教材 κ=2 缩放表），非量测值；电流与电容同为 1/2',white,9.5)}
        </>
      }
      break
    }
    case 'ch01-s6': {
      if (s === 0) drawing = <>
        {txt(180,24,'平面铺单元 → 3D NAND：竖向堆叠，占地不变')}
        {rect(24,118,140,30,si)}
        {[32,66,100,134].map(x => rect(x,102,26,16,dielectric))}
        {txt(94,164,'平面：单元横向铺开',white,10)}
        {[48,64,80,96,112,128].map(y => rect(196,y,140,9,dielectric))}
        {rect(260,44,12,100,metal)}
        {txt(310,40,'垂直沟道',white,10)}
        {txt(266,164,'竖向堆叠：层数增加，占地不变',white,10)}
        {txt(180,184,'示意结构：垂直沉积 + 高深宽比刻蚀，非层数或尺寸量测',white,9.5)}
      </>
      else drawing = <>
        {txt(180,24,'单片 SoC 与芯粒：缺陷落在哪里，报废多少？')}
        {rect(28,52,130,96,dielectric)}
        {txt(93,80,'单片 SoC',ink,12)}
        {dot(93,106,7,defect)}
        {txt(93,164,'一处缺陷 → 整片报废',defect,10)}
        {rect(196,140,140,18,si)}
        {[202,246,290].map(x => rect(x,92,40,44,metal))}
        {[202,246,290].map(x => rect(x,136,40,4,accent))}
        {dot(266,114,7,defect)}
        {txt(266,74,'仅该芯粒受影响',accent,10)}
        {txt(266,153,'硅中介层',white,10)}
        {txt(180,184,'示意：芯粒可用不同工艺节点，经中介层/微凸点互连；非量测',white,9.5)}
      </>
      break
    }
    case 'ch02-s3': {
      if (s === 0) drawing = <>
        {txt(180,24,'自对准：栅极当掩模，源漏边缘自己对齐')}
        {rect(28,100,304,66,si)}
        {rect(60,100,106,26,doped,0.4)}{rect(194,100,106,26,doped,0.4)}
        {rect(166,96,28,4,dielectric)}
        {rect(166,60,28,36,gate)}
        {txt(180,82,'栅',ink,12)}
        {[70,100,130,230,260,290].map(x => path(`M${x} 30 V96 l-4 -7 M${x} 96 l4 -7`,accent))}
        {path('M166 56 V126',white,'4 3')}{path('M194 56 V126',white,'4 3')}
        {txt(100,140,'源漏注入区',doped,11)}
        {txt(180,140,'栅下沟道',white,10)}
        {txt(180,180,'栅与薄栅氧挡住垂直注入；虚线对齐栅两侧，无需再次光刻对准',white,10)}
      </>
      else drawing = <>
        {txt(180,24,'伪栅刻蚀：竖直侧壁，停在极薄栅氧上')}
        {rect(28,132,304,34,si)}
        {rect(28,128,304,4,dielectric)}
        {rect(166,44,28,84,gate)}
        {rect(162,36,36,8,mask)}
        {txt(180,90,'伪栅',ink,10)}
        {[110,135,225,250].map(x => path(`M${x} 30 V124 l-4 -7 M${x} 124 l4 -7`,accent))}
        {path('M28 128 H332',accent,'4 3')}
        {txt(300,146,'停止面：薄栅氧',accent,10)}
        {txt(80,152,'硅衬底',white,10)}
        {txt(180,180,'高各向异性 + 高选择比：刻穿薄栅氧即伤及硅衬底（示意，非厚度量测）',white,9.5)}
      </>
      break
    }
    case 'ch02-s5': {
      if (s === 0) drawing = <>
        {txt(180,24,'嵌入式源漏：SiGe 挤压 / SiC 拉扯沟道')}
        {rect(24,120,148,36,si)}{rect(188,120,148,36,si)}
        {txt(98,40,'PMOS · 压应变',white,11)}{txt(262,40,'NMOS · 张应变',white,11)}
        {rect(40,96,44,24,doped)}{rect(112,96,44,24,doped)}
        {rect(88,116,20,4,dielectric)}{rect(88,88,20,28,gate)}
        {txt(62,112,'SiGe',ink,10)}{txt(134,112,'SiGe',ink,10)}
        {path('M52 108 H80 l-6 -4 M80 108 l-6 4',defect)}
        {path('M144 108 H116 l6 -4 M116 108 l6 4',defect)}
        {rect(204,96,44,24,accent)}{rect(276,96,44,24,accent)}
        {rect(252,116,20,4,dielectric)}{rect(252,88,20,28,gate)}
        {txt(226,112,'SiC',ink,10)}{txt(298,112,'SiC',ink,10)}
        {path('M240 108 H216 l6 -4 M216 108 l6 4',accent)}
        {path('M284 108 H308 l-6 -4 M308 108 l-6 4',accent)}
        {txt(98,176,'压应变 → 空穴更快',white,10)}
        {txt(262,176,'张应变 → 电子更快',white,10)}
      </>
      else drawing = <>
        {txt(180,24,'自对准硅化物：金属只与露出的硅反应')}
        {rect(28,120,304,46,si)}
        {rect(52,120,73,24,doped,0.35)}{rect(235,120,80,24,doped,0.35)}
        {rect(28,104,20,16,dielectric)}{rect(312,104,20,16,dielectric)}
        {rect(166,116,28,4,dielectric)}{rect(166,76,28,40,gate)}
        {rect(150,76,16,40,dielectric)}{rect(194,76,16,40,dielectric)}
        {rect(162,68,36,8,mask)}
        {rect(52,116,73,6,defect)}{rect(235,116,80,6,defect)}
        {txt(88,110,'硅化物',defect,10)}{txt(275,110,'硅化物',defect,10)}
        {txt(180,180,'绝缘层上无自由硅，未反应金属被洗除；无需光刻对准',white,10)}
      </>
      break
    }
    case 'ch03-s1': {
      if (s === 0) drawing = <>
        {txt(180,20,'从石英砂到电子级多晶硅：三步装置剖面')}
        {rect(20,56,100,92,si,0.5)}
        {rect(28,120,84,20,dielectric)}
        {txt(70,134,'SiO₂ + C',ink,9)}
        {path('M70 116 V68 l-4 7 M70 68 l4 7',accent)}
        {txt(70,62,'CO↑',accent,10)}
        {txt(70,164,'电弧炉 ~2000°C',white,9)}
        {rect(140,44,80,112,si,0.5)}
        {rect(144,104,72,48,metal)}
        {txt(180,132,'SiHCl₃(l)',ink,9)}
        {[154,180,206].map(x => dot(x,92,3,defect))}
        {path('M180 100 V56 l-4 7 M180 56 l4 7',accent)}
        {txt(180,34,'分馏（沸点差）',white,9)}
        {txt(180,164,'液态 → 去杂质',white,9)}
        {rect(240,56,100,92,si,0.5)}
        {rect(286,68,8,76,metal)}
        {path('M250 92 H282 l-6 -4 M282 92 l-6 4',accent)}
        {txt(266,82,'SiHCl₃ + H₂',accent,9)}
        {txt(290,164,'CVD 还原 → EGS',white,9)}
        {path('M122 100 H138 l-5 -4 M138 100 l-5 4',white)}
        {path('M222 100 H238 l-5 -4 M238 100 l-5 4',white)}
        {txt(180,182,'装置与相态示意：化固为液分馏，再 CVD 还原；非工艺量测值',white,9.5)}
      </>
      else drawing = <>
        {txt(180,22,'杂质相对含量：约 8 个数量级下降（对数刻度示意）')}
        {path('M40 40 V150 H336')}
        {rect(48,52,64,10,defect)}{rect(112,72,64,10,defect)}
        {rect(176,96,64,10,defect)}{rect(240,132,64,10,accent)}
        {path('M112 62 V72 M176 82 V96 M240 106 V132',white,'3 3')}
        {txt(80,46,'石英砂',white,9)}{txt(144,66,'MGS',white,9)}
        {txt(208,90,'SiHCl₃ 分馏',white,9)}{txt(272,126,'EGS · ppb',accent,9)}
        {txt(80,168,'原料',white,9)}{txt(144,168,'碳热还原',white,9)}
        {txt(208,168,'精馏提纯',white,9)}{txt(272,168,'CVD 还原',white,9)}
        {txt(180,184,'阶梯仅表示数量级递减，不是杂质浓度量测值',white,9.5)}
      </>
      break
    }
    case 'ch03-s3': {
      if (s === 0) drawing = <>
        {txt(180,20,'CZ 硅中的氧与碳：两条进入路径')}
        {path('M70 70 V146 Q70 160 90 160 H270 Q290 160 290 146 V70',white)}
        {rect(74,106,212,50,si,0.9)}
        {txt(180,138,'硅液（石英坩埚内）',white,10)}
        {rect(40,48,40,16,defect)}{rect(280,48,40,16,defect)}
        {txt(60,42,'石墨件',white,9)}{txt(300,42,'石墨件',white,9)}
        {rect(172,32,16,26,metal)}
        {path('M100 102 L64 68 l8 2 M64 68 l2 8',dielectric)}
        {txt(120,84,'SiO(g)',dielectric,9)}
        {path('M296 68 L260 102 l-2 -8 M260 102 l8 -2',accent)}
        {txt(314,84,'CO(g)',accent,9)}
        {txt(180,178,'氧来自石英坩埚；SiO 与石墨生成 CO 回熔体带来碳（示意，非量测）',white,9.5)}
      </>
      else if (s === 1) drawing = <>
        {txt(180,20,'间隙氧的三种角色：强化 / 热施主 / 体区沉淀')}
        {rect(20,52,100,90,si,0.7)}
        {txt(70,42,'① 间隙氧 Oᵢ',white,9.5)}
        {path('M40 90 H100',white,undefined,1)}
        {[40,70,100].map(x => dot(x,90,6,metal))}
        {dot(55,90,4,defect)}{dot(85,90,4,defect)}
        {txt(70,124,'Si-O-Si 固溶强化',white,9)}
        {rect(130,52,100,90,si,0.7)}
        {txt(180,42,'② 400–500°C 热施主',white,9)}
        {[[165,84],[183,84],[165,102],[183,102]].map(([x,y]) => dot(x,y,5,defect))}
        {txt(180,124,'SiO₄ 复合体 → 施主',white,9)}
        {rect(240,52,100,90,si,0.7)}
        {txt(290,42,'③ 过饱和析出',white,9.5)}
        {dot(290,90,14,defect,0.55)}
        {path('M270 110 H310',defect,undefined,1)}{path('M266 116 H314',defect,undefined,1)}
        {txt(290,132,'SiO₂ 沉淀 + 位错',white,9)}
        {txt(180,162,'① 强化机械强度　② 干扰电阻率　③ 用于内吸杂',white,9.5)}
        {txt(180,180,'碳沉淀收缩可缓冲氧沉淀的膨胀应力；本帧为角色示意',white,9.5)}
      </>
      else drawing = <>
        {txt(180,20,'内吸杂：表层洁净区 + 体区氧沉淀陷阱')}
        {rect(28,52,304,26,metal,0.9)}
        {txt(180,70,'器件有源区（表层几微米）',ink,10)}
        {rect(28,78,304,28,si)}
        {txt(180,96,'洁净区 DZ：无氧沉淀',white,10)}
        {rect(28,106,304,58,si,0.55)}
        {[60,100,140,180,220,260,300].map((x,i) => dot(x,120+(i%2)*18,5,defect))}
        {path('M250 56 V140 l-4 -7 M250 140 l4 -7',accent)}
        {txt(292,100,'重金属',accent,9)}
        {txt(180,178,'红点重金属扩散到体区沉淀被锁住，远离表层器件（示意，非量测）',white,9.5)}
      </>
      break
    }
    case 'ch03-s4': {
      if (s === 0) {
        const A: [number,number][] = [[70,70],[150,70],[230,70],[70,110],[150,110],[230,110],[70,150],[150,150],[230,150]]
        const B: [number,number][] = [[110,90],[190,90],[110,130],[190,130]]
        drawing = <>
          {txt(180,20,'金刚石立方：两套 FCC 子晶格沿各轴错开 a/4')}
          {B.flatMap(([x,y]) => [[x-40,y-20],[x+40,y-20],[x-40,y+20],[x+40,y+20]]
            .map(([ax,ay]) => path(`M${x} ${y} L${ax} ${ay}`,white,undefined,1)))}
          {A.map(([x,y]) => dot(x,y,6,metal))}
          {B.map(([x,y]) => dot(x,y,6,dielectric))}
          {txt(180,172,'蓝/橙：两套错开 a/4 的 FCC 子晶格；白线：四面体共价键',white,9.5)}
          {txt(180,186,'[hkl] 方向 · <hkl> 方向族 · (hkl) 晶面 · {hkl} 晶面族',white,9.5)}
        </>
      }
      else drawing = <>
        {txt(180,20,'(100) vs (111)：表面原子密度与悬挂键')}
        {rect(24,50,150,90,si)}
        {txt(99,42,'(100) · CMOS 首选',white,10)}
        {[54,99,144].flatMap(x => [80,120].map(y => dot(x,y,6,metal)))}
        {path('M54 72 V64',defect)}{path('M99 72 V64',defect)}
        {rect(186,50,150,90,si)}
        {txt(261,42,'(111) · 密排面',white,10)}
        {[211,241,271,301].flatMap(x => [76,105,134].map(y => dot(x,y,6,metal)))}
        {[[211,68],[241,68],[271,68],[301,68],[241,97],[271,97]].map(([x,y]) => path(`M${x} ${y} V${y-8}`,defect))}
        {txt(99,158,'原子最疏 · 键最少',white,9)}
        {txt(261,158,'原子最密 · 键最多',white,9)}
        {txt(99,174,'界面态最低',accent,9)}
        {txt(261,174,'氧化更快 · 界面态高',defect,9)}
        {txt(180,186,'红短线=悬挂键示意；点数为示意排布，非原子密度量测',white,9)}
      </>
      break
    }
    case 'ch03-s7': {
      if (s === 0) drawing = <>
        {txt(180,20,'两种长晶装置：液封直拉 LEC 与升华法 Lely')}
        {path('M28 76 V146 Q28 158 40 158 H150 Q162 158 162 146 V76',white)}
        {rect(32,108,126,46,si,0.85)}
        {rect(32,100,126,8,dielectric)}
        {txt(95,132,'GaAs 熔体',white,10)}
        {txt(95,94,'B₂O₃ 液封层',dielectric,9)}
        {rect(91,50,8,48,metal)}
        {txt(95,42,'籽晶穿过液封层',white,9)}
        {txt(95,174,'LEC：液封 + 气压压住 As/P 挥发',white,9)}
        {path('M198 60 H338 V150 H198 Z',white)}
        {rect(202,136,132,14,defect,0.8)}
        {txt(268,146,'SiC 粉源（高温）',ink,8.5)}
        {rect(250,62,36,10,metal)}
        {txt(268,54,'籽晶',white,9)}
        {[224,250,276,302].map(x => path(`M${x} 132 V72 l-3 6 M${x} 72 l3 6`,accent))}
        {txt(268,174,'Lely：无液相，气相升华到籽晶结晶',white,9)}
        {txt(180,186,'装置剖面示意：左有熔体与液封帽，右只有气相箭头；非量测',white,9)}
      </>
      else drawing = <>
        {txt(180,20,'GaN-on-Si(111) 异质外延堆叠剖面')}
        {rect(40,140,280,24,si)}
        {txt(180,155,'Si (111) 衬底',white,10)}
        {rect(40,126,280,14,dielectric)}
        {txt(180,136,'AlN 籽晶层',ink,9)}
        {[0,1,2,3].map(i => rect(40,110+i*4,280,4,i%2?accent:metal))}
        {txt(180,102,'AlGaN/GaN 超晶格缓冲层',white,9)}
        {rect(40,78,280,14,accent,0.85)}
        {txt(180,88,'GaN 外延层',ink,9)}
        {txt(180,64,'Si(111) 表面六方对称 → 六方 GaN 的生长模板',white,9.5)}
        {txt(180,180,'层序示意：缓冲层缓解晶格与热失配；非厚度量测值',white,9.5)}
      </>
      break
    }
    case 'ch04-s1': {
      if (s === 0) drawing = <>
        {txt(180,20,'工艺爬坡：系统性缺陷逐层清零，随机缺陷留到量产')}
        {path('M40 140 H332')}
        {[60,120,180,240,310].map(x => path(`M${x} 136 V144`,white))}
        {txt(60,156,'-10 年',white,9)}{txt(120,156,'-6 年',white,9)}
        {txt(180,156,'-4 年',white,9)}{txt(240,156,'-2 年',white,9)}{txt(310,156,'0 年',white,9)}
        {txt(60,34,'基础研究',white,9)}{txt(120,34,'路径探索',white,9)}
        {txt(180,34,'工艺定义',white,9)}{txt(240,34,'开发爬坡',white,9)}{txt(310,34,'大规模量产',white,9)}
        {path('M60 50 C120 60 180 100 240 128',defect)}
        {txt(105,48,'系统性缺陷',defect,10)}
        {path('M60 122 H310',metal,'5 3')}
        {txt(280,114,'随机缺陷基线',metal,9)}
        {path('M310 40 V140',white,'4 3')}
        {txt(180,178,'趋势示意：爬坡期剥洋葱式修系统性缺陷，量产期由随机缺陷主导',white,9.5)}
      </>
      else drawing = <>
        {txt(180,20,'三级防线：洁净室 → 晶圆清洗 → 吸杂')}
        {rect(20,44,100,18,dielectric)}
        {txt(70,57,'HEPA 层流',ink,9.5)}
        {[36,56,76,96].map(x => path(`M${x} 66 V88 l-3 -6 M${x} 88 l3 -6`,accent))}
        {dot(70,36,5,defect)}
        {rect(30,96,80,14,si)}
        {txt(70,128,'① 洁净室挡颗粒',white,9.5)}
        {txt(70,146,'ISO 1 / FOUP',white,9)}
        {rect(130,96,100,14,si)}
        {dot(152,90,5,defect)}{dot(196,90,5,defect)}
        {[152,196].map(x => path(`M${x} 90 V70 l-3 6 M${x} 70 l3 6`,accent))}
        {txt(180,128,'② 清洗去颗粒',white,9.5)}
        {txt(180,146,'RCA / 兆声波',white,9)}
        {rect(244,80,92,12,dielectric)}
        {rect(244,92,92,52,si,0.6)}
        {[262,290,316].map((x,i) => dot(x,110+(i%2)*18,5,defect))}
        {txt(290,60,'重金属向下',accent,9)}
        {path('M290 66 V102 l-3 -6 M290 102 l3 -6',accent)}
        {txt(290,160,'③ 吸杂锁金属',white,9.5)}
        {txt(290,176,'洁净区 + 体区沉淀',white,9)}
        {txt(180,188,'层级示意：颗粒与金属标记只表示污染类型，非尺寸/浓度量测',white,9)}
      </>
      break
    }
    case 'ch04-s5': {
      if (s === 0) {
        const defects: [number,number][] = [[38,62],[92,58],[148,72],[60,98],[120,104],[36,132],[104,136],[156,116],[80,84],[132,88]]
        drawing = <>
          {txt(180,20,'同一组 10 颗随机缺陷：切小裸片 vs 切大裸片')}
          {rect(24,48,140,100,si,0.35)}
          {Array.from({length:11},(_,i) => path(`M${24+i*14} 48 V148`,white,undefined,0.8))}
          {Array.from({length:11},(_,i) => path(`M24 ${48+i*10} H164`,white,undefined,0.8))}
          {rect(196,48,140,100,si,0.35)}
          {Array.from({length:6},(_,i) => path(`M${196+i*28} 48 V148`,white,undefined,0.8))}
          {[48,98,148].map(y => path(`M196 ${y} H336`,white,undefined,0.8))}
          {defects.flatMap(([x,y]) => [dot(x,y,3,defect),dot(x+172,y,3,defect)])}
          {txt(94,38,'小裸片（10×10 细网格）',white,9.5)}
          {txt(266,38,'大裸片（5×2 粗网格）',white,9.5)}
          {txt(94,166,'红点只毁少数小格 → 良率高',white,9)}
          {txt(266,166,'红点覆盖多数大格 → 良率低',white,9)}
          {txt(180,184,'同一组红点位置按面积等比映射；格数与好格比例可从图上数出',white,9)}
        </>
      }
      else drawing = <>
        {txt(180,20,'功能良率模型：泊松 / 负二项 / Seeds 曲线形状')}
        {path('M46 30 V150 H334')}
        {txt(52,40,'良率 Y',white,9,'start')}
        {txt(190,166,'致命面积 × 缺陷密度（相对量）',white,9.5)}
        {path('M46 36 C110 90 180 128 334 146',defect)}
        {path('M46 36 C120 64 220 100 334 120',accent)}
        {path('M46 36 C120 50 220 72 334 88',metal)}
        {path('M240 30 V150',white,'4 3')}
        {txt(248,40,'大芯片区',white,9,'start')}
        {txt(300,152,'泊松',defect,9)}
        {txt(278,126,'负二项 C≈2',accent,9)}
        {txt(310,82,'Seeds',metal,9)}
        {txt(180,184,'示意曲线：C→∞ 退化为泊松，C→1 退化为 Seeds；非良率量测值',white,9)}
      </>
      break
    }
    case 'ch04-s6': {
      if (s === 0) drawing = <>
        {txt(180,20,'Cp 看散布，Cpk 还要看是否居中')}
        {path('M28 140 H168')}
        {path('M48 44 V140',white,'4 3')}{path('M148 44 V140',white,'4 3')}{path('M98 44 V140',accent,'4 3')}
        {txt(48,154,'LSL',white,9)}{txt(148,154,'USL',white,9)}{txt(98,42,'靶心',accent,9)}
        {path('M48 140 C70 140 78 62 98 62 C118 62 126 140 148 140',metal)}
        {[[88,116],[98,110],[108,116],[94,126],[104,126]].map(([x,y]) => dot(x,y,3,white))}
        {txt(98,172,'居中：Cpk ≈ Cp',white,9.5)}
        {path('M192 140 H332')}
        {path('M212 44 V140',white,'4 3')}{path('M312 44 V140',white,'4 3')}{path('M262 44 V140',accent,'4 3')}
        {txt(212,154,'LSL',white,9)}{txt(312,154,'USL',white,9)}{txt(262,42,'靶心',accent,9)}
        {path('M212 140 C228 140 232 68 248 68 C264 68 274 140 312 140',defect)}
        {[[238,116],[248,110],[258,116],[244,126],[254,126]].map(([x,y]) => dot(x,y,3,white))}
        {txt(238,58,'均值偏移',defect,9)}
        {txt(262,172,'偏移：Cpk < Cp',white,9.5)}
        {txt(180,186,'规格限与靶心为示意；分布形状非量测数据',white,9)}
      </>
      else drawing = <>
        {txt(180,20,'良率爬坡：晶圆成本固定，好芯片变多，单颗成本下降')}
        {path('M40 30 V140 H196')}
        {path('M40 120 H196',white,'4 3')}{path('M40 60 H196',white,'4 3')}
        {txt(44,116,'20%',white,9,'start')}{txt(44,56,'80%',white,9,'start')}
        {path('M40 138 C90 136 110 110 140 74 C156 54 176 44 194 42',accent)}
        {dot(96,120,4,accent)}{dot(162,60,4,accent)}
        {txt(118,156,'良率爬坡（时间 →）',white,9.5)}
        {txt(280,34,'单颗好芯片相对成本',white,9.5)}
        {rect(238,60,34,80,defect)}{rect(296,120,34,20,accent)}
        {path('M220 140 H336')}
        {txt(255,52,'4',defect,10)}{txt(313,112,'1',accent,10)}
        {txt(255,156,'良率 20%',white,9)}{txt(313,156,'良率 80%',white,9)}
        {txt(180,180,'教材算例：良率 20% → 80%，固定晶圆成本下单颗成本降为 1/4',white,9)}
      </>
      break
    }
    default: return null
  }
  return <svg viewBox="0 0 360 190" role="img" aria-label={caption} style={{display:'block',width:'100%',height:'auto',background:ink,borderRadius:8}}>{drawing}</svg>
}
