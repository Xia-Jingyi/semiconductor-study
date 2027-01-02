import { createEmptyCard, fsrs, Rating, State, type Grade } from 'ts-fsrs'
export type Diagram = { type: 'mermaid'; title: string; code: string }
export type Term = { term: string; en: string; brief: string }
export type Question = { figureSectionId?: string; figureFrame?: number; optionNotes?: string[]; kind?: string; bars?: { labels:string[]; values:number[]; unit:string }; sectionId: string; id: string; question: string; options: string[]; answerIndex: number; explanation: string }
export type Section = {
  id: string
  title: string
  intuition: string
  engineering: string
  keyTakeaways: string[]
  diagram?: Diagram | null
  deepDive: { title: string; bookRef: string; content: string }
}
export type Chapter = {
  id: string
  number: number
  title: string
  titleEn: string
  stage: string
  bookPages: string
  readingMinutes: number
  oneLiner: string
  pipelinePosition: string
  tldr: string[]
  overviewDiagram: Diagram
  sections: Section[]
  quiz: Question[]
  keyTerms: Term[]
}

export const titles = [
  '历史回顾、摩尔定律与芯片的未来', '现代 CMOS 工艺', '半导体材料与晶圆制备', '洁净室、晶圆清洗与良率',
  '光刻', '半导体与绝缘体界面', '半导体掺杂与扩散', '离子注入', '刻蚀与化学机械抛光',
  '薄膜沉积', '后端互连工艺',
]
export const stages = [
  { name: '建立全局地图', description: '从芯片历史到现代 CMOS', first: 1, last: 2 },
  { name: '晶圆与洁净室', description: '准备合格的材料和制造环境', first: 3, last: 4 },
  { name: '核心工艺流水线', description: '从图形转移到多层互连', first: 5, last: 11 },
]
export const chapterId = (n: number) => 'ch' + String(n).padStart(2, '0')
export const chapterHref = (n: number) => '#/' + chapterId(n)

async function content(name: string): Promise<unknown> {
  try {
    const response = await fetch(new URL('data/' + name + '.json', new URL(import.meta.env.BASE_URL, location.href)))
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

function isChapter(value: unknown, n: number): value is Chapter {
  const c = value as Partial<Chapter> | null
  return !!c && c.id === chapterId(n) && c.number === n && typeof c.title === 'string'
    && Array.isArray(c.sections) && Array.isArray(c.quiz) && Array.isArray(c.tldr) && Array.isArray(c.keyTerms)
}

function isTerm(value: unknown): value is Term {
  const t = value as Partial<Term> | null
  return !!t && typeof t.term === 'string' && typeof t.en === 'string' && typeof t.brief === 'string'
}

export async function loadCourse() {
  const [chapters, glossary] = await Promise.all([
    Promise.all(titles.map(async (_, i) => {
      const value = await content(chapterId(i + 1))
      return isChapter(value, i + 1) ? value : null
    })),
    content('glossary'),
  ])
  const list = Array.isArray(glossary) ? glossary : (glossary as { terms?: unknown[] } | null)?.terms
  const terms = new Map<string, Term>()
  for (const entry of [...chapters.flatMap(c => c?.keyTerms ?? []), ...(Array.isArray(list) ? list : [])]) {
    if (isTerm(entry)) terms.set(entry.term.normalize('NFKC').replace(/\s+/g, ''), entry)
  }
  return { chapters, terms: [...terms.values()] }
}

export type Attempt = { answers: Record<string, number>; score: number }
const scheduler = fsrs({enable_short_term:false, enable_fuzz:false})
export type Memory = { stability:number; difficulty:number; last:number; reps:number; lapses:number; days:number }
export type Review = { memory?:Memory; due: number; streak: number; tries: number; firstCorrect: boolean }
export type FsrsRating = 'hard' | 'good' | 'easy'
type LearningEventKind = 'lesson-quiz' | 'due-review' | 'early-practice' | 'hint-practice'
type LearningEvent = { kind: LearningEventKind; time: number; questionId: string; option: number; correct: boolean }
type LearningLog = { version: 1; events: LearningEvent[] }
export type Progress = { causes?: Record<string,string>; learningLog?: LearningLog; history?: Record<string, Review>; completed: string[]; attempts: Record<string, Attempt>; mistakes: Record<string, true>; resume: number | null; reviewPlan?: 'short' | 'long' | 'fsrs' }
export const initialProgress: Progress = { completed: [], attempts: {}, mistakes: {}, resume: null }

const reviewSchedules = {
  short: Object.freeze([1, 3]),
  long: Object.freeze([1, 3, 7, 14, 30]),
} as const
const day = 86400000
const maxDate = 8.64e15

export function isActiveMistake(progress: Progress, id: string, now = Date.now()) {
  if (!progress.mistakes[id]) return false
  const record = progress.history?.[id]
  return progress.reviewPlan !== 'fsrs' || !record?.streak || record.due <= now
}

export function resetChapterAttempt(progress: Progress, id: string): Progress {
  if (!progress.attempts[id]) return progress
  const { [id]: discarded, ...attempts } = progress.attempts
  return { ...progress, attempts }
}

export function reviewIntervals(progress: Progress): readonly number[] {
  return progress.reviewPlan === 'long' ? reviewSchedules.long : reviewSchedules.short
}

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem('silicon-' + key) ?? 'null') ?? fallback } catch { return fallback }
}

