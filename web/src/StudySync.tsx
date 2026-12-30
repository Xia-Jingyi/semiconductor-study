import { useEffect, useRef, useState } from 'react'
import { studyBackup, syncRequestBody, syncSizeMessage } from './study-backup'
import { readLocal, storageError, withStudyStorage, type Chapter } from './course'

const key = 'silicon-sync'
const expired = '登录已过期。请重新登录后继续同步。'
const offline = '当前离线或无法连接同步服务。本机已保存的进度仍可使用，联网后自动恢复。'
const unavailable = '同步服务暂时不可用，稍后自动重试。'
const changed = '学习记录已有更新，正在重新核对。'
type Base = { revision: number; hash: string }
type Conflict = { summary: string; pull: () => void; push: () => void }
type SyncState = { message: string; notice?: 'home' | 'conflict' | 'limit' | 'login' | 'offline' }

async function digest(data: string) {
  const bytes = new TextEncoder().encode(data)
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).join('-')
}

export default function StudySync({ chapters, home }: { chapters: (Chapter | null)[]; home: boolean }) {
  const [enabled, toggle] = useState(() => !!readLocal('sync', null))
  const [state, status] = useState<SyncState>({ message: '' })
  const [conflict, choose] = useState<Conflict>()
  const [resolving, setResolving] = useState(false)
  const atHome = useRef(home)
  const checkNow = useRef<() => void>(undefined)
  const retryNow = useRef<() => void>(undefined)
  const stopNow = useRef<() => void>(undefined)

  useEffect(() => {
    atHome.current = home
    if (home) checkNow.current?.()
  }, [home])

  useEffect(() => {
    function syncToggle(event: StorageEvent) {
      if (event.storageArea !== localStorage || (event.key !== null && event.key !== key)) return
      const next = !!readLocal('sync', null)
      if (next !== enabled) {
        stopNow.current?.()
        status({ message: '' })
        choose(undefined)
        setResolving(false)
        toggle(next)
      }
    }
    window.addEventListener('storage', syncToggle)
    return () => window.removeEventListener('storage', syncToggle)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    let busy = false
    let paused = false
    let checkAgain = false
    let timer: ReturnType<typeof setInterval> | undefined
    const controller = new AbortController()
    const signal = controller.signal
    const active = () => !signal.aborted && !!readLocal('sync', null)

    function pause() {
      paused = true
      clearInterval(timer)
      timer = undefined
    }
    function start() {
      if (!active()) return
      paused = false
      timer ??= setInterval(check, 20000)
    }
    function stop() {
      pause()
      controller.abort()
    }
    function halt(message: string, notice: SyncState['notice']) {
      pause()
      choose(undefined)
      status({ message, notice })
    }
    async function request(init?: RequestInit) {
      try {
        return await fetch('/api/study', { ...init, signal, cache: 'no-store' })
      } catch (error) {
        if (!signal.aborted && error instanceof TypeError) throw Error(offline)
        throw error
      }
    }
    function accepted(response: Response) {
      if (response.ok) return true
      if (response.status === 401) halt(expired, 'login')
      else if (response.status === 413) halt(syncSizeMessage, 'limit')
      else if (response.status === 409) return false
      else throw Error(unavailable)
      return false
    }

    // A manual resolution and a timer tick share the same lock.
    async function run(work: () => Promise<void>, resolve = false) {
      if (busy || !active()) return
      busy = true
      if (resolve) setResolving(true)
      try {
        await work()
      } catch (error) {
        if (active()) {
          const message = error instanceof DOMException ? storageError(error)
            : error instanceof Error && !(error instanceof SyntaxError) ? error.message : '无法读取同步记录，请检查备份。'
          if (resolve) {
            const retry = message === offline ? '当前离线。请联网后重新点击保留按钮。'
              : message === unavailable ? '同步服务暂时不可用。请稍后重新点击保留按钮。'
              : message + ' 请重新点击保留按钮。'
            status({ message: retry, notice: 'conflict' })
          } else status({ message, notice: message === offline ? 'offline' : undefined })
        }
      } finally {
        busy = false
        if (!signal.aborted && resolve) setResolving(false)
        if (checkAgain) {
          checkAgain = false
          queueMicrotask(check)
        }
      }
    }

    function recheck() {
      choose(undefined)
      status({ message: changed })
      start()
      checkAgain = true
    }
    function check() {
      if (paused || document.hidden) return
      void run(async () => {
        const api = studyBackup(chapters)
        const read = () => JSON.parse(api.exportText(localStorage))
        const { base, local } = await withStudyStorage(() => ({ base: readLocal<Base | null>('sync', null), local: read() }))
        if (!active()) return
        const data = JSON.stringify(local.data)
        const hash = await digest(data)
        if (!active()) return
        const res = await request()
        if (!active() || !accepted(res)) return
        const { revision, backup } = await res.json()
        const remoteHash = backup ? await digest(JSON.stringify(backup.data)) : ''
        if (!active()) return
        const current = await withStudyStorage(() => data === JSON.stringify(read().data))
        if (!active() || !current) return

        function save(revision: number, hash: string) {
          if (!active()) return
          if ((readLocal<Base | null>('sync', null)?.revision ?? 0) > revision) return recheck()
          const raw = JSON.stringify({ revision, hash })
          if (localStorage.getItem(key) !== raw) localStorage.setItem(key, raw)
          status({ message: '已同步 · 版本 ' + revision })
          choose(undefined)
          start()
        }
        async function push() {
          if (!active()) return
          const current = await withStudyStorage(() => data === JSON.stringify(read().data))
          if (!active()) return
          if (!current) return recheck()
          const body = syncRequestBody(revision, local)
          if (body === null) return halt(syncSizeMessage, 'limit')
          if (!active()) return
          const response = await request({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body })
          if (!active()) return
          if (response.status === 409) return recheck()
          if (accepted(response)) save((await response.json()).revision, hash)
        }
        if (hash === remoteHash) return save(revision, hash)
        if (!backup || base?.revision === revision) return push()

        const preview = api.preview(JSON.stringify(backup), localStorage)
        async function pull(verifyRemote: boolean) {
          if (verifyRemote) {
            const latest = await request()
            if (!active() || !accepted(latest)) return
            if ((await latest.json()).revision !== revision) return recheck()
          }
          await withStudyStorage(() => {
            if (!active() || !atHome.current) return
            if (data !== JSON.stringify(read().data)) return recheck()
            preview.apply()
            save(revision, remoteHash)
            location.reload()
          })
        }
        if (base?.hash === hash) {
          if (atHome.current) await pull(false)
          else status({ message: '远端有新进度。回到课程首页接收。', notice: 'home' })
        } else {
          pause()
          status({ message: '两端记录不同，已暂停自动同步。请先导出备份，再选择保留哪一份。', notice: 'conflict' })
          choose({
            summary: '本机 ' + preview.current + ' ／ 远端 ' + preview.incoming,
            pull: () => void run(() => pull(true), true),
            push: () => void run(push, true),
          })
        }
      })
    }
    start()
    check()
    checkNow.current = check
    retryNow.current = () => {
      if (busy || !active()) return
      start()
      check()
    }
    stopNow.current = stop
    window.addEventListener('online', check)
    const checkVisible = () => { if (!document.hidden) check() }
    document.addEventListener('visibilitychange', checkVisible)
    return () => {
      stop()
      window.removeEventListener('online', check)
      document.removeEventListener('visibilitychange', checkVisible)
      checkNow.current = undefined
      retryNow.current = undefined
      stopNow.current = undefined
    }
  }, [enabled, chapters])

  if (!home) {
    if (!enabled || !state.notice) return null
    return <p className="study-sync-notice" role="status">
      {state.message}{(state.notice === 'conflict' || state.notice === 'home' || state.notice === 'limit') && <> <a href="#/course">课程首页 →</a></>}
      {state.notice === 'login' && <> <button className="quiet" onClick={() => location.reload()}>重新登录</button></>}
    </p>
  }
  return <details className="deep study-sync"><summary>私有设备同步 · {enabled ? state.message || '检查中' : '关闭'}</summary>
    <p>启用后，每 20 秒向当前工作台同步学习记录和明文笔记。首页接收更新并刷新。共用同一工作台密码的人可访问同一份数据。关闭后保留服务端副本。</p>
    {state.message && <p role="status">{state.message}</p>}
    <button className="quiet" onClick={() => {
      try {
        if (enabled) {
          localStorage.removeItem(key)
          stopNow.current?.()
        } else localStorage.setItem(key, '{}')
        toggle(!enabled)
        choose(undefined)
        status({ message: '' })
        setResolving(false)
      } catch (error) {
        status({ message: storageError(error) })
      }
    }}>{enabled ? '停止同步' : '启用自动同步'}</button>
    {state.notice === 'login' && <button className="quiet" onClick={() => location.reload()}>重新登录</button>}
    {state.notice === 'limit' && <button className="quiet" onClick={() => retryNow.current?.()}>重新检查</button>}
    {conflict && <div><p>{conflict.summary}</p>
      <button className="quiet" disabled={resolving} onClick={() => {
        if (confirm('用远端记录替换本机全部学习数据？')) conflict.pull()
      }}>保留远端</button>
      <button className="quiet" disabled={resolving} onClick={() => {
        if (confirm('用本机记录替换远端全部学习数据？')) conflict.push()
      }}>保留本机</button>
    </div>}
  </details>
}
