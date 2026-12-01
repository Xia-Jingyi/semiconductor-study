import { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { QuizCard } from './QuizCard'
import { UploadPage } from './Upload'
import { ConsolePage } from './Console'
import { answerQuestion, chapterHref, chapterId, initialProgress, loadCourse, readLocal, stages, titles, writeLocal } from './course'
import type { Chapter, Progress, Question } from './course'
import './style.css'

const Reading = lazy(() => import('./Reading'))

const navigation = [
  { path: '/', icon: 'catalog', name: '课程目录', short: '目录' },
  { path: '/pipeline', icon: 'layers', name: '工艺流水线', short: '工艺' },
  { path: '/glossary', icon: 'search', name: '术语词典', short: '术语' },
  { path: '/review', icon: 'check', name: '错题复习', short: '复习' },
  { path: '/upload', icon: 'upload', name: '传文件', short: '传文件' },
]
const paths: Record<string, string> = {
  catalog: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  layers: 'm12 3 9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  search: 'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  check: 'M20 12v8H4V4h11 M8 11l4 4 9-10',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
}
function Icon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

const route = () => location.hash.slice(1) || '/'
const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '')
function fuzzyMatch(text: string, query: string) {
  let offset = 0
  for (const char of query) {
    offset = text.indexOf(char, offset) + 1
    if (offset === 0) return false
  }
  return true
}

