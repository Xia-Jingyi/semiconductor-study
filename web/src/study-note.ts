import { useEffect, useState } from 'react'
import { storageError } from './course'

// Existing notes have no timestamp. Track edits in memory only.
export const recentNoteKeys = new Set<string>()

function readNote(key: string, json: boolean) {
  try {
    const raw = localStorage.getItem(key) ?? ''
    const value = json && raw ? JSON.parse(raw) : raw
    return typeof value === 'string' ? value : ''
  } catch {
    return ''
  }
}

export function useStudyNote(key: string, json = false) {
  const [text, setText] = useState(() => readNote(key, json))
  const [error, setError] = useState('')
  useEffect(() => {
    setText(readNote(key, json))
    setError('')
  }, [key, json])

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (!error && event.storageArea === localStorage && (event.key === null || event.key === key)) setText(readNote(key, json))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key, json, error])

  function save(value: string) {
    setText(value)
    try {
      if (value) localStorage.setItem(key, json ? JSON.stringify(value) : value)
      else localStorage.removeItem(key)
      recentNoteKeys.delete(key)
      if (value.trim()) recentNoteKeys.add(key)
      if (!!text.trim() !== !!value.trim()) window.dispatchEvent(new Event('study-note-change'))
      setError('')
    } catch (failure) {
      setError('本次笔记未保存，请先复制当前内容。' + storageError(failure))
    }
  }
  return { text, save, error }
}
