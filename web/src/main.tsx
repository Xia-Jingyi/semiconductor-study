import StudySync from './StudySync'
import Pathway from './Pathway'
import StudyBackup from './StudyBackup'
import { causeStats, focusGroups, mistakeCause } from './focus'
import { buildStudyPrompt } from './figure-study'
import { conceptFor, figureConcepts, figureForQuestion, figureHref, dueRound, getReviewItems, readingTarget } from './review-concepts'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { CausePicker, QuizCard } from './QuizCard'
import type { ServerHealth } from './AgentHub'
const AgentHub = lazy(()=>import('./AgentHub').then(m=>({default:m.AgentHub})))
const DriveHub = lazy(()=>import('./DriveHub').then(m=>({default:m.DriveHub})))
const UploadPage = lazy(()=>import('./Upload').then(m=>({default:m.UploadPage})))
import { answerQuestion, chapterHref, chapterId, isActiveMistake, loadCourse, readLocal, readProgress, resetChapterAttempt, reviewIntervals, stages, storageError, titles, withStudyStorage, writeLocal, writeProgress } from './course'
import type { Chapter, Progress, Question } from './course'
import './style.css'
import './review-plan.css'

const ProcessStudio = lazy(()=>import('./ProcessStudio'))
const CourseTutor = lazy(()=>import('./CourseTutor'))
const Atlas = lazy(() => import('./Atlas'))
const BcdCourse = lazy(() => import('./BcdCourse'))
const Reading = lazy(() => import('./Reading'))
const VirtualFab = lazy(() => import('./VirtualFab'))

type ReviewPlan = 'short' | 'long' | 'fsrs'

type ReviewDayBucket = {
  key: string
  label: string
  isToday: boolean
  dueNow: number
  todayLater: number
  future: number
  total: number
}

