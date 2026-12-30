import Pathway from './Pathway'
import StudyBackup from './StudyBackup'
import { chapterHref, chapterId, stages, titles, type Chapter, type Progress } from './course'
import { NotesLink } from './NotesView'

export default function CourseDashboard({ chapters, progress }: { chapters: (Chapter | null)[]; progress: Progress }) {
  const total = titles.length
  const count = titles.filter((_, i) => progress.completed.includes(chapterId(i + 1))).length
  const next = chapters[progress.resume === null ? -1 : progress.resume - 1] ?? chapters.find(c => c && !progress.completed.includes(c.id))
  return <>
    <section className="hero">
      <div className="hero-orbit" aria-hidden="true"><div className="wafer-art" /></div>
      <div className="hero-copy">
        <p className="eyebrow"><span className="signal" />半导体制造学习笔记</p>
        <h1>从晶圆到芯片</h1>
        <p>11 章图解课程 · 参数实验 · BCD 工艺整合实训</p>
        {next && <a className="hero-button" href={chapterHref(next.number)}>{progress.resume === next.number ? '继续学习' : '开始学习'} <span aria-hidden="true">→</span></a>}
      </div>
    </section>
    <section className="overall" aria-labelledby="progress-title">
      <div><h2 id="progress-title">学习进度</h2><p>已完成 {count} / {total} 章</p></div>
      <progress value={count} max={total} aria-label="总体学习进度" />
      <strong>{Math.round(count / total * 100)}%</strong>
    </section>
    <div className="course-subnav">
      <NotesLink chapters={chapters} />
      <a href="#/studio">工艺仿真</a>
      <a href="#/tutor">课程导师</a>
      <a href="#/atlas">原书索引</a>
      <a href="#/bcd">BCD 工艺整合</a>
      <a className="vfab-entry" href="#/pipeline">🏭 虚拟晶圆厂</a>
      <a href="#/glossary">🃏 术语闪卡</a>
      <a href="#/review">🎯 错题复习</a>
    </div>
    <Pathway chapters={chapters} progress={progress}/>
    <StudyBackup chapters={chapters} />
    <div className="directory">
      {stages.map((stage, index) => <section className="stage" key={stage.name}>
        <header><span className="stage-count">0{index + 1}</span><div><h3>{stage.name}</h3><p>{stage.description}</p></div></header>
        <div className="chapter-grid">
          {titles.slice(stage.first - 1, stage.last).map((fallback, i) => {
            const n = stage.first + i
            const c = chapters[n - 1]
            const done = progress.completed.includes(chapterId(n))
            return <a href={chapterHref(n)} className="chapter-tile" key={n}>
              <span className="chapter-number">第 {String(n).padStart(2, '0')} 章 <em className="viz-tag">✨ 互动图解</em></span>
              <strong>{c?.title ?? fallback}</strong>
              <span className="tile-bottom"><span>{c ? c.readingMinutes + ' 分钟 · ' + (done ? '已学完' : progress.attempts[c.id] || progress.resume === n ? '学习中' : '未开始') : '正在撰写中'}</span><span aria-hidden="true">↗</span></span>
            </a>
          })}
        </div>
      </section>)}
    </div>
  </>
}
