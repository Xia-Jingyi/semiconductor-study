import { useState } from 'react'
import type { Chapter } from './course'
import { figureHref } from './review-concepts'
import { lookupTopics } from './book-topics'
import { checks, findEquations } from './equations'
import './field-guide.css'

export default function Atlas({ chapters, sectionId, initialQuery = '', initialMode }: { initialQuery?: string; initialMode?: string | null; chapters: (Chapter | null)[], sectionId?: string }) {
  const [scope, setScope] = useState(sectionId ?? '')
  const [query, setQuery] = useState(initialQuery)
  const [formulaMode, setFormulaMode] = useState(initialMode === 'formula')
  const showFormulas = formulaMode || /^(公式|式|eq\.?|\(|a1\.)/i.test(query.normalize('NFKC').trim())
  const formulas = showFormulas ? findEquations(query, scope) : []
  const lessons = new Map(chapters.flatMap(c => c?.sections ?? []).map(s => [s.id, s.title]))
  const { matches, nearest, page } = lookupTopics(query, scope)
  return <section className="field-guide">
    <h1>原书主题索引</h1>
    <p>按 Plummer 与 Griffin 预出版版正文定位。§ 表示原书节号，课程按学习顺序重组。链接指向相关讲解，部分主题只作概述。</p>
    <div className="index-mode" role="group" aria-label="索引类型">
      {['主题', '公式'].map((label, i) =>
        <button key={label} aria-pressed={showFormulas === Boolean(i)} onClick={() => {
          setFormulaMode(Boolean(i))
          setQuery('')
          if (scope === 'A1') setScope('')
        }}>{label}</button>)}
    </div>
    <div className="guide-filters">
      <input type="search" aria-label={showFormulas ? '搜索原书公式' : '搜索原书主题'} placeholder={showFormulas ? '式号、名称、p.548 或 PDF 560' : '主题、§9.9、式 11.23 或 PDF 455'} value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="限定范围" value={scope} onChange={e => { setScope(e.target.value); if (showFormulas) setFormulaMode(true) }}>
        <option value="">全部章节</option>
        {sectionId && <option value={sectionId}>仅当前小节</option>}
        {showFormulas && <option value="A1">附录 A.1</option>}
        {chapters.map(c => c && <option key={c.id} value={c.number}>{c.number} · {c.title}</option>)}
      </select>
    </div>
    {showFormulas ? <>
      <p role="status">{formulas.length} 个编号式 · 按原书印刷编号定位，相关课程可能只讲结论。原书 p.392 从 8.40 跳至 8.42，p.548–552 从 11.23 跳至 11.27，11.26 印在 p.458。</p>
      {!formulas.length && <button className="quiet" onClick={() => { setScope(''); setQuery(''); setFormulaMode(true) }}>清除筛选</button>}
      <div className="guide-results">
        {formulas.map(([id, start, title, section]) =>
          <div key={id} className="topic-row equation-row">
            <small>式 {id} · p.{start}<br />PDF {start + 12}</small>
            <span><strong>{title}</strong>{checks[id] && <span className="equation-note">{checks[id]}</span>}</span>
            <div>{section ? <a href={figureHref(section)}>相关课程 {Number(section.slice(2,4))}.{section.split('-s')[1]} →</a> : '附录 A.1'}</div>
          </div>)}
      </div>
    </> : <>
    <p role="status">{matches.length} 个主题 · 书页加 12 即 PDF 页码
      {nearest && matches.length > 0 && <span> · p.{page} 无条目起始，列出此前最近的起点，供翻书定位。</span>}</p>
    {!matches.length && <button className="quiet" onClick={() => { setScope(''); setQuery('') }}>清除筛选</button>}
    <div className="guide-results">
      {matches.map(([book, page, name, ids]) =>
        <div key={book} className="topic-row">
          <small>§{book} · p.{page}</small><strong>{name}</strong>
          <div>{ids.filter(id => !scope.startsWith('ch') || scope === id).map(id =>
            lessons.has(id) ? <a key={id} className="guide-row" href={figureHref(id)}>课程 {lessons.get(id)?.split('：')[0]} →</a>
              : <span key={id}>对应章节暂未载入</span>)}</div>
        </div>)}
    </div>
    </>}
  </section>
}
