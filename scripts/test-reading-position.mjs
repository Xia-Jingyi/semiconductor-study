import { prompts } from '../web/src/reading-prompts.ts'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  CARD_IDS, READING_POSITION_STORAGE_KEY, buildDeckCards, cardIdForSection, chapterPracticeId,
  clearChapterReadingState, initialChapterReadingState, loadChapterReadingState, normalizeChapterState,
  normalizeReadingMode, readReadingStore, readingProgress, resetReadingPositions, resolveSectionTarget,
  saveChapterReadingState, sectionIdForCard, withVisitedIds,
} from '../web/src/reading-position.ts'

const readChapter = id => JSON.parse(readFileSync(new URL('../content/' + id + '.json', import.meta.url), 'utf8'))
const sections = Array.from({length: 11}, (_, i) => readChapter('ch' + String(i + 1).padStart(2, '0'))).flatMap(ch => ch.sections)
assert.deepEqual(Object.keys(prompts).sort(), sections.map(s => s.id).sort())
assert.equal(new Set(Object.values(prompts)).size, sections.length)
for (const prompt of Object.values(prompts)) assert.match(prompt, /？$/)
const ch05 = readChapter('ch05')
const ch06 = readChapter('ch06')
const ch09 = readChapter('ch09')

const data = new Map()
globalThis.localStorage = {
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: key => data.delete(key),
  clear: () => data.clear(),
  key: index => [...data.keys()][index] ?? null,
  get length() { return data.size },
}

// Stable deck identifiers follow the original card order and survive content edits.
const cards = buildDeckCards(ch05)
const ids = cards.map(card => card.id)
assert.equal(new Set(ids).size, ids.length)
assert.equal(ids[0], CARD_IDS.intro)
assert.equal(ids.at(-1), CARD_IDS.finish)
assert.equal(ids.at(-2), CARD_IDS.practice)
const lithoIndex = ids.indexOf(CARD_IDS.lithography)
assert.equal(ids[lithoIndex - 1], CARD_IDS.section('ch05-s3'))
const firstQuiz = ch05.quiz[0]
assert(ids.includes(CARD_IDS.quiz(firstQuiz.id)))
const ch09Ids = buildDeckCards(ch09).map(card => card.id)
assert.equal(ch09Ids[ch09Ids.indexOf(CARD_IDS.etch) - 1], CARD_IDS.section('ch09-s1'))
assert.equal(cardIdForSection(ch05, 'ch05-s2'), CARD_IDS.section('ch05-s2'))
assert.equal(cardIdForSection(ch05, chapterPracticeId(ch05)), CARD_IDS.practice)
assert.equal(sectionIdForCard(ch05, CARD_IDS.section('ch05-s2')), 'ch05-s2')
assert.equal(sectionIdForCard(ch05, CARD_IDS.quiz(firstQuiz.id)), firstQuiz.sectionId)
assert.equal(resolveSectionTarget(ch05, 'ch05-missing'), null)

// Legacy, malformed and partially valid stored values normalize without inventing read state.
// cards[3] is section:ch05-s2, so use a distinct card for the duplicate-entry dedup check.
const legacy = normalizeChapterState(ch05, {
  cardIndex: 3,
  sectionId: 'ch05-s4',
  visitedCards: ['section:ch05-s2', cards[5].id, cards[5].id, 'deleted-card'],
  visitedSections: ['ch05-s2', 'deleted-section'],
})
assert.equal(legacy.cardId, cards[3].id)
assert.equal(legacy.sectionId, 'ch05-s4')
assert.deepEqual(legacy.visitedCards, ['section:ch05-s2', cards[5].id])
assert.deepEqual(legacy.visitedSections, ['ch05-s2'])

assert.equal(normalizeChapterState(ch05, 2).cardId, cards[2].id)
assert.equal(normalizeChapterState(ch05, 'ch05-s3').cardId, CARD_IDS.section('ch05-s3'))
assert.equal(normalizeChapterState(ch05, 'ch05-s3').sectionId, 'ch05-s3')
assert.equal(normalizeChapterState(ch05, { cardId: 'removed', visitedCards: 'bad' }).cardId, CARD_IDS.intro)
assert.deepEqual(normalizeChapterState(ch05, null).visitedSections, [])
assert.equal(normalizeChapterState(ch05, { cardId: CARD_IDS.practice }).sectionId, chapterPracticeId(ch05))
assert.equal(normalizeChapterState(ch05, { cardId: CARD_IDS.section('ch05-s3'), sectionId: '' }).sectionId, '')

