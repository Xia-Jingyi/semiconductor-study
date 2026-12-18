type Stage = { label: string; note: string }
type Scene = { title: string; stages: Stage[]; question: string; answer: string; source: string }

export const expansionScenes: Record<string, Scene> = {
  'ch06-s6': {
    title: '6.6 界面与氧化层：四类电荷在哪里？',
    stages: [
      {label:'位置总览', note:'从上到下是栅、SiO₂、Si。Qit 在几何界面，Qf 在靠界面的氧化层，Qot 可在氧化层内，Qm 是可移动的离子。'},
      {label:'偏压应力后', note:'在示意的向下电场与足够温度和时间下，正移动离子向 Si 一侧重新分布。此图只隔离演示这项变化；不是说其余电荷在实际应力中都不变。'},
      {label:'界面钝化后', note:'含氢退火可钝化部分硅悬挂键，图中 Qit 减少；不代表固定电荷、体陷阱和移动离子一起消失。这里不叠加上一帧偏压。'},
    ],
    question:'比较「位置总览」和「界面钝化后」：哪一类标记变少？剩下的 Qf 在界面上还是界面旁？',
    answer:'界面上的 Qit 减少；Qf 仍在贴近界面的 SiO₂ 一侧，不在几何界面线上。',
    source:'https://alan.ece.gatech.edu/ECE4813/Lectures/Lecture7MOSCharges.pdf#page=20',
  },
  'ch07-s2': {
    title: '7.2 扩散通量：看局部斜率，不只看浓度',
    stages: [
      {label:'A 较陡', note:'同一标记深度 x₀、相同扩散系数 D。A、B 的浓度都随深度降低；A 斜率更陡，净通量更大，两者都流向更深处。'},
      {label:'B 较陡', note:'曲线形状对调，x₀ 处两条曲线的浓度仍相同；现在 B 的局部斜率更陡，B 的净通量更大。'},
      {label:'局部平坦', note:'A 在 x₀ 处局部水平，Fick 模型下净通量为零，不代表原子停止随机运动。B 仍向更深处扩散。'},
    ],
    question:'在三种状态中，标记处哪条曲线对应较大净通量？为什么两条线在 x₀ 处等高仍可以有不同通量？',
    answer:'第一帧 A、第二帧 B、第三帧 B。J＝−D·dC/dx；比较同一个 x₀ 的局部斜率，不看交点浓度。',
    source:'https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/lecture6.pdf',
  },
  'ch08-s3': {
    title:'8.3 掩模边缘：横向展宽不是从掩模直穿',
    stages:[
      {label:'只看直线路径',note:'忽略横向散射时，离子只能由掩模开口入硅；虚线是掩模边缘在硅中的投影。'},
      {label:'加上硅内散射',note:'由开口进入的离子可在硅内方向偏转，部分落在边缘投影左侧。点只表示示意停留位置，与实测剂量无关。'},
    ],
    question:'在「加上硅内散射」帧，落到虚线左侧的粒子先从顶面哪里进入？', answer:'先穿过右侧开口，进入硅后再散射到投影左侧；不能由掩模下有掺杂推断离子从上方直穿了掩模。',
    source:'https://ocw.mit.edu/courses/6-774-physics-of-microfabrication-front-end-processing-fall-2004/resources/mit6_774f04_lec12_mp4/',
  },
  'ch08-s4': {
    title:'8.4 阻止机制：能量交给原子核还是电子？',
    stages:[
      {label:'核阻止占比较高',note:'一段示意路径中，更多损失交给原子核的反冲。只有达到位移条件的碰撞才会造成晶格位移。'},
      {label:'电子阻止占比较高',note:'另一段示意路径中，更多损失用于电子激发或电离。哪项更占优取决于离子、能量和材料，不画普适交点。'},
    ],
    question:'切换前后，哪一种能量去向从较长变成较短？横条能否直接当作位移缺陷密度？', answer:'核阻止由较长变短。横条示意该段能量去向的相对占比，不直接给出位移缺陷数。',
    source:'https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/lecture6.pdf#page=7',
  },
  'ch09-s6': {
    title:'9.6 CMP：线内凹陷和阵列侵蚀怎么区分？',
    stages:[
      {label:'理想抛平', note:'场区和阵列保持同一标高，铜线顶面与线旁介质齐平。虚线是场区参照。'},
      {label:'线内凹陷', note:'线中间低于线边与紧邻介质，但这里的阵列介质没有整体下降。'},
      {label:'阵列侵蚀', note:'阵列区介质也低于外侧场区。实际图形可以同时出现铜线凹陷；本帧把两种现象分开演示。'},
    ],
    question:'对比第二和第三帧：量哪一处高度差，才能区分线内凹陷与阵列侵蚀？', answer:'线内凹陷看铜线中央相对线边或紧邻介质；阵列侵蚀看阵列介质相对外侧场区基准。',
    source:'https://www.cnfusers.cornell.edu/sites/default/files/Equipment-Resources/CMP%20Primer.pdf#page=8',
  },
  'ch10-s5': {
    title:'10.5 PVD 台阶覆盖：顶面厚，不代表侧壁厚',
    stages:[
      {label:'方向集中', note:'同一沟槽、同等顶面厚度的示意对照。较垂直的物质通量容易达到底部，但侧向壁面截获较少。'},
      {label:'方向较分散', note:'更多斜向入射到侧壁上段；在此几何示例中，一部分斜向粒子又被槽口遮挡，底部未必变厚。'},
    ],
    question:'由「方向集中」切到「方向较分散」，在这幅图里侧壁上段和底部的覆盖分别怎样变？', answer:'侧壁上段增厚，槽底反而变薄，顶面参考厚度相同。比较时要写测点和厚度相对顶面的比值，不可把这组趋势外推到所有 PVD。',
    source:'https://iopscience.iop.org/article/10.1088/0022-3727/48/33/335303',
  },
  'ch11-s5': {
    title:'11.5 铜电镀超填：从槽底上升，到满槽凸起',
    stages:[
      {label:'开始：底与口', note:'槽壁原则上已有导电种子层。添加剂作用和表面覆盖是工艺语境；图简化表示场区较慢、槽底较快。'},
      {label:'底部向上', note:'底部铜前沿上升，侧壁口仍开着。适当的电镀化学及工艺窗口可使底部生长快过上部封口。'},
      {label:'满槽后局部凸起', note:'示意中凹槽填满后局部仍继续快速生长，形成高过场区的凸起；不表示所有镀液都会形成同样凸起。'},
    ],
    question:'看最后一帧，哪一处高度差说明不仅填满了，而且需要考虑去除过镀铜？', answer:'槽上方铜表面高于两侧场区镀铜表面，形成局部凸起；不是只看到槽口闭合。',
    source:'https://www.nist.gov/publications/curvature-enhanced-adsorbate-coverage-mechanism-bottom-superfilling-and-bump-control',
  },
  'ch11-s6': {
    title:'11.6 电迁移：顺着箭头找材料输运方向',
    stages:[
      {label:'通电初期', note:'简化直线、两端阻挡，取电子风为主要驱动力。电子漂移与常规电流反向；初始铜线连续。'},
      {label:'通电一段时间后', note:'示意中铜原子向电子漂移方向净输运，阴极侧缺料形成空洞，阳极侧材料有堆积趋势。实际缺陷位置还受几何、应力和扩散路径影响。'},
    ],
    question:'切到第二帧，空洞在哪个端点附近？如果只顺着常规电流箭头，是否会读反图上的原子输运方向？', answer:'空洞靠左侧阴极；常规电流向左，示意铜净输运随电子向右，因此只看常规电流会读反。',
    source:'https://pubs.aip.org/aip/jap/article/137/7/075106/3336313/Cu-interconnect-lifetime-estimation-in-the',
  },
}
