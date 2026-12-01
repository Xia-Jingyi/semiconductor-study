import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import express from 'express'
import Busboy from 'busboy'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Minimal .env loader (zero extra dependencies)
function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = val
  }
}

loadEnv(path.join(__dirname, '.env'))

const PORT = Number(process.env.PORT || 8080)
const HOST = process.env.HOST || '0.0.0.0'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex')
const WEB_DIST_DIR = path.resolve(__dirname, process.env.WEB_DIST_DIR || '../web/dist')
const UPLOAD_DIR = path.resolve(__dirname, process.env.UPLOAD_DIR || './uploads')
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 2048)
const RCLONE_REMOTE = (process.env.RCLONE_REMOTE || '').trim()
const RCLONE_DELETE_AFTER_SYNC = (process.env.RCLONE_DELETE_AFTER_SYNC || 'true').toLowerCase() === 'true'

const LLM_API_BASE = (process.env.LLM_API_BASE || 'https://api.openai.com/v1').replace(/\/+$/, '')
const LLM_API_KEY = (process.env.LLM_API_KEY || '').trim()
const LLM_MODEL = process.env.LLM_MODEL || 'gpt-4o-mini'
const LLM_SYSTEM_PROMPT = process.env.LLM_SYSTEM_PROMPT || '你是一个专业、简洁的中文 AI 助手。'

const CLI_ENABLED = (process.env.CLI_ENABLED || 'true').toLowerCase() === 'true'
const CLI_WORKDIR = process.env.CLI_WORKDIR || process.cwd()
const CLI_TIMEOUT_SEC = Number(process.env.CLI_TIMEOUT_SEC || 180)
let CLI_AGENTS = {
  codex: ['codex', 'exec', '{prompt}'],
  claude: ['claude', '-p', '{prompt}'],
  agy: ['agy', '--prompt', '{prompt}'],
  shell: ['bash', '-lc', '{prompt}'],
}
try {
  if (process.env.CLI_AGENTS_JSON) CLI_AGENTS = JSON.parse(process.env.CLI_AGENTS_JSON)
} catch {
  console.warn('[warn] Invalid CLI_AGENTS_JSON, using defaults')
}

fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '2mb' }))

// ======================================================
// Security: HMAC-signed HttpOnly session cookie + rate limit
// ======================================================
const COOKIE_NAME = 'sh_session'
const SESSION_TTL_MS = 7 * 24 * 3600 * 1000
const loginAttempts = new Map() // ip -> { count, resetAt }

function signSession(exp) {
  const payload = String(exp)
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex')
  return `${payload}.${sig}`
}

function verifyCookie(cookieHeader) {
  if (!cookieHeader) return false
  const parts = cookieHeader.split(';').map(s => s.trim())
  const entry = parts.find(p => p.startsWith(`${COOKIE_NAME}=`))
  if (!entry) return false
  const val = decodeURIComponent(entry.slice(COOKIE_NAME.length + 1))
  const dot = val.indexOf('.')
  if (dot <= 0) return false
  const payload = val.slice(0, dot)
  const sig = val.slice(dot + 1)
  const exp = Number(payload)
  if (!Number.isFinite(exp) || Date.now() > exp) return false
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex')
  const a = Buffer.from(sig, 'utf8')
  const b = Buffer.from(expected, 'utf8')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

function requireAuth(req, res, next) {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD === 'change-me-strong-password') {
    return res.status(503).json({ error: '服务器尚未配置安全密码 ADMIN_PASSWORD，请先编辑 server/.env' })
  }
  if (!verifyCookie(req.headers.cookie)) {
    return res.status(401).json({ error: '请先登录管理员口令' })
  }
  next()
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    serverMode: true,
    hasRcloneRemote: Boolean(RCLONE_REMOTE),
    hasLlmKey: Boolean(LLM_API_KEY),
    cliEnabled: CLI_ENABLED,
    cliAgents: Object.keys(CLI_AGENTS),
    maxUploadMb: MAX_UPLOAD_MB,
  })
})

