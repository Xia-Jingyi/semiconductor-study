import { useState } from 'react'
import { conceptFor, figureHref } from './review-concepts'
import { triage, triageModules } from './triage'

export default function TriageGuide({initialQuery = ''}: {initialQuery?: string}) {
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState(initialQuery)
  const term = query.trim().toLowerCase()
  const matches = triage.filter(row => (!category || category === row.module) &&
    [row.title,row.module,row.symptom,row.firstChecks,...row.mechanisms.flatMap(id=>[id,conceptFor(id)?.name])]
      .join(' ').toLowerCase().includes(term))
  return <section className="field-guide triage">
    <a className="back" href="#/bcd">← BCD 工艺整合</a>
    <h1>Inline ↔ WAT 异常排查速查表</h1>
    <p>65 nm BCD / BEOL 教学速查框架 · 先复测，再配对物理截面与电学证据。示例用于提出假设，不能直接用作放行标准。</p>
    <div className="guide-filters">
      <input type="search" aria-label="搜索异常" placeholder="搜 Via、片阻、空洞…" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="工艺模块" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">全部模块</option>
        {triageModules.map(item=><option key={item}>{item}</option>)}
      </select>
    </div>
    <p role="status">{matches.length ? `匹配 ${matches.length} / ${triage.length} 项` : '没有匹配项，请换个关键词或选择全部模块。'}</p>
    <div className="triage-grid">{matches.map(row=><article key={row.title}>
      <small>{row.module}</small>
      <h2>{row.title}</h2>
      <p>{row.symptom}</p>
      <p><strong>先查　</strong>{row.firstChecks}</p>
      <footer>
        {row.mechanisms.map(id=><a key={id} href={figureHref(id)}>{Number(id.slice(2,4))}.{id.split('-s')[1]} {conceptFor(id)?.name}</a>)}
        {row.studioLab && <a href={'#/studio?lab='+row.studioLab}>工艺实验室 ↗</a>}
        {row.caseLink && <a href={row.caseLink}>工程案例 ↗</a>}
      </footer>
    </article>)}</div>
  </section>
}
