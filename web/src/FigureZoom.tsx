import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import './figure-zoom.css'

const MIN_SCALE = 0.5
const MAX_SCALE = 3.5
const SCALE_STEP = 0.25
const DEFAULT_SCALE = 1

type RestoreSnapshot = {
  focusEl: HTMLElement | null
  scrollEl: HTMLElement | null
  scrollTop: number
  scrollLeft: number
  winX: number
  winY: number
}

function findScrollContainer(element: HTMLElement | null): HTMLElement | null {
  if (!element) return null
  const viewport = element.closest<HTMLElement>('.viewport-scroll')
  if (viewport) return viewport
  let cur = element.parentElement
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const style = getComputedStyle(cur)
    const scrollableY = (style.overflowY === 'auto' || style.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight
    const scrollableX = (style.overflowX === 'auto' || style.overflowX === 'scroll') && cur.scrollWidth > cur.clientWidth
    if (scrollableY || scrollableX) return cur
    cur = cur.parentElement
  }
  return null
}

function isInteractiveTarget(target: EventTarget | null, boundary: HTMLElement | null): boolean {
  if (!(target instanceof Element)) return false
  const interactive = target.closest('a, button, input, select, textarea, summary, label, [role="button"], [contenteditable="true"]')
  return Boolean(interactive && (!boundary || boundary.contains(interactive)))
}

function focusWithoutScroll(el: HTMLElement | null) {
  if (!el || !el.isConnected) return
  try {
    el.focus({ preventScroll: true })
  } catch {
    try { el.focus() } catch { /* Ignore non-focusable environments. */ }
  }
}

function clampScale(next: number): number {
  const rounded = Math.round(next * 100) / 100
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, rounded))
}

