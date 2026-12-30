import type { Chapter, Progress, Section } from './course'
import { prerequisites } from './prerequisites'
import { figureHref } from './review-concepts'

export type SectionProgress = {
  id: string
  title: string
  chapterNumber: number
  total: number
  tried: number
  missed: number
  due: number
  credit: number
  coverage: number
  mastery: number | null
  sampleThin: boolean
  status: 'unstarted' | 'weak' | 'partial' | 'solid'
}

export type PathRecommendation = {
  group: 'due' | 'prereq' | 'weak' | 'next' | 'practice'
  sectionId?: string
  href: string
  title: string
  reason: string
  badge: string
}

export function sectionProgress(chapter: Chapter, section: Section, progress: Progress, now: number): SectionProgress {
  const questions = chapter.quiz.filter(q => q.sectionId === section.id)
  const answers = progress.attempts[chapter.id]?.answers
  let tried = 0, credit = 0, due = 0, missed = 0
  for (const q of questions) {
    const history = progress.history?.[q.id]
    const answer = answers?.[q.id]
    if (progress.mistakes[q.id]) {
      tried++
      if (!history?.streak) missed++
      if (history?.streak) credit += Math.min(1, history.streak / 2)
      if ((history?.due ?? 0) <= now) due++
    } else if (history || answer !== undefined) {
      tried++
      if (history?.firstCorrect || history?.streak || answer === q.answerIndex) credit++
    }
  }
  const total = questions.length
  const coverage = total ? Math.round(100 * tried / total) : 0
  const mastery = tried ? Math.round(100 * credit / tried) : null
  const sampleThin = tried > 0 && tried < total && (tried < 2 || coverage < 50)
  const status = mastery === null ? 'unstarted'
    : missed > 0 || mastery < 70 ? 'weak'
      : tried < total ? 'partial' : 'solid'
  return { id: section.id, title: section.title, chapterNumber: chapter.number,
    total, tried, missed, due, credit, coverage, mastery, sampleThin, status }
}

export const shortSectionTitle = (title: string) => title.split('：')[0]

export function compareWeakness(a: SectionProgress, b: SectionProgress) {
  return b.missed - a.missed || (a.mastery ?? 101) - (b.mastery ?? 101)
}

function loggedChapter(chapters: Chapter[], progress: Progress) {
  const questionChapters = new Map(chapters.flatMap(c => c.quiz.map(q => [q.id, c.number] as const)))
  const recent = (progress.learningLog?.events ?? [])
    .filter(event => Number.isFinite(event.time) && questionChapters.has(event.questionId))
    .reverse()
    .sort((a, b) => Number(a.kind === 'hint-practice') - Number(b.kind === 'hint-practice') || b.time - a.time)[0]
  return recent && questionChapters.get(recent.questionId)
}

export function learningPath(chapters: (Chapter | null)[], progress: Progress, now = Date.now()) {
  const loaded = chapters.filter(c => c !== null).sort((a, b) => a.number - b.number)
  const anchorChapterNumber = loaded.find(c => c.number === progress.resume)?.number
    ?? loggedChapter(loaded, progress)
    ?? loaded.filter(c => Object.keys(progress.attempts[c.id]?.answers ?? {}).length > 0).at(-1)?.number
    ?? loaded[0]?.number
  const sections = loaded.flatMap(c => c.sections.map(s => sectionProgress(c, s, progress, now)))
  const distance = (s: SectionProgress) => Math.abs(s.chapterNumber - (anchorChapterNumber ?? s.chapterNumber))
  const weak = sections.filter(s => s.status === 'weak').sort((a, b) =>
    compareWeakness(a, b) || distance(a) - distance(b))[0]
  const byId = new Map(sections.map(s => [s.id, s]))
  const parents = weak ? (prerequisites[weak.id] ?? []).map(id => byId.get(id)).filter(s => s !== undefined) : []
  const prior = parents.filter(s => s.status === 'weak').sort(compareWeakness)[0]
    ?? parents.find(s => s.status === 'unstarted')
  const next = anchorChapterNumber === undefined ? undefined : [
    ...sections.filter(s => s.chapterNumber >= anchorChapterNumber),
    ...sections.filter(s => s.chapterNumber < anchorChapterNumber),
  ].find(s => s.tried < s.total && s.id !== prior?.id && s.id !== weak?.id)
  const dueTotal = sections.reduce((count, s) => count + s.due, 0)
  const queue: PathRecommendation[] = []
  if (dueTotal) queue.push({
    group: 'due', href: '#/review', badge: '到期复习', title: `${dueTotal} 道到期错题`,
    reason: `当前有 ${dueTotal} 道错题已到期，可以先复习。`,
  })
  if (prior && weak) queue.push({
    group: 'prereq', sectionId: prior.id, href: figureHref(prior.id, weak.id), badge: '补前置', title: prior.title,
    reason: `${shortSectionTitle(weak.title)}的前置。本节${prior.status === 'unstarted'
      ? '尚未练习'
      : `已练表现 ${prior.mastery}%${prior.missed ? `，${prior.missed} 题待巩固` : ''}`}。`,
  })
  if (weak) queue.push({
    group: 'weak', sectionId: weak.id, href: figureHref(weak.id), badge: weak.missed ? '待纠正错题' : '待巩固错题', title: weak.title,
    reason: weak.missed ? `本节有 ${weak.missed} 题未纠正，已练表现 ${weak.mastery}%。`
      : `已练表现 ${weak.mastery}%，建议继续巩固。`,
  })
  if (next) queue.push({
    group: 'next', sectionId: next.id, href: figureHref(next.id), badge: '继续练习', title: next.title,
    reason: `${next.chapterNumber === anchorChapterNumber ? '延续' : '继续'}第 ${next.chapterNumber} 章进度，还剩 ${next.total - next.tried} 题未练。`,
  })
  if (!queue.length && sections.length) queue.push({
    group: 'practice', href: '#/bcd?cases=open', badge: '工程实训', title: 'BCD 工程实战',
    reason: '试着独立分析一次工程异常。',
  })
  return { sections, anchorChapterNumber, dueTotal, weak, prior, next, queue }
}
