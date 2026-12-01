import { spawn } from 'node:child_process'

export async function runApi({ base, key, model, messages, signal, onChunk }) {
  if (!key) throw new Error('服务器 .env 中未配置 LLM_API_KEY')
  const upstream = await fetch(base + '/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: true }),
    signal,
  })
  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '')
    throw new Error('API 返回 HTTP ' + upstream.status + ': ' + detail.slice(0, 300))
  }
  const decoder = new TextDecoder()
  let pending = ''
  function readLine(line) {
    if (!line.startsWith('data:')) return
    const payload = line.slice(5).trim()
    if (payload === '[DONE]') return true
    let frame
    try { frame = JSON.parse(payload) } catch { return }
    if (frame.error) throw new Error(frame.error.message || 'API 流式请求异常')
    const delta = frame.choices?.[0]?.delta?.content
    if (typeof delta === 'string' && delta) onChunk(delta)
  }
  for await (const bytes of upstream.body) {
    pending += decoder.decode(bytes, { stream: true })
    const lines = pending.split('\n')
    pending = lines.pop()
    for (const line of lines) if (readLine(line)) return
  }
  readLine(pending + decoder.decode())
}

export function runCli(bin, args, cwd, signal, onChunk, onLog) {
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const group = process.platform !== 'win32'
    const child = spawn(bin, args, { cwd, detached: group, stdio: ['ignore', 'pipe', 'pipe'] })
    let killTimer
    function sendSignal(name) {
      if (!child.pid) return
      try {
        if (group) process.kill(-child.pid, name)
        else child.kill(name)
      } catch (err) {
        if (err.code !== 'ESRCH') onLog('\n' + err.message + '\n')
      }
    }
    function stop() {
      if (!group && child.pid) {
        // Windows wrappers can leave the underlying process holding both pipes open.
        const killer = spawn('taskkill.exe', ['/T', '/F', '/PID', String(child.pid)], {
          stdio: 'ignore', windowsHide: true,
        })
        killer.once('error', () => sendSignal('SIGTERM'))
        killer.once('exit', code => { if (code !== 0) sendSignal('SIGTERM') })
        return
      }
      sendSignal('SIGTERM')
      killTimer = setTimeout(() => sendSignal('SIGKILL'), 3000)
    }
    signal.addEventListener('abort', stop, { once: true })
    child.stdout.setEncoding('utf8').on('data', onChunk)
    child.stderr.setEncoding('utf8').on('data', onLog)
    let spawnError
    child.once('error', err => { spawnError = err })
    child.once('close', code => {
      signal.removeEventListener('abort', stop)
      clearTimeout(killTimer)
      if (spawnError) reject(spawnError)
      else resolve(code)
    })
  })
}
