export type Diagram = { type: 'mermaid'; title: string; code: string }
export type Term = { term: string; en: string; brief: string }
export type Question = { sectionId: string; id: string; question: string; options: string[]; answerIndex: number; explanation: string }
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
type Review = { due: number; streak: number; tries: number; firstCorrect: boolean }
export type Progress = { history?: Record<string, Review>; completed: string[]; attempts: Record<string, Attempt>; mistakes: Record<string, true>; resume: number | null }
export const initialProgress: Progress = { completed: [], attempts: {}, mistakes: {}, resume: null }

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem('silicon-' + key) ?? 'null') ?? fallback } catch { return fallback }
}

export function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem('silicon-' + key, JSON.stringify(value)) } catch { /* Private browsing or full storage. */ }
}

export function answerQuestion(progress: Progress, chapter: Chapter, question: Question, option: number, review = false, now = Date.now()): Progress {
  const answers = { ...progress.attempts[chapter.id]?.answers, [question.id]: option }
  const score = chapter.quiz.filter(q => answers[q.id] === q.answerIndex).length
  const mistakes = { ...progress.mistakes }
  const previous = progress.history?.[question.id]
  const correct = option === question.answerIndex
  const state = {
    due: previous?.due ?? 0, streak: previous?.streak ?? 0,
    tries: (previous?.tries ?? 0) + 1,
    firstCorrect: previous?.firstCorrect ?? (!mistakes[question.id] && correct),
  }
  if (!correct) {
    mistakes[question.id] = true
    state.streak = 0
    state.due = now + 86400000
  } else if (review && mistakes[question.id] && now >= state.due) {
    state.streak++
    if (state.streak >= 2) delete mistakes[question.id]
    else state.due = now + 3 * 86400000
  }
  const attempts = review ? progress.attempts : { ...progress.attempts, [chapter.id]: { answers, score } }
  return { ...progress, attempts, mistakes, history: { ...progress.history, [question.id]: state } }
}
