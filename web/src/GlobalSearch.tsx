import { useEffect, useMemo, useRef, useState } from 'react'
import type { loadCourse } from './course'
import { labels, search, searchIndex, type Kind } from './global-search'
import { useNotes } from './NotesView'
import { recentNoteKeys } from './study-note'
import './global-search.css'

type Props = { course: Awaited<ReturnType<typeof loadCourse>>; navigate: (href: string) => void }
const shortcuts = ['TED', '鸟嘴', 'Via', '式 11.23', 'CMP', 'LDMOS']

export default function GlobalSearch({ course, navigate }: Props) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return <>
    <button className="search-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>🔍 检索 <kbd>Ctrl K</kbd></button>
    {open && <SearchDialog course={course} navigate={navigate} close={() => setOpen(false)} />}
  </>
}

function SearchDialog({ course, navigate, close }: Props & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const notes = useNotes(course.chapters)
  const index = useMemo(() => {
    const recent = [...recentNoteKeys]
    const rank = (n: typeof notes[number]) => recent.indexOf(n.practice ? 'silicon-practice-' + n.chapter.id : 'silicon-note-' + n.id)
    return searchIndex(course, [...notes].sort((a,b) => rank(b) - rank(a)))
  }, [course, notes])
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<Kind>()
  const [active, setActive] = useState(0)
  const results = useMemo(() => query.trim() ? search(index, query, kind)
    : index.filter(i => i.kind === 'note').slice(0, 3), [index, query, kind])
  const selected = results[active] ? active : 0
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
    input.current?.focus()
  }, [])
  useEffect(() => {
    dialog.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
  }, [selected, results])
  function change(value: string, filter?: Kind) {
    setQuery(value)
    setKind(filter)
    setActive(0)
    input.current?.focus()
  }
  function go(href: string) {
    dialog.current?.close()
    navigate(href)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }
  return <dialog ref={dialog} className="global-search" aria-label="全局检索" onClose={close}
    onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
    <div>
      <header>
        <input ref={input} role="combobox" aria-label="全局检索" aria-expanded="true" aria-controls="search-list"
          aria-activedescendant={results.length ? 'hit-' + selected : undefined}
          placeholder="检索小节、式号、术语或笔记" value={query} onChange={e => change(e.target.value, e.target.value.trim() ? kind : undefined)}
          onKeyDown={e => {
            // WebKit can clear isComposing before the IME confirmation keydown.
            if (e.nativeEvent.isComposing || e.keyCode === 229 || !results.length) return
            if (e.key === 'Enter') {
              e.preventDefault()
              go(results[selected].href)
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
            }
          }} />
        <button aria-label="关闭检索" onClick={() => dialog.current?.close()}>✕</button>
      </header>
      {query.trim() ? <div className="search-chips">
        <button aria-pressed={!kind} onClick={() => change(query)}>全部</button>
        {(Object.keys(labels) as Kind[]).map(k => <button key={k} aria-pressed={kind === k}
          onClick={() => change(query, k)}>{labels[k]}</button>)}
      </div> : <>
        <b>高频快捷直达</b>
        <div className="search-chips">{shortcuts.map(s => <button key={s} onClick={() => change(s)}>{s}</button>)}</div>
        {!!results.length && <b>最近笔记</b>}
      </>}
      <div role="listbox" id="search-list" aria-label="检索结果">
        {results.map((item, i) => <button key={i} id={'hit-' + i} role="option" aria-selected={i === selected}
          onClick={() => go(item.href)}>
          <b>{labels[item.kind]}</b><span>{item.title}<small>{item.detail}</small></span>
        </button>)}
      </div>
      {!!query.trim() && !results.length && <p role="status">没有匹配项，请换个关键词或分类。</p>}
    </div>
  </dialog>
}
