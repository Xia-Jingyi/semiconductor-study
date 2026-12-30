import type { Chapter } from './course'

export type Note = { chapter: Chapter; id: string; title: string; text: string; practice: boolean }

export function collectNotes(chapters: (Chapter | null)[], read: (key: string) => string | null) {
  const notes: Note[] = []
  for (const chapter of chapters.filter((c): c is Chapter => !!c).sort((a,b) => a.number - b.number)) {
    function add(c: Chapter, id: string, title: string, practice = false) {
      try {
        const raw = read(practice ? 'silicon-practice-' + c.id : 'silicon-note-' + id)
        const text = practice && raw ? JSON.parse(raw) : raw
        if (typeof text === 'string' && text.trim()) notes.push({ chapter: c, id, title, text, practice })
      } catch { /* Ignore a damaged entry without losing the other chapters. */ }
    }
    add(chapter, chapter.id, '本章概览')
    for (const section of chapter.sections) add(chapter, section.id, section.title)
    add(chapter, chapter.id + '-practice', '工程练习与自测 · 阅读笔记')
    add(chapter, chapter.id + '-practice', '工程应用练习', true)
  }
  return notes
}

export function chapterHeading(c: Chapter) {
  return `第 ${c.number} 章 · ${c.title}`
}

export function notesMarkdown(notes: Note[], date: string) {
  const heading = (s: string) => s.replace(/[\r\n]+/g, ' ').replace(/[\\`*_{}[\]<>#|&]/g, '\\$&')
  const parts = ['# 硅工艺课 · 学习笔记', '导出日期：' + date]
  let previous = ''
  for (const note of notes) {
    if (previous !== note.chapter.id) parts.push('## ' + heading(chapterHeading(note.chapter)))
    previous = note.chapter.id
    // Literal body preserves formulas, HTML and pasted Markdown without creating new headings.
    const fence = '`'.repeat((note.text.match(/`+/g) ?? []).reduce((n, s) => Math.max(n, s.length + 1), 3))
    parts.push('### ' + heading(note.title), [fence, note.text.replace(/\r\n?/g, '\n'), fence].join('\n'))
  }
  return parts.join('\n\n') + '\n'
}
