import type { Chapter, Question, Section } from './course'

export type ReadingMode = 'cards' | 'full'

export const CARD_IDS = {
  intro: 'intro',
  lithography: 'lithography',
  etch: 'etch',
  practice: 'practice',
  finish: 'finish',
  section: (sectionId: string) => 'section:' + sectionId,
  quiz: (questionId: string) => 'quiz:' + questionId,
} as const

export type DeckCard =
  | { id: string; kind: 'intro' }
  | { id: string; kind: 'section'; section: Section; secIndex: number }
  | { id: string; kind: 'lithography' }
  | { id: string; kind: 'etch' }
  | { id: string; kind: 'practice' }
  | { id: string; kind: 'quiz'; question: Question; qIndex: number; quizNumber: number }
  | { id: string; kind: 'finish' }

export function buildDeckCards(chapter: Chapter): DeckCard[] {
  const cards: DeckCard[] = [{ id: CARD_IDS.intro, kind: 'intro' }]
  const totalSec = chapter.sections.length
  let quizNumber = 0
  chapter.sections.forEach((section, secIndex) => {
    cards.push({ id: CARD_IDS.section(section.id), kind: 'section', section, secIndex })
    if (section.id === 'ch05-s3') cards.push({ id: CARD_IDS.lithography, kind: 'lithography' })
    if (section.id === 'ch09-s1') cards.push({ id: CARD_IDS.etch, kind: 'etch' })
    chapter.quiz.forEach((question, qIndex) => {
      // Older cached chapters without section links get a final quiz.
      const target = chapter.sections.find(s => s.id === question.sectionId) ?? chapter.sections[totalSec - 1]
      if (target === section) {
        cards.push({ id: CARD_IDS.quiz(question.id), kind: 'quiz', question, qIndex, quizNumber: ++quizNumber })
      }
    })
  })
  cards.push({ id: CARD_IDS.practice, kind: 'practice' })
  cards.push({ id: CARD_IDS.finish, kind: 'finish' })
  return cards
}

export type ChapterReadingState = {
  cardId: string
  sectionId: string
  visitedCards: string[]
  visitedSections: string[]
}

export type ReadingStore = {
  version: 1
  chapters: Record<string, unknown>
}

export type ReadingProgress = {
  readSections: number
  totalSections: number
  percent: number
  complete: boolean
  visitedContentCards: number
  totalContentCards: number
}

export const READING_POSITION_STORAGE_KEY = 'silicon-reading-position'
const READING_MODE_STORAGE_KEY = 'silicon-textbook-mode'

export function normalizeReadingMode(value: unknown): ReadingMode {
  return value === 'cards' ? 'cards' : 'full'
}

export function readReadingMode(): ReadingMode {
  const storage = getStorage()
  if (!storage) return 'full'
  try {
    const raw = storage.getItem(READING_MODE_STORAGE_KEY)
    if (!raw) return 'full'
    try { return normalizeReadingMode(JSON.parse(raw)) } catch { return normalizeReadingMode(raw) }
  } catch {
    return 'full'
  }
}

export function writeReadingMode(mode: ReadingMode): void {
  const storage = getStorage()
  if (!storage) return
  try { storage.setItem(READING_MODE_STORAGE_KEY, JSON.stringify(normalizeReadingMode(mode))) } catch { /* Storage may be unavailable. */ }
}

export function chapterPracticeId(chapter: Chapter): string {
  return chapter.id + '-practice'
}

export function resolveSectionTarget(chapter: Chapter, value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null
  if (chapter.sections.some(section => section.id === value)) return value
  if (value === chapterPracticeId(chapter)) return value
  return null
}

export function cardIdForSection(chapter: Chapter, value: unknown): string | null {
  const target = resolveSectionTarget(chapter, value)
  if (!target) return null
  if (target === chapterPracticeId(chapter)) return CARD_IDS.practice
  return CARD_IDS.section(target)
}

export function sectionIdForCard(chapter: Chapter, cardId: string): string | null {
  if (cardId.startsWith('section:')) {
    const sectionId = cardId.slice('section:'.length)
    if (chapter.sections.some(section => section.id === sectionId)) return sectionId
  }
  if (cardId.startsWith('quiz:')) {
    const questionId = cardId.slice('quiz:'.length)
    const question = chapter.quiz.find(q => q.id === questionId)
    if (question && chapter.sections.some(section => section.id === question.sectionId)) return question.sectionId
  }
  if (cardId === CARD_IDS.practice) return chapterPracticeId(chapter)
  if (cardId === CARD_IDS.lithography) return resolveSectionTarget(chapter, 'ch05-s3')
  if (cardId === CARD_IDS.etch) return resolveSectionTarget(chapter, 'ch09-s1')
  return null
}

function toIdList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, enabled]) => Boolean(enabled))
      .map(([id]) => id)
  }
  return []
}

function uniqueValid(ids: string[], valid: Set<string>): string[] {
  const result: string[] = []
  for (const id of ids) {
    if (valid.has(id) && !result.includes(id)) result.push(id)
  }
  return result
}

