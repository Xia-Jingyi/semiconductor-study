import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export type OutputFileRef = { folder: 'output'; name: string; size: number }
export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  logs?: string
  attachments?: string[]
  outputFiles?: OutputFileRef[]
  meta?: string
  status?: 'queued' | 'running' | 'done' | 'error' | 'stopped'
  failure?: 'timeout'
  createdAt: string
}
export type ConversationSummary = {
  id: string
  title: string
  mode: 'cli' | 'api'
  cliAgent: string
  cliModel: string
  status: 'idle' | 'queued' | 'running' | 'error'
  updatedAt: string
  messageCount: number
}
export type ConversationDetail = ConversationSummary & {
  externalSessionId?: string
  messages: Message[]
}
export type ServerHealth = {
  ok?: boolean
  serverMode?: boolean
  hasRcloneRemote?: boolean
  rcloneRemote?: string
  hasLlmKey?: boolean
  cliEnabled?: boolean
  cliAgents?: string[]
  maxUploadMb?: number
  maxConcurrentTasks?: number
  runningTasks?: number
  queuedTasks?: number
}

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

function fmtRelTime(iso: string) {
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`
  return `${Math.floor(diff / 86400)} 天前`
}

function CodeBlock({ children, className }: { children?: React.ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false)
  const text = String(children ?? '').replace(/\n$/, '')
  const isBlock = Boolean(className) || text.includes('\n')
  if (!isBlock) return <code className="inline-code">{children}</code>
  return (
    <div className="code-wrap">
      <div className="code-bar">
        <span>{className?.replace('language-', '') || 'code'}</span>
        <button
          type="button"
          className="code-copy"
          onClick={() => {
            void navigator.clipboard?.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          }}
        >
          {copied ? '✓ 已复制' : '复制'}
        </button>
      </div>
      <pre><code className={className}>{text}</code></pre>
    </div>
  )
}

export function AgentHub({
  health,
  initialConvId,
  initialAttach,
  initialStudy,
  onExitStudy,
  onClearInitial,
}: {
  health: ServerHealth
  initialConvId?: string | null
  initialAttach?: string[]
  initialStudy?: { prompt: string; back: string } | null
  onExitStudy?: () => void
  onClearInitial?: () => void
}) {
  const [convs, setConvs] = useState<ConversationSummary[]>([])
  const [activeId, setActiveId] = useState<string | null>(initialConvId || null)
  const [active, setActive] = useState<ConversationDetail | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [concurrency, setConcurrency] = useState({ running: 0, queued: 0, max: health.maxConcurrentTasks || 2 })

  const [mode, setMode] = useState<'cli' | 'api'>(health.cliEnabled !== false ? 'cli' : 'api')
  const [cliAgent, setCliAgent] = useState(health.cliAgents?.[0] || 'codex')
  const [cliModel, setCliModel] = useState('')
  const [input, setInput] = useState(initialStudy?.prompt || '')
  const [studyBack, setStudyBack] = useState(initialStudy?.back)
  const [attached, setAttached] = useState<string[]>(initialAttach || [])
  const [toast, setToast] = useState('')
  const [sending, setSending] = useState(false)
  const [sendNotice, setSendNotice] = useState('')
  const [studyPaused, setStudyPaused] = useState(false)

  // Quick Google Drive file picker modal
  const [pickerOpen, setPickerOpen] = useState(false)
  const [driveItems, setDriveItems] = useState<{ name: string; size: number }[]>([])
  const [pickerBusy, setPickerBusy] = useState(false)

  const endRef = useRef<HTMLDivElement | null>(null)
  const esRef = useRef<EventSource | null>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const submission = useRef<AbortController | null>(null)
  useEffect(() => () => submission.current?.abort(), [])
  useLayoutEffect(() => {
    const composer = composerRef.current
    if (!composer) return
    composer.style.height = 'auto'
    composer.style.height = Math.min(140, composer.scrollHeight) + 'px'
  }, [input])

  function flash(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(t => (t === msg ? '' : t)), 3200)
  }

  function openConversation(id: string) {
    if (submission.current) return
    if (id !== activeId) {
      if (initialStudy) {
        setInput('')
        setAttached([])
        onExitStudy?.()
      }
      setStudyBack(undefined)
    }
    setActiveId(id)
    setDrawerOpen(false)
  }

  function startConversation() {
    if (submission.current) return
    if (initialStudy) {
      setInput('')
      onExitStudy?.()
    }
    setStudyBack(undefined)
    void createNewConversation().catch(() => flash('创建对话失败，请重试。'))
  }

  async function loadConversations() {
    try {
      const res = await fetch('/api/conversations')
      if (!res.ok) return
      const data = await res.json() as {
        items?: ConversationSummary[]
        maxConcurrentTasks?: number
        runningTasks?: number
        queuedTasks?: number
      }
      const list = data.items || []
      setConvs(list)
      setConcurrency({
        running: data.runningTasks ?? 0,
        queued: data.queuedTasks ?? 0,
        max: data.maxConcurrentTasks ?? health.maxConcurrentTasks ?? 2,
      })
      if (!initialStudy && !activeId && list.length > 0) {
        setActiveId(list[0].id)
      }
    } catch { /* ignore */ }
  }

  useEffect(() => {
    void loadConversations()
    const timer = setInterval(() => void loadConversations(), 5000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (initialConvId) {
      setActiveId(initialConvId)
      if (initialAttach?.length) setAttached(initialAttach)
      onClearInitial?.()
    }
  }, [initialConvId])

  useEffect(() => {
    if (initialStudy) {
      setActiveId(null)
      setAttached([])
      setInput(initialStudy.prompt)
      setStudyBack(initialStudy.back)
      setStudyPaused(false)
      setSendNotice('')
    }
  }, [initialStudy])

  // Subscribe to SSE stream whenever activeId changes
  useEffect(() => {
    esRef.current?.close()
    esRef.current = null
    if (!activeId) { setActive(null); return }

    let alive = true
    let initialized = false

    const es = new EventSource(`/api/conversations/${encodeURIComponent(activeId)}/stream`)
    esRef.current = es

    es.addEventListener('snapshot', e => {
      try {
        const { conversation } = JSON.parse((e as MessageEvent).data) as { conversation: ConversationDetail }
        if (!alive || !conversation) return
        setActive(conversation)
        if (!initialized) {
          initialized = true
          setMode(conversation.mode || 'cli')
          setCliAgent(conversation.cliAgent || 'codex')
          setCliModel(conversation.cliModel || '')
        }
      } catch { /* ignore */ }
    })

    es.addEventListener('status', e => {
      try {
        const d = JSON.parse((e as MessageEvent).data) as { status: ConversationSummary['status']; messageId?: string }
        if (!alive) return
        setActive(prev => {
          if (!prev) return prev
          return {
            ...prev,
            status: d.status,
            messages: d.messageId
              ? prev.messages.map(m => (m.id === d.messageId ? { ...m, status: d.status === 'running' ? 'running' : d.status === 'queued' ? 'queued' : m.status } : m))
              : prev.messages,
          }
        })
        void loadConversations()
      } catch { /* ignore */ }
    })

    es.addEventListener('chunk', e => {
      try {
        const d = JSON.parse((e as MessageEvent).data) as { messageId: string; text: string }
        if (!alive) return
        setActive(prev => prev ? {
          ...prev,
          messages: prev.messages.map(m => (m.id === d.messageId ? { ...m, content: m.content + d.text } : m)),
        } : prev)
      } catch { /* ignore */ }
    })

    es.addEventListener('log', e => {
      try {
        const d = JSON.parse((e as MessageEvent).data) as { messageId: string; text: string }
        if (!alive) return
        setActive(prev => prev ? {
          ...prev,
          messages: prev.messages.map(m => (m.id === d.messageId ? { ...m, logs: (m.logs || '') + d.text } : m)),
        } : prev)
      } catch { /* ignore */ }
    })

    es.addEventListener('done', e => {
      try {
        const d = JSON.parse((e as MessageEvent).data) as { messageId: string; status: Message['status']; failure?: Message['failure']; outputFiles?: OutputFileRef[] }
        if (!alive) return
        setActive(prev => prev ? {
          ...prev,
          status: d.status === 'error' ? 'error' : 'idle',
          messages: prev.messages.map(m => (m.id === d.messageId ? { ...m, status: d.status, failure: d.failure, outputFiles: d.outputFiles ?? m.outputFiles } : m)),
        } : prev)
        void loadConversations()
      } catch { /* ignore */ }
    })

    return () => {
      alive = false
      es.close()
    }
  }, [activeId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active?.messages.length, active?.messages[active?.messages.length - 1]?.content])

  async function createNewConversation(signal?: AbortSignal) {
    const res = await fetch('/api/conversations', {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '新对话', mode, cliAgent, cliModel }),
    })
    if (!res.ok) throw Error(res.status === 401 ? '登录已过期，请重新登录。' : '创建对话失败，请重试。')
    const created = await res.json() as ConversationDetail
    setConvs(prev => [created, ...prev])
    setActiveId(created.id)
    setActive(created)
    setDrawerOpen(false)
    return created
  }

  async function deleteConversation(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    if (submission.current) return
    if (!confirm('确定删除这个对话吗？')) return
    await fetch(`/api/conversations/${encodeURIComponent(id)}`, { method: 'DELETE' })
    setConvs(prev => {
      const next = prev.filter(c => c.id !== id)
      if (activeId === id) setActiveId(next[0]?.id ?? null)
      return next
    })
  }

  async function renameActive() {
    if (!active) return
    const nextTitle = prompt('重命名对话', active.title)?.trim()
    if (!nextTitle || nextTitle === active.title) return
    const res = await fetch(`/api/conversations/${encodeURIComponent(active.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: nextTitle }),
    })
    if (res.ok) {
      setActive(prev => (prev ? { ...prev, title: nextTitle } : prev))
      setConvs(prev => prev.map(c => (c.id === active.id ? { ...c, title: nextTitle } : c)))
    }
  }

  async function handleAttachLocal(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!selected.length) return
    flash(`正在上传 ${selected.length} 个附件…`)
    const form = new FormData()
    selected.forEach(f => form.append('files', f, f.name))
    const res = await fetch('/api/workspace/upload', { method: 'POST', body: form })
    const data = await res.json().catch(() => ({})) as { files?: { relPath: string }[]; error?: string }
    if (!res.ok) { flash(`❌ ${data.error || '上传失败'}`); return }
    const paths = (data.files || []).map(f => f.relPath)
    setAttached(prev => [...new Set([...prev, ...paths])])
    flash(`✓ 已附加 ${paths.length} 个文件`)
  }

  async function openDrivePicker() {
    setPickerOpen(true)
    setPickerBusy(true)
    try {
      const r = await fetch('/api/workspace/gdrive-list')
      const d = await r.json() as { items?: { name: string; size: number }[]; error?: string }
      if (!r.ok) throw new Error(d.error || '读取失败')
      setDriveItems(d.items || [])
    } catch (e) {
      flash(`❌ ${e instanceof Error ? e.message : '读取云盘失败'}`)
    } finally {
      setPickerBusy(false)
    }
  }

  async function pullDriveFile(name: string) {
    setPickerBusy(true)
    try {
      const r = await fetch('/api/workspace/pull-gdrive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      const d = await r.json() as { relPath?: string; error?: string }
      if (!r.ok) throw new Error(d.error || '拉取失败')
      if (d.relPath) setAttached(prev => [...new Set([...prev, d.relPath!])])
      setPickerOpen(false)
      flash(`✓ 已从 Google 云盘导入 ${name}`)
    } catch (e) {
      flash(`❌ ${e instanceof Error ? e.message : '导入失败'}`)
    } finally {
      setPickerBusy(false)
    }
  }

  async function pushOutputToDrive(name: string) {
    flash(`正在将 ${name} 存入 Google 云盘…`)
    const r = await fetch('/api/workspace/push-gdrive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: 'output', name }),
    })
    const d = await r.json().catch(() => ({})) as { remotePath?: string; error?: string }
    if (r.ok) flash(`✓ 已存至 ${d.remotePath}`)
    else flash(`❌ ${d.error || '同步失败'}`)
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const prompt = input.trim()
    if (!prompt || submission.current || isBusy || (initialStudy && studyPaused)) return
    const controller = new AbortController()
    submission.current = controller
    const timeout = setTimeout(() => controller.abort('timeout'), 15_000)
    setSending(true)
    setSendNotice('')
    let submitted = false
    try {
      let targetId = activeId
      if (!targetId) {
        const created = await createNewConversation(controller.signal)
        targetId = created.id
      }
      submitted = true
      const res = await fetch(`/api/conversations/${encodeURIComponent(targetId)}/messages`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          mode,
          cliAgent,
          cliModel: cliAgent === 'agy' ? cliModel : '',
          attachedFiles: attached,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string }
        throw Error(res.status === 401 ? '登录已过期，请重新登录。' : data.error || '发送失败，请重试。')
      }
      setInput('')
      setAttached([])
      if (initialStudy) onExitStudy?.()
      void loadConversations()
    } catch (error) {
      const uncertain = submitted ? '请先查看对话是否已收到，再决定是否重试。' : '可以重试。'
      if (controller.signal.reason === 'timeout') setSendNotice('工作台请求超时。草稿已保留。' + uncertain)
      else if (controller.signal.aborted) setSendNotice('已中止发送请求。草稿已保留。' + uncertain)
      else if (error instanceof TypeError) setSendNotice('无法连接工作台。草稿已保留。' + uncertain)
      else setSendNotice(error instanceof Error ? error.message : '发送失败，请重试。')
    } finally {
      clearTimeout(timeout)
      submission.current = null
      setSending(false)
    }
  }

  async function handleStop() {
    if (!activeId) return
    try {
      const response = await fetch(`/api/conversations/${encodeURIComponent(activeId)}/stop`, { method: 'POST', signal: AbortSignal.timeout(15_000) })
      flash(response.ok ? '已发送停止信号' : '停止请求失败，请重试。')
      void loadConversations()
    } catch { flash('停止请求未完成，请查看任务状态后重试。') }
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(input)
      setSendNotice('已复制草稿。')
    } catch {
      composerRef.current?.select()
      setSendNotice('请手动复制已选中的草稿。')
    }
  }

  const isBusy = active?.status === 'running' || active?.status === 'queued'

  return (
    <div className="hub-split">
      {/* Mobile drawer backdrop */}
      {drawerOpen && <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />}

      {/* Left Conversation & Multi-Task Sidebar */}
      <aside className={`conv-sidebar ${drawerOpen ? 'open' : ''}`} aria-label="对话列表">
        <div className="conv-side-head">
          <button type="button" className="btn-primary full" onClick={startConversation}>
            ＋ 新建对话
          </button>
        </div>

        <div className="conv-list">
          {convs.length === 0 ? (
            <p className="empty-hint">点击上方「新建对话」开始，可同时发起多个后台任务。</p>
          ) : (
            convs.map(c => (
              <div
                key={c.id}
                role="button"
                tabIndex={0}
                className={`conv-item ${c.id === activeId ? 'active' : ''}`}
                onClick={() => openConversation(c.id)}
                onKeyDown={e => { if (e.target === e.currentTarget && e.key === 'Enter') openConversation(c.id) }}
              >
                <div className="conv-item-top">
                  <span className={`status-dot ${c.status}`} title={c.status} />
                  <strong className="conv-item-title">{c.title}</strong>
                  <button type="button" className="conv-del" title="删除对话" onClick={e => void deleteConversation(c.id, e)}>×</button>
                </div>
                <div className="conv-item-sub">
                  <span>{c.mode === 'api' ? 'API' : c.cliAgent}</span>
                  <span>
                    {c.status === 'running' ? '运行中…' : c.status === 'queued' ? '排队中' : fmtRelTime(c.updatedAt)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="conv-side-foot">
          <span>并发任务</span>
          <strong>{concurrency.running} / {concurrency.max}{concurrency.queued > 0 ? ` (+${concurrency.queued} 排队)` : ''}</strong>
        </div>
      </aside>

      {/* Main Chat Canvas */}
      <div className="chat-main">
        <div className="chat-topbar">
          <div className="chat-top-left">
            <button type="button" className="icon-btn mobile-only" aria-label="打开对话列表" onClick={() => setDrawerOpen(true)}>☰</button>
            <button type="button" className="chat-title-btn" onClick={() => void renameActive()} title="点击重命名">
              {active?.title || '个人 AI 工作台'}
            </button>
          </div>
          <div className="chat-top-right">
            <select
              className="pill-select"
              aria-label="选择引擎"
              value={mode === 'api' ? '__api__' : cliAgent}
              onChange={e => {
                const v = e.target.value
                if (v === '__api__') setMode('api')
                else { setMode('cli'); setCliAgent(v) }
              }}
            >
              {(health.cliAgents ?? ['codex', 'agy', 'shell']).map(a => (
                <option key={a} value={a}>💻 {a}</option>
              ))}
              <option value="__api__">🌐 大模型 API</option>
            </select>
            {mode === 'cli' && cliAgent === 'agy' && (
              <select className="pill-select" aria-label="选择模型" value={cliModel} onChange={e => setCliModel(e.target.value)}>
                {AGY_MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            )}
            <button type="button" className="icon-btn mobile-only" aria-label="新建对话" onClick={startConversation}>＋</button>
          </div>
        </div>
        {studyBack && <div className="study-return">
          <a href={studyBack}>{studyBack === '#/pipeline' ? '返回虚拟晶圆厂' : '返回课程'}</a>
          {initialStudy && <>
            <span>{studyPaused ? '已取消发送确认，草稿保留在本页。' : '请核对草稿和所选引擎，再确认发送。'}</span>
            <button type="button" className="btn-soft" disabled={sending} onClick={() => setStudyPaused(!studyPaused)}>
              {studyPaused ? '恢复发送确认' : '取消草稿'}
            </button>
            <button type="button" className="btn-soft" onClick={() => void copyDraft()}>复制草稿</button>
            <a href="#/atlas" target="_blank" rel="noopener">对照教材索引</a>
          </>}
        </div>}

        {toast && <div className="hub-toast" role="status">{toast}</div>}

        <div className="chat-scroll">
          {!active || active.messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="welcome-badge">Azure 云端多任务工作台 · 切对话/锁屏不中断</div>
              <h2>今天想处理什么任务？</h2>
              <p>支持 <strong>Codex</strong> 与 <strong>Antigravity</strong> 多轮上下文记忆、多任务后台运行，并直接打通你的 <strong>5 TiB Google 云盘</strong>。</p>
              <div className="quick-cards">
                <button type="button" onClick={() => setInput('帮我查看当前工作区有哪些文件，并简要说明能做什么处理')}>📂 检查工作区文件</button>
                <button type="button" onClick={() => void openDrivePicker()}>☁️ 从 Google 云盘选文件让 AI 分析</button>
                <button type="button" onClick={() => setInput('用 Python 生成一份示例 Excel 表格保存到 output/demo.xlsx')}>📊 让 AI 生成并导出文件</button>
              </div>
            </div>
          ) : (
            <div className="msg-list">
              {active.messages.map((m, index) => (
                <div key={m.id} className={`msg-row ${m.role}`}>
                  <div className={`msg-bubble ${m.role}`}>
                    {m.role === 'assistant' && (
                      <div className="msg-head">
                        <span>{m.meta || 'Agent'}</span>
                        {m.status === 'running' && <span className="pill-status running">● 运行中</span>}
                        {m.status === 'queued' && <span className="pill-status queued">⏳ 排队中</span>}
                        {m.status === 'stopped' && <span className="pill-status">已停止</span>}
                        {m.status === 'error' && <span className="pill-status">{m.failure === 'timeout' ? '任务超时，已中止' : '任务失败'}</span>}
                      </div>
                    )}

                    {m.attachments && m.attachments.length > 0 && (
                      <div className="msg-att-row">
                        {m.attachments.map(a => <span key={a} className="att-badge">📎 {a}</span>)}
                      </div>
                    )}

                    <div className="prose">
                      {m.role === 'user' ? (
                        <p style={{ whiteSpace: 'pre-wrap' }}>{m.content}</p>
                      ) : (
                        <Markdown
                          remarkPlugins={[remarkGfm]}
                          components={{ code: ({ className, children }) => <CodeBlock className={className}>{children}</CodeBlock> }}
                        >
                          {m.content || (m.status === 'queued' ? '*任务已加入队列，等待空闲槽位…*' : m.status === 'running' ? '*正在思考与执行，切对话或锁屏不会中断…*' : '*(无文本输出，可展开下方运行日志查看)*')}
                        </Markdown>
                      )}
                    </div>
                    {m.role === 'assistant' && /(?:章节|第\s*\d+(?:\.\d+)?\s*[章节]|式\s*[(（]?[aA]?\d+\.\d+|书页|p\.\s*\d+|\d+\s*页)/i.test(m.content) &&
                      <p>引用需对照教材原文核对。 <a href="#/atlas" target="_blank" rel="noopener">查阅章节、式号和书页索引</a></p>}
                    {m.role === 'assistant' && (m.status === 'error' || m.status === 'stopped') && index === active.messages.length - 1 &&
                      <button type="button" className="btn-soft" disabled={!!input.trim()} onClick={() => {
                        const previous = active.messages[index - 1]
                        if (previous?.role === 'user') {
                          setInput(previous.content)
                          setAttached(previous.attachments ?? [])
                          composerRef.current?.focus()
                        }
                      }}>取回上次草稿</button>}

                    {m.outputFiles && m.outputFiles.length > 0 && (
                      <div className="out-file-cards">
                        {m.outputFiles.map(f => (
                          <div key={f.name} className="out-file-card">
                            <div className="out-file-info">
                              <strong>📄 {f.name}</strong>
                              <span>{fmtSize(f.size)}</span>
                            </div>
                            <div className="out-file-actions">
                              <a className="btn-soft" href={`/api/workspace/download/output/${encodeURIComponent(f.name)}`} download>⬇ 下载</a>
                              <button type="button" className="btn-soft" onClick={() => void pushOutputToDrive(f.name)}>☁️ 存云盘</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {m.logs && (
                      <details className="log-drawer">
                        <summary>🔧 查看运行日志</summary>
                        <pre>{m.logs}</pre>
                      </details>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* Bottom Composer */}
        <div className="composer-wrap">
          {sendNotice && <p role="status">{sendNotice}</p>}
          {attached.length > 0 && (
            <div className="attach-chips">
              {attached.map(p => (
                <span key={p} className="attach-chip">
                  📎 {p}
                  <button type="button" onClick={() => setAttached(a => a.filter(x => x !== p))}>×</button>
                </span>
              ))}
            </div>
          )}
          <form className="composer-box" onSubmit={handleSend}>
            <div className="composer-tools">
              <label className="icon-btn" title="上传本地文件给 AI">
                <input type="file" multiple onChange={handleAttachLocal} style={{ display: 'none' }} />
                📎
              </label>
              <button type="button" className="icon-btn" title="从 Google 云盘选择文件" onClick={() => void openDrivePicker()}>☁️</button>
            </div>
            <textarea
              ref={composerRef}
              rows={1}
              value={input}
              readOnly={sending}
              onChange={e => setInput(e.target.value)}
              placeholder={`向 ${mode === 'api' ? '大模型 API' : cliAgent} 发送指令…`}
              onKeyDown={e => { if (!initialStudy && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void handleSend(e) }}
            />
            {isBusy ? (
              <button type="button" className="btn-danger" onClick={() => void handleStop()}>⏹ 停止</button>
            ) : (
              <button type="submit" className="btn-primary" disabled={!input.trim() || sending || (initialStudy != null && studyPaused)}>
                {initialStudy ? '确认发送草稿' : '发送'}
              </button>
            )}
            {sending && <button type="button" className="btn-soft" onClick={() => submission.current?.abort()}>中止发送请求</button>}
          </form>
        </div>
      </div>

      {/* Google Drive Quick File Picker Modal */}
      {pickerOpen && (
        <div className="modal-mask" onClick={() => setPickerOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="section-heading">
              <h3>☁️ 从 Google 云盘导入文件</h3>
              <button type="button" className="icon-btn" onClick={() => setPickerOpen(false)}>×</button>
            </div>
            <p className="muted" style={{ fontSize: '.85rem', margin: '6px 0 12px' }}>选择 <code>PC-Inbox</code> 中的文件，自动导入 AI 工作区并附加到当前对话。</p>
            {pickerBusy ? <p className="muted">正在读取 Google 云盘…</p>
              : driveItems.length === 0 ? <p className="muted">PC-Inbox 暂无文件，可先在「☁️ 云盘」页上传。</p>
              : (
                <ul className="inbox-list">
                  {driveItems.map(item => (
                    <li key={item.name}>
                      <div><strong>{item.name}</strong><span className="muted">{fmtSize(item.size)}</span></div>
                      <button type="button" className="btn-soft" onClick={() => void pullDriveFile(item.name)}>导入</button>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </div>
      )}
    </div>
  )
}
