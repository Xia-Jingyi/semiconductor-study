import { initialProgress, isActiveMistake, type Chapter, type Progress, type Term } from './course.ts'
import { normalizeChapterState } from './reading-position.ts'
import { modules } from './bcd-course.ts'
import { incidents } from './engineering.ts'

export function dashboardStats(chapters: (Chapter | null)[], terms: Term[], noteCount: number,
  read: (key: string) => string | null, now: number) {
  function get<T>(key: string): Partial<T> {
    try {
      const value = JSON.parse(read('silicon-' + key) ?? 'null')
      if (value && typeof value === 'object') return value
    } catch { /* A blocked or malformed entry affects only this counter. */ }
    return {}
  }
  const p = { ...initialProgress, ...get<Progress>('progress') }
  const store = get<Record<string, unknown>>('reading-position')
  const positions = store.chapters && typeof store.chapters === 'object'
    ? store.chapters as Record<string, unknown> : store
  const units = get<string[]>('bcd-units')
  const cases = get<Record<string, number>>('engineering')
  const mastered = get<Record<string, boolean>>('mastered-terms')
  const stats = {
    visited: 0, completed: 0, practiced: 0, due: 0, active: 0,
    units: modules.filter(m => Array.isArray(units) && units.includes(m.id)).length,
    cases: incidents.filter(c => cases[c.id] === 3).length,
    terms: terms.filter(t => mastered[t.term] === true).length, notes: noteCount,
  }
  for (const c of chapters) {
    if (!c) continue
    if (Array.isArray(p.completed) && p.completed.includes(c.id)) stats.completed++
    stats.visited += normalizeChapterState(c, positions[c.id]).visitedSections.length
    for (const { id, options } of c.quiz) {
      const answer = p.attempts?.[c.id]?.answers?.[id]
      const record = p.history?.[id]
      if ((answer !== undefined && Number.isInteger(answer) && answer >= 0 && answer < options.length)
        || (record && Number.isFinite(record.due) && record.tries > 0)) stats.practiced++
      if (p.mistakes?.[id] !== true) continue
      if ((record?.due ?? 0) <= now) stats.due++
      if (isActiveMistake(p, id, now)) stats.active++
    }
  }
  return stats
}
