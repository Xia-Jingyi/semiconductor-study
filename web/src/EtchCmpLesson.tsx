import { useEffect, useRef, useState } from 'react'

type Mode = 'etch' | 'cmp'
const materials = { dielectric: '#7faec8', resist: '#9f86c1', copper: '#d79360', stop: '#e3c978', background: '#182332' }

function drawEtch(ctx: CanvasRenderingContext2D, time: number) {
  const depth = Math.min(40, time * .4)
  const bottom = 65 + 40
  const stopLoss = Math.max(0, time - 100) * .14
  for (const [x, isotropic] of [[16, true], [192, false]] as const) {
    const center = x + 76
    const undercut = isotropic ? time * .4 : 0
    ctx.fillStyle = materials.dielectric
    ctx.fillRect(x, 65, 152, 40)
    ctx.fillStyle = materials.stop
    ctx.fillRect(x, bottom, 152, 26)
    ctx.fillStyle = materials.background
    ctx.beginPath()
    const halfOpening = 14
    const bottomHalfWidth = halfOpening + (isotropic ? Math.sqrt(Math.max(0, undercut ** 2 - depth ** 2)) : 0)
    ctx.moveTo(center - halfOpening - undercut, 65)
    ctx.quadraticCurveTo(center - halfOpening - undercut, 65 + depth * .75, center - bottomHalfWidth, 65 + depth)
    if (isotropic && stopLoss > 0) {
      ctx.bezierCurveTo(center - bottomHalfWidth, bottom + stopLoss * 1.35,
        center + bottomHalfWidth, bottom + stopLoss * 1.35, center + bottomHalfWidth, bottom)
    } else {
      ctx.lineTo(center + bottomHalfWidth, 65 + depth)
    }
    ctx.quadraticCurveTo(center + halfOpening + undercut, 65 + depth * .75, center + halfOpening + undercut, 65)
    ctx.fill()
    if (!isotropic) ctx.fillRect(center - halfOpening, bottom, halfOpening * 2, stopLoss)
    ctx.fillStyle = materials.resist
    ctx.fillRect(x, 54, 62, 11)
    ctx.fillRect(center + halfOpening, 54, 62, 11)
    ctx.fillStyle = '#fff'
    ctx.fillText(isotropic ? '各向同性' : '各向异性', center, 33)
  }
}

function drawCmp(ctx: CanvasRenderingContext2D, time: number) {
  const excess = Math.max(0, 100 - time) * .3
  const over = Math.max(0, time - 100)
  ctx.fillStyle = materials.dielectric
  ctx.fillRect(18, 88, 324, 58)
  ctx.fillStyle = materials.background
  ctx.fillRect(195, 88, 128, over * .32)
  ctx.fillRect(47, 88, 106, 47)
  ctx.fillStyle = materials.copper
  if (excess) ctx.fillRect(18, 88 - excess, 324, excess)
  ctx.beginPath()
  ctx.moveTo(47, 88)
  ctx.quadraticCurveTo(100, 88 + over * .52, 153, 88)
  ctx.lineTo(153, 135)
  ctx.lineTo(47, 135)
  ctx.fill()
  for (const x of [199, 226, 253, 280, 307]) ctx.fillRect(x, 88 + over * .32, 13, 47 - over * .32)
  ctx.fillStyle = '#fff'
  ctx.fillText('宽铜线', 100, 34)
  ctx.fillText('密集线区', 258, 34)
}

const etchChoices = [
  ['调长所有区域的过刻蚀时间', '先检查不同图形密度的清膜时间和停层损耗。全片延长时间可能让开阔区的损耗加重。'],
  ['比较密集区与开阔区的刻蚀速率和停层余厚', '先用相同位置的截面或膜厚数据比较清膜时间和停层余厚。再用分区图形做时间 Split，找能清膜且保住停层的窗口。'],
  ['优先调整套刻补偿', '先查与残膜直接相关的刻蚀数据。套刻量测用于判断层间对准偏差。'],
]
const cmpChoices = [
  ['只有宽铜线存在 Dishing', '宽铜线中央的下凹确实是 Dishing，还要比较密集区与参考介质的高度。'],
  ['宽线有 Dishing，密集区有 Erosion，分别与邻近参照面比较', '先用截面或轮廓量测分别确认宽铜线凹陷、密集区介质损失，再结合图形密度和抛光记录排查。'],
  ['只凭铜线电阻判断二者', '电阻能反映导线截面变化，但无法直接量出密集区的介质损失。'],
]

