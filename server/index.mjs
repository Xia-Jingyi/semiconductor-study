import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import express from 'express'
import compression from 'compression'
import Busboy from 'busboy'
import { mountConversations } from './conversations.mjs'
import { runApi } from './agent-runner.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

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
const WORKSPACE_DIR = path.resolve(__dirname, process.env.WORKSPACE_DIR || '/var/lib/semiconductor-hub/workspace')
const WS_INPUT_DIR = path.join(WORKSPACE_DIR, 'input')
const WS_OUTPUT_DIR = path.join(WORKSPACE_DIR, 'output')
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 2048)
const RCLONE_REMOTE = (process.env.RCLONE_REMOTE || '').trim()
const RCLONE_DELETE_AFTER_SYNC = (process.env.RCLONE_DELETE_AFTER_SYNC || 'true').toLowerCase() === 'true'

const LLM_API_BASE = (process.env.LLM_API_BASE || 'https://api.openai.com/v1').replace(/\/+$/, '')
const LLM_API_KEY = (process.env.LLM_API_KEY || '').trim()
const LLM_MODEL = process.env.LLM_MODEL || 'gpt-4o-mini'
const LLM_SYSTEM_PROMPT = process.env.LLM_SYSTEM_PROMPT || '你是一个专业、简洁的中文 AI 助手。'

const CLI_ENABLED = (process.env.CLI_ENABLED || 'true').toLowerCase() === 'true'
const configuredTimeout = Number(process.env.CLI_TIMEOUT_SEC || 240)
const CLI_TIMEOUT_SEC = Number.isFinite(configuredTimeout) && configuredTimeout > 0 && configuredTimeout <= 2_147_483
  ? configuredTimeout : 240
const configuredConcurrency = Number(process.env.MAX_CONCURRENT_TASKS || 2)
const MAX_CONCURRENT_TASKS = Number.isSafeInteger(configuredConcurrency) && configuredConcurrency > 0 ? configuredConcurrency : 2
const SESSIONS_DIR = path.resolve(__dirname, process.env.SESSIONS_DIR ||
  (process.platform === 'win32' ? './sessions' : '/var/lib/semiconductor-hub/sessions'))
let CLI_AGENTS = {
  codex: ['/usr/bin/codex', 'exec', '--skip-git-repo-check', '--sandbox', 'workspace-write', '--', '{prompt}'],
  agy: ['/home/azureuser/.local/bin/agy', '-p', '{prompt}'],
  shell: ['bash', '-lc', '{prompt}'],
}
try {
  if (process.env.CLI_AGENTS_JSON) CLI_AGENTS = JSON.parse(process.env.CLI_AGENTS_JSON)
} catch {
  console.warn('[warn] Invalid CLI_AGENTS_JSON, using defaults')
}

fs.mkdirSync(UPLOAD_DIR, { recursive: true })
fs.mkdirSync(WS_INPUT_DIR, { recursive: true })
fs.mkdirSync(WS_OUTPUT_DIR, { recursive: true })

const app = express()
app.disable('x-powered-by')
app.use(compression({
  threshold: 1024,
  filter: (req, res) => {
    if (req.path.endsWith('/stream') || req.path === '/api/console/chat') return false
    return compression.filter(req, res)
  },
}))

// ======================================================
// Security: HMAC-signed HttpOnly session cookie + rate limit
// ======================================================
const COOKIE_NAME = 'sh_session'
const SESSION_TTL_MS = 7 * 24 * 3600 * 1000
const loginAttempts = new Map()

function isHttpsRequest(req) {
  const forwardedProto = req.get('x-forwarded-proto')?.split(',', 1)[0].trim().toLowerCase()
  if (req.secure === true || forwardedProto === 'https') return true

  const cfVisitor = req.get('cf-visitor')
  if (!cfVisitor) return false
  try {
    return JSON.parse(cfVisitor)?.scheme === 'https'
  } catch {
    return false
  }
}

