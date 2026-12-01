import { useEffect, useState } from 'react'
import { readLocal, writeLocal } from './course'

type InboxConfig = {
  owner: string
  repo: string
  folder: string
  token: string
}

type CloudFile = {
  name: string
  path: string
  size: number
  sha: string
}

const DEFAULT_CFG: InboxConfig = {
  owner: 'Xia-Jingyi',
  repo: 'pc-inbox',
  folder: 'incoming',
  token: '',
}

const MAX_BYTES = 25 * 1024 * 1024 // 25 MB safe limit for GitHub Contents API

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function sanitizeName(name: string) {
  const cleaned = name
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/^\.+/, '')
    .trim()
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `${stamp}_${cleaned || 'file.bin'}`
}

function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const str = String(reader.result || '')
      const comma = str.indexOf(',')
      resolve(comma >= 0 ? str.slice(comma + 1) : str)
    }
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })
}

function encodePath(path: string) {
  return path.split('/').map(encodeURIComponent).join('/')
}

export function UploadPage() {
  const [serverMode, setServerMode] = useState(false)
  const [channel, setChannel] = useState<'server' | 'github'>('github')
  const [serverAuth, setServerAuth] = useState(false)
  const [serverPwd, setServerPwd] = useState('')
  const [serverItems, setServerItems] = useState<{ name: string; size: number; status: string; message: string }[]>([])
  const [rcloneRemote, setRcloneRemote] = useState('')
  const [uploadPct, setUploadPct] = useState<number | null>(null)
  const [cfg, setCfg] = useState<InboxConfig>(() => ({ ...DEFAULT_CFG, ...readLocal<Partial<InboxConfig>>('inbox-cfg', {}) }))
  const [showCfg, setShowCfg] = useState(!cfg.token)
  const [files, setFiles] = useState<CloudFile[]>([])
  const [loadingList, setLoadingList] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [status, setStatus] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')

  useEffect(() => {
    writeLocal('inbox-cfg', cfg)
  }, [cfg])

  async function refreshServerList(silent = false) {
    setLoadingList(true)
    try {
      const res = await fetch('/api/upload/list')
      if (res.status === 401) { setServerAuth(false); return }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json() as { rcloneRemote?: string; items?: { name: string; size: number; status: string; message: string }[] }
      setRcloneRemote(data.rcloneRemote || '')
      setServerItems(data.items || [])
      if (!silent) setStatus({ type: 'ok', text: '列表已刷新' })
    } catch (e) {
      if (!silent) setStatus({ type: 'err', text: e instanceof Error ? e.message : '刷新失败' })
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    fetch('/api/health')
      .then(r => (r.ok ? r.json() : null))
      .then(async (h: { serverMode?: boolean } | null) => {
        if (h?.serverMode) {
          setServerMode(true)
          setChannel('server')
          const a = await fetch('/api/auth/status').then(r => r.json()).catch(() => ({ authenticated: false }))
          setServerAuth(Boolean(a?.authenticated))
          if (a?.authenticated) void refreshServerList(true)
        }
      })
      .catch(() => {})
  }, [])

  async function handleServerLogin(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: serverPwd }),
    })
    const data = await res.json().catch(() => ({})) as { error?: string }
    if (!res.ok) {
      setStatus({ type: 'err', text: data.error || '登录失败' })
      return
    }
    setServerPwd('')
    setServerAuth(true)
    setStatus({ type: 'ok', text: '登录成功！现在可以直接上传大文件到 Google 云盘。' })
    void refreshServerList(true)
  }

  function handleServerFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!selected.length) return
    const form = new FormData()
    selected.forEach(f => form.append('files', f, f.name))

    setUploading(true)
    setUploadPct(0)
    setStatus({ type: 'info', text: `正在上传 ${selected.length} 个文件到服务器…` })

    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/upload')
    xhr.upload.onprogress = ev => {
      if (ev.lengthComputable) setUploadPct(Math.round((ev.loaded / ev.total) * 100))
    }
    xhr.onload = () => {
      setUploading(false)
      setUploadPct(null)
      try {
        const data = JSON.parse(xhr.responseText || '{}') as { error?: string }
        if (xhr.status >= 200 && xhr.status < 300) {
          setStatus({ type: 'ok', text: `✓ 已上传 ${selected.length} 个文件！服务器正在后台同步到 Google 云盘。` })
          void refreshServerList(true)
          setTimeout(() => void refreshServerList(true), 3000)
        } else {
          setStatus({ type: 'err', text: data.error || `上传失败 (HTTP ${xhr.status})` })
        }
      } catch {
        setStatus({ type: 'err', text: `上传失败 (HTTP ${xhr.status})` })
      }
    }
    xhr.onerror = () => {
      setUploading(false)
      setUploadPct(null)
      setStatus({ type: 'err', text: '网络中断，上传失败' })
    }
    xhr.send(form)
  }

  async function handleServerDelete(name: string) {
    await fetch(`/api/upload/${encodeURIComponent(name)}`, { method: 'DELETE' })
    void refreshServerList(true)
  }

  async function apiFetch(path: string, init?: RequestInit) {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28',
    }
    if (init?.body) headers['Content-Type'] = 'application/json'
    return fetch(`https://api.github.com/repos/${cfg.owner.trim()}/${cfg.repo.trim()}/contents/${encodePath(path)}`, {
      ...init,
      headers,
    })
  }

  async function refreshList(silent = false) {
    if (!cfg.token.trim()) return
    setLoadingList(true)
    if (!silent) setStatus(null)
    try {
      const res = await apiFetch(cfg.folder.trim() || 'incoming')
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) throw new Error('密钥无效或缺少 pc-inbox 的 Contents 读写权限')
        if (res.status === 404) { setFiles([]); return }
        throw new Error(`连接失败 (HTTP ${res.status})`)
      }
      const data = await res.json()
      const list: CloudFile[] = Array.isArray(data)
        ? data
          .filter((item: { type?: string; name?: string }) => item.type === 'file' && item.name !== '.gitkeep')
          .map((item: { name: string; path: string; size: number; sha: string }) => ({
            name: item.name, path: item.path, size: item.size, sha: item.sha,
          }))
          .reverse()
        : []
      setFiles(list)
      if (!silent) setStatus({ type: 'ok', text: `连接成功！当前中转站共有 ${list.length} 个文件。` })
    } catch (e) {
      setStatus({ type: 'err', text: e instanceof Error ? e.message : '网络请求失败，请检查网络或密钥' })
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    if (cfg.token.trim()) void refreshList(true)
  }, [])

  async function uploadBlob(blob: Blob, rawName: string) {
    const targetName = sanitizeName(rawName)
    const targetPath = `${(cfg.folder.trim() || 'incoming').replace(/^\/+|\/+$/g, '')}/${targetName}`
    const content = await fileToBase64(blob)
    const res = await apiFetch(targetPath, {
      method: 'PUT',
      body: JSON.stringify({
        message: `Upload ${targetName} from phone`,
        content,
      }),
    })
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({})) as { message?: string }
      throw new Error(errJson.message || `上传失败 (HTTP ${res.status})`)
    }
    return targetName
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!selected.length) return
    if (!cfg.token.trim()) {
      setShowCfg(true)
      setStatus({ type: 'err', text: '请先在下方填入你的专属上传密钥（仅保存在本机浏览器）' })
      return
    }
    const oversized = selected.find(f => f.size > MAX_BYTES)
    if (oversized) {
      setStatus({ type: 'err', text: `文件「${oversized.name}」超过 25 MB 上限（当前 ${formatSize(oversized.size)}）` })
      return
    }
    setUploading(true)
    try {
      const uploaded: string[] = []
      for (let i = 0; i < selected.length; i++) {
        const f = selected[i]
        setStatus({ type: 'info', text: `正在上传 (${i + 1}/${selected.length})：${f.name} (${formatSize(f.size)})…` })
        await uploadBlob(f, f.name)
        uploaded.push(f.name)
      }
      setStatus({ type: 'ok', text: `✓ 已成功上传 ${uploaded.length} 个文件！电脑开机后会自动同步到 D:\\Inbox。` })
      await refreshList(true)
    } catch (err) {
      setStatus({ type: 'err', text: err instanceof Error ? err.message : '上传失败' })
    } finally {
      setUploading(false)
    }
  }

  async function handleSendNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteBody.trim()) return
    if (!cfg.token.trim()) {
      setShowCfg(true)
      setStatus({ type: 'err', text: '请先填入专属上传密钥' })
      return
    }
    setUploading(true)
    try {
      const base = (noteTitle.trim() || '手机备忘').replace(/\.txt$/i, '') + '.txt'
      setStatus({ type: 'info', text: `正在发送备忘「${base}」…` })
      await uploadBlob(new Blob([noteBody], { type: 'text/plain;charset=utf-8' }), base)
      setNoteTitle('')
      setNoteBody('')
      setStatus({ type: 'ok', text: `✓ 备忘已保存为 ${base}，电脑会自动同步到 D:\\Inbox！` })
      await refreshList(true)
    } catch (err) {
      setStatus({ type: 'err', text: err instanceof Error ? err.message : '发送失败' })
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(item: CloudFile) {
    if (!confirm(`确定从云端中转站删除「${item.name}」吗？（已同步到 D 盘的本地副本不受影响）`)) return
    setStatus({ type: 'info', text: `正在删除 ${item.name}…` })
    try {
      const res = await apiFetch(item.path, {
        method: 'DELETE',
        body: JSON.stringify({ message: `Remove ${item.name} from phone`, sha: item.sha }),
      })
      if (!res.ok) throw new Error(`删除失败 (HTTP ${res.status})`)
      setStatus({ type: 'ok', text: `已删除 ${item.name}` })
      await refreshList(true)
    } catch (err) {
      setStatus({ type: 'err', text: err instanceof Error ? err.message : '删除失败' })
    }
  }

  if (serverMode && channel === 'server') {
    return (
      <section className="utility">
        <div className="reading-top-bar">
          <h1>📤 大文件直传 → Google 云盘</h1>
          <button type="button" className="quiet" onClick={() => setChannel('github')}>切换 GitHub 中转</button>
        </div>
        <p className="muted">经由你的 Azure 服务器流式上传（支持 GB 级大文件），后台通过 <code>rclone</code> 自动同步至 <strong>{rcloneRemote || 'Google 云盘'}</strong>。</p>

        {status && <div className={`upload-status ${status.type}`} role="status">{status.text}</div>}

        {!serverAuth ? (
          <form className="panel upload-cfg" onSubmit={handleServerLogin}>
            <h3>管理员口令登录</h3>
            <label className="cfg-field">
              <span>管理员口令</span>
              <input type="password" value={serverPwd} onChange={e => setServerPwd(e.target.value)} placeholder="输入 server/.env 中的 ADMIN_PASSWORD" required />
            </label>
            <button type="submit" className="primary" style={{ alignSelf: 'flex-start' }}>登录并解锁上传</button>
          </form>
        ) : (
          <>
            <div className="panel upload-box">
              <label className={`drop-zone ${uploading ? 'busy' : ''}`}>
                <input type="file" multiple disabled={uploading} onChange={handleServerFiles} />
                <span className="drop-icon" aria-hidden="true">☁️</span>
                <strong>{uploading ? `正在上传… ${uploadPct ?? 0}%` : '点击选择任意大小文件（支持多选）'}</strong>
                <span className="muted">流式写入不占内存，传完自动同步至 Google 云盘并释放服务器空间</span>
              </label>
              {uploadPct !== null && <progress value={uploadPct} max={100} style={{ height: 8, borderRadius: 99, marginTop: 10 }} />}
            </div>

            <div className="panel" style={{ marginTop: 16 }}>
              <div className="section-heading">
                <h2>上传与同步记录</h2>
                <button type="button" className="quiet" disabled={loadingList} onClick={() => void refreshServerList(false)}>
                  {loadingList ? '刷新中…' : '↻ 刷新状态'}
                </button>
              </div>
              {serverItems.length === 0 ? (
                <p className="muted" style={{ marginTop: 8 }}>暂无上传记录。</p>
              ) : (
                <ul className="inbox-list">
                  {serverItems.map(item => (
                    <li key={item.name}>
                      <div>
                        <strong>{item.name}</strong>
                        <span className="muted">{formatSize(item.size)} · {item.message}</span>
                      </div>
                      <button type="button" className="quiet" onClick={() => void handleServerDelete(item.name)}>移除</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </section>
    )
  }

  return (
    <section className="utility">
      <div className="reading-top-bar">
        <h1>📤 传文件到我家 D 盘</h1>
        <div className="finish-actions">
          {serverMode && <button type="button" className="primary" onClick={() => setChannel('server')}>☁️ 服务器大文件直传</button>}
          <button type="button" className="quiet" onClick={() => setShowCfg(s => !s)}>
            {showCfg ? '收起密钥设置' : cfg.token ? '⚙ 密钥已配置' : '⚙ 配置密钥'}
          </button>
        </div>
      </div>
      <p className="muted">通过你的私有仓库（{cfg.owner}/{cfg.repo}）安全中转，电脑关机也能传；电脑开机后自动同步到 <strong>D:\Inbox</strong>。</p>

      {showCfg && (
        <div className="panel upload-cfg">
          <h3>一次性密钥配置（仅存你手机本地，绝不公开）</h3>
          <ol className="cfg-steps">
            <li>打开 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">GitHub Fine-Grained Token 页面</a></li>
            <li>Repository access 选 <strong>Only select repositories → {cfg.repo}</strong></li>
            <li>Permissions → Repository permissions → <strong>Contents</strong> 改为 <strong>Read and write</strong>，生成后粘贴到下方：</li>
          </ol>
          <label className="cfg-field">
            <span>专属上传 Token（github_pat_...）</span>
            <input
              type="password"
              value={cfg.token}
              onChange={e => setCfg(c => ({ ...c, token: e.target.value }))}
              placeholder="粘贴你的 Fine-Grained Token"
              autoComplete="off"
            />
          </label>
          <div className="cfg-row">
            <label className="cfg-field">
              <span>GitHub 用户名</span>
              <input value={cfg.owner} onChange={e => setCfg(c => ({ ...c, owner: e.target.value }))} />
            </label>
            <label className="cfg-field">
              <span>私有中转仓库</span>
              <input value={cfg.repo} onChange={e => setCfg(c => ({ ...c, repo: e.target.value }))} />
            </label>
          </div>
          <div className="finish-actions" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
            <button type="button" className="primary" onClick={() => { setShowCfg(false); void refreshList(false) }}>保存并测试连接</button>
            {cfg.token && (
              <button type="button" className="quiet" onClick={() => { setCfg(c => ({ ...c, token: '' })); setFiles([]); setStatus({ type: 'info', text: '已清除本机保存的密钥' }) }}>
                清除本机密钥
              </button>
            )}
          </div>
        </div>
      )}

      {status && (
        <div className={`upload-status ${status.type}`} role="status">
          {status.text}
        </div>
      )}

      <div className="panel upload-box">
        <label className={`drop-zone ${uploading ? 'busy' : ''}`}>
          <input type="file" multiple disabled={uploading} onChange={handleFileChange} />
          <span className="drop-icon" aria-hidden="true">📁</span>
          <strong>{uploading ? '正在上传中，请稍候…' : '点击选择手机文件（支持多选）'}</strong>
          <span className="muted">支持 PDF、图片、Word/PPT、压缩包等，单文件上限 25 MB</span>
        </label>
      </div>

      <details className="deep" style={{ marginTop: 14 }}>
        <summary>📝 快速发一条文字 / 链接备忘到 D 盘</summary>
        <form className="deep-content note-form" onSubmit={handleSendNote}>
          <input
            type="text"
            placeholder="文件名（可选，如 论文链接）"
            value={noteTitle}
            onChange={e => setNoteTitle(e.target.value)}
          />
          <textarea
            rows={4}
            placeholder="粘贴网址、灵感或文字内容，自动存成 .txt 同步到 D:\Inbox…"
            value={noteBody}
            onChange={e => setNoteBody(e.target.value)}
          />
          <button type="submit" className="primary" disabled={uploading || !noteBody.trim()}>发送到 D 盘</button>
        </form>
      </details>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="section-heading">
          <h2>云端中转收件箱</h2>
          <button type="button" className="quiet" disabled={loadingList || !cfg.token.trim()} onClick={() => void refreshList(false)}>
            {loadingList ? '刷新中…' : '↻ 刷新'}
          </button>
        </div>
        {!cfg.token.trim() ? (
          <p className="muted" style={{ marginTop: 8 }}>配置密钥后即可查看当前待同步的文件列表。</p>
        ) : files.length === 0 ? (
          <p className="muted" style={{ marginTop: 8 }}>目前中转站为空，上传文件后会显示在这里。</p>
        ) : (
          <ul className="inbox-list">
            {files.map(f => (
              <li key={f.sha}>
                <div>
                  <strong>{f.name}</strong>
                  <span className="muted">{formatSize(f.size)}</span>
                </div>
                <button type="button" className="quiet" onClick={() => void handleDelete(f)}>删除</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
