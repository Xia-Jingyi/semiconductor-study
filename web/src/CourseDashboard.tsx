import { modules } from './bcd-course'
import { chains, incidents } from './engineering'
import { triage } from './triage'
import Pathway from './Pathway'
import StudyBackup from './StudyBackup'
import { chapterHref, chapterId, stages, titles, type Chapter, type Progress, type Term } from './course'
import { useEffect, useState } from 'react'
import { dashboardStats } from './dashboard-stats'
import { NotesLink, useNotes } from './NotesView'

export default function CourseDashboard({ chapters, progress, terms }: { terms: Term[]; chapters: (Chapter | null)[]; progress: Progress }) {
  const total = titles.length
  const totalSections = chapters.reduce((sum, c) => sum + (c?.sections.length ?? 0), 0)
  const totalQuestions = chapters.reduce((sum, c) => sum + (c?.quiz.length ?? 0), 0)
  const notes = useNotes(chapters)
  const [, refresh] = useState(0)
  useEffect(() => {
    const sync = () => refresh(n => n + 1)
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const stats = dashboardStats(chapters, terms, notes.length, key => localStorage.getItem(key), Date.now())
  const count = stats.completed
  const completed = Array.isArray(progress.completed) ? progress.completed : []
  const next = chapters[progress.resume === null ? -1 : progress.resume - 1] ?? chapters.find(c => c && !completed.includes(c.id))
  return <>
    <section className="hero">
      <svg className="hero-wafer-motif" viewBox="0 0 260 260" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="hero-wafer-clip"><circle cx="130" cy="130" r="96" /></clipPath>
        </defs>
        <circle cx="130" cy="130" r="118" stroke="currentColor" strokeOpacity=".12" strokeDasharray="3 5" />
        <circle cx="130" cy="130" r="96" stroke="currentColor" strokeOpacity=".34" strokeWidth="1.4" />
        <g clipPath="url(#hero-wafer-clip)" stroke="currentColor" strokeOpacity=".18" strokeWidth=".9">
          {[46, 74, 102, 130, 158, 186, 214].map(pos => <g key={pos}>
            <line x1={pos} y1="30" x2={pos} y2="230" />
            <line x1="30" y1={pos} x2="230" y2={pos} />
          </g>)}
          <rect x="102" y="102" width="28" height="28" fill="currentColor" fillOpacity=".14" stroke="currentColor" strokeOpacity=".48" />
          <rect x="130" y="74" width="28" height="28" fill="currentColor" fillOpacity=".08" />
          <rect x="74" y="130" width="28" height="28" fill="currentColor" fillOpacity=".08" />
        </g>
        <path d="M124 226 L130 218 L136 226" stroke="currentColor" strokeOpacity=".45" strokeWidth="1.2" fill="var(--paper)" />
        <line x1="130" y1="12" x2="130" y2="26" stroke="currentColor" strokeOpacity=".35" />
        <line x1="130" y1="234" x2="130" y2="248" stroke="currentColor" strokeOpacity=".35" />
        <line x1="12" y1="130" x2="26" y2="130" stroke="currentColor" strokeOpacity=".35" />
        <line x1="234" y1="130" x2="248" y2="130" stroke="currentColor" strokeOpacity=".35" />
      </svg>
      <div className="hero-copy">
        <p className="eyebrow">半导体制造与 65nm BCD 工艺整合</p>
        <h1>从晶圆到芯片</h1>
        <p className="hero-subtitle">{total} 章交互式教材 · {totalSections} 节剖面与模型 · {totalQuestions} 题诊断训练</p>
        <div className="hero-actions">
          {next && <a className="hero-button" href={chapterHref(next.number)}>
            {progress.resume === next.number ? `继续第 ${next.number} 章` : `开始第 ${next.number} 章`}
            <span aria-hidden="true">→</span>
          </a>}
          <a className="hero-ghost" href="#/bcd">进入 BCD 实战</a>
        </div>
      </div>
    </section>

    <section className="overall" aria-labelledby="progress-title">
      <div><h2 id="progress-title">学习进度</h2><p>已完成 {count} / {total} 章</p></div>
      <progress value={count} max={total} aria-label="总体学习进度" />
      <strong>{Math.round(count / total * 100)}%</strong>
      <div className="study-stats">
        <a href={chapterHref(next?.number ?? 1)}><b>理论阅读</b><span>已浏览 {stats.visited} / {totalSections} 节</span><small>已学完 {count} / {total} 章</small></a>
        <a href="#/review"><b>题库掌握</b><span>已练 {stats.practiced} / {totalQuestions} 题</span><small>到期 {stats.due} · 活跃错题 {stats.active}</small></a>
        <a href="#/bcd"><b>BCD 实训</b><span>单元 {stats.units} / {modules.length} · 案例 {stats.cases} / {incidents.length}</span><small>{chains.length} 条追踪链 · {triage.length} 项速查</small></a>
        <a href="#/notes"><b>知识沉淀</b><span>笔记 {stats.notes} 条 · 术语 {stats.terms} / {terms.length}</span><small>Markdown 导出</small></a>
      </div>
    </section>

    <nav className="course-tools-deck" aria-label="学习工具与实训入口">
      <div className="tool-group">
        <span className="tool-group-label">实训与仿真</span>
        <div className="course-subnav">
          <a className="vfab-entry" href="#/pipeline">虚拟晶圆厂</a>
          <a href="#/studio">工艺仿真</a>
          <a href="#/bcd">BCD 工艺整合</a>
          <a href="#/bcd?guide=triage">Inline↔WAT 速查</a>
        </div>
      </div>
      <div className="tool-group">
        <span className="tool-group-label">复习与检索</span>
        <div className="course-subnav">
          <a href="#/review">错题复习</a>
          <a href="#/atlas">原书索引</a>
          <a href="#/glossary">术语闪卡</a>
          <a href="#/tutor">课程导师</a>
          <NotesLink chapters={chapters} />
        </div>
      </div>
    </nav>

    <Pathway chapters={chapters} progress={{ ...progress, completed, attempts: progress.attempts ?? {}, mistakes: progress.mistakes ?? {} }}/>

    <div className="directory">
      {stages.map((stage, index) => <section className="stage" key={stage.name}>
        <header><span className="stage-count">0{index + 1}</span><div><h3>{stage.name}</h3><p>{stage.description}</p></div></header>
        <div className="chapter-grid">
          {titles.slice(stage.first - 1, stage.last).map((fallback, i) => {
            const n = stage.first + i
            const c = chapters[n - 1]
            const done = completed.includes(chapterId(n))
            const inProgress = Boolean(c && !done && (progress.attempts?.[c.id] || progress.resume === n))
            return <a href={chapterHref(n)} className={`chapter-tile${done ? ' is-done' : inProgress ? ' is-active' : ''}`} key={n}>
              <span className="chapter-head">
                <span className="chapter-number">第 {String(n).padStart(2, '0')} 章</span>
                {done && <span className="chapter-state is-done">已学完</span>}
                {inProgress && <span className="chapter-state is-active">学习中</span>}
              </span>
              <strong>{c?.title ?? fallback}</strong>
              <span className="tile-bottom">
                <span>{c ? `${c.readingMinutes} 分钟 · ${c.sections.length} 节` : '正在撰写中'}</span>
                <span aria-hidden="true">↗</span>
              </span>
            </a>
          })}
        </div>
      </section>)}
    </div>

    <StudyBackup chapters={chapters} />
  </>
}
