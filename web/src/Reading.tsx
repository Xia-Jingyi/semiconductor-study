import { NoteDot, useNotes } from './NotesView'
import { buildStudyPrompt } from './figure-study'
import { experiments } from './process-studio'
import ViaLab from './ViaLab'
import StudyStop from './StudyStop'
import { stops } from './study-stops'
import CalculationLab from './CalculationLab'
import WireDelay from './WireDelay'
import BookLayout from './BookLayout'
import { prompts } from './reading-prompts'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import 'katex/dist/katex.min.css'
import type { Chapter, Diagram, Question, Section } from './course'
import { chapterHref, isActiveMistake } from './course'
import {
  buildDeckCards, cardIdForSection, initialChapterReadingState, readReadingMode, readingProgress,
  resolveSectionTarget, saveChapterReadingState, sectionIdForCard, withVisitedIds, writeReadingMode,
  type ChapterReadingState, type DeckCard, type ReadingMode,
} from './reading-position'
import { CausePicker, QuizCard, SectionQuestions, type CauseProps } from './QuizCard'
import { ChapterVisualizer } from './Visualizers'
import LithographyLesson from './LithographyLesson'
import LithographyFigures from './LithographyFigures'
import ProcessFigures, { hasProcessFigure } from './ProcessFigures'
import type { FigureStudy } from './figure-study'
import EtchCmpLesson from './EtchCmpLesson'
import ChapterPractice from './ChapterPractice'
import { bcdCases } from './bcd-cases'
import { IllustratedProse, Prose } from './IllustratedProse'
import RealPhoto from './RealPhoto'
import { sectionProgress, shortSectionTitle } from './learning-path'
import { prerequisites } from './prerequisites'
import { figureHref } from './review-concepts'
import FigureZoom from './FigureZoom'
import { renderFlowchart } from './flowchart'

function Flowchart({ diagram, hideCaption }: { diagram: Diagram; hideCaption?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(480)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(host.current!)
    return () => observer.disconnect()
  }, [])
  const html = useMemo(() => {
    try { return { __html: renderFlowchart(diagram.code, width) } }
    catch { return undefined }
  }, [diagram, width])
  return <figure className="flowchart" aria-label={hideCaption ? diagram.title : undefined}>
    {!hideCaption && <figcaption>{diagram.title}</figcaption>}
    <div ref={host}>
      {html && <FigureZoom><div className="svg-diagram" dangerouslySetInnerHTML={html} /></FigureZoom>}
    </div>
    {!html && <details><summary>图解暂时无法显示 · 查看流程文本</summary><pre>{diagram.code}</pre></details>}
  </figure>
}

function OverviewChart({ diagram }: { diagram: Diagram }) {
  const [open, setOpen] = useState(false)
  return <details onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{diagram.title}</summary>
    {open && <Flowchart diagram={diagram} hideCaption />}
  </details>
}

type DeckItem = DeckCard & { label: string }

function deckLabel(chapter: Chapter, card: DeckCard): string {
  switch (card.kind) {
    case 'intro': return '本章全景'
    case 'section': return '第 ' + (card.secIndex + 1) + '/' + chapter.sections.length + ' 节'
    case 'lithography': return '光刻焦深实验'
    case 'etch': return '刻蚀与 CMP 实验'
    case 'practice': return bcdCases[chapter.id] ? 'BCD 工艺整合案例' : '工程应用练习'
    case 'quiz': return '随堂小测 ' + card.quizNumber
    case 'finish': return '本章回顾'
    default: return '本章内容'
  }
}

function buildDeck(chapter: Chapter): DeckItem[] {
  return buildDeckCards(chapter).map(card => ({ ...card, label: deckLabel(chapter, card) }) as DeckItem)
}

function getScrollViewport(element: HTMLElement | null): HTMLElement | null {
  return element?.closest<HTMLElement>('.viewport-scroll') ?? null
}

function setViewportScrollTop(viewport: HTMLElement | null, top: number) {
  if (!viewport) return
  try {
    if (typeof viewport.scrollTo === 'function') viewport.scrollTo({ top })
    else viewport.scrollTop = top
  } catch {
    try { viewport.scrollTop = top } catch { /* Ignore non-scrollable test environments. */ }
  }
}