function Dashboard({ chapters, progress }: { chapters: (Chapter | null)[]; progress: Progress }) {
  const total = titles.length
  const count = titles.filter((_, i) => progress.completed.includes(chapterId(i + 1))).length
  const next = chapters[progress.resume === null ? -1 : progress.resume - 1] ?? chapters.find(c => c && !progress.completed.includes(c.id))
  return <>
    <section className="hero">
      <div className="hero-orbit" aria-hidden="true"><div className="wafer-art" /></div>
      <div className="hero-copy">
        <p className="eyebrow"><span className="signal" />半导体制造学习笔记</p>
        <h1>从晶圆到芯片</h1>
        <p>循着真实工艺理解芯片如何制成。<br />先读工程直觉，再展开公式与细节。</p>
        {next && <a className="hero-button" href={chapterHref(next.number)}>{progress.resume === next.number ? '继续阅读' : '开始学习'} <span aria-hidden="true">→</span></a>}
      </div>
    </section>
    <section className="overall" aria-labelledby="progress-title">
      <div><h2 id="progress-title">学习进度</h2><p>已完成 {count} / {total} 章</p></div>
      <progress value={count} max={total} aria-label="总体学习进度" />
      <strong>{Math.round(count / total * 100)}%</strong>
    </section>
    <div className="directory">
      <h2>课程目录</h2>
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

const pipeline = [
  { label: '准备材料与环境', text: '从单晶制备晶圆，用洁净环境、清洗和吸杂控制污染。', chapters: [3, 4] },
  { label: '转移图形', text: '用光刻定义窗口，让接下来的工艺只在指定位置发生。', chapters: [5] },
  { label: '形成界面与活性区', text: '构筑绝缘界面，利用掺杂、离子注入和退火控制电性。', chapters: [6, 7, 8] },
  { label: '构筑并整平薄膜', text: '反复沉积与刻蚀材料，用化学机械抛光恢复平坦表面。', chapters: [9, 10] },
  { label: '连接晶体管', text: '制作接触孔、通孔与多层金属互连，最后覆盖保护层。', chapters: [11] },
]

function App() {
  const [view, setView] = useState(route)
  const [course, setCourse] = useState<Awaited<ReturnType<typeof loadCourse>>>()
  const [progress, setProgress] = useState(() => readLocal('progress', initialProgress))
  const [dark, setDark] = useState(() => readLocal('dark', matchMedia('(prefers-color-scheme: dark)').matches))
  const [size, setSize] = useState(() => readLocal('size', 'medium'))
  const [query, setQuery] = useState('')
  const [glossaryMode, setGlossaryMode] = useState<'flash' | 'list'>('flash')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<Record<string, true>>(() => readLocal('mastered-terms', {}))
  const [offlineReady, setOfflineReady] = useState(false)
  const [update, setUpdate] = useState<() => void>()
  const [reviewAnswers, setReviewAnswers] = useState<Record<string, number>>({})
  const n = titles.findIndex((_, i) => view === '/' + chapterId(i + 1)) + 1
  const chapter = course?.chapters[n - 1]
  const terms = course?.terms.filter(t => {
    const q = normalize(query)
    return !q || fuzzyMatch(normalize(t.term), q) || fuzzyMatch(normalize(t.en), q)
  }) ?? []
  const reviewed = course?.chapters.flatMap(c => c ? c.quiz.flatMap(q => progress.mistakes[q.id] || reviewAnswers[q.id] !== undefined ? [{ c, q }] : []) : []) ?? []

  useEffect(() => {
    loadCourse().then(setCourse)
    const onRoute = () => { setView(route()); setReviewAnswers({}); window.scrollTo(0, 0) }
    addEventListener('hashchange', onRoute)
    const refresh = registerSW({
      immediate: true,
      onNeedRefresh: () => setUpdate(() => () => { void refresh(true) }),
    })
    const onController = () => setOfflineReady(!!navigator.serviceWorker.controller)
    navigator.serviceWorker?.addEventListener('controllerchange', onController)
    if (navigator.serviceWorker) onController()
    return () => {
      removeEventListener('hashchange', onRoute)
      navigator.serviceWorker?.removeEventListener('controllerchange', onController)
    }
  }, [])
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; writeLocal('dark', dark) }, [dark])
  useEffect(() => { document.documentElement.dataset.size = size; writeLocal('size', size) }, [size])
  useEffect(() => { writeLocal('progress', progress) }, [progress])
  useEffect(() => { writeLocal('mastered-terms', mastered) }, [mastered])
  useEffect(() => { if (chapter) setProgress(p => ({ ...p, resume: chapter.number })) }, [chapter])

  function answer(c: Chapter, q: Question, i: number) {
    setProgress(p => answerQuestion(p, c, q, i))
  }
  function toggleComplete(c: Chapter) {
    setProgress(p => ({ ...p, completed: p.completed.includes(c.id) ? p.completed.filter(id => id !== c.id) : [...p.completed, c.id] }))
  }
  function resetAttempt(c: Chapter) {
    setProgress(p => {
      const attempts = { ...p.attempts }
      delete attempts[c.id]
      return { ...p, attempts }
    })
  }

  return <>
    <header className="site-header"><div className="header-inner">
      <a className="brand" href="#/"><img src={import.meta.env.BASE_URL + 'wafer.svg'} width="36" height="36" alt="" /><span>硅工艺课</span></a>
      <nav className="site-nav" aria-label="主要导航">{navigation.map(item => <a href={'#' + item.path} key={item.path}
        aria-current={view === item.path || (n > 0 && item.path === '/') ? 'page' : undefined}>
        <Icon name={item.icon} /><span className="desktop-label">{item.name}</span><span className="mobile-label">{item.short}</span>
      </a>)}</nav>
      <div className="settings">
        <a className={`console-btn ${view === '/console' ? 'active' : ''}`} href="#/console" title="远程 Agent 控制台">🤖 <span>控制台</span></a>
        <label className="size-label" title="阅读字号"><span aria-hidden="true">Aa</span><select aria-label="阅读字号" value={size} onChange={event => setSize(event.target.value)}>
          <option value="small">小</option><option value="medium">中</option><option value="large">大</option>
        </select></label>
        <button className="theme" aria-label={dark ? '切换浅色' : '切换暗色'} title={dark ? '切换浅色' : '切换暗色'} onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button>
      </div>
    </div></header>
    <main className="container">
      {update && <div className="update"><span>课程有新版本</span><button className="quiet" onClick={update}>更新并重载</button></div>}
      {!course ? <p className="panel" role="status">正在加载课程…</p>
        : view === '/' ? <Dashboard chapters={course.chapters} progress={progress} />
        : n > 0 ? chapter ? <Suspense fallback={<p className="panel" role="status">正在加载章节…</p>}><Reading key={chapter.id} chapter={chapter} dark={dark} progress={progress}
          onAnswer={(q, i) => answer(chapter, q, i)} onComplete={() => toggleComplete(chapter)} onReset={() => resetAttempt(chapter)} /></Suspense>
          : <section className="panel"><a className="back" href="#/">← 课程目录</a><h1>{titles[n - 1]}</h1><p>正在撰写中</p><nav className="chapter-nav" aria-label="相邻章节">
          {n > 1 && <a href={chapterHref(n - 1)}>← 上一章</a>}{n < 11 && <a href={chapterHref(n + 1)}>下一章 →</a>}</nav></section>
        : view === '/pipeline' ? <section className="utility">
          <h1>芯片工艺流水线</h1><p className="muted">按制造目的串起章节。光刻、沉积、刻蚀与清洗会在一片晶圆上反复出现。</p>
          <ol className="pipeline-list">{pipeline.map(step => <li key={step.label}><h2>{step.label}</h2><p>{step.text}</p>
            <div className="tag-list">{step.chapters.map(number => <a href={chapterHref(number)} key={number}>{number} · {course.chapters[number - 1]?.title ?? titles[number - 1]}</a>)}</div>
          </li>)}</ol>
        </section>
        : view === '/glossary' ? <section className="utility">
          <div className="reading-top-bar">
            <h1>术语闪卡与词典</h1>
            <div className="mode-switch" role="tablist" aria-label="术语模式">
              <button type="button" role="tab" aria-selected={glossaryMode === 'flash'} className={glossaryMode === 'flash' ? 'active' : ''} onClick={() => setGlossaryMode('flash')}>🃏 翻卡记忆</button>
              <button type="button" role="tab" aria-selected={glossaryMode === 'list'} className={glossaryMode === 'list' ? 'active' : ''} onClick={() => setGlossaryMode('list')}>📖 词典列表</button>
            </div>
          </div>
          <label className="search"><Icon name="search" /><input type="search" value={query} onChange={event => { setQuery(event.target.value); setFlashIdx(0); setFlipped(false) }} placeholder="搜索中文或英文术语" aria-label="搜索中文或英文术语" /></label>
          <p className="muted" aria-live="polite">{terms.length ? `匹配 ${terms.length} 个术语 · 已掌握 ${Object.keys(mastered).length} / ${course.terms.length}` : '没有匹配的术语'}</p>
          {glossaryMode === 'flash' && terms.length > 0 ? (() => {
            const safeIdx = flashIdx % terms.length
            const item = terms[safeIdx]
            const isMastered = !!mastered[item.term]
            return <div className="flash-wrap">
              <button type="button" className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(f => !f)}>
                <span className="flash-meta">{safeIdx + 1} / {terms.length} {isMastered ? '· ✓ 已掌握' : '· 点卡片翻面'}</span>
                {!flipped ? (
                  <div className="flash-face">
                    <strong className="flash-term">{item.term}</strong>
                    <span className="muted">点击查看英文与大白话释义 ↻</span>
                  </div>
                ) : (
                  <div className="flash-face">
                    <strong className="flash-term">{item.term}</strong>
                    <span className="flash-en">{item.en}</span>
                    <p className="flash-brief">{item.brief}</p>
                  </div>
                )}
              </button>
              <div className="flash-actions">
                <button type="button" className="quiet" onClick={() => { setFlipped(false); setFlashIdx((safeIdx - 1 + terms.length) % terms.length) }}>← 上一张</button>
                <button type="button" className={isMastered ? 'quiet' : 'primary'} onClick={() => {
                  setMastered(m => {
                    const next = { ...m }
                    if (next[item.term]) delete next[item.term]
                    else next[item.term] = true
                    return next
                  })
                  setFlipped(false)
                  setFlashIdx((safeIdx + 1) % terms.length)
                }}>{isMastered ? '取消掌握' : '✓ 记住了，下一张'}</button>
                <button type="button" className="quiet" onClick={() => { setFlipped(false); setFlashIdx((safeIdx + 1) % terms.length) }}>下一张 →</button>
              </div>
            </div>
          })() : <dl className="terms">{terms.map(t => <div className="panel" key={t.term}><dt>{t.term} <span>{t.en}</span></dt><dd>{t.brief}</dd></div>)}</dl>}
        </section>
        : view === '/review' ? <section className="utility"><h1>错题与测验复习</h1>
          <h2>章节测验成绩</h2>
          <div className="tag-list">{course.chapters.filter(c => c && progress.attempts[c.id]).map(c => c && <a href={chapterHref(c.number)} key={c.id}>{c.title} · {progress.attempts[c.id].score}/{c.quiz.length}</a>)}</div>
          {!Object.keys(progress.attempts).length && <p className="muted">从章节底部开始随堂自测，成绩会保存在此设备。</p>}
          <h2>错题回顾</h2>{!reviewed.length && <p className="muted">目前没有待复习的错题。</p>}
          {reviewed.map(({ c, q }) => <div className="review-item" key={q.id}>
            <a className="back" href={chapterHref(c.number)}>{c.title} →</a><QuizCard q={q} selected={reviewAnswers[q.id]} onAnswer={i => { setReviewAnswers(a => ({ ...a, [q.id]: i })); answer(c, q, i) }} />
          </div>)}
        </section>
        : view === '/upload' ? <UploadPage />
        : view === '/console' ? <ConsolePage />
        : <section className="panel"><h1>找不到这个页面</h1><a className="back" href="#/">← 返回课程目录</a></section>}
      <footer>硅工艺课 <span aria-hidden="true">·</span> {offlineReady ? '已可离线学习' : '半导体制造学习笔记'}</footer>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)

