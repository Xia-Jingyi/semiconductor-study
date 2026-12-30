import { useState } from 'react'
import { readLocal, withStudyStorage, storageError, type loadCourse } from './course'

const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '')
function fuzzyMatch(text: string, query: string) {
  let offset = 0
  for (const char of query) {
    offset = text.indexOf(char, offset) + 1
    if (offset === 0) return false
  }
  return true
}

export function useGlossary() {
  const [query, setQuery] = useState('')
  const [glossaryMode, setGlossaryMode] = useState<'flash' | 'list'>('flash')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<Record<string, true>>(() => readLocal('mastered-terms', {}))
  return { query, setQuery, glossaryMode, setGlossaryMode, flashIdx, setFlashIdx, flipped, setFlipped, mastered, setMastered }
}

export default function GlossaryView({ course, state, setStorageWarning }: {
  course: Awaited<ReturnType<typeof loadCourse>>
  state: ReturnType<typeof useGlossary>
  setStorageWarning: (message: string) => void
}) {
  const { query, setQuery, glossaryMode, setGlossaryMode, flashIdx, setFlashIdx, flipped, setFlipped, mastered, setMastered } = state
  const terms = course?.terms.filter(t => {
    const q = normalize(query)
    return !q || fuzzyMatch(normalize(t.term), q) || fuzzyMatch(normalize(t.en), q)
  }) ?? []
  return (
    <section className="utility">
      <div className="reading-top-bar">
        <h1>术语闪卡与词典</h1>
        <div className="mode-switch" role="tablist">
          <button type="button" className={glossaryMode === 'flash' ? 'active' : ''} onClick={() => setGlossaryMode('flash')}>🃏 翻卡记忆</button>
          <button type="button" className={glossaryMode === 'list' ? 'active' : ''} onClick={() => setGlossaryMode('list')}>📖 词典列表</button>
        </div>
      </div>
      <label className="search"><input type="search" value={query} onChange={e => { setQuery(e.target.value); setFlashIdx(0); setFlipped(false) }} placeholder="搜索中文或英文术语" /></label>
      <p className="muted">{terms.length ? `匹配 ${terms.length} 个术语 · 已掌握 ${Object.keys(mastered).length} / ${course.terms.length}` : '没有匹配的术语'}</p>
      {glossaryMode === 'flash' && terms.length > 0 ? (() => {
        const safeIdx = flashIdx % terms.length
        const item = terms[safeIdx]
        const isMastered = !!mastered[item.term]
        return <div className="flash-wrap">
          <button type="button" className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(f => !f)}>
            <span className="flash-meta">{safeIdx + 1} / {terms.length} {isMastered ? '· ✓ 已掌握' : '· 点卡片翻面'}</span>
            {!flipped ? <div className="flash-face"><strong className="flash-term">{item.term}</strong><span className="muted">点击查看英文与大白话释义 ↻</span></div>
              : <div className="flash-face"><strong className="flash-term">{item.term}</strong><span className="flash-en">{item.en}</span><p className="flash-brief">{item.brief}</p></div>}
          </button>
          <div className="flash-actions">
            <button type="button" className="quiet" onClick={() => { setFlipped(false); setFlashIdx((safeIdx - 1 + terms.length) % terms.length) }}>← 上一张</button>
            <button type="button" className={isMastered ? 'quiet' : 'primary'} onClick={() => {
              void withStudyStorage(() => {
                const next = readLocal<Record<string, true>>('mastered-terms', {})
                if (next[item.term]) delete next[item.term]
                else next[item.term] = true
                localStorage.setItem('silicon-mastered-terms', JSON.stringify(next))
                setMastered(next)
              }).catch(error => setStorageWarning(storageError(error)))
              setFlipped(false); setFlashIdx((safeIdx + 1) % terms.length)
            }}>{isMastered ? '取消掌握' : '✓ 记住了，下一张'}</button>
            <button type="button" className="quiet" onClick={() => { setFlipped(false); setFlashIdx((safeIdx + 1) % terms.length) }}>下一张 →</button>
          </div>
        </div>
      })() : <dl className="terms">{terms.map(t => <div className="panel" key={t.term}><dt>{t.term} <span>{t.en}</span></dt><dd>{t.brief}</dd></div>)}</dl>}
    </section>
  )
}
