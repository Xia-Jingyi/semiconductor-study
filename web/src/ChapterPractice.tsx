import { useState } from 'react'
import { checkNumber, drills } from './number-practice'
import BcdPractice from './BcdPractice'
import { bcdCases } from './bcd-cases'
import { useStudyNote } from './study-note'

const practice: Record<string, { title: string; situation: string; question: string; checks: string[] }> = {
  ch01: { title: '制程微缩的收益去了哪里？', situation: '两个逻辑节点的单位面积晶体管数量相差很大，但新节点在相同频率下的单核功耗改善有限。', question: '怎样区分密度增益和电压缩放带来的功耗增益？', checks: ['分别比较单位面积密度、工作电压、频率和活动因子。', '动态功耗可用 αCV²f 分解。再单独比较漏电和静态功耗。'] },
  ch02: { title: '改变 STI 后，哪些后续步骤会受影响？', situation: '两批 BCD 教学晶圆只有 STI CMP 条件不同，其中一批边缘区域的器件隔离漏电较高。', question: '写出两条假设，并指出怎样区分 CMP 地形问题与沟槽填充问题。', checks: ['先按空间位置对齐漏电、CMP 后台阶高度与缺陷图。', '同一位置做截面，分别看氧化物凹陷和沟槽内部空洞。用 CMP 条件的独立 Split 验证相关性。'] },
  ch03: { title: '氧含量变了，先比较什么？', situation: '两批 CZ 晶圆在相同后续热处理后表现出不同的体内缺陷密度。', question: '怎样把来料氧含量、热处理和表面缺陷区分开？', checks: ['比较来料间隙氧与热处理前后的氧沉淀或体缺陷数据。', '分别测体内与近表面的缺陷，记录热历史，避免仅根据总氧浓度归因。'] },
  ch04: { title: '颗粒数相同，良率会一样吗？', situation: '两个产品跑在同一生产线上，颗粒密度相近，但大芯片功能良率较低。', question: '你会怎样检验有效关键面积是否更大？', checks: ['按粒径、关键层、图形敏感性和有效面积展开。', '结合缺陷地图及电测失效位置，区别随机颗粒与系统性参数漂移。'] },
  ch05: { title: '先查失焦，还是直接加剂量？', situation: '显影后，晶圆边缘的线条比中心更容易模糊。平均剂量设定与上一批相同。', question: '说明如何用焦距–曝光矩阵和晶圆面形检查这个现象。', checks: ['用 FEM 测不同焦距与剂量组合下的 CD 和缺陷。', '将边缘缺陷位置与调平残差、面形叠图，找到可以验证的失焦证据。'] },
  ch06: { title: '氧化层偏厚，是初始条件还是生长速率？', situation: '同一炉次两种晶向硅片的氧化层厚度不同，且短时与长时实验的差距变化不同。', question: '怎样用最少的对照试片检验界面反应与扩散阶段的影响？', checks: ['控制氧化环境与温度，记录初始氧化层，并选多个时间点量膜厚。', '看不同时间区段的数据趋势，再判断界面反应控制与扩散控制的适用区间。'] },
  ch07: { title: '什么时候要怀疑扩散模型？', situation: '同一掺杂种类经过高温处理后，SIMS 的高浓度区与尾部不能同时用一条恒定扩散系数曲线拟合。', question: '应核对哪些条件，再考虑浓度相关的扩散系数？', checks: ['核对初始掺杂分布、实测热历史、表面边界条件和 SIMS 深度标定。', '观察偏差与浓度、界面位置是否一致，并用另一组温度或时间检验解释。'] },
  ch08: { title: '推断注入深尾来自哪里', situation: '注入后 SIMS 的峰值位置接近目标，尾部却比预计更深。', question: '怎样用一个小型 Split 检查晶向沟道效应？', checks: ['保持能量和剂量一致，选择受控的 Tilt 或 Twist 条件做对照。', '比较相同退火条件下的 SIMS 尾部。要判断电激活还需看独立的电学量测。'] },
  ch09: { title: '给刻蚀异常设计验证窗口', situation: '密集区有残膜，开阔区停层已被明显消耗。你只能增加一轮测试。', question: '拆出对照、变量、取样位置和通过条件。', checks: ['用基线和两档时间，保持其余条件相同。密集区和开阔区都采同一位置的数据。', '同时用清膜、余厚和关键 CD 判定。若无共同窗口，再用独立 Split 检查选择比或图形负载效应。'] },
  ch10: { title: '薄膜覆盖差，先看哪个位置？', situation: '顶面膜厚达标，但高深宽比孔的孔底电学接触不稳定。', question: '你会在哪里量膜厚，怎样区分输运受限与成核问题？', checks: ['分别量孔顶、侧壁与孔底，再对比不同深宽比结构。', '用沉积剂量或循环数的对照和截面确认连续性。必要时单独检查基底表面条件。'] },
  ch11: { title: '拆开互连电阻的贡献', situation: '新一批铜互连的线电阻变化不明显，但串联通孔链电阻上升。', question: '你会选哪两种结构和哪种截面位置来缩小排查范围？', checks: ['用独立线宽结构、Kelvin 通孔结构或不同通孔数的链分离线与孔贡献。', '在异常通孔处检查填充、接触界面和实际形貌，并与正常位置对照。'] },
}

