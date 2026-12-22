import { buildStudyPrompt } from './figure-study'
import { conceptFor, figureConcepts, figureForQuestion, figureHref, getReviewItems, readingTarget } from './review-concepts'
import { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { QuizCard } from './QuizCard'
import { AgentHub, type ServerHealth } from './AgentHub'
import { DriveHub } from './DriveHub'
import { UploadPage } from './Upload'
import { answerQuestion, chapterHref, chapterId, loadCourse, readLocal, readProgress, stages, titles, writeLocal, writeProgress } from './course'
import type { Chapter, Progress, Question } from './course'
import './style.css'

const Reading = lazy(() => import('./Reading'))
const VirtualFab = lazy(() => import('./VirtualFab'))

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

function CourseDashboard({ chapters, progress }: { chapters: (Chapter | null)[]; progress: Progress }) {
  const total = titles.length
  const count = titles.filter((_, i) => progress.completed.includes(chapterId(i + 1))).length
  const next = chapters[progress.resume === null ? -1 : progress.resume - 1] ?? chapters.find(c => c && !progress.completed.includes(c.id))
  return <>
    <section className="hero">
      <div className="hero-orbit" aria-hidden="true"><div className="wafer-art" /></div>
      <div className="hero-copy">
        <p className="eyebrow"><span className="signal" />半导体制造学习笔记</p>
        <h1>从晶圆到芯片</h1>
        <p>11 章互动卡片课 · 全章节交互式 SVG 图解 · 130 张术语闪卡</p>
        {next && <a className="hero-button" href={chapterHref(next.number)}>{progress.resume === next.number ? '继续学习' : '开始学习'} <span aria-hidden="true">→</span></a>}
      </div>
    </section>
    <section className="overall" aria-labelledby="progress-title">
      <div><h2 id="progress-title">学习进度</h2><p>已完成 {count} / {total} 章</p></div>
      <progress value={count} max={total} aria-label="总体学习进度" />
      <strong>{Math.round(count / total * 100)}%</strong>
    </section>
    <div className="course-subnav">
      <a href="#/course">📖 全部 11 章</a>
      <a className="vfab-entry" href="#/pipeline">🏭 虚拟晶圆厂</a>
      <a href="#/glossary">🃏 术语闪卡</a>
      <a href="#/review">🎯 错题复习</a>
    </div>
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

const pipeline = [
  { label: '准备材料与环境', text: '从单晶制备晶圆，用洁净环境、清洗和吸杂控制污染。', chapters: [3, 4] },
  { label: '转移图形', text: '用光刻定义窗口，让接下来的工艺只在指定位置发生。', chapters: [5] },
  { label: '形成界面与活性区', text: '构筑绝缘界面，利用掺杂、离子注入和退火控制电性。', chapters: [6, 7, 8] },
  { label: '构筑并整平薄膜', text: '反复沉积与刻蚀材料，用化学机械抛光恢复平坦表面。', chapters: [9, 10] },
  { label: '连接晶体管', text: '制作接触孔、通孔与多层金属互连，最后覆盖保护层。', chapters: [11] },
]

function LoginGate({ onSuccess, dark, onToggleDark }: { onSuccess: () => void; dark: boolean; onToggleDark: () => void }) {
  const [pwd, setPwd] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd }),
      })
      const d = await r.json().catch(() => ({})) as { error?: string }
      if (!r.ok) { setErr(d.error || '口令错误'); return }
      setPwd('')
      onSuccess()
    } catch {
      setErr('无法连接到服务器')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-shell">
      <button type="button" className="icon-btn login-theme" onClick={onToggleDark} aria-label="切换深浅色">{dark ? '☀' : '☾'}</button>
      <form className="login-card" onSubmit={submit}>
        <div className="login-logo" aria-hidden="true">⚡</div>
        <h1>个人云端 AI 工作台</h1>
        <p className="muted">Codex & Antigravity 多任务 Agent · 5 TiB Google 云盘 · 半导体学习站</p>
        {err && <div className="upload-status err" style={{ width: '100%', margin: 0 }}>{err}</div>}
        <input
          type="password"
          value={pwd}
          onChange={e => setPwd(e.target.value)}
          placeholder="请输入管理员口令"
          autoFocus
          required
        />
        <button type="submit" className="btn-primary full" disabled={busy || !pwd}>
          {busy ? '验证中…' : '解锁进入工作台 →'}
        </button>
        <span className="muted" style={{ fontSize: '.78rem' }}>登录一次保持 7 天免密（HttpOnly 加密会话）</span>
      </form>
    </div>
  )
}

