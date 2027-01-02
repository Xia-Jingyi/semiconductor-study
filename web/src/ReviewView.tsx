import { drawTest, testScopes, type TestScope, causeStats, focusGroups, mistakeCause } from './focus'
import { conceptFor, figureConcepts, figureForQuestion, figureHref, dueRound, getReviewItems } from './review-concepts'
import { CausePicker, QuizCard } from './QuizCard'
import { lazy, Suspense, useState, useEffect, useRef } from 'react'
import { recordSelfTest, answerQuestion, chapterHref, isActiveMistake, rateFsrsReview, reviewIntervals, type FsrsRating, type Progress, type Review, type loadCourse } from './course'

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

const CalcDrills = lazy(() => import('./CalcDrills'))

export default function ReviewView({ drillId, initialTest, initialChapter, course, progress, setProgress, markCause, reviewMinutes, setReviewMinutes }: {
  drillId?: string | null
  initialTest?: boolean
  initialChapter?: string
  course: Awaited<ReturnType<typeof loadCourse>>
  progress: Progress
  setProgress: (change: (current: Progress) => Progress) => Promise<boolean>
  markCause: (id: string, reason: string) => void
  reviewMinutes: 10 | 15 | 0
  setReviewMinutes: (minutes: 10 | 15 | 0) => void
}) {
  const submittingReviews = useRef(new Set<string>())
  const [reviewAnswers, setReviewAnswers] = useState<Record<string, number>>({})
  const [roundAnswers, setRoundAnswers] = useState(new Set<string>())
  const [retries, setRetries] = useState(new Set<string>())
  const [focusId, setFocusId] = useState('')
  const [reviewFilter, setReviewFilter] = useState<'due' | 'all'>(initialChapter ? 'all' : 'due')
  const [hints, setHints] = useState<Record<string, true>>({})
  const [fsrsSnapshots, setFsrsSnapshots] = useState<Record<string, { base: Review | undefined; answeredAt: number; rating: FsrsRating }>>({})
  const [reviewNow, setReviewNow] = useState(Date.now)
  useEffect(() => {
    const refresh = () => setReviewNow(Date.now())
    refresh()
    const timer = setInterval(refresh, 30_000)
    const onVisibility = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  const reviewPlan: ReviewPlan = progress.reviewPlan ?? 'short'
  const intervals = reviewIntervals(progress)
  const drilling = drillId !== undefined
  const [testing, setTesting] = useState(!!initialTest)
  const chapter = course.chapters.find(c => c?.id === initialChapter)
  const chapters = chapter ? [chapter] : course.chapters
  const reviewItems = getReviewItems(chapters, progress, reviewAnswers, reviewNow)
    .filter(({q, answeredHere}) => !chapter || answeredHere || isActiveMistake(progress, q.id, reviewNow))
  const dueCount = reviewItems.filter(item => item.due).length
  const reviewSchedule = buildReviewSchedule(reviewItems, progress, reviewNow)
  const groups = focusGroups(chapters, progress, reviewNow)
  const causes = causeStats(chapters, progress, reviewNow)
  const byCause = causes.some(c => c.reason === focusId)
  const round = dueRound(reviewItems, reviewMinutes, roundAnswers, retries)
  const reviewed = reviewFilter === 'due' ? round.cards
    : focusId ? reviewItems.filter(({q}) => isActiveMistake(progress, q.id, reviewNow) &&
        (byCause ? mistakeCause(progress, q.id) === focusId : q.sectionId === focusId)) : reviewItems

  function returnToReview() {
    if (drilling || initialTest) {
      location.hash = '#/review' + (initialChapter ? '?chapter=' + initialChapter : '')
      return
    }
    if (!testing) return
    setReviewAnswers({})
    setRoundAnswers(new Set())
    setRetries(new Set())
    setHints({})
    setFsrsSnapshots({})
    setFocusId('')
    setReviewFilter('all')
    setReviewNow(Date.now())
    setTesting(false)
  }

  function nextRound() {
    setRetries(new Set(reviewItems.filter(i => i.due && i.answeredHere).map(i => i.q.id)))
    setRoundAnswers(new Set())
    setReviewAnswers({})
    setFsrsSnapshots({})
    setReviewNow(Date.now())
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLDivElement>('.review-item')
      first?.focus({preventScroll:true})
      first?.scrollIntoView({block:'start'})
    })
  }

  return (
    <section className="utility">
      <h1>错题与测验复习</h1>
      <div className="mode-switch" role="group" aria-label="练习模式" style={{flexWrap:'wrap'}}>
        <button className={!testing && !drilling ? 'active' : ''} aria-pressed={!testing && !drilling} onClick={returnToReview}>到期与集中复习</button>
        <button className={testing ? 'active' : ''} aria-pressed={testing} onClick={() => {
          if (drilling) location.hash = '#/review?mode=test'
          else setTesting(true)
        }}>10 题随机综合自测</button>
        <button className={drilling ? 'active' : ''} aria-pressed={drilling} onClick={() => {
          if (!drilling) location.hash = '#/review?mode=drills'
        }}>动态计算训练（12 题型）</button>
      </div>
      {drilling ? <Suspense fallback={<p role="status">正在加载动态计算训练…</p>}>
        <CalcDrills drillId={drillId}/>
      </Suspense> : testing ? <SelfTest chapters={course.chapters} setProgress={setProgress}/> : <>
      {chapter && <p className="chapter-filter">第 {chapter.number} 章 · {chapter.title}　<a href="#/review">查看全部章节</a>
        {!reviewItems.some(({q}) => isActiveMistake(progress, q.id, reviewNow)) && <strong> 本章暂无活跃错题，复练已完成。</strong>}
      </p>}
      {!chapter && <div className="review-panel">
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
            {reviewPlan==='fsrs' ? '到期答对默认记为 Good（答后可按回忆感受改选 Hard / Easy），答错记为 Again。提前答对和提示练习不改排期。持续安排复习，无固定毕业轮数。切换计划保留当前到期时间。' : <>答错后按 {intervals.join(' → ')} 天间隔复习，连续 {intervals.length} 次到期答对即可移出错题池。切换计划不改当前排期和连续通过次数；提前练习答对不计次数，答错重新计时；复习不影响章节分数。</>}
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
      </div>}

      <div className="tag-list">{chapters.filter(c => c && progress.attempts[c.id]).map(c => c && <a href={chapterHref(c.number)} key={c.id}>{c.title} · {progress.attempts[c.id].score}/{c.quiz.length}</a>)}</div>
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
      {!reviewed.length && (!chapter || reviewItems.length > 0) && <p className="muted">{reviewFilter === 'due' ? '目前没有当前到期的错题；可以在全部错题里提前练习。' : '目前没有待复习的错题。'}</p>}
      <details className="deep">
        <summary>按知识点回看原图（{figureConcepts.reduce((n, c) => n + c.sections.length, 0)} 节）</summary>
        <ul>{figureConcepts.map(concept => <li key={concept.id}>
          {concept.name}<span className="tag-list">{concept.sections.map(id => <a key={id} href={figureHref(id)}>{Number(id.slice(2,4))}.{id.split('-s')[1]} 回看原图</a>)}</span>
        </li>)}</ul>
      </details>
      {reviewed.map(({ c, q }) => {
        const figSection = q.figureSectionId ?? figureForQuestion(q.id)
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
            const baseRecord = progress.history?.[q.id]
            const tries = baseRecord?.tries
            const wasDue = inPool && dueAt <= now
            try {
              const saved = await setProgress(p => p.history?.[q.id]?.tries === tries
                ? answerQuestion(p, c, q, i, true, now, afterHint) : p)
              if (!saved) return
              if (wasDue) setRoundAnswers(ids => new Set(ids).add(q.id))
              setReviewAnswers(a => ({ ...a, [q.id]: i }))
              if (reviewPlan === 'fsrs' && wasDue && !afterHint && i === q.answerIndex) {
                setFsrsSnapshots(s => ({ ...s, [q.id]: { base: baseRecord, answeredAt: now, rating: 'good' } }))
              }
              if (afterHint) setHints(({ [q.id]: used, ...rest }) => rest)
            } finally {
              submittingReviews.current.delete(q.id)
            }
          }} />
          {reviewPlan === 'fsrs' && inPool && selected === q.answerIndex && fsrsSnapshots[q.id] && (() => {
            const snap = fsrsSnapshots[q.id]
            const days = progress.history?.[q.id]?.memory?.days
            const options: [FsrsRating, string][] = [['hard', '偏难 Hard'], ['good', '正常 Good'], ['easy', '轻松 Easy']]
            return <div className="fsrs-rating-bar" role="group" aria-label="调整本题回忆难度">
              <span>回忆难度</span>
              <div className="fsrs-rating-buttons">
                {options.map(([value, label]) => <button
                  key={value}
                  type="button"
                  aria-pressed={snap.rating === value}
                  onClick={async () => {
                    if (snap.rating === value) return
                    const saved = await setProgress(p => rateFsrsReview(p, q.id, snap.base, value, snap.answeredAt))
                    if (saved) setFsrsSnapshots(s => ({ ...s, [q.id]: { ...snap, rating: value } }))
                  }}
                >{label}</button>)}
              </div>
              {typeof days === 'number' && <small>下次间隔 {days} 天</small>}
            </div>
          })()}
        </div>
      })}
      {reviewFilter === 'due' && reviewed.length > 0 && <div className="round-footer">
        <span role="status">本轮已答 {round.done} / {reviewed.length} · {dueCount ? '仍到期 ' + dueCount + ' 题' : '当前到期题已完成'}</span>
        {round.done === reviewed.length && dueCount > 0 &&
          <button className="quiet" onClick={nextRound}>继续下一轮 →</button>}
      </div>}
      </>}
    </section>
  )
}