export function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem('silicon-' + key, JSON.stringify(value)) } catch { /* Private browsing or full storage. */ }
}

export function readProgress(): Progress {
  return { ...readLocal('progress', initialProgress), learningLog: readLocal<LearningLog | undefined>('learning-events', undefined) }
}

export function writeProgress(progress: Progress) {
  const { learningLog, ...legacyProgress } = progress
  const key = 'silicon-progress'
  const before = localStorage.getItem(key)
  const next = JSON.stringify(legacyProgress)
  if (before !== next) localStorage.setItem(key, next)
  try {
    if (learningLog && learningLog.version === 1 && Array.isArray(learningLog.events)) {
      const events = JSON.stringify(learningLog)
      if (localStorage.getItem('silicon-learning-events') !== events) localStorage.setItem('silicon-learning-events', events)
    }
  } catch (error) {
    return { saved: before !== next, warning: '本次练习统计未保存。' + storageError(error) }
  }
  return { saved: true, warning: '' }
}

// Serialize read/modify/write across course tabs when Web Locks are available.
export async function withStudyStorage<T>(work: () => T): Promise<T> {
  return navigator.locks ? navigator.locks.request('silicon-study-storage', work) : work()
}

export function storageError(error: unknown) {
  return error instanceof DOMException && error.name === 'QuotaExceededError'
    ? '浏览器存储空间已满。请先导出已有进度的 JSON 备份，再清理旧缓存。'
    : '无法写入本机学习记录，请检查浏览器存储权限。'
}

const fsrsGrades: Record<FsrsRating, Grade> = {
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
}

function advanceMemory(previous: Review | undefined, now: number, correct: boolean, grade?: Grade): Memory {
  // Translate the clock to a bounded timeline so a rollback or a large date
  // jump cannot give FSRS negative elapsed time or overflow its Date arithmetic.
  const at = new Date(36500 * day)
  const card = createEmptyCard(at)
  const old = previous?.memory
  if (old && Number.isFinite(old.last) && old.stability > 0 && old.difficulty >= 1 && old.difficulty <= 10) {
    Object.assign(card, {
      stability: old.stability, difficulty: old.difficulty, reps: old.reps, lapses: old.lapses,
      scheduled_days: old.days, last_review: new Date(+at - Math.min(36500 * day, Math.max(0, now - old.last))),
      state: State.Review,
    })
  } else if (previous?.streak && previous.due > 0) {
    // Reuse the common fixed-plan interval as a conservative stability estimate.
    const days = reviewSchedules.long[Math.min(previous.streak, reviewSchedules.long.length - 1)]
    Object.assign(card, {
      stability: days, difficulty: 5, reps: previous.streak, scheduled_days: days,
      last_review: new Date(+at - Math.min(36500 * day, days * day + Math.max(0, now - previous.due))),
      state: State.Review,
    })
  }
  const rating = grade ?? (correct ? Rating.Good : Rating.Again)
  const next = scheduler.next(card, at, rating).card
  return { stability: next.stability, difficulty: next.difficulty, reps: next.reps,
    lapses: next.lapses, days: next.scheduled_days, last: Math.max(now, old?.last ?? 0) }
}