function buildReviewSchedule(items: ReturnType<typeof getReviewItems>, progress: Progress, now: number) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const dayStarts = Array.from({ length: 8 }, (_, offset) =>
    new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset).getTime(),
  )
  const buckets: ReviewDayBucket[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(dayStarts[i])
    return {
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      label: i === 0 ? '今天' : i === 1 ? '明天' : `${d.getMonth() + 1}/${d.getDate()}`,
      isToday: i === 0,
      dueNow: 0,
      todayLater: 0,
      future: 0,
      total: 0,
    }
  })

  let poolCount = 0
  let dueNowTotal = 0
  let todayLaterTotal = 0
  let laterThan7Days = 0

  for (const { q } of items) {
    if (!progress.mistakes[q.id]) continue
    poolCount++
    const due = progress.history?.[q.id]?.due ?? 0
    if (due <= now) {
      buckets[0].dueNow++
      buckets[0].total++
      dueNowTotal++
    } else if (due < dayStarts[1]) {
      buckets[0].todayLater++
      buckets[0].total++
      todayLaterTotal++
    } else if (due >= dayStarts[7]) {
      laterThan7Days++
    } else {
      for (let i = 1; i < 7; i++) {
        if (due >= dayStarts[i] && due < dayStarts[i + 1]) {
          buckets[i].future++
          buckets[i].total++
          break
        }
      }
    }
  }

  const maxCount = Math.max(1, ...buckets.map(b => b.total))
  return { buckets, poolCount, dueNowTotal, todayLaterTotal, laterThan7Days, maxCount }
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
  const [progress, displayProgress] = useState(readProgress)
  const [storageWarning, setStorageWarning] = useState('')
  const submittingReviews = useRef(new Set<string>())
  const [dark, setDark] = useState(() => readLocal('dark', matchMedia('(prefers-color-scheme: dark)').matches))
  const [size, setSize] = useState(() => readLocal('size', 'medium'))
  const [query, setQuery] = useState('')
  const [glossaryMode, setGlossaryMode] = useState<'flash' | 'list'>('flash')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<Record<string, true>>(() => readLocal('mastered-terms', {}))
  const [update, setUpdate] = useState<() => void>()
  const [reviewAnswers, setReviewAnswers] = useState<Record<string, number>>({})
  const [roundAnswers, setRoundAnswers] = useState(new Set<string>())
  const [retries, setRetries] = useState(new Set<string>())
  const [focusId, setFocusId] = useState('')
  const [reviewFilter, setReviewFilter] = useState<'due' | 'all'>('due')
  const [reviewMinutes, setReviewMinutes] = useState<10 | 15 | 0>(10)
  const [hints, setHints] = useState<Record<string, true>>({})
  const [reviewNow, setReviewNow] = useState(Date.now)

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
      setRoundAnswers(new Set())
      setRetries(new Set())
      setHints({})
      setReviewFilter('due')
      setFocusId('')
      if (next !== '/agent') setStudyDraft(null)
      document.querySelector('.app-viewport')?.scrollTo(0, 0)
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', onRoute)
    let registration: ServiceWorkerRegistration | undefined
    let checkedAt = Date.now()
    const checkUpdate = () => {
      if (!registration || document.visibilityState !== 'visible' || !navigator.onLine ||
        Date.now() - checkedAt < 5 * 60_000) return
      checkedAt = Date.now()
      void registration.update().catch(() => {})
    }
    document.addEventListener('visibilitychange', checkUpdate)
    const refresh = registerSW({
      immediate: true,
      onRegisteredSW: (_url, sw) => { registration = sw },
      onNeedRefresh: () => setUpdate(() => () => { void refresh(true) }),
    })
    return () => {
      removeEventListener('hashchange', onRoute)
      document.removeEventListener('visibilitychange', checkUpdate)
    }
  }, [])

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; writeLocal('dark', dark) }, [dark])
  useEffect(() => { document.documentElement.dataset.size = size; writeLocal('size', size) }, [size])
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea !== localStorage) return
      if (event.key === null || event.key === 'silicon-progress' || event.key === 'silicon-learning-events') {
        void withStudyStorage(() => displayProgress(readProgress())).catch(() => displayProgress(readProgress()))
      }
      if (event.key === null || event.key === 'silicon-mastered-terms') setMastered(readLocal('mastered-terms', {}))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function setProgress(change: (current: Progress) => Progress) {
    return withStudyStorage(() => {
      const current = readProgress()
      const next = change(current)
      const write = next !== current || localStorage.getItem('silicon-progress') === null
      const result = write ? writeProgress(next) : { saved: false, warning: '' }
      displayProgress(result.warning ? readProgress() : next)
      setStorageWarning(result.warning)
      return result.saved && next !== current
    }).catch(error => {
      setStorageWarning('本次操作未保存。' + storageError(error))
      return false
    })
  }

  useEffect(() => { void setProgress(p => p) }, [])

  const isServer = Boolean(health?.serverMode)
  const { chapterPath, sectionId, fromSectionId } = readingTarget(view)
  const routeParams = new URLSearchParams(view.split('?')[1])
  const n = titles.findIndex((_, i) => chapterPath === '/' + chapterId(i + 1)) + 1
  const chapter = course?.chapters[n - 1]
  useEffect(() => {
    if (chapter && !fromSectionId) setProgress(p => p.resume === chapter.number ? p : { ...p, resume: chapter.number })
  }, [chapter, fromSectionId])

  const reviewActive = view === '/review' && health !== null && (!isServer || auth?.authenticated)
  useEffect(() => {
    if (!reviewActive) return
    const refresh = () => setReviewNow(Date.now())
    refresh()
    const timer = setInterval(refresh, 30_000)
    const onVisibility = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reviewActive])

  if (health === null) {
    return <div className="login-shell"><p className="muted">正在连接工作台…</p></div>
  }

  // On Azure server, enforce single password gate for entire workspace!
  if (isServer && !auth?.authenticated) {
    return <LoginGate dark={dark} onToggleDark={() => setDark(d => !d)} onSuccess={() => void initServer()} />
  }

  // Determine active top-level section: 'agent' | 'drive' | 'course'
  const isCourseRoute = ['/atlas','/bcd','/studio','/tutor'].includes(chapterPath) || view === '/course' || view === '/pipeline' || view === '/glossary' || view === '/review' || n > 0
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
  const reviewPlan: ReviewPlan = progress.reviewPlan ?? 'short'
  const intervals = reviewIntervals(progress)
  const reviewItems = view === '/review' ? getReviewItems(course?.chapters ?? [], progress, reviewAnswers, reviewNow) : []
  const dueCount = reviewItems.filter(item => item.due).length
  const reviewSchedule = view === '/review' ? buildReviewSchedule(reviewItems, progress, reviewNow) : null
  const groups = view === '/review' ? focusGroups(course?.chapters ?? [], progress, reviewNow) : []
  const causes = view === '/review' ? causeStats(course?.chapters ?? [], progress, reviewNow) : []
  const byCause = causes.some(c => c.reason === focusId)
  const round = dueRound(reviewItems, reviewMinutes, roundAnswers, retries)
  const reviewed = reviewFilter === 'due' ? round.cards
    : focusId ? reviewItems.filter(({q}) => isActiveMistake(progress, q.id, reviewNow) &&
        (byCause ? mistakeCause(progress, q.id) === focusId : q.sectionId === focusId)) : reviewItems

  function nextRound() {
    setRetries(new Set(reviewItems.filter(i => i.due && i.answeredHere).map(i => i.q.id)))
    setRoundAnswers(new Set())
    setReviewAnswers({})
    setReviewNow(Date.now())
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLDivElement>('.review-item')
      first?.focus({preventScroll:true})
      first?.scrollIntoView({block:'start'})
    })
  }

  function markCause(id: string, reason: string) {
    setProgress(p => ({ ...p, causes: { ...p.causes, [id]: reason } }))
  }

  function answer(c: Chapter, q: Question, i: number) {
    void setProgress(p => p.attempts[c.id]?.answers[q.id] === undefined ? answerQuestion(p, c, q, i) : p)
  }
  function toggleComplete(c: Chapter) {
    setProgress(p => ({ ...p, completed: p.completed.includes(c.id) ? p.completed.filter(id => id !== c.id) : [...p.completed, c.id] }))
  }
  function resetAttempt(c: Chapter) {
    void setProgress(p => resetChapterAttempt(p, c.id))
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
        {storageWarning && <div className="update-banner" role="alert">
          <span>{storageWarning}</span>
          <button className="btn-soft" onClick={() => setStorageWarning('')}>关闭</button>
        </div>}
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

            {isServer && course && <StudySync chapters={course.chapters} home={view==='/course'||view==='/'}/>}
            {!course ? <p className="panel" role="status">正在加载课程…</p>
              : ['/atlas','/bcd','/studio','/tutor'].includes(chapterPath) ? (
                <Suspense fallback={<p role="status">正在载入专题…</p>}>
                  {chapterPath === '/studio' ? <ProcessStudio key={view} labId={routeParams.get('lab')}/> : chapterPath === '/tutor' ?
                    <CourseTutor chapters={course.chapters} progress={progress} onStudy={isServer ? prompt=>{
                      setHandoffConv(null)
                      setStudyDraft({prompt,back:'#/tutor'})
                      location.hash='#/agent'
                    } : undefined}/> : chapterPath === '/atlas' ? <Atlas key={view} sectionId={sectionId} chapters={course.chapters} /> :
                    <BcdCourse caseId={routeParams.get('case')} chainId={routeParams.get('chain')} openCases={routeParams.get('cases') === 'open'}/>}
                </Suspense>
              ) : n > 0 ? chapter ? (
                <Suspense fallback={<p className="panel" role="status">正在加载章节…</p>}>
                  <Reading key={fromSectionId ? view : chapter.id} chapter={chapter} chapters={course?.chapters ?? []}
                    dark={dark} progress={progress} sectionId={sectionId} fromSectionId={fromSectionId}
                    onCause={markCause} onAnswer={(q, i) => answer(chapter, q, i)} onComplete={() => toggleComplete(chapter)} onReset={() => resetAttempt(chapter)}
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
                          void withStudyStorage(() => {
                            const next = readLocal<Record<string, true>>('mastered-terms', {})
                            if (next[item.term]) delete next[item.term]
                            else next[item.term] = true
                            localStorage.setItem('silicon-mastered-terms', JSON.stringify(next))
                            setMastered(next)
                          }).catch(error => setStorageWarning(storageError(error)))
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
                  <div className="review-panel">
                    <div className="review-plan-card">
                      <div className="review-card-head">
                        <h2>复习计划</h2>
                        <span className="review-plan-badge">{reviewPlan==='fsrs'?'FSRS · 动态间隔':intervals.join(' → ')+' 天 · '+intervals.length+' 轮毕业'}</span>
                      </div>
                      <div className="review-plan-switch" role="group" aria-label="复习计划">
                        <button
                          type="button"
                          className={`review-plan-option ${reviewPlan === 'short' ? 'active' : ''}`}
                          aria-pressed={reviewPlan === 'short'}
                          onClick={() => setProgress(p => ({ ...p, reviewPlan: 'short' }))}
                        >
                          <strong>标准计划</strong>
                          <span>间隔 1、3 天 · 连续 2 次到期答对毕业</span>
                        </button>
                        <button
                          type="button"
                          className={`review-plan-option ${reviewPlan === 'long' ? 'active' : ''}`}
                          aria-pressed={reviewPlan === 'long'}
                          onClick={() => setProgress(p => ({ ...p, reviewPlan: 'long' }))}
                        >
                          <strong>长期计划</strong>
                          <span>间隔 1、3、7、14、30 天 · 连续 5 次到期答对毕业</span>
                        </button>
                        <button type="button" className={'review-plan-option '+(reviewPlan==='fsrs'?'active':'')}
                          aria-pressed={reviewPlan==='fsrs'} onClick={()=>setProgress(p=>({...p,reviewPlan:'fsrs'}))}>
                          <strong>FSRS 自适应</strong><span>根据每题的遗忘与回忆记录排期</span>
                        </button>
                      </div>
                      <p className="review-plan-note">
                        {reviewPlan==='fsrs' ? '到期答对记为 Good，答错记为 Again。提前答对和提示练习不改排期。持续安排复习，无固定毕业轮数。切换计划保留当前到期时间。' : <>答错后按 {intervals.join(' → ')} 天间隔复习，连续 {intervals.length} 次到期答对即可移出错题池。切换计划不改当前排期和连续通过次数；提前练习答对不计次数，答错重新计时；复习不影响章节分数。</>}
                      </p>
                    </div>

                    {reviewSchedule && (
                      <div className="review-schedule" aria-label="未来 7 天到期分布">
                        <div className="review-card-head">
                          <h2>未来 7 天到期分布</h2>
                          <div className="review-schedule-stats">
                            <span className="review-stat-pill">错题池 {reviewSchedule.poolCount}</span>
                            <span className="review-stat-pill is-due">已到期 {reviewSchedule.dueNowTotal}</span>
                            {reviewSchedule.todayLaterTotal > 0 && (
                              <span className="review-stat-pill is-today-later">今日稍后 {reviewSchedule.todayLaterTotal}</span>
                            )}
                            {reviewSchedule.laterThan7Days > 0 && (
                              <span className="review-stat-pill">7 天后 {reviewSchedule.laterThan7Days}</span>
                            )}
                          </div>
                        </div>
                        <div className="review-dist-grid">
                          {reviewSchedule.buckets.map(day => {
                            const ariaText = day.isToday
                              ? `今天：已到期 ${day.dueNow} 题，今日稍后 ${day.todayLater} 题`
                              : `${day.label}：${day.future} 题到期`
                            return (
                              <div
                                key={day.key}
                                className={`review-dist-col ${day.isToday ? 'is-today' : ''}`}
                                title={ariaText}
                                aria-label={ariaText}
                              >
                                <span className={`review-dist-count ${day.total === 0 ? 'is-zero' : ''}`}>{day.total}</span>
                                <div className="review-dist-bar-wrap" aria-hidden="true">
                                  {day.total === 0 ? (
                                    <span className="review-dist-empty" />
                                  ) : (
                                    <div className="review-dist-stack">
                                      {day.isToday ? (
                                        <>
                                          {day.todayLater > 0 && (
                                            <span
                                              className="review-dist-seg is-today-later"
                                              style={{ height: `${(day.todayLater / reviewSchedule.maxCount) * 100}%` }}
                                            />
                                          )}
                                          {day.dueNow > 0 && (
                                            <span
                                              className="review-dist-seg is-due"
                                              style={{ height: `${(day.dueNow / reviewSchedule.maxCount) * 100}%` }}
                                            />
                                          )}
                                        </>
                                      ) : (
                                        <span
                                          className="review-dist-seg is-future"
                                          style={{ height: `${(day.future / reviewSchedule.maxCount) * 100}%` }}
                                        />
                                      )}
                                    </div>
                                  )}
                                </div>
                                <span className="review-dist-label">{day.label}</span>
                              </div>
                            )
                          })}
                        </div>
                        <div className="review-dist-legend">
                          <span><i className="review-dist-swatch is-due" aria-hidden="true" />已到期</span>
                          <span><i className="review-dist-swatch is-today-later" aria-hidden="true" />今日稍后</span>
                          <span><i className="review-dist-swatch is-future" aria-hidden="true" />未来 6 天</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="tag-list">{course.chapters.filter(c => c && progress.attempts[c.id]).map(c => c && <a href={chapterHref(c.number)} key={c.id}>{c.title} · {progress.attempts[c.id].score}/{c.quiz.length}</a>)}</div>
                  {(groups.length > 0 || focusId) && <section className="focus-review">
                    <h3>集中练习</h3>
                    <p className="muted">按待复习题数排序。每道错题可在下方标记原因，提前练习不增加连续通过次数。</p>
                    <div className="cause-filters" role="group" aria-label="活跃错题的错因分布">
                      {causes.map(({reason,count,share}) => <button key={reason} type="button"
                        aria-pressed={focusId === reason} disabled={!count && focusId !== reason}
                        onClick={() => { setFocusId(current => current === reason ? '' : reason); setReviewFilter('all') }}>
                        {reason} ({count}) · {Math.round(share*100)}%
                      </button>)}
                    </div>
                    {focusId && <p>当前专练 · {byCause ? focusId : groups.find(g => g.id === focusId)?.title ?? '本节已完成'}（{reviewed.length} 题）
                      <button className="quiet" onClick={() => setFocusId('')}>清除筛选</button>
                    </p>}
                    <select aria-label="按薄弱小节练习" value={byCause ? '' : focusId} onChange={e=>{
                      setReviewFilter('all')
                      setFocusId(e.target.value)
                    }}>
                      <option value="">全部小节</option>
                      {groups.map(g=><option key={g.id} value={g.id}>{g.title} · 待复习 {g.count} / 已练 {g.attempted}</option>)}
                      {focusId && !byCause && !groups.some(g=>g.id===focusId) && <option value={focusId}>本节已完成</option>}
                    </select>
                    <div className="focus-rows">
                      {groups.filter(g=>byCause || !focusId || g.id===focusId).slice(0,3).map(g=>
                        <button key={g.id} onClick={()=>{ setFocusId(g.id); setReviewFilter('all') }}>
                          <strong>{g.title}</strong>
                          <span>待复习 {g.count} / 已练 {g.attempted}</span>
                          <small>{g.causes.map(c=>c.reason+' '+c.count).join(' · ') || '暂未标记错因'}</small>
                        </button>)}
                    </div>
                  </section>}
                  <div className="mode-switch" role="group" aria-label="复习范围">
                    <button type="button" aria-pressed={reviewFilter === 'due'} className={reviewFilter === 'due' ? 'active' : ''} onClick={() => { setFocusId(''); setReviewFilter('due') }}>当前到期 ({dueCount})</button>
                    <button type="button" aria-pressed={!focusId && reviewFilter === 'all'} className={!focusId && reviewFilter === 'all' ? 'active' : ''} onClick={() => { setFocusId(''); setReviewFilter('all') }}>全部错题</button>
                  </div>
                  {reviewFilter === 'due' && <>
                    <p className="muted">当前到期包含截至现在已到期的题（含过期）；今日稍后及未来到期的题可在「全部错题」看到。</p>
                    <label>本轮预计用时 <select value={reviewMinutes} onChange={e => setReviewMinutes(Number(e.target.value) as 10 | 15 | 0)}>
                      <option value={10}>约 10 分钟 · 最多 5 题</option>
                      <option value={15}>约 15 分钟 · 最多 7 题</option>
                      <option value={0}>不限</option>
                    </select></label>
                    {reviewed.length < round.total && <p className="muted">本轮先做 {reviewed.length} 道，其他到期题仍保留。</p>}
                  </>}
                  {!reviewed.length && <p className="muted">{reviewFilter === 'due' ? '目前没有当前到期的错题；可以在全部错题里提前练习。' : '目前没有待复习的错题。'}</p>}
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
                    const inPool = Boolean(progress.mistakes[q.id])
                    const dueAt = progress.history?.[q.id]?.due ?? 0
                    const isDue = inPool && dueAt <= reviewNow
                    const streak = progress.history?.[q.id]?.streak ?? 0
                    const totalRounds = intervals.length
                    const remainingRounds = Math.max(1, totalRounds - streak)
                    const nextInterval = intervals[streak + 1]
                    const selected = reviewFilter === 'due' && !roundAnswers.has(q.id) ? undefined : reviewAnswers[q.id]
                    return <div className="review-item" tabIndex={-1} key={q.id}>
                      <a className="back" href={sectionId ? figureHref(sectionId) : chapterHref(c.number)}>
                        回原文：{sectionId ? `${secLabel} 节` : `第 ${c.number} 章`}{source ? ' · ' + source.title.replace(/^\d+\.\d+\s*/, '') : ''} →
                      </a>
                      {figSection && concept && <p><a href={figureHref(figSection)}>回看原图：{concept.name}</a></p>}
                      <CausePicker id={q.id} progress={progress} onCause={markCause}/>
                      <div className="review-item-meta">
                        {!inPool ? (
                          <span className="review-status-tag is-graduated">已毕业 · 已移出错题池</span>
                        ) : (
                          <>
                            <span className={`review-status-tag ${isDue ? 'is-due' : ''}`}>
                              {isDue ? '当前已到期' : '下次复习 ' + new Date(dueAt).toLocaleString('zh-CN')}
                            </span>
                            <span>连续通过 {streak} 次</span>
                            {reviewPlan==='fsrs'?<span>FSRS 动态排期</span>:<><span>剩余 {remainingRounds} 轮</span>
                            <span>{nextInterval !== undefined ? `下次到期答对隔 ${nextInterval} 天` : '下次到期答对即毕业'}</span></>}
                          </>
                        )}
                      </div>
                      {selected === undefined && !hints[q.id] && <button type="button" className="quiet" onClick={() => setHints(h => ({ ...h, [q.id]: true }))}>先看提示（不计入到期复习）</button>}
                      {hints[q.id] && <p className="muted">提示：{figSection ? '从上方回看原图，找出支持判断的变化。' : '先区分题里改变的工艺条件、可观察结构和验证数据。'} 本次作答只记为提示后练习。</p>}
                      <QuizCard q={q} selected={selected} onAnswer={async i => {
                        if (submittingReviews.current.has(q.id)) return
                        submittingReviews.current.add(q.id)
                        const afterHint = Boolean(hints[q.id])
                        const now = Date.now()
                        const tries = progress.history?.[q.id]?.tries
                        try {
                          const saved = await setProgress(p => p.history?.[q.id]?.tries === tries
                            ? answerQuestion(p, c, q, i, true, now, afterHint) : p)
                          if (!saved) return
                          if (inPool && dueAt <= now) setRoundAnswers(ids => new Set(ids).add(q.id))
                          setReviewAnswers(a => ({ ...a, [q.id]: i }))
                          if (afterHint) setHints(({ [q.id]: used, ...rest }) => rest)
                        } finally {
                          submittingReviews.current.delete(q.id)
                        }
                      }} />
                    </div>
                  })}
                  {reviewFilter === 'due' && reviewed.length > 0 && <div className="round-footer">
                    <span role="status">本轮已答 {round.done} / {reviewed.length} · {dueCount ? '仍到期 ' + dueCount + ' 题' : '当前到期题已完成'}</span>
                    {round.done === reviewed.length && dueCount > 0 &&
                      <button className="quiet" onClick={nextRound}>继续下一轮 →</button>}
                  </div>}
                </section>
              ) : <CourseDashboard chapters={course.chapters} progress={progress} />}
          </div>
        )}
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Suspense fallback={<p role="status">加载中…</p>}><App /></Suspense>)
