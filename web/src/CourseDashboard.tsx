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
      <div className="hero-orbit" aria-hidden="true"><div className="wafer-art" /></div>
      <div className="hero-copy">
        <p className="eyebrow"><span className="signal" />半导体制造学习笔记</p>
        <h1>从晶圆到芯片</h1>
        <p>{total} 章图解课程 · 参数实验 · BCD 工艺整合实训</p>
        {next && <a className="hero-button" href={chapterHref(next.number)}>{progress.resume === next.number ? '继续学习' : '开始学习'} <span aria-hidden="true">→</span></a>}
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
    <div className="course-subnav">
      <a href="#/bcd?guide=triage">Inline↔WAT 速查</a>
      <NotesLink chapters={chapters} />
      <a href="#/studio">工艺仿真</a>
      <a href="#/tutor">课程导师</a>
      <a href="#/atlas">原书索引</a>
      <a href="#/bcd">BCD 工艺整合</a>
      <a className="vfab-entry" href="#/pipeline">🏭 虚拟晶圆厂</a>
      <a href="#/glossary">🃏 术语闪卡</a>
      <a href="#/review">🎯 错题复习</a>
    </div>
    <Pathway chapters={chapters} progress={{ ...progress, completed, attempts: progress.attempts ?? {}, mistakes: progress.mistakes ?? {} }}/>
    <StudyBackup chapters={chapters} />
    <div className="directory">
      {stages.map((stage, index) => <section className="stage" key={stage.name}>
        <header><span className="stage-count">0{index + 1}</span><div><h3>{stage.name}</h3><p>{stage.description}</p></div></header>
        <div className="chapter-grid">
          {titles.slice(stage.first - 1, stage.last).map((fallback, i) => {
            const n = stage.first + i
            const c = chapters[n - 1]
            const done = completed.includes(chapterId(n))
            return <a href={chapterHref(n)} className="chapter-tile" key={n}>
              <span className="chapter-number">第 {String(n).padStart(2, '0')} 章 <em className="viz-tag">✨ 互动图解</em></span>
              <strong>{c?.title ?? fallback}</strong>
              <span className="tile-bottom"><span>{c ? c.readingMinutes + ' 分钟 · ' + (done ? '已学完' : progress.attempts?.[c.id] || progress.resume === n ? '学习中' : '未开始') : '正在撰写中'}</span><span aria-hidden="true">↗</span></span>
            </a>
          })}
        </div>
      </section>)}
    </div>
  </>
}
