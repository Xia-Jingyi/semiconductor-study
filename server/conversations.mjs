import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { runApi, runCli } from './agent-runner.mjs'

const validId = /^[a-zA-Z0-9_-]{4,64}$/
const now = () => new Date().toISOString()
const publicFields = ({ autoTitle, sessionAgent, ...conversation }) => conversation
const summary = (conversation) => {
  const { messages, externalSessionId, ...fields } = publicFields(conversation)
  return { ...fields, messageCount: messages.length }
}
const detail = conversation => ({ ...publicFields(conversation), messageCount: conversation.messages.length })

function snapshotOutput(dir) {
  const files = new Map()
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    const stat = fs.lstatSync(path.join(dir, entry.name), { throwIfNoEntry: false })
    if (stat?.isFile()) files.set(entry.name, { size: stat.size, mtime: stat.mtimeMs })
  }
  return files
}

export function mountConversations(app, {
  sessionsDir, workspaceDir, outputDir, maxConcurrentTasks, cliEnabled, cliAgents, timeoutSec, api,
}) {
  fs.mkdirSync(sessionsDir, { recursive: true, mode: 0o700 })
  const index = new Map()
  const active = new Map()
  const queued = []
  const running = new Map()
  const subscribers = new Map()
  const stopping = new Set()

  const sessionFile = id => path.join(sessionsDir, id + '.json')
  const read = id => JSON.parse(fs.readFileSync(sessionFile(id), 'utf8'))
  function save(conversation) {
    const filename = sessionFile(conversation.id)
    const tmp = filename + '.tmp'
    fs.writeFileSync(tmp, JSON.stringify(conversation), { mode: 0o600, flush: true })
    fs.renameSync(tmp, filename)
    index.set(conversation.id, summary(conversation))
  }

  for (const entry of fs.readdirSync(sessionsDir, { withFileTypes: true })) {
    const id = entry.name.slice(0, -5)
    if (!entry.isFile() || !entry.name.endsWith('.json') || !validId.test(id)) continue
    try {
      const conversation = read(id)
      if (conversation.id !== id || !Array.isArray(conversation.messages)) throw new Error('对话格式无效')
      const interrupted = conversation.messages.filter(m => m.status === 'running' || m.status === 'queued')
      if (interrupted.length || conversation.status === 'running' || conversation.status === 'queued') {
        for (const m of interrupted) {
          m.status = 'error'
          m.logs = (m.logs || '') + '\n[服务重启，任务已中断]\n'
        }
        conversation.status = 'error'
        conversation.updatedAt = now()
        save(conversation)
      } else {
        index.set(id, summary(conversation))
      }
    } catch (err) {
      console.error('[conversations] ' + entry.name + ': ' + err.message)
    }
  }

  const counts = () => ({ maxConcurrentTasks, runningTasks: running.size, queuedTasks: queued.length })
  const load = id => active.get(id) || read(id)
  function send(res, event, data) {
    if (res.destroyed || res.writableEnded) return
    if (res.writableLength > 256 * 1024) return res.destroy()
    res.write(event ? 'event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n' : ': ping\n\n')
  }
  function emit(id, event, data) {
    for (const res of subscribers.get(id) || []) send(res, event, data)
  }
  const broadcastSnapshot = conversation => emit(conversation.id, 'snapshot', { conversation: detail(conversation) })
  const broadcastStatus = (conversation, messageId) => emit(conversation.id, 'status', { status: conversation.status, messageId })

  function checkpoint(task) {
    try { save(task.conversation) } catch (err) {
      console.error('[conversations] 无法保存 ' + task.conversation.id + ': ' + err.message)
    }
  }
  function append(task, event, text) {
    const field = event === 'chunk' ? 'content' : 'logs'
    task.message[field] = (task.message[field] || '') + text
    emit(task.conversation.id, event, { messageId: task.message.id, text })
    task.checkpoint ??= setTimeout(() => {
      task.checkpoint = null
      checkpoint(task)
    }, 250)
  }

  function runAgent(task, signal) {
    const { conversation, message, user, mode, cliAgent, cliModel } = task
    const history = conversation.messages.slice(0, conversation.messages.indexOf(user))
      .filter(m => m.role === 'user' || m.status === 'done')
    const chunk = text => append(task, 'chunk', text)
    const log = text => append(task, 'log', text)
    if (mode === 'api') {
      return runApi({
        ...api, signal, onChunk: chunk,
        messages: [
          { role: 'system', content: api.systemPrompt },
          ...history.slice(-12).map(({ role, content }) => ({ role, content })),
          { role: 'user', content: user.content },
        ],
      }).then(() => 0)
    }

    const [bin, ...template] = cliAgents[cliAgent]
    const execIndex = cliAgent === 'codex' ? template.indexOf('exec') : -1
    const agyOptionIndex = cliAgent === 'agy' ? template.findIndex(arg => arg === '-p' || arg === '--prompt') : -1
    const prompt = cliAgent === 'shell' ? user.content :
      '[工作区说明：当前工作目录为 ' + workspaceDir +
      (user.attachments?.length ? '。用户附加文件：' + user.attachments.join(', ') : '') +
      '。如需输出新文件请写入 output/ 目录。]\n\n' + user.content
    const modelArgs = cliModel && cliAgent === 'codex' ? ['-m', cliModel] :
      cliModel && cliAgent === 'agy' ? ['--model', cliModel] : []

    function freshArgs(text, extra = []) {
      const args = template.map(arg => arg.replaceAll('{prompt}', () => text))
      const insertAt = execIndex >= 0 ? execIndex + 1 : Math.max(0, agyOptionIndex)
      const legacyCodexTemplate = execIndex >= 0 && template.length === execIndex + 2 &&
        template[execIndex + 1] === '{prompt}'
      const defaultFlags = legacyCodexTemplate ? ['--skip-git-repo-check', '--sandbox', 'workspace-write', '--'] : []
      args.splice(insertAt, 0, ...modelArgs, ...extra, ...defaultFlags)
      return args
    }

    let capturedId
    let pendingLog = ''
    const idPattern = cliAgent === 'codex'
      ? /session id:\s*([0-9a-f][0-9a-f-]*)(?![\w-])/i
      : /conversation[ _-]+id:\s*([a-z0-9_-]{4,128})\b/i
    function capture(line) {
      const id = line.match(idPattern)?.[1]
      if (!id || ['undefined', 'null', 'none'].includes(id.toLowerCase())) return
      capturedId = id
    }
    async function execute(args) {
      capturedId = undefined
      pendingLog = ''
      const code = await runCli(bin, args, workspaceDir, signal, chunk, text => {
        if (cliAgent === 'shell') return chunk(text)
        log(text)
        if (cliAgent !== 'codex' && cliAgent !== 'agy') return
        const lines = (pendingLog + text).split('\n')
        pendingLog = lines.pop().slice(-512)
        for (const line of lines) capture(line)
      })
      capture(pendingLog)
      return code
    }
    function remember() {
      if (!capturedId) return
      conversation.externalSessionId = capturedId
      conversation.sessionAgent = cliAgent
    }

    return (async () => {
      const session = conversation.externalSessionId
      const sessionAgent = conversation.sessionAgent || (session ? conversation.cliAgent : undefined)
      if (session && sessionAgent === cliAgent && (cliAgent === 'codex' || cliAgent === 'agy')) {
        const args = cliAgent === 'codex'
          ? [...template.slice(0, Math.max(0, execIndex)), 'exec', 'resume', session,
            '--skip-git-repo-check', ...modelArgs, '--', prompt]
          : freshArgs(prompt, ['--conversation', session])
        const code = await execute(args)
        if (code === 0 || signal.aborted) {
          remember()
          return code
        }
        log('\n[会话续接失败 (exit ' + code + ')，将开启新会话]\n')
        delete conversation.externalSessionId
        delete conversation.sessionAgent
        if (message.content) {
          message.content = ''
          broadcastSnapshot(conversation)
        }
      }
      const context = cliAgent === 'agy' ? history.slice(-6)
        .map(m => (m.role === 'user' ? '用户：' : '助手：') + Array.from(m.content).slice(0, 300).join(''))
        .join('\n') : ''
      const code = await execute(freshArgs(context ? '[最近对话摘要]\n' + context + '\n\n' + prompt : prompt))
      remember()
      return code
    })()
  }

  function finish(task, status, exitCode, outputFiles = []) {
    const { conversation, message } = task
    const id = conversation.id
    clearTimeout(task.checkpoint)
    if (running.get(id) === task) running.delete(id)
    message.status = status
    message.outputFiles = outputFiles
    const remaining = queued.some(job => job.conversation.id === id)
    conversation.status = running.has(id) ? 'running' : remaining ? 'queued' : status === 'error' ? 'error' : 'idle'
    conversation.updatedAt = now()
    checkpoint(task)
    emit(id, 'done', { messageId: message.id, status, failure: message.failure, outputFiles, exitCode })
    const next = running.get(id) || queued.find(job => job.conversation.id === id)
    broadcastStatus(conversation, next?.message.id || message.id)
    if (!next) active.delete(id)
  }

  async function executeTask(task) {
    const controller = new AbortController()
    task.controller = controller
    const timer = setTimeout(() => {
      if (controller.signal.aborted) return
      task.message.failure = 'timeout'
      append(task, 'log', '\n[超时 ' + timeoutSec + 's，已中止任务]\n')
      controller.abort()
    }, timeoutSec * 1000)
    let before
    let exitCode = null
    let outputFiles = []
    try {
      before = snapshotOutput(outputDir)
      exitCode = await runAgent(task, controller.signal)
      if (!controller.signal.aborted && exitCode !== 0) append(task, 'log', '\n[进程退出，状态码 ' + exitCode + ']\n')
    } catch (err) {
      if (!controller.signal.aborted) append(task, 'log', '\n' + err.message + '\n')
    } finally {
      clearTimeout(timer)
      if (before) {
        try {
          outputFiles = [...snapshotOutput(outputDir)]
            .filter(([name, file]) => before.get(name)?.mtime !== file.mtime || before.get(name)?.size !== file.size)
            .map(([name, file]) => ({ folder: 'output', name, size: file.size }))
        } catch (err) {
          append(task, 'log', '\n[扫描输出文件失败：' + err.message + ']\n')
        }
      }
      finish(task, task.stopped ? 'stopped' : exitCode === 0 && !controller.signal.aborted ? 'done' : 'error', exitCode, outputFiles)
      schedule()
    }
  }

  function schedule() {
    while (running.size < maxConcurrentTasks) {
      const next = queued.findIndex(task => !running.has(task.conversation.id) && !stopping.has(task.conversation.id))
      if (next < 0) return
      const [task] = queued.splice(next, 1)
      const { conversation, message } = task
      running.set(conversation.id, task)
      conversation.status = message.status = 'running'
      conversation.updatedAt = now()
      checkpoint(task)
      broadcastStatus(conversation, message.id)
      task.finished = executeTask(task)
    }
  }

  async function stopConversation(id) {
    const pending = queued.filter(task => task.conversation.id === id)
    for (const task of pending) queued.splice(queued.indexOf(task), 1)
    const current = running.get(id)
    for (const task of pending) finish(task, 'stopped', null)
    if (current) {
      current.stopped = true
      current.controller.abort()
      await current.finished
    }
    schedule()
  }

  function defaults(body, current = {}) {
    return {
      mode: body?.mode ?? current.mode ?? 'cli',
      cliAgent: body?.cliAgent ?? current.cliAgent ?? 'codex',
      cliModel: body?.cliModel ?? current.cliModel ?? '',
    }
  }
  function valid(options) {
    return ['cli', 'api'].includes(options.mode) &&
      typeof options.cliAgent === 'string' && typeof options.cliModel === 'string'
  }

  app.param('id', (req, res, next, id) => {
    if (!validId.test(id)) return res.status(400).json({ error: '无效对话 ID' })
    if (!index.has(id)) return res.status(404).json({ error: '对话不存在' })
    next()
  })

  app.get('/api/conversations', (_req, res) => {
    const items = [...index.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    res.json({ items, ...counts() })
  })

  app.post('/api/conversations', (req, res) => {
    const options = defaults(req.body)
    const title = req.body?.title
    if (!valid(options) || (title !== undefined && typeof title !== 'string')) {
      return res.status(400).json({ error: '无效对话设置' })
    }
    const conversation = {
      id: 'conv_' + randomUUID(), title: title?.trim() || '新对话', autoTitle: !title?.trim(),
      ...options, status: 'idle', updatedAt: now(), messages: [],
    }
    save(conversation)
    res.status(201).json(detail(conversation))
  })

  app.get('/api/conversations/:id', (req, res) => res.json(detail(load(req.params.id))))

  app.patch('/api/conversations/:id', (req, res) => {
    const conversation = load(req.params.id)
    const options = defaults(req.body, conversation)
    const title = req.body?.title
    if (!valid(options) || (title !== undefined && (typeof title !== 'string' || !title.trim()))) {
      return res.status(400).json({ error: '无效对话设置' })
    }
    const updated = { ...conversation, ...options, updatedAt: now() }
    if (title !== undefined) {
      updated.title = title.trim()
      updated.autoTitle = false
    }
    save(updated)
    Object.assign(conversation, updated)
    broadcastSnapshot(conversation)
    res.json(summary(conversation))
  })

  app.post('/api/conversations/:id/messages', (req, res) => {
    const id = req.params.id
    if (stopping.has(id)) return res.status(409).json({ error: '对话正在停止' })
    const conversation = load(id)
    const options = defaults(req.body, conversation)
    const { prompt, attachedFiles } = req.body || {}
    if (!valid(options) || typeof prompt !== 'string' || !prompt.trim() ||
        (attachedFiles !== undefined && (!Array.isArray(attachedFiles) || !attachedFiles.every(file => typeof file === 'string')))) {
      return res.status(400).json({ error: '无效任务参数' })
    }
    if (options.mode === 'cli' && (!cliEnabled || !Object.hasOwn(cliAgents, options.cliAgent) ||
        !Array.isArray(cliAgents[options.cliAgent]) || !cliAgents[options.cliAgent][0])) {
      return res.status(400).json({ error: '未启用或未配置该 CLI Agent' })
    }
    const createdAt = now()
    const user = { id: randomUUID(), role: 'user', content: prompt.trim(), createdAt }
    if (attachedFiles?.length) user.attachments = attachedFiles
    const meta = options.mode === 'api' ? '☁ API' : '💻 ' + options.cliAgent +
      (options.cliModel ? ' · ' + options.cliModel : '')
    const message = { id: randomUUID(), role: 'assistant', content: '', status: 'queued', meta, createdAt }
    const updated = {
      ...conversation, messages: [...conversation.messages, user, message], updatedAt: createdAt,
      status: running.has(id) ? 'running' : 'queued',
    }
    if (updated.autoTitle) {
      updated.title = Array.from(user.content).slice(0, 20).join('')
      updated.autoTitle = false
    }
    save(updated)
    Object.assign(conversation, updated)
    active.set(id, conversation)
    queued.push({ conversation, user, message, ...options })
    res.status(202).json({ ok: true, userMessage: user, assistantMessage: message, conversation: detail(conversation) })
    broadcastSnapshot(conversation)
    if (!running.has(id)) broadcastStatus(conversation, message.id)
    setImmediate(schedule)
  })

  app.get('/api/conversations/:id/stream', (req, res) => {
    const id = req.params.id
    const conversation = load(id)
    res.set({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
      Connection: 'keep-alive',
    })
    res.flushHeaders()
    let listeners = subscribers.get(id)
    if (!listeners) subscribers.set(id, listeners = new Set())
    listeners.add(res)
    const heartbeat = setInterval(() => send(res), 20_000)
    res.on('close', () => {
      clearInterval(heartbeat)
      listeners.delete(res)
      if (!listeners.size) subscribers.delete(id)
    })
    send(res, 'snapshot', { conversation: detail(conversation) })
  })

  async function stop(req, res, next) {
    const id = req.params.id
    if (stopping.has(id)) return res.status(409).json({ error: '对话正在停止' })
    stopping.add(id)
    try {
      await stopConversation(id)
      if (req.method === 'DELETE') {
        fs.unlinkSync(sessionFile(id))
        index.delete(id)
        for (const listener of subscribers.get(id) || []) listener.end()
      }
      res.json({ ok: true })
    } catch (err) {
      next(err)
    } finally {
      stopping.delete(id)
    }
  }
  app.post('/api/conversations/:id/stop', stop)
  app.delete('/api/conversations/:id', stop)

  app.post('/api/settings/concurrency', (req, res) => {
    const value = req.body?.maxConcurrentTasks
    if (!Number.isSafeInteger(value) || value < 1) {
      return res.status(400).json({ error: 'maxConcurrentTasks 必须是正整数' })
    }
    maxConcurrentTasks = value
    schedule()
    res.json({ ok: true, ...counts() })
  })

  return counts
}
