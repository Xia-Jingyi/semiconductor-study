import { useEffect, useState } from 'react'

type DriveItem = { name: string; size: number; mtime?: string; status?: string; message?: string }

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / (1024 * 1024)).toFixed(2)} MB`
}

export function DriveHub({
  rcloneRemote,
  onSendToAgent,
}: {
  rcloneRemote?: string
  onSendToAgent: (convId: string, attachedPath: string) => void
}) {
  const [tab, setTab] = useState<'inbox' | 'output' | 'recent'>('inbox')
  const [inboxItems, setInboxItems] = useState<DriveItem[]>([])
  const [outputItems, setOutputItems] = useState<DriveItem[]>([])
  const [recentJobs, setRecentJobs] = useState<DriveItem[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [pct, setPct] = useState<number | null>(null)
  const [status, setStatus] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null)

  async function refreshAll(silent = false) {
    setLoading(true)
    try {
      const [r1, r2, r3] = await Promise.all([
        fetch('/api/workspace/gdrive-list').then(r => (r.ok ? r.json() : { items: [] })),
        fetch('/api/workspace/gdrive-list?sub=output').then(r => (r.ok ? r.json() : { items: [] })),
        fetch('/api/upload/list').then(r => (r.ok ? r.json() : { items: [] })),
      ])
      setInboxItems(r1.items || [])
      setOutputItems(r2.items || [])
      setRecentJobs(r3.items || [])
      if (!silent) setStatus({ type: 'ok', text: '云盘列表已刷新' })
    } catch (e) {
      if (!silent) setStatus({ type: 'err', text: e instanceof Error ? e.message : '刷新失败' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void refreshAll(true) }, [])

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!selected.length) return
    const form = new FormData()
    selected.forEach(f => form.append('files', f, f.name))

    setUploading(true)
    setPct(0)
    setStatus({ type: 'info', text: `正在上传 ${selected.length} 个文件到 Azure 并同步至 Google 云盘…` })

    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/upload')
    xhr.upload.onprogress = ev => {
      if (ev.lengthComputable) setPct(Math.round((ev.loaded / ev.total) * 100))
    }
    xhr.onload = () => {
      setUploading(false)
      setPct(null)
      if (xhr.status >= 200 && xhr.status < 300) {
        setStatus({ type: 'ok', text: `✓ 已上传 ${selected.length} 个文件！后台 rclone 正在同步到 Google 云盘。` })
        setTab('recent')
        void refreshAll(true)
        setTimeout(() => void refreshAll(true), 3500)
      } else {
        setStatus({ type: 'err', text: `上传失败 (HTTP ${xhr.status})` })
      }
    }
    xhr.onerror = () => { setUploading(false); setPct(null); setStatus({ type: 'err', text: '网络中断' }) }
    xhr.send(form)
  }

  async function handleDeleteDrive(name: string, sub?: string) {
    if (!confirm(`确定从 Google 云盘删除「${name}」吗？`)) return
    const r = await fetch('/api/workspace/gdrive-file', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, sub }),
    })
    if (r.ok) {
      setStatus({ type: 'ok', text: `已从云盘删除 ${name}` })
      void refreshAll(true)
    } else {
      const d = await r.json().catch(() => ({})) as { error?: string }
      setStatus({ type: 'err', text: d.error || '删除失败' })
    }
  }

  async function handleSendFileToAgent(name: string, sub?: string) {
    setStatus({ type: 'info', text: `正在将 ${name} 导入 Agent 工作区并新建对话…` })
    try {
      const pullRes = await fetch('/api/workspace/pull-gdrive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, sub }),
      })
      const pullData = await pullRes.json() as { relPath?: string; error?: string }
      if (!pullRes.ok || !pullData.relPath) throw new Error(pullData.error || '导入失败')

      const convRes = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: `处理 ${name.slice(0, 16)}` }),
      })
      const conv = await convRes.json() as { id: string }
      if (!convRes.ok || !conv.id) throw new Error('创建对话失败')
      onSendToAgent(conv.id, pullData.relPath)
    } catch (e) {
      setStatus({ type: 'err', text: e instanceof Error ? e.message : '操作失败' })
    }
  }

  const currentList = tab === 'inbox' ? inboxItems : tab === 'output' ? outputItems : recentJobs

  return (
    <div className="drive-page">
      <div className="page-head">
        <div>
          <h1>☁️ Google 云盘中心</h1>
          <p className="muted">通过你的 Azure 服务器免翻墙直传（最高 2 GB / 文件），自动同步至 <code>{rcloneRemote || 'gdrive:PC-Inbox'}</code></p>
        </div>
        <button type="button" className="btn-soft" disabled={loading} onClick={() => void refreshAll(false)}>
          {loading ? '同步中…' : '↻ 刷新云盘'}
        </button>
      </div>

      {status && <div className={`upload-status ${status.type}`} role="status">{status.text}</div>}

      <div className="drive-grid">
        {/* Upload Card */}
        <div className="card upload-card">
          <label className={`drop-zone ${uploading ? 'busy' : ''}`}>
            <input type="file" multiple disabled={uploading} onChange={handleUpload} />
            <span className="drop-icon" aria-hidden="true">⬆️</span>
            <strong>{uploading ? `正在上传… ${pct ?? 0}%` : '点击或拖拽上传大文件到 Google 云盘'}</strong>
            <span className="muted">流式传输不占内存 · 同步完成后自动释放服务器磁盘</span>
          </label>
          {pct !== null && <progress value={pct} max={100} className="upload-bar" />}
        </div>

        {/* File Browser Card */}
        <div className="card">
          <div className="seg-tabs">
            <button type="button" className={tab === 'inbox' ? 'active' : ''} onClick={() => setTab('inbox')}>📥 PC-Inbox ({inboxItems.length})</button>
            <button type="button" className={tab === 'output' ? 'active' : ''} onClick={() => setTab('output')}>📤 AI 输出 ({outputItems.length})</button>
            <button type="button" className={tab === 'recent' ? 'active' : ''} onClick={() => setTab('recent')}>🕒 同步队列 ({recentJobs.length})</button>
          </div>

          {currentList.length === 0 ? (
            <p className="empty-hint" style={{ padding: '28px 0' }}>这里暂时没有文件。</p>
          ) : (
            <ul className="drive-list">
              {currentList.map(item => (
                <li key={item.name} className="drive-row">
                  <div className="drive-meta">
                    <strong>📄 {item.name}</strong>
                    <span className="muted">{fmtSize(item.size)}{item.message ? ` · ${item.message}` : ''}</span>
                  </div>
                  {tab !== 'recent' && (
                    <div className="drive-actions">
                      <button type="button" className="btn-soft accent" onClick={() => void handleSendFileToAgent(item.name, tab === 'output' ? 'output' : undefined)}>🤖 给 Agent</button>
                      <a
                        className="btn-soft"
                        href={`/api/workspace/gdrive-download/${encodeURIComponent(item.name)}${tab === 'output' ? '?sub=output' : ''}`}
                        download
                      >⬇ 下载</a>
                      <button type="button" className="btn-soft" onClick={() => void handleDeleteDrive(item.name, tab === 'output' ? 'output' : undefined)}>删</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