function setSessionCookie(req, res, token, maxAge) {
  const secure = isHttpsRequest(req) ? '; Secure' : ''
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`)
}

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
  let val
  try { val = decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)) } catch { return false }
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

const authConfigured = Boolean(ADMIN_PASSWORD && ADMIN_PASSWORD !== 'change-me-strong-password')
app.use('/api', (req, res, next) => {
  if (/^\/(?:health\/?$|auth(?:\/|$))/i.test(req.path)) return next()
  if (!authConfigured || !verifyCookie(req.headers.cookie)) {
    return res.status(401).json({ error: '请先登录管理员口令' })
  }
  next()
})
app.use(express.json({ limit: '2mb' }))

// The hub has a single authenticated owner. Keep course data outside the web root.
const studyFile = path.join(SESSIONS_DIR, 'study-progress.json')
function currentStudy(){
  return fs.existsSync(studyFile) ? JSON.parse(fs.readFileSync(studyFile,'utf8')) : {revision:0, backup:null}
}
app.get('/api/study', (_req,res)=>res.set('Cache-Control','no-store').json(currentStudy()))
app.put('/api/study', (req,res)=>{
  const {revision,backup}=req.body ?? {}
  if (!req.is('application/json') || backup?.format!=='semiconductor-study' || backup.version!==1 ||
      typeof backup.created !== 'number' || !Number.isFinite(backup.created) ||
      !Number.isSafeInteger(backup.created) || backup.created < 0 || backup.created > 8.64e15 ||
      typeof backup.data?.['silicon-progress']!=='string' ||
      !Object.entries(backup.data).every(([key,v])=>/^silicon-(progress|reading-position|engineering|bcd-units|mastered-terms|virtual-fab-step|learning-events|note-ch[0-9a-z-]+|practice-ch[0-9]+)$/.test(key) && typeof v==='string')) {
    return res.status(400).json({error:'无效的课程备份'})
  }
  if (currentStudy().revision!==revision) return res.status(409).json({error:'已有更新'})
  fs.mkdirSync(SESSIONS_DIR,{recursive:true})
  fs.writeFileSync(studyFile+'.tmp',JSON.stringify({revision:revision+1,backup}),{mode:0o600})
  fs.renameSync(studyFile+'.tmp',studyFile)
  res.json({revision:revision+1})
})

const taskCounts = mountConversations(app, {
  sessionsDir: SESSIONS_DIR, workspaceDir: WORKSPACE_DIR, outputDir: WS_OUTPUT_DIR,
  maxConcurrentTasks: MAX_CONCURRENT_TASKS, cliEnabled: CLI_ENABLED, cliAgents: CLI_AGENTS,
  timeoutSec: CLI_TIMEOUT_SEC,
  api: { base: LLM_API_BASE, key: LLM_API_KEY, model: LLM_MODEL, systemPrompt: LLM_SYSTEM_PROMPT },
})

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    serverMode: true,
    hasRcloneRemote: Boolean(RCLONE_REMOTE),
    rcloneRemote: RCLONE_REMOTE,
    ...taskCounts(),
    hasLlmKey: Boolean(LLM_API_KEY),
    cliEnabled: CLI_ENABLED,
    cliAgents: Object.keys(CLI_AGENTS),
    maxUploadMb: MAX_UPLOAD_MB,
    workspaceDir: WORKSPACE_DIR,
  })
})

app.get('/api/auth/status', (req, res) => {
  res.json({
    authenticated: authConfigured && verifyCookie(req.headers.cookie),
    configured: authConfigured,
  })
})

app.post('/api/auth/login', (req, res) => {
  if (!authConfigured) {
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
  setSessionCookie(req, res, token, Math.floor(SESSION_TTL_MS / 1000))
  res.json({ ok: true })
})

app.post('/api/auth/logout', (req, res) => {
  setSessionCookie(req, res, '', 0)
  res.json({ ok: true })
})

function sanitizeFilename(raw, withStamp = true) {
  const base = path.basename(String(raw || 'file.bin')).replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_').replace(/^\.+/, '').trim()
  if (!withStamp) return base || 'file.bin'
  const now = new Date()
  const pad = n => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `${stamp}_${base || 'file.bin'}`
}

function runCmdCapture(bin, args, timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error('命令超时')) }, timeoutMs)
    child.stdout.on('data', d => { stdout += d.toString('utf8') })
    child.stderr.on('data', d => { stderr += d.toString('utf8') })
    child.on('error', err => { clearTimeout(timer); reject(err) })
    child.on('close', code => {
      clearTimeout(timer)
      if (code === 0) resolve({ stdout, stderr })
      else reject(new Error(stderr.trim() || `exit ${code}`))
    })
  })
}

// ======================================================
// B. Streaming Large File Upload + Async rclone -> Google Drive
// ======================================================
const syncJobs = new Map()

function triggerRcloneSync(filePath, filename) {
  const job = syncJobs.get(filename)
  if (!RCLONE_REMOTE) {
    if (job) {
      job.status = 'local_only'
      job.message = '已保存在服务器（尚未配置 RCLONE_REMOTE）'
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
    if (j) { j.status = 'error'; j.message = `rclone 启动失败：${err.message}`; j.updatedAt = new Date().toISOString() }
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

app.post('/api/upload', (req, res) => {
  const bb = Busboy({ headers: req.headers, limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 20 } })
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
    const rawName = Buffer.from(info.filename || 'file.bin', 'latin1').toString('utf8')
    const safeName = sanitizeFilename(rawName, true)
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
          name: safeName, size,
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
    ws.on('error', err => { pendingWrites--; fileError = `写入失败: ${err.message}`; maybeReply() })
  })

  bb.on('error', err => { fileError = err.message; bbFinished = true; maybeReply() })
  bb.on('finish', () => { bbFinished = true; maybeReply() })
  req.pipe(bb)
})

app.get('/api/upload/list', (_req, res) => {
  const map = new Map(syncJobs)
  try {
    for (const name of fs.readdirSync(UPLOAD_DIR)) {
      if (!map.has(name)) {
        const st = fs.statSync(path.join(UPLOAD_DIR, name))
        if (st.isFile()) {
          map.set(name, { name, size: st.size, status: 'local_only', message: '位于服务器本地暂存目录', updatedAt: st.mtime.toISOString() })
        }
      }
    }
  } catch { /* ignore */ }
  const items = [...map.values()].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 50)
  res.json({ rcloneRemote: RCLONE_REMOTE, items })
})

app.delete('/api/upload/:name', (req, res) => {
  const safe = path.basename(req.params.name || '')
  if (!safe || safe.includes('..')) return res.status(400).json({ error: '无效文件名' })
  const target = path.join(UPLOAD_DIR, safe)
  if (fs.existsSync(target)) fs.unlinkSync(target)
  syncJobs.delete(safe)
  res.json({ ok: true })
})

// ======================================================
// Workspace File APIs for Agent Processing (input / output / Google Drive)
// ======================================================
function resolveWsFolder(folder) {
  if (folder === 'input') return WS_INPUT_DIR
  if (folder === 'output') return WS_OUTPUT_DIR
  return null
}

function listDirFiles(dir) {
  try {
    return fs.readdirSync(dir)
      .map(name => {
        const full = path.join(dir, name)
        const st = fs.statSync(full)
        return st.isFile() ? { name, size: st.size, mtime: st.mtime.toISOString() } : null
      })
      .filter(Boolean)
      .sort((a, b) => b.mtime.localeCompare(a.mtime))
  } catch {
    return []
  }
}

app.post('/api/workspace/upload', (req, res) => {
  const bb = Busboy({ headers: req.headers, limits: { fileSize: 200 * 1024 * 1024, files: 10 } })
  const uploaded = []
  let fileError = null
  let pending = 0
  let finished = false

  function done() {
    if (!finished || pending > 0) return
    if (fileError) return res.status(400).json({ error: fileError })
    res.json({ ok: true, files: uploaded })
  }

  bb.on('file', (_f, stream, info) => {
    const rawName = Buffer.from(info.filename || 'file.bin', 'latin1').toString('utf8')
    const safeName = sanitizeFilename(rawName, false)
    const dest = path.join(WS_INPUT_DIR, safeName)
    const ws = fs.createWriteStream(dest)
    let size = 0
    pending++
    stream.on('data', c => { size += c.length })
    stream.on('limit', () => { fileError = '单文件上限 200 MB'; ws.destroy(); fs.unlink(dest, () => {}) })
    stream.pipe(ws)
    ws.on('finish', () => {
      pending--
      if (!fileError) uploaded.push({ name: safeName, relPath: `input/${safeName}`, size })
      done()
    })
    ws.on('error', err => { pending--; fileError = err.message; done() })
  })
  bb.on('error', err => { fileError = err.message; finished = true; done() })
  bb.on('finish', () => { finished = true; done() })
  req.pipe(bb)
})

app.get('/api/workspace/files', (_req, res) => {
  res.json({
    workspaceDir: WORKSPACE_DIR,
    rcloneRemote: RCLONE_REMOTE,
    input: listDirFiles(WS_INPUT_DIR),
    output: listDirFiles(WS_OUTPUT_DIR),
  })
})

app.get('/api/workspace/download/:folder/:name', (req, res) => {
  const baseDir = resolveWsFolder(req.params.folder)
  const safe = path.basename(req.params.name || '')
  if (!baseDir || !safe || safe.includes('..')) return res.status(400).json({ error: '无效路径' })
  const full = path.join(baseDir, safe)
  if (!fs.existsSync(full)) return res.status(404).json({ error: '文件不存在' })
  res.download(full, safe)
})

app.delete('/api/workspace/:folder/:name', (req, res) => {
  const baseDir = resolveWsFolder(req.params.folder)
  const safe = path.basename(req.params.name || '')
  if (!baseDir || !safe || safe.includes('..')) return res.status(400).json({ error: '无效路径' })
  const full = path.join(baseDir, safe)
  if (fs.existsSync(full)) fs.unlinkSync(full)
  res.json({ ok: true })
})

app.post('/api/workspace/push-gdrive', async (req, res) => {
  if (!RCLONE_REMOTE) return res.status(400).json({ error: '未配置 Google 云盘 RCLONE_REMOTE' })
  const baseDir = resolveWsFolder(req.body?.folder)
  const safe = path.basename(String(req.body?.name || ''))
  if (!baseDir || !safe || safe.includes('..')) return res.status(400).json({ error: '无效文件' })
  const full = path.join(baseDir, safe)
  if (!fs.existsSync(full)) return res.status(404).json({ error: '文件不存在' })
  const targetRemote = `${RCLONE_REMOTE.replace(/\/+$/, '')}/output`
  try {
    await runCmdCapture('rclone', ['copy', full, targetRemote], 120000)
    res.json({ ok: true, remotePath: `${targetRemote}/${safe}` })
  } catch (err) {
    res.status(500).json({ error: `同步到云盘失败: ${err.message}` })
  }
})

function drivePath(dir, name) {
  const base = dir.replace(/\/+$/, '')
  return base + (base.endsWith(':') ? '' : '/') + name
}

function requireDrive(req, res, next) {
  if (!RCLONE_REMOTE) return res.status(400).json({ error: '未配置 Google 云盘' })
  const readOnly = req.method === 'GET' || req.method === 'HEAD'
  const params = readOnly ? req.query : req.body
  const sub = params?.sub
  if (sub !== undefined && sub !== '' && sub !== 'output') {
    return res.status(400).json({ error: '无效云盘目录' })
  }
  const dir = sub === 'output' ? drivePath(RCLONE_REMOTE, sub) : RCLONE_REMOTE
  const name = readOnly ? req.params.name : params?.name
  if ((name !== undefined || !readOnly) &&
      (typeof name !== 'string' || !name.trim() || name === '.' || name === '..' || /[\\/\x00-\x1f]/.test(name))) {
    return res.status(400).json({ error: '无效文件名' })
  }
  res.locals.drive = { dir, name, file: name === undefined ? undefined : drivePath(dir, name) }
  next()
}

app.get('/api/workspace/gdrive-list', requireDrive, async (_req, res) => {
  const { dir } = res.locals.drive
  try {
    const { stdout } = await runCmdCapture('rclone', ['lsjson', '--files-only', '--', dir], 30000)
    const raw = JSON.parse(stdout || '[]')
    const items = raw
      .map(x => ({ name: x.Name, size: x.Size || 0, mtime: x.ModTime || '' }))
      .sort((a, b) => b.mtime.localeCompare(a.mtime))
      .slice(0, 50)
    res.json({ remote: dir, items })
  } catch (err) {
    res.status(500).json({ error: `读取 Google 云盘失败: ${err.message}` })
  }
})

app.post('/api/workspace/pull-gdrive', requireDrive, async (_req, res) => {
  const { name, file } = res.locals.drive
  const safe = sanitizeFilename(name, false)
  const dest = path.join(WS_INPUT_DIR, safe)
  try {
    await runCmdCapture('rclone', ['copyto', '--', file, dest], 120000)
    res.json({ ok: true, name: safe, relPath: `input/${safe}` })
  } catch (err) {
    res.status(500).json({ error: `从云盘拉取失败: ${err.message}` })
  }
})

app.delete('/api/workspace/gdrive-file', requireDrive, async (_req, res) => {
  try {
    await runCmdCapture('rclone', ['deletefile', '--', res.locals.drive.file])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: '删除云盘文件失败：' + err.message })
  }
})

app.get('/api/workspace/gdrive-download/:name', requireDrive, (_req, res) => {
  const { file, name } = res.locals.drive
  const child = spawn('rclone', ['cat', '--', file], { stdio: ['ignore', 'pipe', 'pipe'] })
  let diagnostics = ''
  let spawnError
  child.stderr.setEncoding('utf8').on('data', text => { diagnostics = (diagnostics + text).slice(-4096) })
  child.once('error', err => { spawnError = err })
  child.stdout.once('readable', () => {
    if (!child.stdout.readableLength || res.destroyed) return
    res.attachment(name).type('application/octet-stream')
    child.stdout.pipe(res, { end: false })
  })
  res.on('close', () => { if (!res.writableEnded) child.kill('SIGTERM') })
  child.once('close', code => {
    if (res.destroyed) return
    if (code === 0) {
      if (!res.headersSent) res.attachment(name).type('application/octet-stream')
      return res.end()
    }
    if (res.headersSent) return res.destroy()
    const message = spawnError?.message || diagnostics.trim() || 'exit ' + code
    const missing = /(?:object|directory|file) not found/i.test(message)
    res.status(missing ? 404 : 502).json({ error: '下载云盘文件失败：' + message })
  })
})

// ======================================================
// C. Dual-Engine Agent Web Console (Clean SSE: stdout=chunk, stderr=log)
// ======================================================
function sseSend(res, event, data) {
  if (res.destroyed || res.writableEnded) return
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

app.post('/api/console/chat', async (req, res) => {
  const mode = req.body?.mode === 'cli' ? 'cli' : 'api'
  const rawPrompt = String(req.body?.prompt || '').trim()
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : []
  const cliAgent = String(req.body?.cliAgent || 'codex')
  const cliModel = String(req.body?.cliModel || '').trim()
  const attachedFiles = Array.isArray(req.body?.attachedFiles) ? req.body.attachedFiles.map(String).filter(Boolean) : []
  const model = String(req.body?.model || LLM_MODEL)

  if (!rawPrompt) return res.status(400).json({ error: '请输入指令或问题' })

  const prompt = attachedFiles.length > 0 && mode === 'cli' && cliAgent !== 'shell'
    ? `[工作区说明：当前工作目录为 ${WORKSPACE_DIR}。用户附加文件：${attachedFiles.join(', ')}。如需输出新文件请写入 output/ 目录。]\n\n${rawPrompt}`
    : rawPrompt

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  if (mode === 'api') {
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
      await runApi({
        base: LLM_API_BASE, key: LLM_API_KEY, model, messages, signal: controller.signal,
        onChunk: text => sseSend(res, 'chunk', { text }),
      })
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
    sseSend(res, 'error', { message: '服务器已禁用 CLI 模式' })
    return res.end()
  }
  const template = CLI_AGENTS[cliAgent]
  if (!Array.isArray(template) || template.length === 0) {
    sseSend(res, 'error', { message: `未配置的 CLI Agent: ${cliAgent}` })
    return res.end()
  }
  const [bin, ...rawArgs] = template
  let args = rawArgs.map(a => (a === '{prompt}' ? prompt : a.replaceAll('{prompt}', prompt)))
  // Inject optional model flag safely before prompt
  if (cliModel && (cliAgent === 'agy' || cliAgent === 'codex')) {
    const flag = cliAgent === 'agy' ? '--model' : '-m'
    if (cliAgent === 'codex') {
      // Insert after 'exec'
      args = [args[0], flag, cliModel, ...args.slice(1)]
    } else {
      args = [flag, cliModel, ...args]
    }
  }

  let child
  try {
    child = spawn(bin, args, { cwd: WORKSPACE_DIR, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (err) {
    sseSend(res, 'error', { message: `无法启动命令 ${bin}: ${err.message}` })
    return res.end()
  }

  const timer = setTimeout(() => {
    sseSend(res, 'log', { text: `\n[超时 ${CLI_TIMEOUT_SEC}s，已中止进程]\n` })
    child.kill('SIGTERM')
  }, CLI_TIMEOUT_SEC * 1000)

  res.on('close', () => {
    clearTimeout(timer)
    if (!res.writableEnded && !child.killed) child.kill('SIGTERM')
  })

  // Clean separation: stdout -> chat bubble, stderr -> collapsible log drawer!
  child.stdout.on('data', d => sseSend(res, 'chunk', { text: d.toString('utf8') }))
  child.stderr.on('data', d => {
    const text = d.toString('utf8')
    if (cliAgent === 'shell') sseSend(res, 'chunk', { text })
    else sseSend(res, 'log', { text })
  })
  child.on('error', err => {
    clearTimeout(timer)
    sseSend(res, 'error', { message: `命令执行出错 (${bin}): ${err.message}` })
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
app.use('/api', (_req, res) => res.status(404).json({ error: '接口不存在' }))
app.use('/api', (err, _req, res, next) => {
  if (res.headersSent) return next(err)
  const status = err.status >= 400 && err.status < 500 ? err.status : 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 413 ? 'JSON 请求超过 2 MB 上限' :
    status === 500 ? '服务器处理失败' : '请求格式无效' })
})

if (fs.existsSync(WEB_DIST_DIR)) {
  app.use('/assets', express.static(path.join(WEB_DIST_DIR, 'assets'), {
    maxAge: '365d',
    immutable: true,
  }))
  app.use(express.static(WEB_DIST_DIR, {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
        res.setHeader('Cache-Control', 'no-cache')
      }
    },
  }))
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(WEB_DIST_DIR, 'index.html'))
  })
} else {
  app.get('/', (_req, res) => {
    res.status(200).send('Semiconductor Hub Server is running, but web/dist was not found.')
  })
}

const server = app.listen(PORT, HOST, () => {
  console.log(`[semiconductor-hub] listening on http://${HOST}:${server.address().port}`)
  console.log(`[semiconductor-hub] web dist: ${WEB_DIST_DIR} (exists=${fs.existsSync(WEB_DIST_DIR)})`)
  console.log(`[semiconductor-hub] workspace: ${WORKSPACE_DIR}`)
  console.log(`[semiconductor-hub] rclone remote: ${RCLONE_REMOTE || '(not configured)'}`)
})
server.keepAliveTimeout = 65000
server.headersTimeout = 66000