export default function EtchCmpLesson() {
  const [mode, setMode] = useState<Mode>('etch')
  const [etch, setEtch] = useState(75)
  const [cmp, setCmp] = useState(75)
  const [answers, setAnswers] = useState<Partial<Record<Mode, number>>>({})
  const answer = answers[mode]
  const choices = mode === 'etch' ? etchChoices : cmpChoices
  const canvas = useRef<HTMLCanvasElement>(null)
  const time = mode === 'etch' ? etch : cmp

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.fillStyle = materials.background
    ctx.fillRect(0, 0, 360, 166)
    ctx.textAlign = 'center'
    ctx.font = '600 14px system-ui'
    if (mode === 'etch') drawEtch(ctx, time)
    else drawCmp(ctx, time)
  }, [mode, time])

  const state = mode === 'etch'
    ? time < 100 ? '目标膜仍有残留。观察掩模下方的横向钻蚀。' : time === 100 ? '开口刚到达停层。对比两侧的开口轮廓。' : '目标膜已经清除，继续刻蚀会消耗停层。'
    : time < 100 ? '铜过镀层仍覆盖在介质上。' : time === 100 ? '过镀层刚清除。' : '左侧宽铜线中央下凹是 Dishing，右侧密集区整体高度降低是 Erosion。'

  return <section className="viz-card litho-figure" aria-label="刻蚀与 CMP 实验">
    <h2>从光刻开口到平坦表面</h2>
    <div className="viz-toggle-row" role="group" aria-label="选工艺">
      <button className={`pill ${mode === 'etch' ? 'on' : ''}`} aria-pressed={mode === 'etch'} onClick={() => setMode('etch')}>刻蚀截面</button>
      <button className={`pill ${mode === 'cmp' ? 'on' : ''}`} aria-pressed={mode === 'cmp'} onClick={() => setMode('cmp')}>CMP 截面</button>
    </div>
    <canvas ref={canvas} width={720} height={332} role="img" aria-label={state} />
    <div className="process-legend" aria-label="材料图例">
      {(mode === 'etch' ? [[materials.resist, '掩模'], [materials.dielectric, '目标膜'], [materials.stop, '停层']]
        : [[materials.copper, '铜'], [materials.dielectric, '介质']]).map(([color, label]) =>
          <span key={label}><i style={{ background: color }} aria-hidden="true" />{label}</span>)}
    </div>
    <label className="litho-range">
      <span>{mode === 'etch' ? '刻蚀时间' : '抛光时间'} <strong>{time}%</strong></span>
      <input type="range" min="50" max="150" step="5" value={time}
        onChange={e => (mode === 'etch' ? setEtch : setCmp)(Number(e.target.value))} />
    </label>
    <p className="viz-caption" aria-live="polite">{state}</p>
    <p className="muted">100% 代表示意清除终点。{mode === 'etch' ? '此处假设掩模厚度恒定。' : '此处省略铜阻挡层。'}图形和时间仅用于比较趋势。</p>
    {mode === 'etch' && <div className="table-scroll">
      <table className="process-case-table">
        <caption>BCD 隔离沟槽教学案例，数据为虚构示例</caption>
        <thead><tr><th scope="col">图形区域</th><th scope="col">沟槽底部</th><th scope="col">停层剩余厚度</th></tr></thead>
        <tbody>
          <tr><th scope="row">密集区</th><td>残膜 8 nm</td><td>约 24 nm</td></tr>
          <tr><th scope="row">开阔区</th><td>已清膜</td><td>约 12 nm</td></tr>
        </tbody>
      </table>
    </div>}
    <fieldset className="quiz-card">
      <legend>{mode === 'etch' ? '换到密集图形案例。密集沟槽底部有残膜，开阔区停层已经变薄。你先查什么？' :
        '过抛后，宽铜线中央凹陷，密集区介质也降低。你怎样区分这两种变化？'}</legend>
      <div className="process-choices">{choices.map(([label], index) =>
        <label key={label}><input type="radio" name={mode + '-case'} checked={answer === index}
          onChange={() => setAnswers(previous => ({ ...previous, [mode]: index }))} />{label}</label>
      )}</div>
    </fieldset>
    {answer !== undefined && <p role="status" className="viz-caption">
      <strong>{answer === 1 ? '建议的检查顺序。' : '再考虑一下。'}</strong>{choices[answer][1]}
    </p>}
    {mode === 'etch' && answer === 1 && <details className="deep">
      <summary>展开 Split Lot 验证思路</summary>
      <p>以当前时间为对照，增加两档小幅刻蚀时间。其余参数保持一致。每档都在相同晶圆位置取密集区和开阔区数据，比较密集区残膜、开阔区停层余厚和沟槽 CD。用产品规格确认是否存在共同窗口。若密集区刚清膜时开阔区已越界，下一轮再把选择比或图形负载效应作为单独的验证因子。</p>
    </details>}
  </section>
}
