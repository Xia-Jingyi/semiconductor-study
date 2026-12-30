import { validEngineeringProgress } from './engineering'
import { initialProgress, isActiveMistake, type Chapter, type Progress } from './course.ts'
import { buildDeckCards } from './reading-position'
import { modules } from './bcd-course'
import { reasons } from './focus'
import { isFabStepIndex } from './fab-steps'

export const maxBytes = 16 * 1024 * 1024
const maxSyncBytes = 2 * 1024 * 1024
export const syncSizeMessage = '自动同步上限为 2 MB。请改用首页手动 JSON 备份（上限 16 MB）。'
export const utf8Size = (text: string) => new TextEncoder().encode(text).byteLength

export function syncRequestBody(revision: number, backup: unknown) {
  const body = JSON.stringify({ revision, backup })
  return utf8Size(body) <= maxSyncBytes ? body : null
}
type Check = (value: unknown) => boolean
type Data = Record<string, string>
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const object = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === 'object' && !Array.isArray(x)
const fields = (x: unknown, names: string): x is Record<string, unknown> =>
  object(x) && Object.keys(x).every(k => names.split(' ').includes(k))
const entries = (x: unknown, check: (key: string, v: unknown) => boolean) =>
  object(x) && Object.entries(x).every(([k,v]) => check(k,v))
const ids = (x: unknown, valid: Set<string>) => Array.isArray(x) &&
  new Set(x).size === x.length && x.every(id => valid.has(id))
const nat = (x: unknown, max = Number.MAX_SAFE_INTEGER) =>
  typeof x === 'number' && Number.isSafeInteger(x) && x >= 0 && x <= max
const time = (x: unknown) => nat(x, 8.64e15)
const kinds = ['lesson-quiz', 'due-review', 'early-practice', 'hint-practice']

