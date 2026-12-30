import { isActiveMistake, type Chapter, type Progress } from './course.ts'

export const reasons = ['概念混淆', '单位或计算', '读图失误', '漏看条件', '推断过度']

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
