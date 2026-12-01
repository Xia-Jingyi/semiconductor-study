import { useEffect, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type ChatMsg = {
  id: string
  role: 'user' | 'assistant'
  content: string
  meta?: string
}

type HealthInfo = {
  serverMode?: boolean
  hasLlmKey?: boolean
  cliEnabled?: boolean
  cliAgents?: string[]
}

export function ConsolePage() {
  const [health, setHealth] = useState<HealthInfo | null>(null)
  const [auth, setAuth] = useState<{ authenticated: boolean; configured: boolean } | null>(null)
  const [password, setPassword] = useState('')
  const [authErr, setAuthErr] = useState('')
  const [mode, setMode] = useState<'api' | 'cli'>('api')
  const [cliAgent, setCliAgent] = useState('codex')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [streaming, setStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)

  async function checkStatus() {
    try {
      const hRes = await fetch('/api/health')
      if (!hRes.ok) { setHealth({ serverMode: false }); return }
      const h = (await hRes.json()) as HealthInfo
      setHealth(h)
      if (h.cliAgents?.length) setCliAgent(h.cliAgents[0])
      const aRes = await fetch('/api/auth/status')
      if (aRes.ok) setAuth(await aRes.json())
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
    if (!res.ok) {
      setAuthErr(data.error || '登录失败')
      return
    }
    setPassword('')
    await checkStatus()
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAuth(a => (a ? { ...a, authenticated: false } : a))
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
    setInput('')

    const userMsg: ChatMsg = { id: String(Date.now()), role: 'user', content: prompt }
    const assistantId = String(Date.now() + 1)
    const assistantMsg: ChatMsg = {
      id: assistantId,
      role: 'assistant',
      content: '',
      meta: mode === 'api' ? '🌐 API' : `💻 CLI · ${cliAgent}`,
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
        body: JSON.stringify({ mode, prompt, history: historyPayload, cliAgent }),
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
              } else if (eventType === 'error' && data.message) {
                setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: m.content + `\n\n❌ ${data.message}` } : m)))
              } else if (eventType === 'done' && data.exitCode !== undefined && data.exitCode !== 0) {
                setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: m.content + `\n\n*(进程退出码: ${data.exitCode})*` } : m)))
              }
            } catch { /* ignore partial */ }
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setMessages(prev => prev.map(m => (m.id === assistantId ? { ...m, content: m.content + `\n\n❌ 连接中断` } : m)))
      }
    } finally {
      abortRef.current = null
      setStreaming(false)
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
          <p>当前打开的是纯静态版（GitHub Pages），没有连接后端引擎。</p>
          <p className="muted" style={{ marginTop: 8 }}>请通过你部署好的 <strong>Azure 服务器网址</strong> 打开本页面，即可使用手机端双引擎（大模型 API + 服务器 CLI Agent）实时对话控制台！</p>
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
          <p className="muted">登录一次后，远程控制台与服务器大文件上传均自动解锁（7 天有效）。</p>
          {!auth?.configured && <div className="upload-status err">请先在服务器 `server/.env` 中设置 ADMIN_PASSWORD 并重启服务。</div>}
          {authErr && <div className="upload-status err">{authErr}</div>}
          <label className="cfg-field">
            <span>管理员口令</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="输入 server/.env 中设置的 ADMIN_PASSWORD" required />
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
          {messages.length > 0 && <button type="button" className="quiet" onClick={() => setMessages([])}>清空</button>}
          <button type="button" className="quiet" onClick={handleLogout}>退出</button>
        </div>
      </div>

      <div className="console-toolbar">
        <div className="mode-switch" role="tablist" aria-label="引擎模式">
          <button type="button" role="tab" aria-selected={mode === 'api'} className={mode === 'api' ? 'active' : ''} onClick={() => setMode('api')}>🌐 大模型 API</button>
          <button type="button" role="tab" aria-selected={mode === 'cli'} className={mode === 'cli' ? 'active' : ''} onClick={() => setMode('cli')}>💻 服务器 CLI</button>
        </div>
        {mode === 'cli' && (
          <select className="console-select" aria-label="选择 CLI Agent" value={cliAgent} onChange={e => setCliAgent(e.target.value)}>
            {(health.cliAgents ?? ['codex', 'claude', 'agy', 'shell']).map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        )}
      </div>

      <div className="chat-thread panel">
        {messages.length === 0 ? (
          <p className="muted" style={{ textAlign: 'center', padding: '24px 0' }}>
            {mode === 'api'
              ? (health.hasLlmKey ? '已就绪！直接输入问题，支持流式 Markdown 输出。' : '提示：尚未在 server/.env 填写 LLM_API_KEY，或切换到「服务器 CLI」模式。')
              : `已选择服务器 CLI：${cliAgent}。输入指令后将实时流式回传终端输出。`}
          </p>
        ) : (
          messages.map(m => (
            <div key={m.id} className={`chat-bubble ${m.role}`}>
              {m.meta && <span className="chat-meta">{m.meta}</span>}
              <div className="prose">
                {m.role === 'user' ? <p>{m.content}</p> : <Markdown remarkPlugins={[remarkGfm]}>{m.content || (streaming ? '思考中…' : '')}</Markdown>}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form className="console-input-bar" onSubmit={handleSend}>
        <textarea
          rows={2}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={mode === 'api' ? '向大模型提问…' : `向 ${cliAgent} 发送任务指令…`}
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
