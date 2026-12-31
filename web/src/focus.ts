import { isActiveMistake, type Chapter, type Progress } from './course.ts'

export const reasons = ['概念混淆', '单位或计算', '读图失误', '漏看条件', '推断过度']

export function mistakeCause(progress: Progress, id: string) {
  const reason = progress.causes?.[id]
  return reason && reasons.includes(reason) ? reason : '未标记'
}

export function causeStats(chapters: (Chapter|null)[], progress: Progress, now = Date.now()) {
  const active = chapters.flatMap(c => c?.quiz ?? [])
    .filter(q => isActiveMistake(progress, q.id, now))
  return [...reasons, '未标记'].map(reason => {
    const count = active.filter(q => mistakeCause(progress, q.id) === reason).length
    return {reason, count, share: active.length ? count / active.length : 0}
  })
}

export function focusGroups(chapters: (Chapter|null)[], progress: Progress, now = Date.now()) {
  return chapters.flatMap(c => c?.sections.map(s => {
    const qs = c.quiz.filter(q => q.sectionId === s.id)
    const missed = qs.filter(q => isActiveMistake(progress, q.id, now))
    const attempted = qs.filter(q => progress.mistakes[q.id] || progress.history?.[q.id] ||
      progress.attempts[c.id]?.answers[q.id] !== undefined)
    return {
      id:s.id, title:s.title, count:missed.length, attempted:attempted.length,
      causes: reasons.map(r => ({reason:r, count:missed.filter(q => progress.causes?.[q.id] === r).length}))
        .filter(x=>x.count).sort((a,b)=>b.count-a.count)
    }
  }) ?? []).filter(g=>g.count).sort((a,b)=>b.count-a.count || a.attempted-b.attempted)
}

export const testScopes = {
  all: '全课（11 章）',
  feol: '前道 FEOL（Ch01–08）',
  beol: '后段 BEOL（Ch09–11）',
  frames: '仅剖面读图（24 题）',
}
export type TestScope = keyof typeof testScopes

export function drawTest(chapters: (Chapter|null)[], scope: TestScope, random = Math.random) {
  const pool = chapters.flatMap(c => {
    if (!c || (scope === 'feol' && c.number > 8) || (scope === 'beol' && c.number < 9)) return []
    return c.quiz.filter(q => scope !== 'frames' || (q.figureSectionId && Number.isInteger(q.figureFrame)))
      .map(q => ({c, q}))
  })
  // Partial Fisher–Yates on a fresh array. Course question IDs are unique.
  const count = Math.min(10, pool.length)
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}
