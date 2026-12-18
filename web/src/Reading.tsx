import { useEffect, useMemo, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import type { Chapter, Diagram, Progress, Question, Section } from './course'
import { chapterHref, readLocal, writeLocal } from './course'
import { QuizCard } from './QuizCard'
import { ChapterVisualizer } from './Visualizers'
import LithographyLesson from './LithographyLesson'
import LithographyFigures from './LithographyFigures'
import ProcessFigures, { hasProcessFigure } from './ProcessFigures'
import type { FigureStudy } from './figure-study'
import EtchCmpLesson from './EtchCmpLesson'
import ChapterPractice from './ChapterPractice'
import { bcdCases } from './bcd-cases'

function Prose({ text }: { text: string }) {
  return <div className="prose"><Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
    components={{ table: props => <div className="table-scroll" tabIndex={0}><table {...props} /></div> }}>{text}</Markdown></div>
}

let diagramId = 0
let renderQueue = Promise.resolve()

function Flowchart({ diagram, dark }: { diagram: Diagram; dark: boolean }) {
  const [result, setResult] = useState<{ source: Diagram; dark: boolean; svg: string }>()
  useEffect(() => {
    let active = true
    renderQueue = renderQueue.then(async () => {
      if (!active) return
      try {
        const { default: mermaid } = await import('mermaid')
        if (!active) return
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'neutral',
          suppressErrorRendering: true, flowchart: { htmlLabels: false } })
        const { svg } = await mermaid.render('flowchart-' + ++diagramId, diagram.code)
        if (active) setResult({ source: diagram, dark, svg })
      } catch {
        if (active) setResult({ source: diagram, dark, svg: '' })
      }
    })
    return () => { active = false }
  }, [diagram, dark])

  const ready = result?.source === diagram && result.dark === dark
  return <figure className="flowchart">
    <figcaption>{diagram.title}</figcaption>
    {!ready ? <p role="status">正在绘制图解…</p> : result.svg
      ? <div className="svg-diagram" dangerouslySetInnerHTML={{ __html: result.svg }} />
      : <details><summary>图解暂时无法显示 · 查看流程文本</summary><pre>{diagram.code}</pre></details>}
  </figure>
}

type DeckItem =
  | { kind: 'intro'; label: string }
  | { kind: 'section'; label: string; section: Section; secIndex: number }
  | { kind: 'lithography'; label: string }
  | { kind: 'etch'; label: string }
  | { kind: 'practice'; label: string }
  | { kind: 'quiz'; label: string; question: Question; qIndex: number }
  | { kind: 'finish'; label: string }

function buildDeck(chapter: Chapter): DeckItem[] {
  const items: DeckItem[] = [{ kind: 'intro', label: '本章全景' }]
  const totalSec = chapter.sections.length
  let count = 0
  chapter.sections.forEach((section, idx) => {
    items.push({ kind: 'section', label: '第 ' + (idx + 1) + '/' + totalSec + ' 节', section, secIndex: idx })
    if (section.id === 'ch05-s3') items.push({ kind: 'lithography', label: '光刻焦深实验' })
    if (section.id === 'ch09-s1') items.push({ kind: 'etch', label: '刻蚀与 CMP 实验' })
    chapter.quiz.forEach((question, qIndex) => {
      // Older cached chapters without section links get a final quiz.
      const target = chapter.sections.find(s => s.id === question.sectionId) ?? chapter.sections[totalSec - 1]
      if (target === section) items.push({ kind: 'quiz', label: '随堂小测 ' + (++count), question, qIndex })
    })
  })

  items.push({ kind: 'practice', label: bcdCases[chapter.id] ? 'BCD 工艺整合案例' : '工程应用练习' })
  items.push({ kind: 'finish', label: '本章通关' })
  return items
}