app.get('/api/auth/status', (req, res) => {
  res.json({
    authenticated: verifyCookie(req.headers.cookie),
    configured: Boolean(ADMIN_PASSWORD && ADMIN_PASSWORD !== 'change-me-strong-password'),
  })
})

app.post('/api/auth/login', (req, res) => {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD === 'change-me-strong-password') {
    return res.status(503).json({ error: '服务器尚未设置 ADMIN_PASSWORD' })
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  const rec = loginAttempts.get(ip)
  if (rec && now < rec.resetAt && rec.count >= 8) {
    return res.status(429).json({ error: '尝试次数过多，请 10 分钟后再试' })
  }
  const pwd = String(req.body?.password || '')
  const a = Buffer.from(pwd, 'utf8')
  const b = Buffer.from(ADMIN_PASSWORD, 'utf8')
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b)
  if (!ok) {
    const next = rec && now < rec.resetAt ? { count: rec.count + 1, resetAt: rec.resetAt } : { count: 1, resetAt: now + 10 * 60 * 1000 }
    loginAttempts.set(ip, next)
    return res.status(401).json({ error: '密码错误' })
  }
  loginAttempts.delete(ip)
  const token = signSession(now + SESSION_TTL_MS)
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`)
  res.json({ ok: true })
})

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
  res.json({ ok: true })
})

// ======================================================
// B. Streaming Large File Upload + Async rclone -> Google Drive
// ======================================================
const syncJobs = new Map() // filename -> { name, size, status, message, updatedAt }

function sanitizeFilename(raw) {
  const base = path.basename(String(raw || 'file.bin')).replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_').replace(/^\.+/, '').trim()
  const now = new Date()
  const pad = n => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `${stamp}_${base || 'file.bin'}`
}

function triggerRcloneSync(filePath, filename) {
  const job = syncJobs.get(filename)
  if (!RCLONE_REMOTE) {
    if (job) {
      job.status = 'local_only'
      job.message = '已保存在服务器（尚未配置 RCLONE_REMOTE 同步到 Google 云盘）'
      job.updatedAt = new Date().toISOString()
    }
    return
  }
  if (job) {
    job.status = 'syncing'
    job.message = `正在后台同步至 ${RCLONE_REMOTE}…`
    job.updatedAt = new Date().toISOString()
  }
  const cmd = RCLONE_DELETE_AFTER_SYNC ? 'move' : 'copy'
  const child = spawn('rclone', [cmd, filePath, RCLONE_REMOTE, '--stats-one-line'], { stdio: ['ignore', 'pipe', 'pipe'] })
  let errText = ''
  child.stderr.on('data', chunk => { errText += chunk.toString('utf8').slice(-400) })
  child.on('error', err => {
    const j = syncJobs.get(filename)
    if (j) {
      j.status = 'error'
      j.message = `rclone 启动失败：${err.message}`
      j.updatedAt = new Date().toISOString()
    }
  })
  child.on('close', code => {
    const j = syncJobs.get(filename)
    if (!j) return
    if (code === 0) {
      j.status = 'synced'
      j.message = `✓ 已同步到 Google 云盘 (${RCLONE_REMOTE})${RCLONE_DELETE_AFTER_SYNC ? '，已清理服务器缓存' : ''}`
    } else {
      j.status = 'error'
      j.message = `同步失败 (exit ${code}): ${errText.trim() || '请检查 rclone config'}`
    }
    j.updatedAt = new Date().toISOString()
  })
}

app.post('/api/upload', requireAuth, (req, res) => {
  const bb = Busboy({
    headers: req.headers,
    limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 20 },
  })
  const uploaded = []
  let fileError = null
  let pendingWrites = 0
  let bbFinished = false

  function maybeReply() {
    if (!bbFinished || pendingWrites > 0) return
    if (fileError) return res.status(400).json({ error: fileError })
    res.json({ ok: true, files: uploaded })
  }

  bb.on('file', (_fieldname, stream, info) => {
    // Decode UTF-8 filename properly (busboy defaults to latin1)
    const rawName = Buffer.from(info.filename || 'file.bin', 'latin1').toString('utf8')
    const safeName = sanitizeFilename(rawName)
    const destPath = path.join(UPLOAD_DIR, safeName)
    const ws = fs.createWriteStream(destPath)
    let size = 0
    pendingWrites++

    stream.on('data', chunk => { size += chunk.length })
    stream.on('limit', () => {
      fileError = `文件超过 ${MAX_UPLOAD_MB} MB 上限`
      ws.destroy()
      fs.unlink(destPath, () => {})
    })
    stream.pipe(ws)

    ws.on('finish', () => {
      pendingWrites--
      if (!fileError) {
        const entry = {
          name: safeName,
          size,
          status: RCLONE_REMOTE ? 'syncing' : 'local_only',
          message: RCLONE_REMOTE ? `已接收，正在同步至 ${RCLONE_REMOTE}…` : '已保存到服务器',
          updatedAt: new Date().toISOString(),
        }
        syncJobs.set(safeName, entry)
        uploaded.push(entry)
        triggerRcloneSync(destPath, safeName)
      }
      maybeReply()
    })
    ws.on('error', err => {
      pendingWrites--
      fileError = `写入失败: ${err.message}`
      maybeReply()
    })
  })

  bb.on('error', err => {
    fileError = err.message
    bbFinished = true
    maybeReply()
  })
  bb.on('finish', () => {
    bbFinished = true
    maybeReply()
  })

  req.pipe(bb)
})

app.get('/api/upload/list', requireAuth, (_req, res) => {
  // Merge live syncJobs + any files still on disk in UPLOAD_DIR
  const map = new Map(syncJobs)
  try {
    for (const name of fs.readdirSync(UPLOAD_DIR)) {
      if (!map.has(name)) {
        const st = fs.statSync(path.join(UPLOAD_DIR, name))
        if (st.isFile()) {
          map.set(name, {
            name,
            size: st.size,
            status: 'local_only',
            message: '位于服务器本地暂存目录',
            updatedAt: st.mtime.toISOString(),
          })
        }
      }
    }
  } catch { /* ignore */ }
  const items = [...map.values()].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 50)
  res.json({ rcloneRemote: RCLONE_REMOTE, items })
})

app.delete('/api/upload/:name', requireAuth, (req, res) => {
  const safe = path.basename(req.params.name || '')
  if (!safe || safe.includes('..')) return res.status(400).json({ error: '无效文件名' })
  const target = path.join(UPLOAD_DIR, safe)
  if (fs.existsSync(target)) fs.unlinkSync(target)
  syncJobs.delete(safe)
  res.json({ ok: true })
})

// ======================================================
// C. Dual-Engine Agent Web Console (SSE Streaming)
//    Mode 1: OpenAI-Compatible LLM API
//    Mode 2: Local CLI Agent (codex / claude / agy / shell)
// ======================================================
function sseSend(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

app.post('/api/console/chat', requireAuth, async (req, res) => {
  const mode = req.body?.mode === 'cli' ? 'cli' : 'api'
  const prompt = String(req.body?.prompt || '').trim()
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : []
  const cliAgent = String(req.body?.cliAgent || 'codex')
  const model = String(req.body?.model || LLM_MODEL)

  if (!prompt) return res.status(400).json({ error: '请输入指令或问题' })

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  if (mode === 'api') {
    if (!LLM_API_KEY) {
      sseSend(res, 'error', { message: '服务器 .env 中未配置 LLM_API_KEY' })
      return res.end()
    }
    const controller = new AbortController()
    res.on('close', () => { if (!res.writableEnded) controller.abort() })
    try {
      const messages = [
        { role: 'system', content: LLM_SYSTEM_PROMPT },
        ...history
          .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: prompt },
      ]
      const upstream = await fetch(`${LLM_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${LLM_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model, messages, stream: true }),
        signal: controller.signal,
      })
      if (!upstream.ok || !upstream.body) {
        const errTxt = await upstream.text().catch(() => '')
        sseSend(res, 'error', { message: `API 返回 HTTP ${upstream.status}: ${errTxt.slice(0, 300)}` })
        return res.end()
      }
      const reader = upstream.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let buf = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop() || ''
        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          const payload = trimmed.slice(5).trim()
          if (payload === '[DONE]') continue
          try {
            const parsed = JSON.parse(payload)
            const delta = parsed?.choices?.[0]?.delta?.content
            if (delta) sseSend(res, 'chunk', { text: delta })
          } catch { /* skip partial */ }
        }
      }
      sseSend(res, 'done', { ok: true })
    } catch (err) {
      if (err?.name !== 'AbortError') {
        sseSend(res, 'error', { message: err instanceof Error ? err.message : 'API 请求异常' })
      }
    } finally {
      res.end()
    }
    return
  }

  // Mode 2: CLI Agent
  if (!CLI_ENABLED) {
    sseSend(res, 'error', { message: '服务器已禁用 CLI 模式 (CLI_ENABLED=false)' })
    return res.end()
  }
  const template = CLI_AGENTS[cliAgent]
  if (!Array.isArray(template) || template.length === 0) {
    sseSend(res, 'error', { message: `未配置的 CLI Agent: ${cliAgent}` })
    return res.end()
  }
  const [bin, ...rawArgs] = template
  const args = rawArgs.map(a => (a === '{prompt}' ? prompt : a.replaceAll('{prompt}', prompt)))

  let child
  try {
    child = spawn(bin, args, { cwd: CLI_WORKDIR, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (err) {
    sseSend(res, 'error', { message: `无法启动命令 ${bin}: ${err.message}` })
    return res.end()
  }

  const timer = setTimeout(() => {
    sseSend(res, 'chunk', { text: `\n\n[超时 ${CLI_TIMEOUT_SEC}s，已中止进程]` })
    child.kill('SIGTERM')
  }, CLI_TIMEOUT_SEC * 1000)

  res.on('close', () => {
    clearTimeout(timer)
    if (!res.writableEnded && !child.killed) child.kill('SIGTERM')
  })

  child.stdout.on('data', d => sseSend(res, 'chunk', { text: d.toString('utf8') }))
  child.stderr.on('data', d => sseSend(res, 'chunk', { text: d.toString('utf8') }))
  child.on('error', err => {
    clearTimeout(timer)
    sseSend(res, 'error', { message: `命令执行出错 (${bin}): ${err.message}（请确认服务器已安装该 CLI）` })
    res.end()
  })
  child.on('close', code => {
    clearTimeout(timer)
    sseSend(res, 'done', { exitCode: code })
    res.end()
  })
})

// ======================================================
// A. Static Hosting for Semiconductor Study PWA
// ======================================================
if (fs.existsSync(WEB_DIST_DIR)) {
  app.use(express.static(WEB_DIST_DIR, { maxAge: '1h' }))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(WEB_DIST_DIR, 'index.html'))
  })
} else {
  app.get('/', (_req, res) => {
    res.status(200).send('Semiconductor Hub Server is running, but web/dist was not found.')
  })
}

app.listen(PORT, HOST, () => {
  console.log(`[semiconductor-hub] listening on http://${HOST}:${PORT}`)
  console.log(`[semiconductor-hub] web dist: ${WEB_DIST_DIR} (exists=${fs.existsSync(WEB_DIST_DIR)})`)
  console.log(`[semiconductor-hub] rclone remote: ${RCLONE_REMOTE || '(not configured)'}`)
})