export function studyBackup(course: (Chapter | null)[]) {
  const chapters = course.filter(c => c !== null)
  if (chapters.length !== 11) throw Error('课程尚未加载完整，请刷新后重试。')
  const chapterIds = new Set(chapters.map(c => c.id))
  const questions = new Map(chapters.flatMap(c => c.quiz.map(q => [q.id, q] as const)))
  const option = (id: string, value: unknown) => nat(value, (questions.get(id)?.options.length ?? 0) - 1)

  const progress: Check = p => fields(p, 'completed attempts mistakes resume reviewPlan causes history') &&
    ids(p.completed, chapterIds) && (p.resume === null || chapters.some(c => c.number === p.resume)) &&
    (p.reviewPlan === undefined || p.reviewPlan === 'short' || p.reviewPlan === 'long' || p.reviewPlan === 'fsrs') &&
    entries(p.mistakes, (id,v) => questions.has(id) && v === true) &&
    entries(p.attempts, (id,a) => chapterIds.has(id) && fields(a, 'answers score') &&
      entries(a.answers, (q,v) => q.startsWith(id+'-') && option(q,v)) &&
      object(a.answers) && nat(a.score, Object.keys(a.answers).length)) &&
    (p.causes === undefined || entries(p.causes, (id,v) => questions.has(id) &&
      typeof v === 'string' && (!v || reasons.includes(v)))) &&
    (p.history === undefined || entries(p.history, (id,h) => questions.has(id) &&
      fields(h, 'due streak tries firstCorrect memory') &&
      (h.memory === undefined || (fields(h.memory, 'stability difficulty last reps lapses days') &&
        time(h.memory.last) && Number(h.memory.last) <= Number(h.due) && nat(h.memory.reps) && nat(h.memory.lapses) && nat(h.memory.days,36500) &&
        typeof h.memory.stability === 'number' && h.memory.stability > 0 && h.memory.stability <= 36500 &&
        typeof h.memory.difficulty === 'number' && h.memory.difficulty >= 1 && h.memory.difficulty <= 10)) && time(h.due) && nat(h.streak) &&
      nat(h.tries) && typeof h.firstCorrect === 'boolean'))

  const positions: Check = p => fields(p, 'version chapters') && p.version === 1 &&
    entries(p.chapters, (id,s) => {
      const c = chapters.find(ch => ch.id === id)
      if (!c || !fields(s, 'cardId sectionId visitedCards visitedSections')) return false
      const cards = new Set(buildDeckCards(c).map(card => card.id))
      const sections = new Set(c.sections.map(section => section.id))
      return typeof s.cardId === 'string' && cards.has(s.cardId) && typeof s.sectionId === 'string' &&
        (!s.sectionId || sections.has(s.sectionId) || s.sectionId === id+'-practice') &&
        ids(s.visitedCards, cards) && ids(s.visitedSections, sections)
    })

  const checks = new Map<string, Check>([
    ['silicon-progress', progress],
    ['silicon-engineering', validEngineeringProgress],
    ['silicon-reading-position', positions],
    ['silicon-bcd-units', x => ids(x, new Set(modules.map(m => m.id)))],
    ['silicon-mastered-terms', x => entries(x, (k,v) => !!k && !(k in Object.prototype) && v === true)],
    ['silicon-virtual-fab-step', isFabStepIndex],
    ['silicon-learning-events', x => fields(x, 'version events') && x.version === 1 &&
      Array.isArray(x.events) && x.events.length <= 500 && x.events.every(e =>
        fields(e, 'kind time questionId option correct') && typeof e.kind === 'string' &&
        kinds.includes(e.kind) && time(e.time) && typeof e.questionId === 'string' &&
        option(e.questionId,e.option) && typeof e.correct === 'boolean')],
  ])
  for (const c of chapters) {
    for (const id of [c.id, c.id+'-practice', ...c.sections.map(s => s.id)]) {
      checks.set('silicon-note-'+id, v => typeof v === 'string')
    }
    checks.set('silicon-practice-'+c.id, v => typeof v === 'string')
  }

  // Keep each localStorage value verbatim. Reading notes are plain text.
  function snapshot(store: Store): Data {
    const data: Data = {}
    for (const key of checks.keys()) {
      const raw = store.getItem(key)
      if (raw !== null) data[key] = raw
    }
    return data
  }

  function summary(data: Data) {
    let notes = 0
    for (const [key, raw] of Object.entries(data)) {
      const check = checks.get(key)
      if (!check || typeof raw !== 'string') throw Error('备份包含不支持的记录。')
      const note = key.startsWith('silicon-note-')
      const value = note ? raw : JSON.parse(raw)
      if (!check(value)) throw Error('学习记录不兼容，请检查课程版本。')
      if ((note || key.startsWith('silicon-practice-')) && value.trim()) notes++
    }
    const p: Progress = data['silicon-progress'] ? JSON.parse(data['silicon-progress']) : initialProgress
    const now = Date.now()
    const mistakes = Object.keys(p.mistakes)
    const active = mistakes.filter(id => isActiveMistake(p, id, now)).length
    const bcd = JSON.parse(data['silicon-bcd-units'] ?? '[]')
    const tracking = p.reviewPlan === 'fsrs' ? ' · 长期追踪 '+(mistakes.length - active)+' 道' : ''
    return '已完成 '+p.completed.length+' 章 · 待巩固错题 '+active+
      ' 道'+tracking+' · 笔记 '+notes+' 条 · BCD '+bcd.length+' 单元 · 实训 '+Object.keys(JSON.parse(data['silicon-engineering']??'{}')).length+' 案例'
  }

  function exportText(store: Store) {
    const data = snapshot(store)
    summary(data)
    if (!data['silicon-progress']) throw Error('没有可导出的学习进度。')
    return JSON.stringify({format:'semiconductor-study', version:1, created:Date.now(), data})
  }

  function preview(text: string, store: Store) {
    if (utf8Size(text) > maxBytes) throw Error('备份超过 16 MB，请检查文件。')
    const file: unknown = JSON.parse(text)
    if (!fields(file, 'format version created data') || file.format !== 'semiconductor-study' ||
        file.version !== 1 || !time(file.created) || !object(file.data) || !file.data['silicon-progress']) {
      throw Error('请选择本课程导出的 JSON 备份。')
    }
    const before = snapshot(store)
    const data = file.data as Data
    const incoming = summary(data)
    // Apply shorter writes first, then grow. Roll back only completed writes, in reverse.
    const size = (source: Data, key: string) => key in source ? source[key].length + key.length : 0
    const delta = (key: string) => size(data, key) - size(before, key)
    const changed = [...checks.keys()].filter(k => before[k] !== data[k]).sort((a,b) => delta(a) - delta(b))
    function write(key: string, source: Data) {
      if (key in source) store.setItem(key, source[key])
      else store.removeItem(key)
    }
    function apply() {
      if (JSON.stringify(snapshot(store)) !== JSON.stringify(before)) throw Error('本机进度有变化，请重新选择备份。')
      const applied: string[] = []
      try {
        for (const key of changed) {
          write(key, data)
          applied.push(key)
        }
      } catch {
        let failed = false
        for (const key of applied.reverse()) {
          try { write(key, before) } catch { failed = true }
        }
        if (failed) throw Error('恢复本机数据失败，请保留原备份并检查存储权限。')
        throw Error('写入失败，已恢复本机进度。请检查可用空间。')
      }
    }
    return { current:summary(before), incoming, created:new Date(Number(file.created)), apply }
  }
  return { exportText, preview }
}
