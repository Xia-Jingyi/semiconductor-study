import { optionOrder } from './engineering'
import { useEffect, useRef, useState } from 'react'
import { chooseEvidence, type BcdCase } from './bcd-cases'

function formatInternalSource(link: string): string {
  const match = link.match(/^#\/ch(\d+)(?:\?section=ch(\d+)-s(\d+))?$/)
  if (match) {
    const chapter = Number(match[2] ?? match[1])
    return match[3] ? `回看第 ${chapter} 章第 ${Number(match[3])} 节` : `回看第 ${chapter} 章`
  }
  return '回看课程小节'
}

export default function BcdPractice({ item }: { item: BcdCase }) {
  const [choice,setChoice] = useState<number | null>(null)
  const [revealed,setRevealed] = useState(false)
  const result = useRef<HTMLParagraphElement>(null)
  const firstChoice = useRef<HTMLInputElement>(null)
  const selected = chooseEvidence(item,choice)
  useEffect(() => { if (revealed) result.current?.focus() },[revealed])
  return <section className="viz-card bcd-practice" data-no-card-swipe aria-label={'BCD 工艺整合：'+item.title}>
    <p className="eyebrow">BCD 工艺整合 · 虚构教学案例 · 不计分</p>
    <h2>{item.title}</h2>
    <p>{item.lead}</p>
    <fieldset disabled={revealed}>
      <legend>{item.question}</legend>
      <div className="bcd-options">
        {optionOrder('choice:' + item.id, item.options).map((index,position)=><label key={index}>
          <input ref={position===0?firstChoice:undefined} type="radio" name={item.id} checked={choice===index} onChange={()=>setChoice(index)}/>
          <span>{item.options[index].label}</span>
        </label>)}
      </div>
    </fieldset>
    {!revealed && <button type="button" className="primary" disabled={!selected} onClick={()=>setRevealed(true)}>查看合成证据和拆因</button>}
    {revealed && selected && <>
      <p ref={result} tabIndex={-1} role="status" className="bcd-feedback"><strong>{selected.supported?'这个方向能区分候选原因。':'这个方向的证据还不够。'}</strong> {selected.feedback}</p>
      <div className="bcd-observations table-scroll" role="region" aria-label="合成观测表（可横向滚动）" tabIndex={0}>
        <table>
          <caption>合成观测：仅用于练习，不是量产数据或规格</caption>
          <thead><tr>{item.measures.map(m=><th key={m} scope="col">{m}</th>)}</tr></thead>
          <tbody>{item.observations.map(([row,...values])=><tr key={row}><th scope="row">{row}</th>
            {values.map((value,index)=><td key={index}>{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <p className="muted">{item.observationNote}</p>
      <dl className="bcd-plan">
        <dt>从图表怎么推</dt><dd>{item.interpretation}</dd>
        <dt>对照与受控变量</dt><dd>{item.split}</dd>
        <dt>抽样与位点配对</dt><dd>{item.sampling}</dd>
        <dt>教学通过条件</dt><dd>{item.acceptance}</dd>
        <dt>证据边界</dt><dd>{item.limitation}</dd>
      </dl>
      <p>原理参考：{(() => {
        let externalIndex = 0
        return item.sources.map(link => {
          if (link.startsWith('#/')) {
            return <a key={link} href={link}>{formatInternalSource(link)} </a>
          }
          externalIndex += 1
          return <a key={link} href={link} target="_blank" rel="noreferrer">{'研究 ' + externalIndex} </a>
        })
      })()}（不是合成数字的来源）</p>
      <button type="button" className="quiet" onClick={()=>{setChoice(null);setRevealed(false);requestAnimationFrame(()=>firstChoice.current?.focus())}}>重新判断</button>
    </>}
  </section>
}