export function normalizeChapterState(chapter: Chapter, raw: unknown): ChapterReadingState {
  const cards = buildDeckCards(chapter)
  const validCardIds = new Set(cards.map(card => card.id))
  const validSectionIds = new Set(chapter.sections.map(section => section.id))
  const practiceId = chapterPracticeId(chapter)

  let rawCard: unknown
  let rawSection: unknown
  let rawVisitedCards: unknown
  let rawVisitedSections: unknown
  if (typeof raw === 'number' || typeof raw === 'string') {
    rawCard = raw
    rawSection = raw
  } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const value = raw as Record<string, unknown>
    rawCard = value.cardId ?? value.card ?? value.cardIndex ?? value.index ?? value.lastCard ?? value.position
    rawSection = value.sectionId ?? value.section ?? value.fullSection ?? value.currentSection ?? value.lastSection
    rawVisitedCards = value.visitedCards ?? value.readCards
    rawVisitedSections = value.visitedSections ?? value.readSections
  }

  let sectionId = ''
  let explicitBlankSection = false
  if (typeof rawSection === 'string') {
    const target = resolveSectionTarget(chapter, rawSection)
    if (target) sectionId = target
    else if (rawSection === '') explicitBlankSection = true
  }
  if (!sectionId && !explicitBlankSection && typeof rawCard === 'string') {
    const target = resolveSectionTarget(chapter, rawCard)
    if (target) sectionId = target
  }

  let cardId = ''
  if (typeof rawCard === 'number' || (typeof rawCard === 'string' && /^\d+$/.test(rawCard))) {
    const index = Number(rawCard)
    if (Number.isInteger(index) && index >= 0 && index < cards.length) cardId = cards[index].id
  } else if (typeof rawCard === 'string') {
    if (validCardIds.has(rawCard)) cardId = rawCard
    else cardId = cardIdForSection(chapter, rawCard) ?? ''
  }
  if (!cardId && sectionId) cardId = cardIdForSection(chapter, sectionId) ?? CARD_IDS.intro
  if (!cardId) cardId = CARD_IDS.intro

  if (!sectionId && !explicitBlankSection) {
    const mapped = sectionIdForCard(chapter, cardId)
    if (mapped && (mapped === practiceId || validSectionIds.has(mapped))) sectionId = mapped
  }

  return {
    cardId,
    sectionId,
    visitedCards: uniqueValid(toIdList(rawVisitedCards), validCardIds),
    visitedSections: uniqueValid(toIdList(rawVisitedSections), validSectionIds),
  }
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function readReadingStore(): ReadingStore {
  const storage = getStorage()
  if (!storage) return { version: 1, chapters: {} }
  let parsed: unknown
  try {
    const text = storage.getItem(READING_POSITION_STORAGE_KEY)
    if (!text) return { version: 1, chapters: {} }
    parsed = JSON.parse(text)
  } catch {
    return { version: 1, chapters: {} }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { version: 1, chapters: {} }
  const record = parsed as Record<string, unknown>
  const source = record.chapters && typeof record.chapters === 'object' && !Array.isArray(record.chapters)
    ? record.chapters as Record<string, unknown>
    : record
  const chapters: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(source)) {
    if (key === 'version' || !/^ch\d{2}$/.test(key) || value === null || value === undefined) continue
    chapters[key] = value
  }
  return { version: 1, chapters }
}

function writeReadingStore(store: ReadingStore): void {
  const storage = getStorage()
  if (!storage) return
  try { storage.setItem(READING_POSITION_STORAGE_KEY, JSON.stringify({ version: 1, chapters: store.chapters })) } catch { /* Storage may be unavailable. */ }
}

export function loadChapterReadingState(chapter: Chapter): ChapterReadingState {
  const store = readReadingStore()
  return normalizeChapterState(chapter, store.chapters[chapter.id])
}

export function saveChapterReadingState(chapter: Chapter, state: ChapterReadingState): void {
  const store = readReadingStore()
  store.chapters[chapter.id] = normalizeChapterState(chapter, state)
  writeReadingStore(store)
}

export function initialChapterReadingState(chapter: Chapter, explicitSectionId?: string): ChapterReadingState {
  const state = loadChapterReadingState(chapter)
  if (explicitSectionId === chapter.id) return { ...state, cardId: CARD_IDS.intro, sectionId: '' }
  const target = resolveSectionTarget(chapter, explicitSectionId)
  if (!target) return state
  const cardId = cardIdForSection(chapter, target)
  if (!cardId) return state
  return { ...state, cardId, sectionId: target }
}

export function clearChapterReadingState(chapterId: string): void {
  const store = readReadingStore()
  if (!(chapterId in store.chapters)) return
  delete store.chapters[chapterId]
  writeReadingStore(store)
}

export function resetReadingPositions(): void {
  const storage = getStorage()
  if (!storage) return
  try { storage.removeItem(READING_POSITION_STORAGE_KEY) } catch { /* Storage may be unavailable. */ }
}

export function withVisitedIds(current: string[], additions: readonly string[]): string[] {
  let result = current
  for (const id of additions) {
    if (!id || result.includes(id)) continue
    if (result === current) result = current.slice()
    result.push(id)
  }
  return result
}

export function readingProgress(chapter: Chapter, state: ChapterReadingState): ReadingProgress {
  const validSections = new Set(chapter.sections.map(section => section.id))
  const readSections = new Set(state.visitedSections.filter(id => validSections.has(id))).size
  const totalSections = validSections.size
  const cards = buildDeckCards(chapter)
  const visitedCards = new Set(state.visitedCards)
  const contentCards = cards.filter(card => card.kind !== 'finish')
  return {
    readSections,
    totalSections,
    percent: totalSections ? Math.round((readSections / totalSections) * 100) : 0,
    complete: totalSections > 0 && readSections === totalSections,
    visitedContentCards: contentCards.filter(card => visitedCards.has(card.id)).length,
    totalContentCards: contentCards.length,
  }
}
