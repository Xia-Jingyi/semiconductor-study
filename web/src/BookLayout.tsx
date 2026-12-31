import { NoteDot } from './NotesView'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Chapter, Section } from './course'
import { buildStudyPrompt } from './figure-study'
import { citesPage } from './book-pages'
import { prompts } from './reading-prompts'
import { useStudyNote } from './study-note'
import './textbook.css'

function Notes({ id }: { id: string }) {
  const { text, save, error } = useStudyNote('silicon-note-' + id)
  return <>
    <textarea aria-label="阅读笔记" placeholder="记下疑问、参数或判断依据…" rows={5} value={text}
      onChange={event => save(event.target.value)} />
    <p role="status">{error || '笔记已保存在当前浏览器'}</p>
  </>
}

export default function BookLayout({ chapter, marked, active, jump, review, study, children }: {
  marked: Set<string>
  chapter: Chapter
  active: string
  jump: (id: string) => void
  review: () => void
  study?: (section: Section) => void
  children: ReactNode
}) {
  const [excerpt,setExcerpt]=useState<{text:string;sectionId:string}>()
  useEffect(()=>{
    function selection(){
      const selected=window.getSelection()
      const node=selected?.anchorNode
      const element=node instanceof Element?node:node?.parentElement
      const sectionId=element?.closest('.book-body [id^="ch"]')?.id
      const text=selected?.toString().trim().slice(0,300)
      setExcerpt(text&&sectionId?{text,sectionId}:undefined)
    }
    document.addEventListener('selectionchange',selection)
    return ()=>document.removeEventListener('selectionchange',selection)
  },[])
  const dialog = useRef<HTMLDialogElement>(null)
  const [panel, setPanel] = useState<'index' | 'notes' | 'ask' | null>(null)
  const section = chapter.sections.find(s => s.id === active)
  const practice = chapter.id + '-practice'
  const next = active === practice ? null : chapter.sections[chapter.sections.findIndex(s => s.id === active) + 1]
  function go(id: string) {
    dialog.current?.close()
    jump(id)
  }
  function open(which: 'index' | 'notes' | 'ask') {
    setPanel(which)
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  function ask() {
    if (!section) return
    if (!study) return open('ask')
    dialog.current?.close()
    study(section)
  }
  const [page, setPage] = useState('')
  const matches = chapter.sections.filter(s => citesPage(s.deepDive?.bookRef ?? '', Number(page)))
  const index = <>
    <h2>第 {chapter.number} 章目录</h2>
    <details className="page-search">
      <summary>按原书页码查找</summary>
      <label>本章书页 {chapter.bookPages}
        <input type="text" inputMode="numeric" maxLength={3} placeholder="输入印刷页码" value={page}
          onChange={e => setPage(e.target.value.replace(/\D/g, ''))} />
      </label>
      {page && <div role="status">
        {matches.length ? <>对应 PDF 第 {Number(page) + 12} 页
          {matches.map(s => <button key={s.id} onClick={() => go(s.id)}>{s.title}</button>)}
        </> : '本章没有引用此页的小节'}
      </div>}
    </details>
    {[{ id: '', title: '本章概览' }, ...chapter.sections, { id: practice, title: '工程练习与自测' }].map(s =>
      <button key={s.id} aria-current={active === s.id ? 'step' : undefined} onClick={() => go(s.id)}>{s.title.split('：')[0]}<NoteDot marked={marked.has(s.id || chapter.id)} /></button>)}
  </>
  const tools = <>
    <h3>{section?.title.split('：')[0] ?? (active === practice ? '工程练习' : '本章概览')}</h3>
    {section && <p>{prompts[section.id]}</p>}
    <Notes key={active || chapter.id} id={active || chapter.id} />
    {section && <button onClick={ask}>{study ? "就本节提问" : "生成 AI 提问词"}</button>}
    <button onClick={() => { dialog.current?.close(); review() }}>快速复习</button>
    {active !== practice && <button onClick={() => go(next?.id ?? practice)}>{next ? '下一节' : '工程练习'} →</button>}
  </>
  return <>
    <div className="book-grid">
      <nav className="book-index" aria-label="本章目录">{index}</nav>
      <div className="book-body">{children}</div>
      {excerpt && <button className="ask-selection quiet" onMouseDown={e=>e.preventDefault()} onClick={()=>{
        try {sessionStorage.setItem('silicon-tutor-selection',JSON.stringify(excerpt))} catch {return}
        location.hash='#/tutor'
      }}>向导师提问选中文本</button>}
      <aside className="book-tools" key={panel ?? 'closed'}>{tools}</aside>
    </div>
    <nav className="book-bar" aria-label="阅读工具">
      <button onClick={() => open('index')}>目录{section && ' · ' + section.id.replace(/^ch0?(\d+)-s/, '$1.')}</button>
      <button onClick={() => open('notes')}>笔记</button>
      {section && <button onClick={ask}>提问</button>}
      <button onClick={e => {
        const options: ScrollToOptions = { top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }
        e.currentTarget.closest('.app-viewport')?.scrollTo(options)
        window.scrollTo(options)
      }}>回顶 ↑</button>
      {active === practice ? <button onClick={review}>快速复习</button> :
        <button onClick={() => go(next?.id ?? practice)}>{next ? '下一节' : '练习'} →</button>}
    </nav>
    <dialog ref={dialog} className="book-sheet" aria-label={panel === 'index' ? '章节目录' : panel === 'ask' ? 'AI 提问词' : '阅读笔记'} onClose={e => { if (!e.currentTarget.open) setPanel(null) }}>
      <button onClick={() => dialog.current?.close()}>关闭</button>
      {panel === 'index' ? index : panel === 'notes' ? tools : section && panel === 'ask' ? <>
        <h3>AI 提问词</h3>
        <p>复制下方内容，粘贴到你使用的 AI 助手中。</p>
        <textarea aria-label="本节提问词" rows={8} readOnly onFocus={e => e.target.select()}
          value={buildStudyPrompt(chapter, section) + '\n请围绕这个问题出题：' + prompts[section.id]} />
      </> : null}
    </dialog>
  </>
}