function scrollElementToTop(element: HTMLElement, viewport: HTMLElement | null) {
  if (typeof element.scrollIntoView === 'function') {
    try {
      element.scrollIntoView({ block: 'start' })
      return
    } catch { /* Fall back to manual viewport scrolling. */ }
  }
  if (!viewport) return
  const elementRect = element.getBoundingClientRect()
  const viewportRect = viewport.getBoundingClientRect()
  setViewportScrollTop(viewport, Math.max(0, viewport.scrollTop + elementRect.top - viewportRect.top))
}

function StudioLink({sectionId}: {sectionId: string}) {
  const lab = experiments.find(e => e.section === sectionId)
  return lab && <a className="studio-link" href={`#/studio?lab=${lab.id}`}>进入工艺对照实验室（{lab.name}）调参 →</a>
}

export default function Reading({ chapter, chapters, progress, onCause, onAnswer, onComplete, onReset, onStudy, sectionId, fromSectionId }: CauseProps & {
  chapter: Chapter; chapters: (Chapter | null)[]; sectionId?: string; fromSectionId?: string
  onAnswer: (q: Question, option: number) => void; onComplete: () => void; onReset: () => void
  onStudy?: (section: Section, figure?: FigureStudy) => void
}) {
  const notes = useNotes(chapters)
  const marked = new Set(notes.map(n => n.id))
  const promptDialog = useRef<HTMLDialogElement>(null)
  const [prompt, setPrompt] = useState('')
  function study(section: Section, figure?: FigureStudy) {
    if (onStudy) return onStudy(section, figure)
    setPrompt(buildStudyPrompt(chapter, section, figure))
    promptDialog.current?.showModal()
  }
  const [mode, setMode] = useState<ReadingMode>(() => sectionId ? 'full' : readReadingMode())
  const deck = useMemo(() => buildDeck(chapter), [chapter])
  const courseSections = useMemo(() => new Map(chapters.flatMap(c =>
    c?.sections.map(s => [s.id, { chapter: c, section: s }] as const) ?? [])), [chapters])
  const origin = fromSectionId ? courseSections.get(fromSectionId)?.section : undefined
  const articleRef = useRef<HTMLElement>(null)
  const touchRef = useRef<{ x: number; y: number } | null>(null)
  const chapterRef = useRef(chapter)
  chapterRef.current = chapter
  const sectionIdRef = useRef(sectionId)
  sectionIdRef.current = sectionId
  const modeRef = useRef(mode)
  modeRef.current = mode
  const [reading, setReading] = useState(() => ({
    chapterId: chapter.id,
    state: initialChapterReadingState(chapter, sectionId),
  }))
  const readingRef = useRef(reading)
  readingRef.current = reading
  const fullRestoreActiveRef = useRef(false)
  const measureFullRef = useRef<() => void>(() => {})
  const scrollCleanupRef = useRef<() => void>(() => {})

  const practiceId = chapter.id + '-practice'
  const explicitTarget = useMemo(() => resolveSectionTarget(chapter, sectionId), [chapter, sectionId])

  const updateReading = useCallback((updater: (state: ChapterReadingState) => ChapterReadingState) => {
    setReading(prev => {
      const currentChapter = chapterRef.current
      const base = prev.chapterId === currentChapter.id
        ? prev.state
        : initialChapterReadingState(currentChapter, sectionIdRef.current)
      const next = updater(base)
      if (prev.chapterId === currentChapter.id && next === base) return prev
      return { chapterId: currentChapter.id, state: next }
    })
  }, [])

  const state = reading.state
  const cardIndex = useMemo(() => {
    const index = deck.findIndex(item => item.id === state.cardId)
    return index >= 0 ? index : 0
  }, [deck, state.cardId])
  const current = deck[Math.min(cardIndex, deck.length - 1)]
  const experimentIndex = deck.findIndex(item => item.kind === 'lithography' || item.kind === 'etch')
  const visitedCardIds = useMemo(() => new Set(state.visitedCards), [state.visitedCards])
  const readingStats = useMemo(() => readingProgress(chapter, state), [chapter, state])
  const percent = readingStats.percent
  const readSections = readingStats.readSections
  const totalSections = readingStats.totalSections
  const chapterRead = readingStats.complete
  const activeSectionTitle = state.sectionId === practiceId
    ? '工程应用练习'
    : (chapter.sections.find(section => section.id === state.sectionId)?.title ?? '')
  const positionText = mode === 'cards'
    ? `当前位置：第 ${cardIndex + 1} / ${deck.length} 张（${current.label}） · 已浏览 ${readSections} / ${totalSections} 节`
    : `当前位置：${activeSectionTitle || '章节开头'} · 已浏览 ${readSections} / ${totalSections} 节`

  const scrollToFullSection = useCallback((target: string) => {
    scrollCleanupRef.current()
    const currentChapter = chapterRef.current
    updateReading(prev => {
      const isSection = currentChapter.sections.some(section => section.id === target)
      const visitedSections = isSection ? withVisitedIds(prev.visitedSections, [target]) : prev.visitedSections
      if (prev.sectionId === target && visitedSections === prev.visitedSections) return prev
      return { ...prev, sectionId: target, visitedSections }
    })
    const article = articleRef.current
    const viewport = getScrollViewport(article)
    if (!target) {
      fullRestoreActiveRef.current = false
      setViewportScrollTop(viewport, 0)
      measureFullRef.current()
      return
    }
    fullRestoreActiveRef.current = true
    let stopped = false
    let rafId = 0
    let observer: ResizeObserver | null = null
    const timers: ReturnType<typeof setTimeout>[] = []
    let expectedTop: number | null = null

    function handleUser() { cleanup() }
    function handleScroll() {
      if (stopped || expectedTop === null || !viewport) return
      if (Math.abs(viewport.scrollTop - expectedTop) > 2) cleanup()
    }
    function cleanup() {
      if (stopped) return
      stopped = true
      const wasRestoring = fullRestoreActiveRef.current
      if (wasRestoring) fullRestoreActiveRef.current = false
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
      for (const timer of timers) clearTimeout(timer)
      timers.length = 0
      observer?.disconnect()
      observer = null
      viewport?.removeEventListener('scroll', handleScroll)
      viewport?.removeEventListener('wheel', handleUser)
      viewport?.removeEventListener('touchstart', handleUser)
      viewport?.removeEventListener('pointerdown', handleUser)
      viewport?.removeEventListener('keydown', handleUser)
      if (scrollCleanupRef.current === cleanup) scrollCleanupRef.current = () => {}
      if (wasRestoring) measureFullRef.current()
    }

    const align = () => {
      if (stopped) return false
      const currentArticle = articleRef.current
      const element = document.getElementById(target)
      if (!currentArticle || !element || !currentArticle.contains(element)) return false
      scrollElementToTop(element, viewport)
      expectedTop = viewport ? viewport.scrollTop : null
      if (fullRestoreActiveRef.current) {
        fullRestoreActiveRef.current = false
        measureFullRef.current()
      }
      return true
    }
    const attempt = (index: number) => {
      if (stopped || align()) return
      const delays = [80, 180, 360, 720]
      if (index < delays.length) {
        timers.push(setTimeout(() => attempt(index + 1), delays[index]))
      }
    }

    scrollCleanupRef.current = cleanup
    rafId = requestAnimationFrame(() => {
      rafId = 0
      attempt(0)
    })
    if (typeof ResizeObserver !== 'undefined' && article) {
      observer = new ResizeObserver(() => { if (!stopped) align() })
      observer.observe(article)
      if (viewport) observer.observe(viewport)
    }
    viewport?.addEventListener('scroll', handleScroll, { passive: true })
    viewport?.addEventListener('wheel', handleUser, { passive: true })
    viewport?.addEventListener('touchstart', handleUser, { passive: true })
    viewport?.addEventListener('pointerdown', handleUser, { passive: true })
    viewport?.addEventListener('keydown', handleUser)
    timers.push(setTimeout(() => { cleanup() }, 5000))
  }, [updateReading])


  useEffect(() => {
    if (readingRef.current.chapterId === chapter.id) return
    setReading({ chapterId: chapter.id, state: initialChapterReadingState(chapter, sectionIdRef.current) })
  }, [chapter.id])

  // A deep link is applied only when the navigation target changes, never on later mode switches.
  useEffect(() => {
    if (!explicitTarget) return
    const targetCardId = cardIdForSection(chapter, explicitTarget)
    if (!targetCardId) return
    const prev = readingRef.current.state
    if (prev.cardId === targetCardId && prev.sectionId === explicitTarget) return
    updateReading(current => ({ ...current, cardId: targetCardId, sectionId: explicitTarget }))
    if (modeRef.current === 'full') scrollToFullSection(explicitTarget)
  }, [chapter, explicitTarget, updateReading, scrollToFullSection])

  useEffect(() => {
    if (reading.chapterId !== chapter.id) return
    saveChapterReadingState(chapter, reading.state)
  }, [chapter, reading])

  useEffect(() => {
    if (mode !== 'cards') return
    setViewportScrollTop(getScrollViewport(articleRef.current), 0)
  }, [mode, cardIndex, deck.length, chapter.id])

  useEffect(() => {
    if (mode !== 'cards' || reading.chapterId !== chapter.id) return
    const card = deck[cardIndex]
    if (!card) return
    const cardSectionId = card.kind === 'section' ? card.section.id : ''
    updateReading(prev => {
      const visitedCards = withVisitedIds(prev.visitedCards, [card.id])
      const visitedSections = cardSectionId ? withVisitedIds(prev.visitedSections, [cardSectionId]) : prev.visitedSections
      if (visitedCards === prev.visitedCards && visitedSections === prev.visitedSections) return prev
      return { ...prev, visitedCards, visitedSections }
    })
  }, [mode, chapter.id, reading.chapterId, deck, cardIndex, updateReading])

  useEffect(() => {
    if (mode !== 'full' || reading.chapterId !== chapter.id) {
      scrollCleanupRef.current()
      fullRestoreActiveRef.current = false
      return
    }
    const snapshot = readingRef.current.chapterId === chapter.id ? readingRef.current.state : reading.state
    const savedSection = resolveSectionTarget(chapter, snapshot.sectionId)
    const fallbackSection = snapshot.sectionId === '' ? sectionIdForCard(chapter, snapshot.cardId) : null
    scrollToFullSection(savedSection ?? fallbackSection ?? '')
    return () => { scrollCleanupRef.current() }
  }, [mode, chapter.id, reading.chapterId, scrollToFullSection])

  useEffect(() => {
    if (mode !== 'full' || reading.chapterId !== chapter.id) return
    const article = articleRef.current
    const viewport = getScrollViewport(article)
    if (!article || !viewport) return
    let frame = 0
    const measure = () => {
      frame = 0
      if (fullRestoreActiveRef.current) return
      const currentArticle = articleRef.current
      if (!currentArticle) return
      const viewportRect = viewport.getBoundingClientRect()
      const vpTop = viewportRect.height > 0 ? viewportRect.top : 0
      const vpBottom = viewportRect.height > 0 ? viewportRect.bottom : (typeof window === 'undefined' ? 800 : window.innerHeight)
      const entries = chapter.sections.flatMap(section => {
        const element = document.getElementById(section.id)
        if (!element || !currentArticle.contains(element)) return []
        const rect = element.getBoundingClientRect()
        if (rect.height <= 0) return []
        return [{ id: section.id, top: rect.top, bottom: rect.bottom }]
      })
      if (!entries.length) return
      const visible = entries
        .filter(entry => entry.bottom > vpTop + 1 && entry.top < vpBottom - 1)
        .map(entry => entry.id)
      const probe = vpTop + Math.min(Math.max((vpBottom - vpTop) * 0.3, 48), 240)
      let active = ''
      for (const entry of entries) {
        if (entry.top <= probe) active = entry.id
      }
      if (!active && visible.length) active = visible[0]
      const practiceElement = document.getElementById(practiceId)
      if (practiceElement && currentArticle.contains(practiceElement)) {
        const rect = practiceElement.getBoundingClientRect()
        if (rect.height > 0 && rect.top <= probe) active = practiceId
      }
      const atTop = viewport.scrollTop <= 4
      updateReading(prev => {
        const visitedSections = withVisitedIds(prev.visitedSections, visible)
        const nextSectionId = active || (atTop ? '' : prev.sectionId)
        if (visitedSections === prev.visitedSections && nextSectionId === prev.sectionId) return prev
        return { ...prev, visitedSections, sectionId: nextSectionId }
      })
    }
    const schedule = () => {
      if (fullRestoreActiveRef.current || frame) return
      frame = requestAnimationFrame(measure)
    }
    measureFullRef.current = schedule
    viewport.addEventListener('scroll', schedule, { passive: true })
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    observer?.observe(viewport)
    observer?.observe(article)
    schedule()
    return () => {
      viewport.removeEventListener('scroll', schedule)
      observer?.disconnect()
      if (frame) cancelAnimationFrame(frame)
      if (measureFullRef.current === schedule) measureFullRef.current = () => {}
    }
  }, [mode, chapter.id, reading.chapterId, chapter, practiceId, updateReading])

  const bcdJump = bcdCases[chapter.id] && <p><a href={chapterHref(chapter.number)+'?section='+practiceId} onClick={event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.currentTarget.hash !== location.hash) return
    event.preventDefault()
    if (mode === 'cards') setCard(deck.findIndex(item=>item.kind==='practice'))
    else scrollToFullSection(practiceId)
  }}>练 BCD 工艺整合案例 →</a>{' · '}
      <a href="#/bcd?guide=triage">Inline ↔ WAT 异常速查</a></p>

  const attempt = progress.attempts[chapter.id]
  const activeCount = chapter.quiz.filter(q => isActiveMistake(progress, q.id)).length
  const retryLink = activeCount > 0 && <a className="quiet" href={'#/review?chapter=' + chapter.id}>仅复练本章错题（{activeCount} 题）→</a>
  const completed = progress.completed.includes(chapter.id)
  const answeredCount = chapter.quiz.filter(q => attempt?.answers[q.id] !== undefined).length
  const finishTitle = chapterRead
    ? `第 ${chapter.number} 章全部小节已浏览`
    : completed
      ? `第 ${chapter.number} 章已标记学完`
      : `已到达第 ${chapter.number} 章末尾`

  function switchMode(next: ReadingMode) {
    if (next === mode) return
    writeReadingMode(next)
    setMode(next)
    if (next === 'cards') {
      updateReading(prev => {
        const prevSectionId = sectionIdForCard(chapter, prev.cardId)
        if (prevSectionId && prevSectionId === prev.sectionId) return prev
        const cardId = cardIdForSection(chapter, prev.sectionId)
        if (!cardId || prev.cardId === cardId) return prev
        return { ...prev, cardId }
      })
    }
  }

  function setCard(index: number) {
    const next = deck[Math.min(deck.length - 1, Math.max(0, index))]
    if (!next) return
    const nextSection = sectionIdForCard(chapter, next.id)
    updateReading(prev => {
      const sectionId = next.kind === 'intro' ? '' : (nextSection ?? prev.sectionId)
      const visitedCards = withVisitedIds(prev.visitedCards, [next.id])
      if (prev.cardId === next.id && prev.sectionId === sectionId && visitedCards === prev.visitedCards) return prev
      return { ...prev, cardId: next.id, sectionId, visitedCards }
    })
  }

  function go(delta: number) {
    setCard(cardIndex + delta)
  }

  function onTouchStart(e: React.TouchEvent) {
    if (e.target instanceof Element && e.target.closest('.litho-figure, [data-no-card-swipe], input, textarea, select, button, a, [contenteditable="true"]')) {
      touchRef.current = null
      return
    }
    const t = e.touches[0]
    touchRef.current = { x: t.clientX, y: t.clientY }
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (!touchRef.current) return
    const t = e.changedTouches[0]
    const dx = t.clientX - touchRef.current.x
    const dy = Math.abs(t.clientY - touchRef.current.y)
    touchRef.current = null
    if (Math.abs(dx) > 65 && dy < 45) {
      if (dx < 0) go(1)
      else go(-1)
    }
  }

  function prerequisiteLinks(id: string) {
    const links = (prerequisites[id] ?? []).flatMap(parentId => {
      const parent = courseSections.get(parentId)
      if (!parent) return []
      const { tried, total, mastery, missed } = sectionProgress(parent.chapter, parent.section, progress, Date.now())
      const status = missed ? `${missed} 题待巩固`
        : mastery === null ? '未测' : `已练 ${tried}/${total} · 表现 ${mastery}%`
      return <a key={parentId} href={figureHref(parentId, id)}>
        {shortSectionTitle(parent.section.title)} <small>{status}</small>
      </a>
    })
    return links.length > 0 && <nav className="reading-prereqs" aria-label="前置基础">
      <strong>前置基础</strong>{links}
    </nav>
  }

  return <article className={`reading${mode === 'full' ? ' reading-full' : ''}${origin ? ' reading-with-origin' : ''}`} ref={articleRef}>
    <dialog className="book-sheet" ref={promptDialog} aria-label="AI 提问词">
      <button onClick={() => promptDialog.current?.close()}>关闭</button>
      <h3>AI 提问词</h3>
      <p>复制下方内容，粘贴到你使用的 AI 助手中。</p>
      <textarea aria-label="练习提问词" rows={10} readOnly value={prompt} onFocus={e => e.target.select()} />
    </dialog>
    <progress className="reading-progress" value={percent} max={100} aria-label="本章阅读进度" title={`已浏览 ${readSections} / ${totalSections} 节`} />
    <div className="reading-top-bar">
      <a className="back" href="#/course">← 课程目录</a>
      <a className="back" href="#/notes">笔记 · {notes.length}</a>
      <div className="mode-switch" role="tablist" aria-label="学习模式">
        <button type="button" role="tab" aria-selected={mode === 'full'} className={mode === 'full' ? 'active' : ''} onClick={() => switchMode('full')}>课程学习</button>
        <button type="button" role="tab" aria-selected={mode === 'cards'} className={mode === 'cards' ? 'active' : ''} onClick={() => switchMode('cards')}>快速复习</button>
      </div>
    </div>
    {origin && <div className="reading-origin">
      <span>正在回看前置</span>
      <a href={figureHref(origin.id)}>← 返回 {shortSectionTitle(origin.title)}</a>
    </div>}
    <p className="muted" role="status" style={{ margin: '0 0 8px' }}>{positionText}</p>

    {mode === 'cards' ? (
      <div className="chapter-layout">
      <nav className="chapter-outline" aria-label="本章目录">
        <p className="muted">第 {chapter.number} 章</p>
        <h2>{chapter.title}</h2>
        <button type="button" aria-current={current.kind === 'intro' ? 'step' : undefined} onClick={() => setCard(0)}>本章全景<NoteDot marked={marked.has(chapter.id)} /></button>
        {deck.map((item, index) => item.kind === 'section' || item.kind === 'lithography' || item.kind === 'etch' || item.kind === 'practice' ?
          <button type="button" key={index} onClick={() => setCard(index)} aria-current={cardIndex === index ? 'step' : undefined}>
            {item.kind === 'section' ? item.section.title.split('：')[0] : item.label}
            <NoteDot marked={marked.has(sectionIdForCard(chapter, item.id) ?? '')} />
          </button> : null)}
      </nav>
      <div className="deck-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { touchRef.current = null }}>
        <div className="deck-meta">
          <span>第 {chapter.number} 章 · {current.label}</span>
          <strong>第 {cardIndex + 1} / {deck.length} 张</strong>
        </div>

        {bcdJump}
        <div className="deck-dots" role="tablist" aria-label="章节卡片位置">
          {deck.map((item, i) => (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={`跳至第 ${i + 1} 张：${item.label}`}
              className={`deck-dot ${i === cardIndex ? 'active' : visitedCardIds.has(item.id) ? 'done' : ''} ${item.kind === 'quiz' ? 'quiz-dot' : ''}`}
              onClick={() => setCard(i)}
            />
          ))}
        </div>

        <div className="study-card" key={`${chapter.id}-${cardIndex}`}>
          {current.kind === 'intro' && (
            <>
              <p className="eyebrow">第 {chapter.number} 章 · 约 {chapter.readingMinutes} 分钟 · {chapter.bookPages}</p>
              <h1 className="card-title">{chapter.title}</h1>
              <p className="intro-line">{chapter.oneLiner}</p>
              <p className="pipeline-label">{chapter.pipelinePosition}</p>
              {experimentIndex >= 0 && <button type="button" className="primary" onClick={() => setCard(experimentIndex)}>
                {chapter.id === 'ch05' ? '开始光刻焦深实验' : '开始刻蚀与 CMP 实验'}
              </button>}
              <ChapterVisualizer chapterId={chapter.id} />
              <div className="takeaways">
                <h3>30 秒抓住本章重点</h3>
                <ul>{chapter.tldr.map(line => <li key={line}>{line}</li>)}</ul>
              </div>
              <p className="swipe-hint">先凭记忆回答，再核对要点。左右滑动切换卡片。</p>
            </>
          )}

          {current.kind === 'section' && (
            <>
              <p className="eyebrow">{current.section.title}</p>
              <h2 className="card-title">{prompts[current.section.id] ?? current.section.title}</h2>
              {prerequisiteLinks(current.section.id)}
              <details className="deep recall">
                <summary>想好后，核对要点</summary>
                <div className="deep-content">
                  {current.section.keyTakeaways.map(line => <Prose key={line} text={line} />)}
                </div>
              </details>
              <button className="quiet" onClick={() => switchMode('full')}>回到本节图文 →</button>
              <StudioLink sectionId={current.section.id}/>
            </>
          )}

          {current.kind === 'lithography' && <LithographyLesson />}
          {current.kind === 'etch' && <EtchCmpLesson />}
          {current.kind === 'practice' && <ChapterPractice chapterId={chapter.id} />}

          {current.kind === 'quiz' && (
            <>
              <span className="card-pill quiz-pill">🎯 随堂小测 · 检验刚学的直觉</span>
              <QuizCard q={current.question} selected={attempt?.answers[current.question.id]} onAnswer={i => onAnswer(current.question, i)} />
              {attempt?.answers[current.question.id] !== undefined && attempt.answers[current.question.id] !== current.question.answerIndex &&
                <CausePicker id={current.question.id} progress={progress} onCause={onCause}/>}
              <p className="muted" style={{ marginTop: 10 }}>本章累计得分：{attempt?.score ?? 0} / {chapter.quiz.length}（已答 {answeredCount} 题）</p>
            </>
          )}

          {current.kind === 'finish' && (
            <div className="finish-card">
              <div className="finish-emoji" aria-hidden="true">🎉</div>
              <h2>{finishTitle}</h2>
              <p className="muted">{chapter.title}</p>
              <div className="viz-metrics" style={{ margin: '18px 0' }}>
                <div><span>已浏览小节</span><strong>{readSections} / {totalSections} 节</strong></div>
                <div><span>已访问卡片</span><strong>{readingStats.visitedContentCards} / {readingStats.totalContentCards} 张</strong></div>
                <div><span>自测得分</span><strong>{attempt?.score ?? 0} / {chapter.quiz.length}</strong></div>
              </div>
              <div className="finish-actions">
                <button className="primary" aria-pressed={completed} onClick={onComplete}>
                  {completed ? '✓ 已标记学完 · 撤销' : '✓ 标记本章已学完'}
                </button>
                {attempt && <button className="quiet" onClick={onReset}>重新作答本题库</button>}
                {retryLink}
              </div>
              <nav className="chapter-nav" style={{ marginTop: 18 }} aria-label="相邻章节">
                {chapter.number > 1 && <a href={chapterHref(chapter.number - 1)}>← 上一章</a>}
                {chapter.number < 11 && <a href={chapterHref(chapter.number + 1)}>下一章 →</a>}
              </nav>
            </div>
          )}
        </div>

        <div className="deck-nav">
          <button type="button" className="quiet" disabled={cardIndex === 0} onClick={() => go(-1)}>← 上一张</button>
          <span className="muted">{cardIndex + 1} / {deck.length}</span>
          {cardIndex < deck.length - 1 ? (
            <button type="button" className="primary" onClick={() => go(1)}>下一张 →</button>
          ) : chapter.number < 11 ? (
            <a className="primary" href={chapterHref(chapter.number + 1)}>进入下一章 →</a>
          ) : (
            <a className="primary" href="#/course">返回目录</a>
          )}
        </div>
      </div>
      </div>
    ) : (
      <BookLayout marked={marked} key={chapter.id} chapter={chapter} active={state.sectionId} jump={scrollToFullSection}
        review={() => switchMode('cards')} study={onStudy}>
        <header className="chapter-intro">
          <p className="eyebrow">第 {chapter.number} 章 · {chapter.readingMinutes} 分钟 · {chapter.bookPages}</p>
          <h1>{chapter.title}</h1>
          <p className="chapter-en">{chapter.titleEn}</p>
          <p className="intro-line">{chapter.oneLiner}</p>
          <p className="pipeline-label">工艺位置 · {chapter.pipelinePosition}</p>
          {bcdJump}
        </header>
        <ChapterVisualizer chapterId={chapter.id} />
        <div className="takeaways"><h2>本章速览</h2><ul>{chapter.tldr.map(line => <li key={line}>{line}</li>)}</ul></div>
        {chapter.overviewDiagram && <OverviewChart diagram={chapter.overviewDiagram} />}
        {chapter.sections.map(section => <section className={hasProcessFigure(section.id) ? "lesson section-with-figure" : "lesson"} key={section.id} id={section.id}>
          <h2>{section.title}</h2>
          <p className="guide-question">{prompts[section.id]}</p>
          {prerequisiteLinks(section.id)}
          {stops[section.id] && <nav className="part-nav" aria-label="分段学习">
            {[stops[section.id].first, stops[section.id].second].map((title, i) =>
              <button key={title} className="quiet" onClick={() => {
                scrollCleanupRef.current()
                const target = document.getElementById(section.id + '-part' + (i+1))
                target?.focus({preventScroll:true})
                target?.scrollIntoView({block:'start'})
              }}>{i === 0 ? '上篇' : '下篇'} · {title}</button>)}
          </nav>}
          {chapter.id === 'ch05' && <LithographyFigures sectionId={section.id} />}
          <ProcessFigures sectionId={section.id} onStudy={figure => study(section, figure)} />
          <Prose text={section.intuition} />
          <IllustratedProse text={section.engineering} sectionId={section.id} kind="engineering" />
          <RealPhoto sectionId={section.id} />
          {section.diagram && <Flowchart diagram={section.diagram} />}
          {section.deepDive && <>
            <h3 className="topic" id={section.id+'-part1'} tabIndex={-1}>{stops[section.id] ? '上篇 · ' + stops[section.id].first : section.deepDive.title.replace(/^.*?硬核深挖[：:]\s*/, '')}</h3>
            <p className="book-ref">{section.deepDive.bookRef} · <a href={"#/atlas?section=" + section.id}>对照原书主题</a></p>
            <IllustratedProse text={section.deepDive.content} sectionId={section.id} kind="deepDive" interlude={stops[section.id] && <StudyStop id={section.id} />} />
          </>}
          <ViaLab sectionId={section.id} />
          <CalculationLab sectionId={section.id} />
          {section.id === 'ch05-s3' && <LithographyLesson />}
          {section.id === 'ch09-s1' && <EtchCmpLesson />}
          {section.id === 'ch11-s1' && <WireDelay />}
          <div className="takeaways"><h3>本节要点</h3>
            <ul>{section.keyTakeaways.map(line => <li key={line}><Prose text={line} /></li>)}</ul>
          </div>
          <SectionQuestions progress={progress} onCause={onCause} questions={chapter.quiz.filter(q => q.sectionId === section.id)}
            answers={attempt?.answers} onAnswer={onAnswer} />
          <button type="button" className="quiet" onClick={() => study(section)}>用 AI 练习本节</button>
          <StudioLink sectionId={section.id}/>
        </section>)}
        <ChapterPractice chapterId={chapter.id} />
        <section className="lesson">
          <div className="section-heading"><h2>随堂自测汇总</h2>{attempt && <button className="quiet" onClick={onReset}>重新作答</button>}</div>
          {retryLink}
          <p className="muted" aria-live="polite">得分 {attempt?.score ?? 0} / {chapter.quiz.length} · 已答 {answeredCount} 题 · 已浏览 {readSections} / {totalSections} 节</p>
          <nav className="quiz-summary" aria-label="按小节回看自测">
            {chapter.sections.map(section => {
              const questions = chapter.quiz.filter(q => q.sectionId === section.id)
              if (!questions.length) return null
              const answered = questions.filter(q => attempt?.answers[q.id] !== undefined)
              const wrong = answered.filter(q => attempt?.answers[q.id] !== q.answerIndex).length
              const pending = questions.length - answered.length
              return <button key={section.id} onClick={() => {
                const set = document.getElementById(section.id)?.querySelector<HTMLElement>('.question-set')
                if (!set) return scrollToFullSection(section.id)
                set.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll:true})
                set.scrollIntoView({block:'start'})
              }}>
                <span>{section.title.split('：')[0]}</span>
                <strong>{[wrong && wrong + ' 题需复习', pending && pending + ' 题未答'].filter(Boolean).join(' · ') || '全部答对'}</strong>
              </button>
            })}
          </nav>
          {chapter.quiz.filter(q => !chapter.sections.some(s => s.id === q.sectionId)).map(q => <QuizCard key={q.id} q={q} selected={attempt?.answers[q.id]} onAnswer={i => onAnswer(q, i)} />)}
          <button className="primary" aria-pressed={completed} onClick={onComplete}>
            {completed ? '✓ 已学完 · 撤销标记' : '标记本章已学完'}
          </button>
        </section>
        <nav className="chapter-nav" aria-label="相邻章节">
          {chapter.number > 1 && <a href={chapterHref(chapter.number - 1)}>← 上一章</a>}
          {chapter.number < 11 && <a href={chapterHref(chapter.number + 1)}>下一章 →</a>}
        </nav>
      </BookLayout>
    )}
  </article>
}
