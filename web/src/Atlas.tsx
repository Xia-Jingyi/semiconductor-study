import { useState } from 'react'
import type { Chapter } from './course'
import { figureHref } from './review-concepts'
import { topics } from './book-topics'
import './field-guide.css'

export default function Atlas({ chapters, sectionId }: { chapters: (Chapter | null)[], sectionId?: string }) {
  const [scope, setScope] = useState(sectionId ?? '')
  const [query, setQuery] = useState('')
  const lessons = new Map(chapters.flatMap(c => c?.sections ?? []).map(s => [s.id, s.title]))
  const term = query.trim().normalize('NFKC').toLowerCase().replace(/^§/, '')
  const matches = topics.filter(([book, page, name, ids]) => {
    if (scope && !ids.includes(scope) && book.split('.')[0] !== scope) return false
    if (!term) return true
    if (/^\d+$/.test(term)) return Number(term) === page
    if (/^[\d.]+$/.test(term)) return book === term || book.startsWith(term + '.')
    return name.normalize('NFKC').toLowerCase().includes(term)
  })
  return <section className="field-guide">
    <h1>原书主题索引</h1>
    <p>按 Plummer 与 Griffin 预出版版正文定位。§ 表示原书节号，课程按学习顺序重组。链接指向相关讲解，部分主题只作概述。</p>
    <div className="guide-filters">
      <input type="search" aria-label="搜索原书主题" placeholder="输入主题、原书节号或起始书页" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="限定范围" value={scope} onChange={e => setScope(e.target.value)}>
        <option value="">全部章节</option>
        {sectionId && <option value={sectionId}>仅当前小节</option>}
        {chapters.map(c => c && <option key={c.id} value={c.number}>{c.number} · {c.title}</option>)}
      </select>
    </div>
    <p role="status">{matches.length} 个主题 · 书页加 12 即 PDF 页码</p>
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
  </section>
}
