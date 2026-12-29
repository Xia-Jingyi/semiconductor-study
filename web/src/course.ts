import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs'
export type Diagram = { type: 'mermaid'; title: string; code: string }
export type Term = { term: string; en: string; brief: string }
export type Question = { optionNotes?: string[]; kind?: string; bars?: { labels:string[]; values:number[]; unit:string }; sectionId: string; id: string; question: string; options: string[]; answerIndex: number; explanation: string }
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
type Memory = { stability:number; difficulty:number; last:number; reps:number; lapses:number; days:number }
type Review = { memory?:Memory; due: number; streak: number; tries: number; firstCorrect: boolean }
type LearningEventKind = 'lesson-quiz' | 'due-review' | 'early-practice' | 'hint-practice'
type LearningEvent = { kind: LearningEventKind; time: number; questionId: string; option: number; correct: boolean }
type LearningLog = { version: 1; events: LearningEvent[] }
export type Progress = { causes?: Record<string,string>; learningLog?: LearningLog; history?: Record<string, Review>; completed: string[]; attempts: Record<string, Attempt>; mistakes: Record<string, true>; resume: number | null; reviewPlan?: 'short' | 'long' | 'fsrs' }
export const initialProgress: Progress = { completed: [], attempts: {}, mistakes: {}, resume: null }

const reviewSchedules = {
  short: Object.freeze([1, 3]),
  long: Object.freeze([1, 3, 7, 14, 30]),
} as const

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
  writeLocal('progress', legacyProgress)
  if (learningLog?.version === 1 && Array.isArray(learningLog.events)) writeLocal('learning-events', learningLog)
}

export function answerQuestion(progress: Progress, chapter: Chapter, question: Question, option: number, review = false, now = Date.now(), afterHint = false): Progress {
  const due = Boolean(progress.mistakes[question.id]) && now >= (progress.history?.[question.id]?.due ?? 0)
  const kind = afterHint ? 'hint-practice' : !review ? 'lesson-quiz' : due ? 'due-review' : 'early-practice'
  const correct = option === question.answerIndex
  // Keep the latest local events without inferring historical attempts or changing old scores.
  const log = progress.learningLog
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
  if (progress.reviewPlan === 'fsrs' && (!correct || (review && due))) {
    const old = previous?.memory
    const card = createEmptyCard(new Date(now))
    if (old) Object.assign(card, {
      stability:old.stability, difficulty:old.difficulty, reps:old.reps, lapses:old.lapses,
      scheduled_days:old.days, last_review:new Date(old.last), due:new Date(state.due), state:State.Review,
    })
    const next = scheduler.next(card, new Date(now), correct ? Rating.Good : Rating.Again).card
    state.memory = { stability:next.stability, difficulty:next.difficulty, reps:next.reps,
      lapses:next.lapses, days:next.scheduled_days, last:now }
    state.due = next.due.getTime()
    state.streak = correct ? state.streak + 1 : 0
    mistakes[question.id] = true
  } else if (!correct) {
    mistakes[question.id] = true
    state.streak = 0
    state.due = now + intervals[0] * 86400000
  } else if (review && mistakes[question.id] && now >= state.due) {
    state.streak++
    if (state.streak >= intervals.length) delete mistakes[question.id]
    else state.due = now + intervals[state.streak] * 86400000
  }
  if (previous?.memory && correct && !(review && due)) state.memory = previous.memory
  const attempts = review ? progress.attempts : { ...progress.attempts, [chapter.id]: { answers, score } }
  return { ...progress, attempts, mistakes, learningLog, history: { ...progress.history, [question.id]: state } }
}