function App() {
  const [view, setView] = useState(route)
  const [health, setHealth] = useState<ServerHealth | null>(null)
  const [auth, setAuth] = useState<{ authenticated: boolean; configured: boolean } | null>(null)
  const [course, setCourse] = useState<Awaited<ReturnType<typeof loadCourse>>>()
  const [progress, setProgress] = useState(readProgress)
  const [dark, setDark] = useState(() => readLocal('dark', matchMedia('(prefers-color-scheme: dark)').matches))
  const [size, setSize] = useState(() => readLocal('size', 'medium'))
  const [query, setQuery] = useState('')
  const [glossaryMode, setGlossaryMode] = useState<'flash' | 'list'>('flash')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<Record<string, true>>(() => readLocal('mastered-terms', {}))
  const [update, setUpdate] = useState<() => void>()
  const [reviewAnswers, setReviewAnswers] = useState<Record<string, number>>({})
  const [reviewFilter, setReviewFilter] = useState<'due' | 'all'>('due')
  const [reviewMinutes, setReviewMinutes] = useState<10 | 15 | 0>(10)
  const [hints, setHints] = useState<Record<string, true>>({})

  // Cross-tab handoff from DriveHub -> AgentHub
  const [handoffConv, setHandoffConv] = useState<{ id: string; attach: string[] } | null>(null)
  const [studyDraft, setStudyDraft] = useState<{ prompt: string; back: string } | null>(null)

  async function initServer() {
    try {
      const hRes = await fetch('/api/health')
      if (!hRes.ok) { setHealth({ serverMode: false }); return }
      const h = await hRes.json() as ServerHealth
      setHealth(h)
      if (h.serverMode) {
        const aRes = await fetch('/api/auth/status')
        if (aRes.ok) setAuth(await aRes.json())
      }
    } catch {
      setHealth({ serverMode: false })
    }
  }

  useEffect(() => {
    void initServer()
    loadCourse().then(setCourse)
    const onRoute = () => {
      const next = route()
      setView(next)
      setReviewAnswers({})
      if (next !== '/agent') setStudyDraft(null)
      document.querySelector('.app-viewport')?.scrollTo(0, 0)
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', onRoute)
    const refresh = registerSW({
      immediate: true,
      onNeedRefresh: () => setUpdate(() => () => { void refresh(true) }),
    })
    return () => removeEventListener('hashchange', onRoute)
  }, [])

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; writeLocal('dark', dark) }, [dark])
  useEffect(() => { document.documentElement.dataset.size = size; writeLocal('size', size) }, [size])
  useEffect(() => { writeProgress(progress) }, [progress])
  useEffect(() => { writeLocal('mastered-terms', mastered) }, [mastered])

  const isServer = Boolean(health?.serverMode)
  const { chapterPath, sectionId } = readingTarget(view)
  const n = titles.findIndex((_, i) => chapterPath === '/' + chapterId(i + 1)) + 1
  const chapter = course?.chapters[n - 1]
  useEffect(() => { if (chapter) setProgress(p => ({ ...p, resume: chapter.number })) }, [chapter])

  if (health === null) {
    return <div className="login-shell"><p className="muted">正在连接工作台…</p></div>
  }

  // On Azure server, enforce single password gate for entire workspace!
  if (isServer && !auth?.authenticated) {
    return <LoginGate dark={dark} onToggleDark={() => setDark(d => !d)} onSuccess={() => void initServer()} />
  }

  // Determine active top-level section: 'agent' | 'drive' | 'course'
  const isCourseRoute = view === '/course' || view === '/pipeline' || view === '/glossary' || view === '/review' || n > 0
  const isDriveRoute = view === '/drive' || view === '/upload'
  const activeTab: 'agent' | 'drive' | 'course' = isCourseRoute
    ? 'course'
    : isDriveRoute
      ? 'drive'
      : isServer
        ? 'agent'
        : 'course'

  const terms = course?.terms.filter(t => {
    const q = normalize(query)
    return !q || fuzzyMatch(normalize(t.term), q) || fuzzyMatch(normalize(t.en), q)
  }) ?? []
  const reviewItems = view === '/review' ? getReviewItems(course?.chapters ?? [], progress, reviewAnswers) : []
  const dueCount = reviewItems.filter(item => item.due).length
  const reviewList = reviewFilter === 'all' ? reviewItems : reviewItems.filter(item => item.due || item.answeredHere)
  const reviewed = reviewFilter === 'due' && reviewMinutes ? reviewList.slice(0, Math.floor(reviewMinutes / 2)) : reviewList

  function answer(c: Chapter, q: Question, i: number) { setProgress(p => answerQuestion(p, c, q, i)) }
  function toggleComplete(c: Chapter) {
    setProgress(p => ({ ...p, completed: p.completed.includes(c.id) ? p.completed.filter(id => id !== c.id) : [...p.completed, c.id] }))
  }
  function resetAttempt(c: Chapter) {
    setProgress(p => { const attempts = { ...p.attempts }; delete attempts[c.id]; return { ...p, attempts } })
  }
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAuth({ authenticated: false, configured: true })
  }

  return (
    <div className="app-shell">
      {/* Desktop Left Rail / Mobile Bottom 3-Tab Bar */}
      <nav className="primary-rail" aria-label="主导航">
        <a className="rail-brand" href={isServer ? '#/agent' : '#/course'} title="个人 AI 工作台">⚡</a>
        <div className="rail-tabs">
          {isServer && (
            <a href="#/agent" className={activeTab === 'agent' ? 'active' : ''}>
              <span className="rail-ico">🤖</span>
              <span>Agent</span>
            </a>
          )}
          <a href="#/drive" className={activeTab === 'drive' ? 'active' : ''}>
            <span className="rail-ico">☁️</span>
            <span>云盘</span>
          </a>
          <a href="#/course" className={activeTab === 'course' ? 'active' : ''}>
            <span className="rail-ico">📚</span>
            <span>课程</span>
          </a>
        </div>
        <div className="rail-foot">
          <button type="button" className="icon-btn" title="切换深浅色" onClick={() => setDark(d => !d)}>{dark ? '☀' : '☾'}</button>
          {isServer && <button type="button" className="icon-btn" title="退出登录" onClick={() => void logout()}>⏻</button>}
        </div>
      </nav>

      {/* Main Content Area */}
      <div className={`app-viewport ${activeTab === 'agent' ? 'viewport-agent' : 'viewport-scroll'}`}>
        {update && (
          <div className="update-banner">
            <span>工作台有新版本</span>
            <button type="button" className="btn-soft" onClick={update}>更新并重载</button>
          </div>
        )}

        {activeTab === 'agent' && isServer ? (
          <AgentHub
            health={health}
            initialConvId={handoffConv?.id}
            initialAttach={handoffConv?.attach}
            initialStudy={studyDraft}
            onExitStudy={() => setStudyDraft(null)}
            onClearInitial={() => setHandoffConv(null)}
          />
        ) : activeTab === 'drive' ? (
          isServer ? (
            <DriveHub
              rcloneRemote={health.rcloneRemote}
              onSendToAgent={(convId, attachPath) => {
                setStudyDraft(null)
                setHandoffConv({ id: convId, attach: [attachPath] })
                location.hash = '#/agent'
              }}
            />
          ) : (
            <div className="container"><UploadPage /></div>
          )
        ) : (
          <div className="container course-container">
            <div className="course-top-tools">
              <a className="back" href="#/course">半导体制造课程</a>
              <div className="settings">
                <label className="size-label" title="阅读字号">
                  <span aria-hidden="true">Aa</span>
                  <select aria-label="阅读字号" value={size} onChange={e => setSize(e.target.value)}>
                    <option value="small">小</option><option value="medium">中</option><option value="large">大</option>
                  </select>
                </label>
                <button className="theme mobile-only" onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button>
              </div>
            </div>

            {!course ? <p className="panel" role="status">正在加载课程…</p>
              : n > 0 ? chapter ? (
                <Suspense fallback={<p className="panel" role="status">正在加载章节…</p>}>
                  <Reading key={chapter.id} chapter={chapter} dark={dark} progress={progress} sectionId={sectionId}
                    onAnswer={(q, i) => answer(chapter, q, i)} onComplete={() => toggleComplete(chapter)} onReset={() => resetAttempt(chapter)}
                    onStudy={isServer ? (section, figure) => {
                      setHandoffConv(null)
                      const prompt = buildStudyPrompt(chapter, section, figure)
                      setStudyDraft({ prompt, back: figureHref(section.id) })
                      location.hash = '#/agent'
                    } : undefined} />
                </Suspense>
              ) : <section className="panel"><h1>{titles[n - 1]}</h1><p>正在撰写中</p></section>
              : view === '/pipeline' ? (
                <section className="utility pipeline-page">
                  <h1>虚拟晶圆厂</h1>
                  <Suspense fallback={<p className="panel" role="status">正在加载虚拟晶圆厂…</p>}>
                    <VirtualFab onStudy={isServer ? prompt => {
                      setHandoffConv(null)
                      setStudyDraft({ prompt, back: '#/pipeline' })
                      location.hash = '#/agent'
                    } : undefined} />
                  </Suspense>
                  <div className="pipeline-original">
                    <h2>芯片工艺流水线</h2>
                    <p className="muted">按制造目的串起章节。光刻、沉积、刻蚀与清洗会在一片晶圆上反复出现。</p>
                    <ol className="pipeline-list">{pipeline.map(step => <li key={step.label}><h2>{step.label}</h2><p>{step.text}</p>
                      <div className="tag-list">{step.chapters.map(number => <a href={chapterHref(number)} key={number}>{number} · {course.chapters[number - 1]?.title ?? titles[number - 1]}</a>)}</div>
                    </li>)}</ol>
                  </div>
                  <a className="back pipeline-back" href="#/course">← 返回课程目录</a>
                </section>
              ) : view === '/glossary' ? (
                <section className="utility">
                  <div className="reading-top-bar">
                    <h1>术语闪卡与词典</h1>
                    <div className="mode-switch" role="tablist">
                      <button type="button" className={glossaryMode === 'flash' ? 'active' : ''} onClick={() => setGlossaryMode('flash')}>🃏 翻卡记忆</button>
                      <button type="button" className={glossaryMode === 'list' ? 'active' : ''} onClick={() => setGlossaryMode('list')}>📖 词典列表</button>
                    </div>
                  </div>
                  <label className="search"><input type="search" value={query} onChange={e => { setQuery(e.target.value); setFlashIdx(0); setFlipped(false) }} placeholder="搜索中文或英文术语" /></label>
                  <p className="muted">{terms.length ? `匹配 ${terms.length} 个术语 · 已掌握 ${Object.keys(mastered).length} / ${course.terms.length}` : '没有匹配的术语'}</p>
                  {glossaryMode === 'flash' && terms.length > 0 ? (() => {
                    const safeIdx = flashIdx % terms.length
                    const item = terms[safeIdx]
                    const isMastered = !!mastered[item.term]
                    return <div className="flash-wrap">
                      <button type="button" className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(f => !f)}>
                        <span className="flash-meta">{safeIdx + 1} / {terms.length} {isMastered ? '· ✓ 已掌握' : '· 点卡片翻面'}</span>
                        {!flipped ? <div className="flash-face"><strong className="flash-term">{item.term}</strong><span className="muted">点击查看英文与大白话释义 ↻</span></div>
                          : <div className="flash-face"><strong className="flash-term">{item.term}</strong><span className="flash-en">{item.en}</span><p className="flash-brief">{item.brief}</p></div>}
                      </button>
                      <div className="flash-actions">
                        <button type="button" className="quiet" onClick={() => { setFlipped(false); setFlashIdx((safeIdx - 1 + terms.length) % terms.length) }}>← 上一张</button>
                        <button type="button" className={isMastered ? 'quiet' : 'primary'} onClick={() => {
                          setMastered(m => { const next = { ...m }; if (next[item.term]) delete next[item.term]; else next[item.term] = true; return next })
                          setFlipped(false); setFlashIdx((safeIdx + 1) % terms.length)
                        }}>{isMastered ? '取消掌握' : '✓ 记住了，下一张'}</button>
                        <button type="button" className="quiet" onClick={() => { setFlipped(false); setFlashIdx((safeIdx + 1) % terms.length) }}>下一张 →</button>
                      </div>
                    </div>
                  })() : <dl className="terms">{terms.map(t => <div className="panel" key={t.term}><dt>{t.term} <span>{t.en}</span></dt><dd>{t.brief}</dd></div>)}</dl>}
                </section>
              ) : view === '/review' ? (
                <section className="utility">
                  <h1>错题与测验复习</h1>
                  <p>答错后隔 1 天复习，答对后再隔 3 天复习。两次到期都答对即可移出。提前练习答对不计次数，答错重新计时。复习不影响章节分数。</p>
                  <div className="tag-list">{course.chapters.filter(c => c && progress.attempts[c.id]).map(c => c && <a href={chapterHref(c.number)} key={c.id}>{c.title} · {progress.attempts[c.id].score}/{c.quiz.length}</a>)}</div>
                  <div className="mode-switch" role="group" aria-label="复习范围">
                    <button type="button" aria-pressed={reviewFilter === 'due'} className={reviewFilter === 'due' ? 'active' : ''} onClick={() => setReviewFilter('due')}>今日到期 ({dueCount})</button>
                    <button type="button" aria-pressed={reviewFilter === 'all'} className={reviewFilter === 'all' ? 'active' : ''} onClick={() => setReviewFilter('all')}>全部错题</button>
                  </div>
                  {reviewFilter === 'due' && <>
                    <p className="muted">今日到期包含截至现在已到期的题（含过期）；稍后到期的题可在「全部错题」看到。</p>
                    <label>本轮预计用时 <select value={reviewMinutes} onChange={e => setReviewMinutes(Number(e.target.value) as 10 | 15 | 0)}>
                      <option value={10}>约 10 分钟 · 最多 5 题</option>
                      <option value={15}>约 15 分钟 · 最多 7 题</option>
                      <option value={0}>不限</option>
                    </select></label>
                    {reviewed.length < reviewList.length && <p className="muted">本轮先做 {reviewed.length} 道，其他到期题仍保留。</p>}
                  </>}
                  {!reviewed.length && <p className="muted">{reviewFilter === 'due' ? '目前没有到期的错题；可以在全部错题里提前练习。' : '目前没有待复习的错题。'}</p>}
                  <details className="deep">
                    <summary>按知识点回看原图（{figureConcepts.reduce((n, c) => n + c.sections.length, 0)} 节）</summary>
                    <ul>{figureConcepts.map(concept => <li key={concept.id}>
                      {concept.name}<span className="tag-list">{concept.sections.map(id => <a key={id} href={figureHref(id)}>{Number(id.slice(2,4))}.{id.split('-s')[1]} 回看原图</a>)}</span>
                    </li>)}</ul>
                  </details>
                  {reviewed.map(({ c, q }) => {
                    const figSection = figureForQuestion(q.id)
                    const concept = figSection ? conceptFor(figSection) : undefined
                    const sectionId = q.sectionId
                    const source = sectionId ? c.sections.find(s => s.id === sectionId) : undefined
                    const secLabel = sectionId ? Number(sectionId.slice(2, 4)) + '.' + sectionId.split('-s')[1] : ''
                    return <div className="review-item" key={q.id}>
                      <a className="back" href={sectionId ? figureHref(sectionId) : chapterHref(c.number)}>
                        回原文：{sectionId ? `${secLabel} 节` : `第 ${c.number} 章`}{source ? ' · ' + source.title.replace(/^\d+\.\d+\s*/, '') : ''} →
                      </a>
                      {figSection && concept && <p><a href={figureHref(figSection)}>回看原图：{concept.name}</a></p>}
                      <p className="muted">{!progress.mistakes[q.id] ? '已掌握' :
                        ((progress.history?.[q.id]?.due ?? 0) <= Date.now() ? '已到期' :
                        '下次复习 ' + new Date(progress.history![q.id].due).toLocaleString('zh-CN')) +
                        ' · 连续通过 ' + (progress.history?.[q.id]?.streak ?? 0) + '/2'}</p>
                      {reviewAnswers[q.id] === undefined && !hints[q.id] && <button type="button" className="quiet" onClick={() => setHints(h => ({ ...h, [q.id]: true }))}>先看提示（不计入到期复习）</button>}
                      {hints[q.id] && <p className="muted">提示：{figSection ? '从上方回看原图，找出支持判断的变化。' : '先区分题里改变的工艺条件、可观察结构和验证数据。'} 本次作答只记为提示后练习。</p>}
                      <QuizCard q={q} selected={reviewAnswers[q.id]} onAnswer={i => {
                        const afterHint = Boolean(hints[q.id])
                        const now = Date.now()
                        setReviewAnswers(a => ({ ...a, [q.id]: i }))
                        setProgress(p => answerQuestion(p, c, q, i, true, now, afterHint))
                        if (afterHint) setHints(({ [q.id]: used, ...rest }) => rest)
                      }} />
                    </div>
                  })}
                </section>
              ) : <CourseDashboard chapters={course.chapters} progress={progress} />}
          </div>
        )}
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
