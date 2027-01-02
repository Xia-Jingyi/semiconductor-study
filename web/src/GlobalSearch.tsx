import { lazy, Suspense, useEffect, useState } from 'react'
import type { loadCourse } from './course'
import './global-search.css'

const GlobalSearchDialog = lazy(() => import('./GlobalSearchDialog'))

type Props = { course: Awaited<ReturnType<typeof loadCourse>>; navigate: (href: string) => void }

export default function GlobalSearch({ course, navigate }: Props) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return <>
    <button className="search-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="5.5" />
        <path d="M13 13l4.2 4.2" strokeLinecap="round" />
      </svg>
      <span>检索</span>
      <kbd>Ctrl K</kbd>
    </button>
    {open && <Suspense fallback={null}>
      <GlobalSearchDialog course={course} navigate={navigate} close={() => setOpen(false)} />
    </Suspense>}
  </>
}