// Re-schedule an already-passed due FSRS review from its pre-answer state without changing tries or logs.
export function rateFsrsReview(
  progress: Progress,
  questionId: string,
  baseHistory: Review | undefined,
  rating: FsrsRating,
  now = Date.now(),
): Progress {
  if (progress.reviewPlan !== 'fsrs' || !progress.mistakes[questionId]) return progress
  const current = progress.history?.[questionId]
  if (!current || current.streak < 1) return progress
  const grade = fsrsGrades[rating]
  if (!grade) return progress
  const stamp = Number.isFinite(now) ? Math.trunc(Math.max(0, Math.min(maxDate, now))) : Date.now()
  const memory = advanceMemory(baseHistory, stamp, true, grade)
  const due = Math.min(maxDate, memory.last + memory.days * day)
  return {
    ...progress,
    history: {
      ...progress.history,
      [questionId]: { ...current, memory, due },
    },
  }
}

// A correct self-test answer only contributes to the in-memory round.
export function recordSelfTest(p: Progress, c: Chapter, q: Question, option: number) {
  return option === q.answerIndex ? p : answerQuestion(p, c, q, option, true)
}

export function answerQuestion(progress: Progress, chapter: Chapter, question: Question, option: number, review = false, now = Date.now(), afterHint = false): Progress {
  now = Number.isFinite(now) ? Math.trunc(Math.max(0, Math.min(maxDate, now))) : Date.now()
  const due = Boolean(progress.mistakes[question.id]) && now >= (progress.history?.[question.id]?.due ?? 0)
  const kind = afterHint ? 'hint-practice' : !review ? 'lesson-quiz' : due ? 'due-review' : 'early-practice'
  const correct = option === question.answerIndex
  // Keep the latest local events without inferring historical attempts or changing old scores.
  const log = progress.learningLog
  const last = log?.events?.at(-1)
  if (last?.time === now && last.questionId === question.id && last.option === option &&
      (last.kind === kind || (last.kind === 'due-review' && kind === 'early-practice'))) return progress
  const learningLog: LearningLog = log && log.version !== 1 ? log : {
    version: 1,
    events: [...(Array.isArray(log?.events) ? log.events.slice(-499) : []), {kind,time:now,questionId:question.id,option,correct}],
  }
  if (afterHint) return { ...progress, learningLog }
  const answers = { ...progress.attempts[chapter.id]?.answers, [question.id]: option }
  const score = chapter.quiz.filter(q => answers[q.id] === q.answerIndex).length
  const mistakes = { ...progress.mistakes }
  const previous = progress.history?.[question.id]
  const intervals = reviewIntervals(progress)
  const state: Review = {
    due: previous?.due ?? 0, streak: previous?.streak ?? 0,
    tries: (previous?.tries ?? 0) + 1,
    firstCorrect: previous?.firstCorrect ?? (!mistakes[question.id] && correct),
  }
  state.memory = previous?.memory
  const scheduled = !correct || (review && due)
  if (scheduled && (progress.reviewPlan === 'fsrs' || state.memory)) {
    state.memory = advanceMemory(previous, now, correct)
  }
  if (progress.reviewPlan === 'fsrs' && scheduled) {
    state.due = Math.min(maxDate, state.memory!.last + state.memory!.days * day)
    state.streak = correct ? state.streak + 1 : 0
    mistakes[question.id] = true
  } else if (!correct) {
    mistakes[question.id] = true
    state.streak = 0
    state.due = Math.min(maxDate, Math.max(now, state.memory?.last ?? 0) + intervals[0] * day)
  } else if (review && mistakes[question.id] && now >= state.due) {
    state.streak++
    if (state.streak >= intervals.length) delete mistakes[question.id]
    else state.due = Math.min(maxDate, now + intervals[state.streak] * day)
    if (state.memory) state.due = Math.max(state.due, state.memory.last)
  }
  if (!state.memory) delete state.memory
  const attempts = review ? progress.attempts : { ...progress.attempts, [chapter.id]: { answers, score } }
  return { ...progress, attempts, mistakes, learningLog, history: { ...progress.history, [question.id]: state } }
}
