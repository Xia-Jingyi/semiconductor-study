import { useEffect, useMemo, useState } from 'react'
import type { Chapter } from './course'
import { chapterHeading, collectNotes, notesMarkdown, type Note } from './notes'

type Chapters = { chapters: (Chapter | null)[] }

export function useNotes(chapters: Chapters['chapters']) {
  const [version, refresh] = useState(0)
  useEffect(() => {
    const sync = () => refresh(n => n + 1)
    function storage(e: StorageEvent) {
      if (e.key === null || /^silicon-(note|practice)-/.test(e.key)) sync()
    }
    window.addEventListener('storage', storage)
    window.addEventListener('study-note-change', sync)
    return () => {
      window.removeEventListener('storage', storage)
      window.removeEventListener('study-note-change', sync)
    }
  }, [])
  return useMemo(() => collectNotes(chapters, key => localStorage.getItem(key)), [chapters, version])
}

export function NotesLink({ chapters }: Chapters) {
  const notes = useNotes(chapters)
  return <a className="back" href="#/notes">笔记 · {notes.length}</a>
}

export function NoteDot({ marked }: { marked: boolean }) {
  return marked ? <span className="note-dot" role="img" title="已记笔记" aria-label="已记笔记">●</span> : null
}

function download(notes: Note[]) {
  const date = new Date().toLocaleDateString('sv-SE')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([notesMarkdown(notes, date)], { type: 'text/markdown;charset=utf-8' }))
  link.download = '硅工艺课笔记-' + date + '.md'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function NotesView({ chapters, initialQuery = '' }: Chapters & { initialQuery?: string }) {
  const notes = useNotes(chapters)
  const [query, setQuery] = useState(initialQuery)
  const [id, setId] = useState('')
  const matches = notes.filter(n => (!id || n.chapter.id === id) &&
    [n.text, n.title, n.chapter.title].some(s => s.toLowerCase().includes(query.trim().toLowerCase())))
  const groups = [...new Set(notes.map(n => n.chapter))]
  return <section className="utility notes-page">
    <div className="reading-top-bar">
      <h1>学习笔记</h1>
      <button className="quiet" disabled={!notes.length} onClick={() => download(notes)}>导出 Markdown（.md）</button>
    </div>
    <div className="reading-top-bar">
      <input type="search" aria-label="搜索笔记" placeholder="搜索标题或正文" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="筛选章节" value={id} onChange={e => setId(e.target.value)}>
        <option value="">全部章节</option>
        {groups.map(c => <option key={c.id} value={c.id}>{chapterHeading(c)}</option>)}
      </select>
    </div>
    <p className="muted" role="status">{notes.length ? `显示 ${matches.length} / ${notes.length} 条 · 导出包含全部笔记` : '暂无笔记。阅读时打开「笔记」或在章末工程应用练习中记录。'}</p>
    {groups.map(c => {
      const items = matches.filter(n => n.chapter === c)
      return items.length > 0 && <section key={c.id}>
        <h2>{chapterHeading(c)}</h2>
        {items.map(n => <a className="panel" key={n.id + n.practice} href={`#/${c.id}?section=${n.id}`}>
          <strong>{n.title} ↗</strong>
          <p>{n.text}</p>
        </a>)}
      </section>
    })}
  </section>
}
