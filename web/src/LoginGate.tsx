import { useState } from 'react'

export default function LoginGate({ onSuccess, dark, onToggleDark }: { onSuccess: () => void; dark: boolean; onToggleDark: () => void }) {
  const [pwd, setPwd] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd }),
      })
      const d = await r.json().catch(() => ({})) as { error?: string }
      if (!r.ok) { setErr(d.error || '口令错误'); return }
      setPwd('')
      onSuccess()
    } catch {
      setErr('无法连接到服务器')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-shell">
      <button type="button" className="icon-btn login-theme" onClick={onToggleDark} aria-label="切换深浅色">{dark ? '☀' : '☾'}</button>
      <form className="login-card" onSubmit={submit}>
        <div className="login-logo" aria-hidden="true">⚡</div>
        <h1>个人云端 AI 工作台</h1>
        <p className="muted">Codex & Antigravity 多任务 Agent · 5 TiB Google 云盘 · 半导体学习站</p>
        {err && <div className="upload-status err" style={{ width: '100%', margin: 0 }}>{err}</div>}
        <input
          type="password"
          value={pwd}
          onChange={e => setPwd(e.target.value)}
          placeholder="请输入管理员口令"
          autoFocus
          required
        />
        <button type="submit" className="btn-primary full" disabled={busy || !pwd}>
          {busy ? '验证中…' : '解锁进入工作台 →'}
        </button>
        <span className="muted" style={{ fontSize: '.78rem' }}>登录一次保持 7 天免密（HttpOnly 加密会话）</span>
      </form>
    </div>
  )
}