function SelfTest({chapters, setProgress}: {
  chapters: Awaited<ReturnType<typeof loadCourse>>['chapters']
  setProgress: (change: (current: Progress) => Progress) => Promise<boolean>
}) {
  const [scope, setScope] = useState<TestScope>('all')
  const [roundScope, setRoundScope] = useState<TestScope>('all')
  const [roundId, setRoundId] = useState(0)
  const [cards, setCards] = useState<ReturnType<typeof drawTest>>([])
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [missesOnly, setMissesOnly] = useState(false)
  const saving = useRef(new Set<string>())
  const done = Object.keys(answers).length
  const correct = cards.filter(({q}) => answers[q.id] === q.answerIndex).length
  const finished = done > 0 && done === cards.length
  function start() {
    saving.current = new Set()
    setRoundId(id => id + 1)
    setRoundScope(scope)
    setCards(drawTest(chapters, scope))
    setAnswers({})
    setMissesOnly(false)
  }
  const stats = <p role="status">{finished && '本轮完成 · '}已答 {done}/{cards.length} · 正确 {correct}
    {finished && correct < done && <button className="quiet" onClick={() => setMissesOnly(!missesOnly)}>
      {missesOnly ? '回看全部' : '回看错题（' + (done - correct) + '）'}
    </button>}
  </p>
  return <section className="focus-review self-test">
    <p className="muted">答错加入错题池，不影响章节成绩。切换模式或换组将结束本轮。</p>
    <select aria-label="自测范围" value={scope} onChange={e => setScope(e.target.value as TestScope)}>
      {Object.entries(testScopes).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
    </select>
    <button className="primary" disabled={chapters.some(c => !c)} onClick={start}>{cards.length ? '换一组' : '开始'}</button>
    {cards.length > 0 && <><h2>{testScopes[roundScope]}</h2>{stats}</>}
    {cards.map(({c,q}) => missesOnly && answers[q.id] === q.answerIndex ? null :
      <QuizCard key={`${roundId}:${q.id}`} q={q} selected={answers[q.id]} onAnswer={async i => {
        if (answers[q.id] !== undefined) return
        const pending = saving.current
        if (pending.has(q.id)) return
        pending.add(q.id)
        try {
          if (i !== q.answerIndex && !await setProgress(p => recordSelfTest(p, c, q, i))) return
          if (pending === saving.current) setAnswers(a => ({ ...a, [q.id]: i }))
        } finally {
          pending.delete(q.id)
        }
      }}/>)}
    {cards.length > 0 && stats}
  </section>
}