export default function Reading({ chapter, dark, progress, onAnswer, onComplete, onReset, onStudy, sectionId }: {
  chapter: Chapter; dark: boolean; progress: Progress; sectionId?: string
  onAnswer: (q: Question, option: number) => void; onComplete: () => void; onReset: () => void
  onStudy?: (section: Section, figure?: FigureStudy) => void
}) {
  const [mode, setMode] = useState<'cards' | 'full'>(() => readLocal('read-mode', 'cards'))
  const [cardIndex, setCardIndex] = useState(0)
  const [percent, setPercent] = useState(0)
  const articleRef = useRef<HTMLElement>(null)
  const touchRef = useRef<{ x: number; y: number } | null>(null)

  const deck = useMemo(() => buildDeck(chapter), [chapter])
  const experimentIndex = deck.findIndex(item => item.kind === 'lithography' || item.kind === 'etch')
  const hasInteractiveViz = true
  const practiceId = chapter.id+'-practice'
  const bcdJump = bcdCases[chapter.id] && <p><a href={chapterHref(chapter.number)+'?section='+practiceId} onClick={event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.currentTarget.hash !== location.hash) return
    event.preventDefault()
    if (mode === 'cards') setCardIndex(deck.findIndex(item=>item.kind==='practice'))
    else document.getElementById(practiceId)?.scrollIntoView({block:'start'})
  }}>练 BCD 工艺整合案例 →</a></p>

  useEffect(() => { writeLocal('read-mode', mode) }, [mode])
  useEffect(() => {
    const target = deck.findIndex(item => sectionId === practiceId ? item.kind === 'practice' : item.kind === 'section' && item.section.id === sectionId)
    setCardIndex(Math.max(target,0))
  }, [deck, practiceId, sectionId])
  useEffect(() => {
    if (mode !== 'full' || !sectionId) return
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(sectionId)
      if (section && articleRef.current?.contains(section)) section.scrollIntoView({block:'start'})
    })
    return () => cancelAnimationFrame(frame)
  }, [mode, sectionId, chapter.id])

  useEffect(() => {
    const viewport = articleRef.current?.closest<HTMLElement>('.viewport-scroll')
    if (mode === 'cards') {
      setPercent(Math.round(((cardIndex + 1) / deck.length) * 100))
      viewport?.scrollTo({ top: 0 })
      return
    }
    if (!viewport) return
    function update() {
      if (!viewport) return
      const distance = viewport.scrollHeight - viewport.clientHeight
      setPercent(distance > 0 ? Math.min(100, Math.max(0, Math.round(viewport.scrollTop / distance * 100))) : 100)
    }
    viewport.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(viewport)
    if (articleRef.current) observer.observe(articleRef.current)
    update()
    return () => { viewport.removeEventListener('scroll', update); observer.disconnect() }
  }, [mode, cardIndex, deck.length])

  const attempt = progress.attempts[chapter.id]
  const completed = progress.completed.includes(chapter.id)
  const answeredCount = chapter.quiz.filter(q => attempt?.answers[q.id] !== undefined).length
  const current = deck[Math.min(cardIndex, deck.length - 1)]

  function go(delta: number) {
    setCardIndex(i => Math.min(deck.length - 1, Math.max(0, i + delta)))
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

  return <article className={mode === 'full' ? 'reading reading-full' : 'reading'} ref={articleRef}>
    <progress className="reading-progress" value={percent} max={100} aria-label="本章阅读进度" />
    <div className="reading-top-bar">
      <a className="back" href="#/course">← 课程目录</a>
      <div className="mode-switch" role="tablist" aria-label="学习模式">
        <button type="button" role="tab" aria-selected={mode === 'cards'} className={mode === 'cards' ? 'active' : ''} onClick={() => setMode('cards')}>🃏 卡片模式</button>
        <button type="button" role="tab" aria-selected={mode === 'full'} className={mode === 'full' ? 'active' : ''} onClick={() => setMode('full')}>📄 全文模式</button>
      </div>
    </div>

    {mode === 'cards' ? (
      <div className="chapter-layout">
      <nav className="chapter-outline" aria-label="本章目录">
        <p className="muted">第 {chapter.number} 章</p>
        <h2>{chapter.title}</h2>
        <button type="button" aria-current={current.kind === 'intro' ? 'step' : undefined} onClick={() => setCardIndex(0)}>本章全景</button>
        {deck.map((item, index) => item.kind === 'section' || item.kind === 'lithography' || item.kind === 'etch' || item.kind === 'practice' ?
          <button type="button" key={index} onClick={() => setCardIndex(index)} aria-current={cardIndex === index ? 'step' : undefined}>
            {item.kind === 'section' ? item.section.title.split('：')[0] : item.label}
          </button> : null)}
      </nav>
      <div className="deck-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { touchRef.current = null }}>
        <div className="deck-meta">
          <span>第 {chapter.number} 章 · {current.label}</span>
          <strong>{cardIndex + 1} / {deck.length}</strong>
        </div>

        {bcdJump}
        <div className="deck-dots" role="tablist" aria-label="章节卡片进度">
          {deck.map((item, i) => (
            <button
              key={i}
              type="button"
              title={item.label}
              aria-label={`跳至第 ${i + 1} 张：${item.label}`}
              className={`deck-dot ${i === cardIndex ? 'active' : i < cardIndex ? 'done' : ''} ${item.kind === 'quiz' ? 'quiz-dot' : ''}`}
              onClick={() => setCardIndex(i)}
            />
          ))}
        </div>

        <div className={`study-card ${current.kind === 'section' && (chapter.id === 'ch05' || hasProcessFigure(current.section.id)) ? 'section-with-figure' : ''}`} key={`${chapter.id}-${cardIndex}`}>
          {current.kind === 'intro' && (
            <>
              <p className="eyebrow">第 {chapter.number} 章 · 约 {chapter.readingMinutes} 分钟 · {chapter.bookPages}</p>
              <h1 className="card-title">{chapter.title}</h1>
              <p className="intro-line">{chapter.oneLiner}</p>
              <p className="pipeline-label">📍 {chapter.pipelinePosition}</p>
              {experimentIndex >= 0 && <button type="button" className="primary" onClick={() => setCardIndex(experimentIndex)}>
                {chapter.id === 'ch05' ? '开始光刻焦深实验' : '开始刻蚀与 CMP 实验'}
              </button>}
              {hasInteractiveViz ? <ChapterVisualizer chapterId={chapter.id} /> : chapter.overviewDiagram && <Flowchart diagram={chapter.overviewDiagram} dark={dark} />}
              <div className="takeaways">
                <h3>30 秒抓住本章重点</h3>
                <ul>{chapter.tldr.map(line => <li key={line}>{line}</li>)}</ul>
              </div>
              <p className="swipe-hint">💡 提示：左右滑动卡片，或点下方「下一张」轻松闯关</p>
            </>
          )}

          {current.kind === 'section' && (
            <>
              <h2 className="card-title">{current.section.title}</h2>
              {chapter.id === 'ch05' && <LithographyFigures sectionId={current.section.id} />}
              <ProcessFigures sectionId={current.section.id} onStudy={onStudy && (figure => onStudy(current.section, figure))} />

              <div className="takeaways">
                <h3>本节要点</h3>
                <ul>{current.section.keyTakeaways.map(line => <li key={line}>{line}</li>)}</ul>
              </div>

              {current.section.diagram && (chapter.id === 'ch05' ?
                <details className="deep"><summary>查看本节流程图</summary>
                  <Flowchart diagram={current.section.diagram} dark={dark} />
                </details> : <Flowchart diagram={current.section.diagram} dark={dark} />)}

              <div className="intuition-box">
                <h3>💡 大白话直觉</h3>
                <Prose text={current.section.intuition} />
              </div>

              <details className="deep">
                <summary>🔧 展开工程视角（工业界怎么权衡）</summary>
                <div className="deep-content"><Prose text={current.section.engineering} /></div>
              </details>

              {current.section.deepDive && (
                <details className="deep">
                  <summary>{current.section.deepDive.title}</summary>
                  <div className="deep-content">
                    <p className="muted">{current.section.deepDive.bookRef}</p>
                    <Prose text={current.section.deepDive.content} />
                  </div>
                </details>
              )}
              {onStudy && <button type="button" className="quiet" onClick={() => onStudy(current.section)}>用 AI 练习本节</button>}
            </>
          )}

          {current.kind === 'lithography' && <LithographyLesson />}
          {current.kind === 'etch' && <EtchCmpLesson />}
          {current.kind === 'practice' && <ChapterPractice chapterId={chapter.id} />}

          {current.kind === 'quiz' && (
            <>
              <span className="card-pill quiz-pill">🎯 随堂小测 · 检验刚学的直觉</span>
              <QuizCard q={current.question} selected={attempt?.answers[current.question.id]} onAnswer={i => onAnswer(current.question, i)} />
              <p className="muted" style={{ marginTop: 10 }}>本章累计得分：{attempt?.score ?? 0} / {chapter.quiz.length}（已答 {answeredCount} 题）</p>
            </>
          )}

          {current.kind === 'finish' && (
            <div className="finish-card">
              <div className="finish-emoji" aria-hidden="true">🎉</div>
              <h2>第 {chapter.number} 章学习完成！</h2>
              <p className="muted">{chapter.title}</p>
              <div className="viz-metrics" style={{ margin: '18px 0' }}>
                <div><span>本章卡片</span><strong>{deck.length - 1} 张已刷</strong></div>
                <div><span>自测得分</span><strong>{attempt?.score ?? 0} / {chapter.quiz.length}</strong></div>
              </div>
              <div className="finish-actions">
                <button className="primary" aria-pressed={completed} onClick={onComplete}>
                  {completed ? '✓ 已标记学完 · 撤销' : '✓ 标记本章已学完'}
                </button>
                {attempt && <button className="quiet" onClick={onReset}>重新作答本题库</button>}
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
      <>
        <header className="chapter-intro">
          <p className="eyebrow">第 {chapter.number} 章 · {chapter.readingMinutes} 分钟 · {chapter.bookPages}</p>
          <h1>{chapter.title}</h1>
          <p className="chapter-en">{chapter.titleEn}</p>
          <p className="intro-line">{chapter.oneLiner}</p>
          <p className="pipeline-label">工艺位置 · {chapter.pipelinePosition}</p>
          {bcdJump}
        </header>
        {hasInteractiveViz && <ChapterVisualizer chapterId={chapter.id} />}
        <div className="takeaways"><h2>本章速览</h2><ul>{chapter.tldr.map(line => <li key={line}>{line}</li>)}</ul></div>
        {chapter.overviewDiagram && <Flowchart diagram={chapter.overviewDiagram} dark={dark} />}
        {chapter.sections.map(section => <section className={hasProcessFigure(section.id) ? "lesson section-with-figure" : "lesson"} key={section.id} id={section.id}>
          <h2>{section.title}</h2>
          {chapter.id === 'ch05' && <LithographyFigures sectionId={section.id} />}
          <ProcessFigures sectionId={section.id} onStudy={onStudy && (figure => onStudy(section, figure))} />
          <div className="lesson-explanation">
            <h3>直觉理解</h3><Prose text={section.intuition} />
            <h3>工程视角</h3><Prose text={section.engineering} />
          </div>
          <div className="takeaways"><h3>本节记住这几点</h3><ul>{section.keyTakeaways.map(line => <li key={line}>{line}</li>)}</ul></div>
          {section.diagram && <Flowchart diagram={section.diagram} dark={dark} />}
          {section.deepDive && <details className="deep"><summary>{section.deepDive.title}</summary>
            <div className="deep-content"><p className="muted">{section.deepDive.bookRef}</p><Prose text={section.deepDive.content} /></div>
          </details>}
          {section.id === 'ch05-s3' && <LithographyLesson />}
          {section.id === 'ch09-s1' && <EtchCmpLesson />}
          {onStudy && <button type="button" className="quiet" onClick={() => onStudy(section)}>用 AI 练习本节</button>}
        </section>)}
        <ChapterPractice chapterId={chapter.id} />
        <section className="lesson">
          <div className="section-heading"><h2>随堂自测</h2>{attempt && <button className="quiet" onClick={onReset}>重新作答</button>}</div>
          <p className="muted" aria-live="polite">得分 {attempt?.score ?? 0} / {chapter.quiz.length} · 已答 {answeredCount} 题</p>
          {chapter.quiz.map(q => <QuizCard key={q.id} q={q} selected={attempt?.answers[q.id]} onAnswer={i => onAnswer(q, i)} />)}
          <button className="primary" aria-pressed={completed} onClick={onComplete}>{completed ? '✓ 已学完 · 撤销标记' : '标记本章已学完'}</button>
        </section>
        <nav className="chapter-nav" aria-label="相邻章节">
          {chapter.number > 1 && <a href={chapterHref(chapter.number - 1)}>← 上一章</a>}
          {chapter.number < 11 && <a href={chapterHref(chapter.number + 1)}>下一章 →</a>}
        </nav>
      </>
    )}
  </article>
}