export default function ChapterPractice({ chapterId }: { chapterId: string }) {
  return <ChapterPracticeContent key={chapterId} chapterId={chapterId} />
}

function ChapterPracticeContent({ chapterId }: { chapterId: string }) {
  const { text, save, error } = useStudyNote('silicon-practice-' + chapterId, true)
  const activity = practice[chapterId]
  if (!activity) return null
  const bcd = bcdCases[chapterId]
  return <div id={chapterId+'-practice'}>
    <NumberPractice key={chapterId} chapterId={chapterId} />
    {bcd && <BcdPractice key={bcd.id} item={bcd}/>}
    <section className="viz-card chapter-practice" aria-label="工程应用练习">
    <h2>{activity.title}</h2>
    <p>{activity.situation}</p>
    <label>
      <strong>{activity.question}</strong>
      <textarea rows={4} value={text} onChange={event => save(event.target.value)} placeholder="写下你的判断和需要补测的数据" />
    </label>
    {error && <p role="status">{error}</p>}
    <details className="deep">
      <summary>对照参考分析</summary>
      <ul>{activity.checks.map(check => <li key={check}>{check}</li>)}</ul>
    </details>
    </section>
  </div>
}

function NumberPractice({ chapterId }: { chapterId: string }) {
  const [value, setValue] = useState('')
  const [checked, setChecked] = useState(false)
  const [topic, prompt, unit, target, hint, explanation] = drills[chapterId]
  const result = checked ? checkNumber(value, target) : null
  return <section className="viz-card chapter-practice number-practice" aria-label="章末复算">
    <small>课程原创练习 · 相对误差允许 1% · 不计入自测得分</small>
    <h2>{topic}</h2>
    <p>{prompt}</p>
    <form onSubmit={e => { e.preventDefault(); setChecked(true) }}>
      <input aria-label={'答案，单位为' + unit} inputMode="decimal" placeholder="只填数值" value={value}
        onChange={e => { setValue(e.target.value); setChecked(false) }} />
      <span>{unit}</span>
      <button className="quiet" type="submit">核对数值</button>
    </form>
    <div role="status">{result === 'correct' ? '计算正确。' + explanation
      : result === 'invalid' ? '请用十进制填写数值，单位已标在右侧。'
      : result === 'retry' ? '再算一次。' + hint : ''}</div>
    {result !== 'correct' && <details className="deep"><summary>查看推导</summary><p>{explanation}</p></details>}
  </section>
}
