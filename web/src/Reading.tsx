import { useEffect, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import type { Chapter, Diagram, Progress, Question } from './course'
import { chapterHref } from './course'
import { QuizCard } from './QuizCard'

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

export default function Reading({ chapter, dark, progress, onAnswer, onComplete, onReset }: {
  chapter: Chapter; dark: boolean; progress: Progress
  onAnswer: (q: Question, option: number) => void; onComplete: () => void; onReset: () => void
}) {
  const [percent, setPercent] = useState(0)
  useEffect(() => {
    function update() {
      const distance = document.documentElement.scrollHeight - innerHeight
      setPercent(distance > 0 ? Math.min(100, Math.max(0, Math.round(scrollY / distance * 100))) : 100)
    }
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    update()
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); observer.disconnect() }
  }, [])
  const attempt = progress.attempts[chapter.id]
  const completed = progress.completed.includes(chapter.id)
  return <article className="reading">
    <progress className="reading-progress" value={percent} max={100} aria-label="本章阅读进度" />
    <a className="back" href="#/">← 课程目录</a>
    <header className="chapter-intro">
      <p className="eyebrow">第 {chapter.number} 章 · {chapter.readingMinutes} 分钟 · {chapter.bookPages}</p>
      <h1>{chapter.title}</h1>
      <p className="chapter-en">{chapter.titleEn}</p>
      <p className="intro-line">{chapter.oneLiner}</p>
      <p className="pipeline-label">工艺位置 · {chapter.pipelinePosition}</p>
    </header>
    <div className="takeaways"><h2>本章速览</h2><ul>{chapter.tldr.map(line => <li key={line}>{line}</li>)}</ul></div>
    {chapter.overviewDiagram && <Flowchart diagram={chapter.overviewDiagram} dark={dark} />}
    {chapter.sections.map(section => <section className="lesson" key={section.id} id={section.id}>
      <h2>{section.title}</h2>
      <h3>直觉理解</h3><Prose text={section.intuition} />
      <h3>工程视角</h3><Prose text={section.engineering} />
      <div className="takeaways"><h3>本节记住这几点</h3><ul>{section.keyTakeaways.map(line => <li key={line}>{line}</li>)}</ul></div>
      {section.diagram && <Flowchart diagram={section.diagram} dark={dark} />}
      {section.deepDive && <details className="deep"><summary>{section.deepDive.title}</summary>
        <div className="deep-content"><p className="muted">{section.deepDive.bookRef}</p><Prose text={section.deepDive.content} /></div>
      </details>}
    </section>)}
    <section className="lesson">
      <div className="section-heading"><h2>随堂自测</h2>{attempt && <button className="quiet" onClick={onReset}>重新作答</button>}</div>
      <p className="muted" aria-live="polite">得分 {attempt?.score ?? 0} / {chapter.quiz.length} · 已答 {chapter.quiz.filter(q => attempt?.answers[q.id] !== undefined).length} 题</p>
      {chapter.quiz.map(q => <QuizCard key={q.id} q={q} selected={attempt?.answers[q.id]} onAnswer={i => onAnswer(q, i)} />)}
      <button className="primary" aria-pressed={completed} onClick={onComplete}>{completed ? '✓ 已学完 · 撤销标记' : '标记本章已学完'}</button>
    </section>
    <nav className="chapter-nav" aria-label="相邻章节">
      {chapter.number > 1 && <a href={chapterHref(chapter.number - 1)}>← 上一章</a>}
      {chapter.number < 11 && <a href={chapterHref(chapter.number + 1)}>下一章 →</a>}
    </nav>
  </article>
}