export default function FigureZoom({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [scale, setScale] = useState(DEFAULT_SCALE)
  const [fitWidth, setFitWidth] = useState<number | null>(null)

  const rootRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const openBtnRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<RestoreSnapshot | null>(null)
  const closingRef = useRef(false)

  const scaleRef = useRef(scale)
  scaleRef.current = scale

  const restorePositionAndFocus = useCallback(() => {
    const snapshot = restoreRef.current
    restoreRef.current = null
    if (!snapshot) return

    const targetFocus = snapshot.focusEl && snapshot.focusEl.isConnected && snapshot.focusEl !== document.body
      ? snapshot.focusEl
      : openBtnRef.current

    const applyRestore = () => {
      if (targetFocus && document.activeElement !== targetFocus) {
        focusWithoutScroll(targetFocus)
      }
      if (snapshot.scrollEl && snapshot.scrollEl.isConnected) {
        snapshot.scrollEl.scrollTop = snapshot.scrollTop
        snapshot.scrollEl.scrollLeft = snapshot.scrollLeft
      }
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        try {
          window.scrollTo(snapshot.winX, snapshot.winY)
        } catch { /* Ignore non-scrollable environments. */ }
      }
    }

    focusWithoutScroll(targetFocus)
    applyRestore()
    requestAnimationFrame(applyRestore)
  }, [])

  const openDialog = useCallback(() => {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const scrollEl = findScrollContainer(rootRef.current)
    restoreRef.current = {
      focusEl: active,
      scrollEl,
      scrollTop: scrollEl?.scrollTop ?? 0,
      scrollLeft: scrollEl?.scrollLeft ?? 0,
      winX: typeof window !== 'undefined' ? window.scrollX : 0,
      winY: typeof window !== 'undefined' ? window.scrollY : 0,
    }
    closingRef.current = false
    setScale(DEFAULT_SCALE)
    setFitWidth(null)
    setOpen(true)
  }, [])

  const closeDialog = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    const dialog = dialogRef.current
    if (dialog && dialog.open && typeof dialog.close === 'function') {
      try {
        dialog.close()
      } catch { /* Ignore already-closed dialog. */ }
    }
    setOpen(false)
    restorePositionAndFocus()
  }, [restorePositionAndFocus])

  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    if (!dialog) return

    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') {
        try {
          dialog.showModal()
        } catch {
          dialog.setAttribute('open', '')
        }
      } else {
        dialog.setAttribute('open', '')
      }
    }

    let rafId = 0
    const measureFitWidth = () => {
      if (scaleRef.current === DEFAULT_SCALE) {
        const width = contentRef.current?.getBoundingClientRect().width ?? 0
        if (width > 0) {
          setFitWidth(width)
          return
        }
      }
      const stage = stageRef.current
      if (!stage) return
      const style = getComputedStyle(stage)
      const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
      const innerWidth = stage.clientWidth - padX
      if (innerWidth > 0) setFitWidth(Math.min(innerWidth, 960))
    }

    rafId = requestAnimationFrame(measureFitWidth)

    const onResize = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(measureFitWidth)
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      if (dialog.open && typeof dialog.close === 'function') {
        try { dialog.close() } catch { /* Ignore unmount close errors. */ }
      }
    }
  }, [open])

  const isFit = scale === DEFAULT_SCALE

  const handleZoomOut = useCallback(() => {
    setScale(prev => clampScale(prev - SCALE_STEP))
  }, [])

  const handleZoomIn = useCallback(() => {
    setScale(prev => clampScale(prev + SCALE_STEP))
  }, [])

  const handleResetFit = useCallback(() => {
    setScale(DEFAULT_SCALE)
    if (stageRef.current) {
      stageRef.current.scrollTop = 0
      stageRef.current.scrollLeft = 0
    }
    requestAnimationFrame(() => {
      const width = contentRef.current?.getBoundingClientRect().width ?? 0
      if (width > 0) setFitWidth(width)
    })
  }, [])

  const handleBodyClick = (e: MouseEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(e.target, bodyRef.current)) return
    openDialog()
  }

  const handleDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      closeDialog()
    }
  }

  const handleStageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === stageRef.current) {
      closeDialog()
    }
  }

  const handleDialogKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      handleZoomIn()
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault()
      handleZoomOut()
    } else if (e.key === '0') {
      e.preventDefault()
      handleResetFit()
    }
  }

  const scaledStyle = !isFit
    ? { width: fitWidth ? `${Math.round(fitWidth * scale)}px` : `${Math.round(scale * 100)}%` }
    : undefined

  return (
    <div className="figure-zoom" data-no-card-swipe="" ref={rootRef}>
      <div className="figure-zoom-bar">
        <button
          ref={openBtnRef}
          type="button"
          className="figure-zoom-open"
          onClick={openDialog}
          aria-label="放大查看插图"
          title="放大查看插图"
        >
          <span aria-hidden="true">⤢</span>
          <span>放大</span>
        </button>
      </div>
      <div
        ref={bodyRef}
        className="figure-zoom-body"
        onClick={handleBodyClick}
      >
        {children}
      </div>

      {open && (
        <dialog
          ref={dialogRef}
          className="figure-zoom-dialog"
          aria-label="插图放大视图"
          onClick={handleDialogClick}
          onCancel={e => {
            e.preventDefault()
            closeDialog()
          }}
          onClose={() => {
            if (!closingRef.current) {
              closingRef.current = true
              setOpen(false)
              restorePositionAndFocus()
            }
          }}
          onKeyDown={handleDialogKeyDown}
        >
          <div className="figure-zoom-panel">
            <div className="figure-zoom-toolbar" role="toolbar" aria-label="插图缩放控制">
              <div className="figure-zoom-controls">
                <button
                  type="button"
                  className="figure-zoom-btn"
                  onClick={handleZoomOut}
                  disabled={scale <= MIN_SCALE}
                  aria-label="缩小插图"
                  title="缩小 (-)"
                >
                  −
                </button>
                <span className="figure-zoom-scale" aria-live="polite">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  type="button"
                  className="figure-zoom-btn"
                  onClick={handleZoomIn}
                  disabled={scale >= MAX_SCALE}
                  aria-label="放大插图"
                  title="放大 (+)"
                >
                  +
                </button>
                <button
                  type="button"
                  className="figure-zoom-btn"
                  onClick={handleResetFit}
                  disabled={isFit}
                  aria-label="适应屏幕"
                  title="适屏 (0)"
                >
                  适屏
                </button>
              </div>
              <button
                type="button"
                className="figure-zoom-btn figure-zoom-close"
                onClick={closeDialog}
                aria-label="关闭放大视图"
                title="关闭 (ESC)"
              >
                关闭 ✕
              </button>
            </div>

            <div
              ref={stageRef}
              className="figure-zoom-stage"
              onClick={handleStageClick}
            >
              <div
                ref={contentRef}
                className="figure-zoom-content"
                data-fit={isFit ? 'true' : 'false'}
                style={scaledStyle}
              >
                {children}
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