// Store is per chapter, migrates legacy maps and leaves unrelated progress untouched.
const progressKey = 'silicon-progress'
const legacyProgress = JSON.stringify({ attempts: { ch05: { answers: { [firstQuiz.id]: 1 }, score: 1 } } })
data.set(progressKey, legacyProgress)
data.set(READING_POSITION_STORAGE_KEY, JSON.stringify({ ch05: { cardIndex: 2 }, ch06: 1 }))
assert.equal(loadChapterReadingState(ch05).cardId, cards[2].id)
const ch06Cards = buildDeckCards(ch06)
assert.equal(loadChapterReadingState(ch06).cardId, ch06Cards[1].id)

const savedCh05 = {
  cardId: CARD_IDS.section('ch05-s3'), sectionId: 'ch05-s4',
  visitedCards: [CARD_IDS.section('ch05-s2'), CARD_IDS.section('ch05-s3')],
  visitedSections: ['ch05-s2', 'ch05-s3'],
}
saveChapterReadingState(ch05, savedCh05)
const savedCh06 = {
  cardId: CARD_IDS.section('ch06-s2'), sectionId: 'ch06-s2',
  visitedCards: [CARD_IDS.section('ch06-s2')], visitedSections: ['ch06-s2'],
}
saveChapterReadingState(ch06, savedCh06)
assert.deepEqual(loadChapterReadingState(ch05), savedCh05)
assert.deepEqual(loadChapterReadingState(ch06), savedCh06)
const stored = readReadingStore()
assert.equal(stored.version, 1)
assert.deepEqual(Object.keys(stored.chapters).sort(), ['ch05', 'ch06'])
assert.equal(data.get(progressKey), legacyProgress)

// Explicit section links override saved card and full-text positions.
const explicit = initialChapterReadingState(ch05, 'ch05-s1')
assert.equal(explicit.cardId, CARD_IDS.section('ch05-s1'))
assert.equal(explicit.sectionId, 'ch05-s1')
assert.deepEqual(explicit.visitedSections, savedCh05.visitedSections)
const explicitPractice = initialChapterReadingState(ch05, chapterPracticeId(ch05))
assert.equal(explicitPractice.cardId, CARD_IDS.practice)
assert.equal(explicitPractice.sectionId, chapterPracticeId(ch05))
assert.deepEqual(initialChapterReadingState(ch05, 'not-a-section'), savedCh05)

// Reset recovers from corrupt data and clears only reading positions.
data.set(READING_POSITION_STORAGE_KEY, '{bad json')
assert.deepEqual(loadChapterReadingState(ch05), normalizeChapterState(ch05, null))
data.delete(READING_POSITION_STORAGE_KEY)
saveChapterReadingState(ch05, savedCh05)
saveChapterReadingState(ch06, savedCh06)
clearChapterReadingState(ch05.id)
assert.equal(loadChapterReadingState(ch05).cardId, CARD_IDS.intro)
assert.deepEqual(loadChapterReadingState(ch06), savedCh06)
resetReadingPositions()
assert.equal(data.has(READING_POSITION_STORAGE_KEY), false)
assert.equal(data.get(progressKey), legacyProgress)

// Read progress counts only visited sections, so jumping to the end is not 100%.
const total = ch05.sections.length
const lastSection = ch05.sections.at(-1).id
const jumped = { cardId: CARD_IDS.finish, sectionId: lastSection, visitedCards: [CARD_IDS.finish], visitedSections: [lastSection] }
const partial = readingProgress(ch05, jumped)
assert.equal(partial.readSections, 1)
assert.equal(partial.totalSections, total)
assert.equal(partial.percent, Math.round(100 / total))
assert.equal(partial.complete, false)
assert.equal(partial.visitedContentCards, 0)
assert.equal(partial.totalContentCards, cards.length - 1)
const all = readingProgress(ch05, {
  cardId: CARD_IDS.finish, sectionId: lastSection, visitedCards: [],
  visitedSections: [...ch05.sections.map(section => section.id), 'unknown'],
})
assert.equal(all.complete, true)
assert.equal(all.percent, 100)
assert.equal(readingProgress(ch05, { ...jumped, visitedSections: ['unknown'] }).readSections, 0)

const list = ['intro']
assert.equal(withVisitedIds(list, ['intro']), list)
assert.deepEqual(withVisitedIds(list, ['intro', 'finish']), ['intro', 'finish'])
assert.equal(normalizeReadingMode('full'), 'full')
assert.equal(normalizeReadingMode('cards'), 'cards')
assert.equal(normalizeReadingMode('legacy-mode'), 'full')
assert.equal(normalizeReadingMode(null), 'full')

console.log('reading positions, legacy data, explicit links, reset and truthful progress passed')
