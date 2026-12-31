import LoginGate from './LoginGate'
import StudySync from './StudySync'
import { buildStudyPrompt } from './figure-study'
import { figureHref, courseRoute } from './review-concepts'
import GlobalSearch from './GlobalSearch'
import CourseDashboard from './CourseDashboard'
import GlossaryView, { useGlossary } from './GlossaryView'
import NotesView from './NotesView'
import { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import type { ServerHealth } from './AgentHub'
const AgentHub = lazy(()=>import('./AgentHub').then(m=>({default:m.AgentHub})))
const DriveHub = lazy(()=>import('./DriveHub').then(m=>({default:m.DriveHub})))
const UploadPage = lazy(()=>import('./Upload').then(m=>({default:m.UploadPage})))
import { answerQuestion, chapterHref, chapterId, loadCourse, readLocal, readProgress, resetChapterAttempt, storageError, titles, withStudyStorage, writeLocal, writeProgress } from './course'
import type { Chapter, Progress, Question } from './course'
import './style.css'
import './review-plan.css'

const ProcessStudio = lazy(()=>import('./ProcessStudio'))
const CourseTutor = lazy(()=>import('./CourseTutor'))
const Atlas = lazy(() => import('./Atlas'))
const BcdCourse = lazy(() => import('./BcdCourse'))
const ReviewView = lazy(() => import('./ReviewView'))
const Reading = lazy(() => import('./Reading'))
const VirtualFab = lazy(() => import('./VirtualFab'))

const route = () => location.hash.slice(1) || '/'
const pipeline = [
  { label: '准备材料与环境', text: '从单晶制备晶圆，用洁净环境、清洗和吸杂控制污染。', chapters: [3, 4] },
  { label: '转移图形', text: '用光刻定义窗口，让接下来的工艺只在指定位置发生。', chapters: [5] },
  { label: '形成界面与活性区', text: '构筑绝缘界面，利用掺杂、离子注入和退火控制电性。', chapters: [6, 7, 8] },
  { label: '构筑并整平薄膜', text: '反复沉积与刻蚀材料，用化学机械抛光恢复平坦表面。', chapters: [9, 10] },
  { label: '连接晶体管', text: '制作接触孔、通孔与多层金属互连，最后覆盖保护层。', chapters: [11] },
]

function App() {
  const [view, setView] = useState(route)
  const [searchVisit, setSearchVisit] = useState(0)
  // Reapply filters when the user edited the page but chooses the same URL again.
  function openResult(href: string) {
    if (location.hash === href) {
      setSearchVisit(n => n + 1)
      document.querySelector('.app-viewport')?.scrollTo(0, 0)
    } else location.hash = href
  }
  const pageKey = view + ':' + searchVisit
  const [health, setHealth] = useState<ServerHealth | null>(null)
  const [auth, setAuth] = useState<{ authenticated: boolean; configured: boolean } | null>(null)
  const [course, setCourse] = useState<Awaited<ReturnType<typeof loadCourse>>>()
  const [progress, displayProgress] = useState(readProgress)
  const [storageWarning, setStorageWarning] = useState('')
  const [dark, setDark] = useState(() => readLocal('dark', matchMedia('(prefers-color-scheme: dark)').matches))
  const [size, setSize] = useState(() => readLocal('size', 'medium'))
  const glossary = useGlossary()
  const { setMastered } = glossary
  const [update, setUpdate] = useState<() => void>()
  const [reviewMinutes, setReviewMinutes] = useState<10 | 15 | 0>(10)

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
    if (location.hostname.endsWith('.github.io')) setHealth({ serverMode: false })
    else if (navigator.onLine) void initServer()
    else {
      setHealth({ serverMode: false })
      addEventListener('online', initServer, { once: true })
    }
    loadCourse().then(setCourse)
    const onRoute = () => {
      const next = route()
      setView(next)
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
      removeEventListener('online', initServer)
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
  const { chapterPath, sectionId, fromSectionId, params: routeParams, coursePage, initialChapter } = courseRoute(view)
  const drilling = routeParams.get('mode') === 'drills'
  const initialQuery = routeParams.get('q') ?? ''
  const n = titles.findIndex((_, i) => chapterPath === '/' + chapterId(i + 1)) + 1
  const chapter = course?.chapters[n - 1]
  useEffect(() => {
    if (chapter && !fromSectionId) setProgress(p => p.resume === chapter.number ? p : { ...p, resume: chapter.number })
  }, [chapter, fromSectionId])

  if (health === null) {
    return <div className="login-shell"><p className="muted">正在连接工作台…</p></div>
  }

  // On Azure server, enforce single password gate for entire workspace!
  if (isServer && !auth?.authenticated) {
    return <LoginGate dark={dark} onToggleDark={() => setDark(d => !d)} onSuccess={() => void initServer()} />
  }

  // Determine active top-level section: 'agent' | 'drive' | 'course'
  const isCourseRoute = coursePage || n > 0
  const isDriveRoute = chapterPath === '/drive' || chapterPath === '/upload'
  const activeTab: 'agent' | 'drive' | 'course' = isCourseRoute
    ? 'course'
    : isDriveRoute
      ? 'drive'
      : isServer
        ? 'agent'
        : 'course'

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
                {course && <GlobalSearch course={course} navigate={openResult} />}
                <label className="size-label" title="阅读字号">
                  <span aria-hidden="true">Aa</span>
                  <select aria-label="阅读字号" value={size} onChange={e => setSize(e.target.value)}>
                    <option value="small">小</option><option value="medium">中</option><option value="large">大</option>
                  </select>
                </label>
                <button className="theme mobile-only" onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button>
              </div>
            </div>

            {isServer && course && <StudySync chapters={course.chapters} home={chapterPath==='/course'||chapterPath==='/'}/>}
            {!course ? <p className="panel" role="status">正在加载课程…</p>
              : ['/atlas','/bcd','/studio','/tutor'].includes(chapterPath) ? (
                <Suspense fallback={<p role="status">正在载入专题…</p>}>
                  {chapterPath === '/studio' ? <ProcessStudio key={pageKey} labId={routeParams.get('lab')}/> : chapterPath === '/tutor' ?
                    <CourseTutor chapters={course.chapters} progress={progress} onStudy={isServer ? prompt=>{
                      setHandoffConv(null)
                      setStudyDraft({prompt,back:'#/tutor'})
                      location.hash='#/agent'
                    } : undefined}/> : chapterPath === '/atlas' ? <Atlas key={pageKey} initialQuery={initialQuery} initialMode={routeParams.get('mode')} sectionId={sectionId} chapters={course.chapters} /> :
                    <BcdCourse key={routeParams.get('guide') === 'wafermap' ? 'wafermap' : pageKey} wafer={routeParams.get('wafer')} initialQuery={initialQuery} guide={routeParams.get('guide')} caseId={routeParams.get('case')} chainId={routeParams.get('chain')} openCases={routeParams.get('cases') === 'open'}/>}
                </Suspense>
              ) : n > 0 ? chapter ? (
                <Suspense fallback={<p className="panel" role="status">正在加载章节…</p>}>
                  <Reading key={pageKey} chapter={chapter} chapters={course?.chapters ?? []}
                    progress={progress} sectionId={sectionId} fromSectionId={fromSectionId}
                    onCause={markCause} onAnswer={(q, i) => answer(chapter, q, i)} onComplete={() => toggleComplete(chapter)} onReset={() => resetAttempt(chapter)}
                    onStudy={isServer ? (section, figure) => {
                      setHandoffConv(null)
                      const prompt = buildStudyPrompt(chapter, section, figure)
                      setStudyDraft({ prompt, back: figureHref(section.id) })
                      location.hash = '#/agent'
                    } : undefined} />
                </Suspense>
              ) : <section className="panel"><h1>{titles[n - 1]}</h1><p>正在撰写中</p></section>
              : chapterPath === '/pipeline' ? (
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
              ) : chapterPath === '/glossary' ? (
                <GlossaryView key={pageKey} initialQuery={routeParams.get('q')} course={course} state={glossary} setStorageWarning={setStorageWarning} />
              ) : chapterPath === '/notes' ? (
                <NotesView key={pageKey} initialQuery={initialQuery} chapters={course.chapters} />
              ) : chapterPath === '/review' ? (
                <Suspense fallback={<p role="status">正在加载复习题…</p>}>
                  <ReviewView key={drilling ? 'drills' : pageKey} initialChapter={initialChapter}
                    drillId={drilling ? routeParams.get('drill') : undefined} initialTest={routeParams.get('mode') === 'test'}
                    course={course} progress={progress} setProgress={setProgress} markCause={markCause}
                    reviewMinutes={reviewMinutes} setReviewMinutes={setReviewMinutes} />
                </Suspense>
              ) : <CourseDashboard terms={course.terms} chapters={course.chapters} progress={progress} />}
          </div>
        )}
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Suspense fallback={<p role="status">加载中…</p>}><App /></Suspense>)
