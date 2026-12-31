import type { loadCourse } from './course.ts'
import type { Note } from './notes.ts'
import { prompts } from './reading-prompts.ts'
import { triage } from './triage.ts'
import { equations } from './equations.ts'
import { topics } from './book-topics.ts'
import { experiments } from './process-studio.ts'
import { flowCatalog, flowHref } from './flow-catalog.ts'
import { waferCases } from './wafer-map.ts'
import { drills } from './drill-catalog.ts'
import { incidents, chains } from './engineering.ts'

export const labels = {
  section: '小节', triage: '速查', equation: '公式', topic: '主题',
  term: '术语', studio: '实验', case: '案例', note: '笔记',
  drill: '计算',
}
export type Kind = keyof typeof labels
const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s\p{Dash_Punctuation}−]+/gu, '')
const short = (id: string) => id.replace(/^ch0?(\d+)-s/, '$1.')
const pageInfo = (page: number) => 'p.' + page + ' · PDF ' + (page + 12)

function entry(kind: Kind, id: string, title: string, detail: string, href: string, extra = '', page?: number, keywords = '') {
  return { kind, id, title, detail, href, page, name: normalize(title),
    key: normalize(id), subtitle: normalize(detail + '|' + keywords), text: normalize([title, detail, extra].join('|')) }
}

export function searchIndex({ chapters, terms }: Awaited<ReturnType<typeof loadCourse>>, notes: Note[]) {
  const encode = encodeURIComponent
  return [
    ...drills.map(d => entry('drill', d.id, d.title, '动态计算 · ' + d.group, '#/review?mode=drills&drill=' + d.id)),
    ...chapters.flatMap(c => c?.sections.map(s => entry('section', s.id, s.title, s.deepDive.title,
      '#/' + c.id + '?section=' + s.id,
      [short(s.id), prompts[s.id], s.deepDive.bookRef, s.intuition, s.engineering].join('|'), undefined, s.keyTakeaways.join('|'))) ?? []),
    ...triage.map(t => entry('triage', t.title, t.title, t.module, '#/bcd?guide=triage&q=' + encode(t.title),
      t.symptom + '|' + t.firstChecks)),
    ...equations.map(([id, page, title, section]) => entry('equation', id, '式 ' + id + ' · ' + title,
      pageInfo(page) + (section ? ' · 小节 ' + short(section) : ''), '#/atlas?mode=formula&q=' + encode(id), title, page)),
    ...topics.map(([id, page, name]) => entry('topic', '§' + id, name, '§' + id + ' · ' + pageInfo(page),
      '#/atlas?q=' + encode(name), '', page)),
    ...terms.map(t => entry('term', t.term, t.term, t.en, '#/glossary?q=' + encode(t.term), t.brief)),
    ...flowCatalog.map(f => entry('studio', f.id, f.title + ' · 串联工艺流', '四站剖面与 WAT 联动', flowHref(f.id))),
    ...experiments.map(e => entry('studio', e.id, e.name, e.prompt, '#/studio?lab=' + e.id,
      [e.caseId, ...e.readings, ...e.dials.map(d => d[0]), e.rule].join('|'))),
    ...waferCases.map(c => entry('case', c.id, c.title, 'Wafer Map · Commonality · 机台共因 · ' + c.shape[1].split(' · ')[0],
      '#/bcd?guide=wafermap&wafer=' + c.id, c.inline + '|' + c.wat)),
    ...incidents.map(c => entry('case', c.id, c.title, c.topic, '#/bcd?case=' + c.id, c.scope)),
    ...chains.map(c => entry('case', c.id, c.title, '追踪链', '#/bcd?chain=' + c.id,
      c.stages.map(s => s.caseId + ' ' + s.stage).join('|'))),
    ...notes.map(n => entry('note', n.id, n.title, n.text.slice(0, 90), '#/' + n.chapter.id + '?section=' + n.id,
      n.chapter.title + '|' + n.text)),
  ]
}

export function search(index: ReturnType<typeof searchIndex>, query: string, kind?: Kind) {
  const q = normalize(query)
  if (!q) return []
  const page = /^(pdf|p\.?)?(\d+)$/.exec(q)
  const number = page && Number(page[2]) - (page[1] === 'pdf' ? 12 : 0)
  const formula = q.replace(/^(公式|式)/, '')
  const hits = index.flatMap(item => {
    if (kind && item.kind !== kind) return []
    const score = item.kind === 'section' && (item.key === q || short(item.id) === q) ? 10
      : item.kind === 'equation' && item.key === formula ? 9
      : item.page === number || item.key === q || item.name === q ? 8
      : item.name.startsWith(q) || item.key.startsWith(q) ? 6
      : item.name.includes(q) ? 4 : item.subtitle.includes(q) ? 3 : item.text.includes(q) ? 2 : 0
    return score ? [{ item, score }] : []
  })
  const counts = new Map<Kind, number>()
  return hits.sort((a, b) => b.score - a.score).filter(({item}) => {
    const count = (counts.get(item.kind) ?? 0) + 1
    counts.set(item.kind, count)
    return count <= (kind ? 20 : item.kind === 'case' ? 6 : item.kind === 'drill' && q === '动态计算' ? 12 : 4)
  }).slice(0, 24).map(hit => hit.item)
}
