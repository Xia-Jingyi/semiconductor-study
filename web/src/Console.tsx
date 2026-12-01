import { useEffect, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type ChatMsg = {
  id: string
  role: 'user' | 'assistant'
  content: string
  logs?: string
  meta?: string
}

type HealthInfo = {
  serverMode?: boolean
  hasLlmKey?: boolean
  hasRcloneRemote?: boolean
  cliEnabled?: boolean
  cliAgents?: string[]
}

type WsFile = { name: string; size: number; mtime: string }

const AGY_MODELS = [
  { id: '', label: '默认模型' },
  { id: 'gemini-4-neon-medium', label: 'Gemini 4 Neon' },
  { id: 'gemini-4-carbon-medium', label: 'Gemini 4 Carbon' },
  { id: 'claude-sonnet-5-5-medium', label: 'Claude Sonnet 5.5' },
  { id: 'claude-opus-5-5-medium', label: 'Claude Opus 5.5' },
]

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / (1024 * 1024)).toFixed(2)} MB`
}

export function ConsolePage() {
  const [health, setHealth] = useState<HealthInfo | null>(null)
  const [auth, setAuth] = useState<{ authenticated: boolean; configured: boolean } | null>(null)
  const [password, setPassword] = useState('')
  const [authErr, setAuthErr] = useState('')
  const [mode, setMode] = useState<'api' | 'cli'>('cli')
  const [cliAgent, setCliAgent] = useState('codex')
  const [cliModel, setCliModel] = useState('')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [streaming, setStreaming] = useState(false)

  // Workspace files & attachments
  const [attached, setAttached] = useState<string[]>([])
  const [showFiles, setShowFiles] = useState(false)
  const [fileTab, setFileTab] = useState<'output' | 'input' | 'gdrive'>('output')
  const [wsInput, setWsInput] = useState<WsFile[]>([])
  const [wsOutput, setWsOutput] = useState<WsFile[]>([])
  const [gdriveFiles, setGdriveFiles] = useState<WsFile[]>([])
  const [fileMsg, setFileMsg] = useState('')
  const [busyFile, setBusyFile] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)

  async function refreshWorkspace() {
    try {
      const r = await fetch('/api/workspace/files')
      if (!r.ok) return
      const d = await r.json() as { input?: WsFile[]; output?: WsFile[] }
      setWsInput(d.input || [])
      setWsOutput(d.output || [])
    } catch { /* ignore */ }
  }

  async function refreshGdrive() {
    setBusyFile(true)
    setFileMsg('正在读取 Google 云盘 PC-Inbox…')
    try {
      const r = await fetch('/api/workspace/gdrive-list')
      const d = await r.json() as { items?: WsFile[]; error?: string }
      if (!r.ok) throw new Error(d.error || '读取失败')
      setGdriveFiles(d.items || [])
      setFileMsg(`已加载 Google 云盘 ${d.items?.length ?? 0} 个文件`)
    } catch (e) {
      setFileMsg(`❌ ${e instanceof Error ? e.message : '读取失败'}`)
    } finally {
      setBusyFile(false)
    }
  }

  async function checkStatus() {
    try {
      const hRes = await fetch('/api/health')
      if (!hRes.ok) { setHealth({ serverMode: false }); return }
      const h = (await hRes.json()) as HealthInfo
      setHealth(h)
      if (!h.hasLlmKey && h.cliEnabled) setMode('cli')
      if (h.cliAgents?.length) setCliAgent(h.cliAgents[0])
      const aRes = await fetch('/api/auth/status')
      if (aRes.ok) {
        const a = await aRes.json()
        setAuth(a)
        if (a.authenticated) void refreshWorkspace()
      }
    } catch {
      setHealth({ serverMode: false })
    }
  }

  useEffect(() => { void checkStatus() }, [])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setAuthErr('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    const data = await res.json().catch(() => ({})) as { error?: string }
    if (!res.ok) { setAuthErr(data.error || '登录失败'); return }
    setPassword('')
    await checkStatus()
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAuth(a => (a ? { ...a, authenticated: false } : a))
  }

  async function handleAttachUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!selected.length) return
    setBusyFile(true)
    setFileMsg(`正在上传 ${selected.length} 个文件到工作区…`)
    try {
      const form = new FormData()
      selected.forEach(f => form.append('files', f, f.name))
      const res = await fetch('/api/workspace/upload', { method: 'POST', body: form })
      const data = await res.json() as { files?: { relPath: string }[]; error?: string }
      if (!res.ok) throw new Error(data.error || '上传失败')
      const newPaths = (data.files || []).map(f => f.relPath)
      setAttached(prev => [...new Set([...prev, ...newPaths])])
      setFileMsg(`✓ 已附加 ${newPaths.length} 个文件，直接输入处理指令即可`)
      void refreshWorkspace()
    } catch (err) {
      setFileMsg(`❌ ${err instanceof Error ? err.message : '上传失败'}`)
    } finally {
      setBusyFile(false)
    }
  }

  async function handlePushGdrive(folder: 'input' | 'output', name: string) {
    setBusyFile(true)
    setFileMsg(`正在将 ${name} 同步到 Google 云盘…`)
    try {
      const res = await fetch('/api/workspace/push-gdrive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder, name }),
      })
      const data = await res.json() as { remotePath?: string; error?: string }
      if (!res.ok) throw new Error(data.error || '同步失败')
      setFileMsg(`✓ 已存到 Google 云盘：${data.remotePath}`)
    } catch (err) {
      setFileMsg(`❌ ${err instanceof Error ? err.message : '同步失败'}`)
    } finally {
      setBusyFile(false)
    }
  }

  async function handlePullGdrive(name: string) {
    setBusyFile(true)
    setFileMsg(`正在从 Google 云盘拉取 ${name}…`)
    try {
      const res = await fetch('/api/workspace/pull-gdrive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      const data = await res.json() as { relPath?: string; error?: string }
      if (!res.ok) throw new Error(data.error || '拉取失败')
      if (data.relPath) setAttached(prev => [...new Set([...prev, data.relPath!])])
      setFileMsg(`✓ 已导入工作区并附加到对话：${data.relPath}`)
      void refreshWorkspace()
    } catch (err) {
      setFileMsg(`❌ ${err instanceof Error ? err.message : '拉取失败'}`)
    } finally {
      setBusyFile(false)
    }
  }

  async function handleDeleteWs(folder: 'input' | 'output', name: string) {
    await fetch(`/api/workspace/${folder}/${encodeURIComponent(name)}`, { method: 'DELETE' })
    setAttached(prev => prev.filter(p => p !== `${folder}/${name}`))
    void refreshWorkspace()
  }

  function stopStreaming() {
    abortRef.current?.abort()
    abortRef.current = null
    setStreaming(false)
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const prompt = input.trim()
    if (!prompt || streaming) return
    const currentAttached = [...attached]
    setInput('')
    setAttached([])

    const userText = currentAttached.length
      ? `${prompt}\n\n*(📎 附件: ${currentAttached.join(', ')})*`
      : prompt
    const userMsg: ChatMsg = { id: String(Date.now()), role: 'user', content: userText }
    const assistantId = String(Date.now() + 1)
    const modelLabel = mode === 'cli' && cliAgent === 'agy' && cliModel ? ` · ${cliModel}` : ''
    const assistantMsg: ChatMsg = {
      id: assistantId,
      role: 'assistant',
      content: '',
      logs: '',
      meta: mode === 'api' ? '🌐 API' : `💻 ${cliAgent}${modelLabel}`,
    }

    const historyPayload = messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
    setMessages(prev => [...prev, userMsg, assistantMsg])
    setStreaming(true)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch('/api/console/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          prompt,
          history: historyPayload,
          cliAgent,
          cliModel: cliAgent === 'agy' ? cliModel : '',
          attachedFiles: currentAttached,
        }),
        signal: controller.signal,
      })

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({})) as { error?: string }
        setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: `❌ ${err.error || `请求失败 (HTTP ${res.status})`}` } : m)))
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let buf = ''
      let eventType = 'chunk'

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop() || ''
        for (const raw of lines) {
          const line = raw.trimEnd()
          if (line.startsWith('event:')) {
            eventType = line.slice(6).trim()
          } else if (line.startsWith('data:')) {
            try {
              const data = JSON.parse(line.slice(5).trim()) as { text?: string; message?: string; exitCode?: number }
              if (eventType === 'chunk' && data.text) {
                setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: m.content + data.text } : m)))
              } else if (eventType === 'log' && data.text) {
                setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, logs: (m.logs || '') + data.text } : m)))
              } else if (eventType === 'error' && data.message) {
                setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: m.content + `\n\n❌ ${data.message}` } : m)))
              } else if (eventType === 'done' && data.exitCode !== undefined && data.exitCode !== 0) {
                setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, logs: (m.logs || '') + `\n[exitCode: ${data.exitCode}]` } : m)))
              }
            } catch { /* ignore partial */ }
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: m.content + '\n\n❌ 连接中断' } : m)))
      }
    } finally {
      abortRef.current = null
      setStreaming(false)
      void refreshWorkspace()
    }
  }

  if (health === null) {
    return <section className="utility"><p className="panel">正在检测服务器控制台状态…</p></section>
  }
  if (!health.serverMode) {
    return (
      <section className="utility">
        <h1>🤖 远程 Agent 控制台</h1>
        <div className="panel" style={{ marginTop: 12 }}>
          <p>当前打开的是纯静态版（GitHub Pages），请通过你的 <strong>Azure 服务器网址</strong> 打开以使用远程控制台与文件处理工作区。</p>
        </div>
      </section>
    )
  }
  if (!auth?.authenticated) {
    return (
      <section className="utility">
        <h1>🤖 远程 Agent 控制台</h1>
        <form className="panel upload-cfg" onSubmit={handleLogin}>
          <h3>管理员口令登录</h3>
          <p className="muted">登录一次后，控制台与大文件上传均自动解锁（7 天有效）。</p>
          {authErr && <div className="upload-status err">{authErr}</div>}
          <label className="cfg-field">
            <span>管理员口令</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="输入管理员口令" required />
          </label>
          <button type="submit" className="primary" style={{ alignSelf: 'flex-start' }}>登录控制台</button>
        </form>
      </section>
    )
  }

  return (
    <section className="utility console-page">
      <div className="reading-top-bar">
        <h1>🤖 Agent 控制台</h1>
        <div className="finish-actions">
          <button type="button" className={`quiet ${showFiles ? 'active-btn' : ''}`} onClick={() => { setShowFiles(s => !s); void refreshWorkspace() }}>
            📂 文件 {wsOutput.length > 0 ? `(${wsOutput.length} 输出)` : ''}
          </button>
          {messages.length > 0 && <button type="button" className="quiet" onClick={() => setMessages([])}>清空</button>}
          <button type="button" className="quiet" onClick={handleLogout}>退出</button>
        </div>
      </div>

      <div className="console-toolbar">
        <div className="mode-switch" role="tablist" aria-label="引擎模式">
          <button type="button" role="tab" aria-selected={mode === 'cli'} className={mode === 'cli' ? 'active' : ''} onClick={() => setMode('cli')}>💻 服务器 CLI</button>
          <button type="button" role="tab" aria-selected={mode === 'api'} className={mode === 'api' ? 'active' : ''} onClick={() => setMode('api')}>🌐 大模型 API</button>
        </div>
        {mode === 'cli' && (
          <>
            <select className="console-select" aria-label="选择 CLI Agent" value={cliAgent} onChange={e => setCliAgent(e.target.value)}>
              {(health.cliAgents ?? ['codex', 'agy', 'shell']).map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            {cliAgent === 'agy' && (
              <select className="console-select" aria-label="选择 Antigravity 模型" value={cliModel} onChange={e => setCliModel(e.target.value)}>
                {AGY_MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            )}
          </>
        )}
      </div>

      {showFiles && (
        <div className="panel ws-panel">
          <div className="viz-tabs">
            <button type="button" className={fileTab === 'output' ? 'active' : ''} onClick={() => { setFileTab('output'); void refreshWorkspace() }}>📤 AI 输出 ({wsOutput.length})</button>
            <button type="button" className={fileTab === 'input' ? 'active' : ''} onClick={() => { setFileTab('input'); void refreshWorkspace() }}>📥 输入素材 ({wsInput.length})</button>
            <button type="button" className={fileTab === 'gdrive' ? 'active' : ''} onClick={() => { setFileTab('gdrive'); void refreshGdrive() }}>☁️ Google 云盘</button>
          </div>
          {fileMsg && <p className="muted" style={{ fontSize: '.84rem', marginBottom: 8 }}>{fileMsg}</p>}

          {fileTab === 'output' && (
            wsOutput.length === 0
              ? <p className="muted">AI 生成的文件（保存到 <code>output/</code>）会出现在这里，支持直接下载到手机或一键存入 Google 云盘。</p>
              : <ul className="inbox-list">{wsOutput.map(f => (
                <li key={f.name}>
                  <div><strong>{f.name}</strong><span className="muted">{fmtSize(f.size)}</span></div>
                  <div className="ws-btns">
                    <a className="quiet" href={`/api/workspace/download/output/${encodeURIComponent(f.name)}`} download>⬇ 下载</a>
                    <button type="button" className="quiet" disabled={busyFile} onClick={() => void handlePushGdrive('output', f.name)}>☁️ 存云盘</button>
                    <button type="button" className="quiet" onClick={() => void handleDeleteWs('output', f.name)}>删</button>
                  </div>
                </li>
              ))}</ul>
          )}

          {fileTab === 'input' && (
            wsInput.length === 0
              ? <p className="muted">点下方输入框左侧的 <strong>📎</strong> 上传文件，或从「Google 云盘」拉取文件到这里供 AI 处理。</p>
              : <ul className="inbox-list">{wsInput.map(f => (
                <li key={f.name}>
                  <div><strong>{f.name}</strong><span className="muted">{fmtSize(f.size)}</span></div>
                  <div className="ws-btns">
                    <button type="button" className="quiet" onClick={() => setAttached(prev => [...new Set([...prev, `input/${f.name}`])])}>+ 引用</button>
                    <a className="quiet" href={`/api/workspace/download/input/${encodeURIComponent(f.name)}`} download>⬇</a>
                    <button type="button" className="quiet" onClick={() => void handleDeleteWs('input', f.name)}>删</button>
                  </div>
                </li>
              ))}</ul>
          )}

          {fileTab === 'gdrive' && (
            gdriveFiles.length === 0
              ? <p className="muted">Google 云盘 <code>PC-Inbox</code> 暂无文件（或点上方标签刷新）。</p>
              : <ul className="inbox-list">{gdriveFiles.map(f => (
                <li key={f.name}>
                  <div><strong>{f.name}</strong><span className="muted">{fmtSize(f.size)}</span></div>
                  <button type="button" className="quiet" disabled={busyFile} onClick={() => void handlePullGdrive(f.name)}>⬇ 导入给 AI</button>
                </li>
              ))}</ul>
          )}
        </div>
      )}

      <div className="chat-thread panel">
        {messages.length === 0 ? (
          <p className="muted" style={{ textAlign: 'center', padding: '24px 0' }}>
            已连接 <strong>{mode === 'cli' ? cliAgent : '大模型 API'}</strong>！点下方 📎 可附带 Excel/PDF/代码让 AI 处理并把结果输出到 <code>output/</code>，支持直接下载或存入 Google 云盘。
          </p>
        ) : (
          messages.map(m => (
            <div key={m.id} className={`chat-bubble ${m.role}`}>
              {m.meta && <span className="chat-meta">{m.meta}</span>}
              <div className="prose">
                {m.role === 'user'
                  ? <Markdown remarkPlugins={[remarkGfm]}>{m.content}</Markdown>
                  : <Markdown remarkPlugins={[remarkGfm]}>{m.content || (streaming ? '思考中，请稍候…' : '*(无文本输出，请展开下方运行日志查看)*')}</Markdown>}
              </div>
              {m.logs && (
                <details className="log-drawer">
                  <summary>🔧 查看运行日志</summary>
                  <pre>{m.logs}</pre>
                </details>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {attached.length > 0 && (
        <div className="attach-chips">
          {attached.map(p => (
            <span key={p} className="attach-chip">
              📎 {p}
              <button type="button" aria-label="移除附件" onClick={() => setAttached(a => a.filter(x => x !== p))}>×</button>
            </span>
          ))}
        </div>
      )}

      <form className="console-input-bar" onSubmit={handleSend}>
        <label className="quiet attach-btn" title="上传文件到 AI 工作区">
          <input type="file" multiple disabled={busyFile || streaming} onChange={handleAttachUpload} style={{ display: 'none' }} />
          📎
        </label>
        <textarea
          rows={2}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={mode === 'cli' ? `给 ${cliAgent} 发指令（可点左侧 📎 附文件）…` : '向大模型提问…'}
          onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void handleSend(e) }}
        />
        {streaming ? (
          <button type="button" className="quiet" onClick={stopStreaming}>⏹ 停止</button>
        ) : (
          <button type="submit" className="primary" disabled={!input.trim()}>发送</button>
        )}
      </form>
    </section>
  )
}
