import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs/promises'
import { createServer } from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const sessionOne = '01234567-89ab-4def-8123-456789abcdef'
const sessionTwo = '01234567-89ab-4def-8123-456789abcdee'
const script = fileURLToPath(import.meta.url)
const fixture = process.argv[2]
const cliArgs = process.argv.slice(3)
const cliPrompt = cliArgs.at(-1)

if (fixture === 'fake-codex') {
  assert.equal(cliArgs[0], 'exec')
  if (cliArgs[1] === 'resume') {
    assert.equal(cliArgs[2], sessionOne)
    assert.ok(cliArgs.includes('--skip-git-repo-check'))
    assert.ok(!cliArgs.includes('--sandbox'))
    if (cliPrompt.includes('force fallback')) {
      process.stdout.write('discard this')
      process.stderr.write('resume unavailable\n')
      process.exitCode = 1
    } else {
      process.stdout.write('resume OK')
    }
  } else {
    assert.ok(cliArgs.includes('--skip-git-repo-check'))
    assert.equal(cliArgs[cliArgs.indexOf('--sandbox') + 1], 'workspace-write')
    process.stderr.write('session ')
    await delay(30)
    process.stderr.write('id: ' + (cliPrompt.includes('force fallback') ? sessionTwo : sessionOne) + '\n')
    process.stdout.write('fresh OK')
  }
} else if (fixture === 'fake-agy') {
  if (cliArgs.includes('--conversation')) {
    assert.equal(cliArgs[cliArgs.indexOf('--conversation') + 1], 'agy_smoke_1')
    if (cliPrompt.includes('summary fallback')) {
      process.stderr.write('unknown option --conversation\n')
      process.exitCode = 1
    } else {
      process.stdout.write('agy resumed')
    }
  } else {
    if (cliPrompt.includes('summary fallback')) {
      assert.match(cliPrompt, /\[最近对话摘要\][\s\S]*hello agy[\s\S]*agy resumed/)
    }
    process.stderr.write('conversation id: agy_smoke_1\n')
    process.stdout.write('agy fresh')
  }
} else {
  await smoke()
}

async function smoke() {
  const tempRoot = path.resolve(os.tmpdir())
  const sandbox = await fs.mkdtemp(path.join(tempRoot, 'hub-v2-smoke-'))
  assert.equal(path.dirname(sandbox), tempRoot)
  const workspace = path.join(sandbox, 'workspace')
  const output = path.join(workspace, 'output')
  const sessions = path.join(sandbox, 'sessions')
  const drive = path.join(sandbox, 'drive')
  const checkDrive = process.env.SMOKE_SKIP_RCLONE !== '1'
  const apiCalls = []
  const upstream = createServer(async (req, res) => {
    let body = ''
    for await (const bytes of req) body += bytes
    apiCalls.push(JSON.parse(body))
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.write('data: {"choices":[{"delta":{"content":"AP')
    res.end('I 回答"}}]}\n\ndata: [DONE]\n\n')
  })
  const clients = new Set()
  let child
  let serverLog = ''
  let base
  let cookie

  function request(route, method = 'GET', body, auth = cookie, headers) {
    return fetch(base + route, {
      method,
      headers: { ...(auth && { cookie: auth }), ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
  }
  function assertSessionCookie(response, maxAge, secure, label) {
    assert.equal(response.status, 200, label)
    const [pair = '', ...attributes] = (response.headers.get('set-cookie') || '').split(';').map(part => part.trim())
    assert.ok(maxAge === 0 ? pair === 'sh_session=' : /^sh_session=.+$/.test(pair), label + ' cookie value')
    assert.deepEqual(attributes, ['Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`, ...(secure ? ['Secure'] : [])], label)
    return pair
  }
  async function json(route, method = 'GET', body, status = 200, auth = cookie) {
    const response = await request(route, method, body, auth).catch(err => {
      throw new Error(method + ' ' + route + ' 请求失败', { cause: err })
    })
    const data = await response.json()
    assert.equal(response.status, status, method + ' ' + route + ' ' + JSON.stringify(data))
    return data
  }
  async function eventually(callback) {
    const deadline = Date.now() + 10_000
    while (Date.now() < deadline) {
      const value = await callback()
      if (value) return value
      await delay(30)
    }
    throw new Error('等待条件超时：' + callback)
  }
  async function start() {
    serverLog = ''
    const gitBash = path.join(process.env.ProgramFiles || 'C:/Program Files', 'Git', 'bin', 'bash.exe')
    child = spawn(process.execPath, [fileURLToPath(new URL('./index.mjs', import.meta.url))], {
      env: {
        ...process.env,
        PORT: '0', HOST: '127.0.0.1', ADMIN_PASSWORD: 'smoke-password', SESSION_SECRET: 'smoke-secret',
        WORKSPACE_DIR: workspace, SESSIONS_DIR: sessions, UPLOAD_DIR: path.join(sandbox, 'uploads'),
        WEB_DIST_DIR: path.join(sandbox, 'no-web-build'), MAX_CONCURRENT_TASKS: '2',
        CLI_TIMEOUT_SEC: '5', CLI_ENABLED: 'true',
        CLI_AGENTS_JSON: JSON.stringify({
          shell: [process.env.SMOKE_BASH || (process.platform === 'win32' ? gitBash : 'bash'), '-lc', '{prompt}'],
          codex: [process.execPath, script, 'fake-codex', 'exec', '{prompt}'],
          agy: [process.execPath, script, 'fake-agy', '-p', '{prompt}'],
        }),
        LLM_API_BASE: 'http://127.0.0.1:' + upstream.address().port + '/v1',
        LLM_API_KEY: 'smoke-key', LLM_MODEL: 'smoke-model',
        RCLONE_REMOTE: checkDrive ? 'hubsmoke:' + drive.replaceAll('\\', '/') : '',
        RCLONE_DELETE_AFTER_SYNC: 'true',
        RCLONE_CONFIG: path.join(sandbox, 'rclone.conf'),
        RCLONE_CONFIG_HUBSMOKE_TYPE: 'local',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8').on('data', text => { serverLog += text })
    }
    const address = await eventually(() => {
      if (child.exitCode !== null) throw new Error('服务提前退出：' + serverLog)
      return /listening on (http:\/\/127\.0\.0\.1:\d+)/.exec(serverLog)
    })
    base = address[1]
  }
  async function stopServer() {
    for (const controller of clients) controller.abort()
    clients.clear()
    if (child && child.exitCode === null && child.signalCode === null) {
      const closed = once(child, 'close')
      child.kill('SIGTERM')
      await closed
    }
  }
  const resource = id => '/api/conversations/' + id
  const get = id => json(resource(id))
  const create = async options => (await json('/api/conversations', 'POST', options, 201)).id
  const submit = (id, prompt, extra) => json(resource(id) + '/messages', 'POST', { prompt, ...extra }, 202)
  async function done(id, messageId, status = 'done') {
    return eventually(async () => {
      const msg = (await get(id)).messages.find(message => message.id === messageId)
      if (msg?.status === 'error' && status !== 'error') throw new Error('任务失败：' + msg.logs)
      return msg?.status === status && msg
    })
  }
  const finish = async (id, prompt) => done(id, (await submit(id, prompt)).assistantMessage.id)
  async function stream(id, timeout = 15_000) {
    const controller = new AbortController()
    clients.add(controller)
    const res = await fetch(base + resource(id) + '/stream', {
      headers: { cookie }, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(timeout)]),
    }).catch(err => { throw new Error('SSE 连接失败：' + id, { cause: err }) })
    assert.equal(res.status, 200)
    assert.match(res.headers.get('content-type'), /^text\/event-stream/)
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    return {
      close() {
        controller.abort()
        clients.delete(controller)
      },
      async next(event, when = () => true) {
        while (true) {
          const separator = buffer.indexOf('\n\n')
          if (separator < 0) {
            const { value, done } = await reader.read().catch(err => {
              throw new Error('等待 SSE ' + event + ' 超时，对话：' + JSON.stringify(buffer), { cause: err })
            })
            assert.ok(!done, 'SSE 提前结束')
            buffer += decoder.decode(value, { stream: true })
            continue
          }
          const frame = buffer.slice(0, separator)
          buffer = buffer.slice(separator + 2)
          if (event === 'ping' && frame === ': ping') return true
          if (!frame.startsWith('event: ' + event + '\n')) continue
          const data = JSON.parse(frame.slice(frame.indexOf('\ndata: ') + 7))
          if (when(data)) return data
        }
      },
    }
  }

  try {
    upstream.listen(0, '127.0.0.1')
    await once(upstream, 'listening')
    await start()
    const health = await json('/api/health')
    assert.deepEqual([health.ok, health.maxConcurrentTasks, health.runningTasks, health.queuedTasks], [true, 2, 0, 0])
    assert.equal(health.hasRcloneRemote, checkDrive)
    assert.deepEqual(await json('/api/auth/status'), { authenticated: false, configured: true })
    for (const [route, method] of [
      ['/api/conversations', 'GET'], ['/api/conversations', 'POST'], ['/api/upload/list', 'GET'],
      ['/api/workspace/gdrive-file', 'DELETE'], ['/api/settings/concurrency', 'POST'],
      ['/api/not-found', 'GET'],
    ]) {
      assert.deepEqual(await json(route, method, undefined, 401), { error: '请先登录管理员口令' })
    }
    await json('/api/conversations', 'GET', undefined, 401, 'sh_session=%bad')
    assert.deepEqual(await json('/api/auth/login', 'POST', { password: 'bad' }, 401), { error: '密码错误' })
    const login = await request('/api/auth/login', 'POST', { password: 'smoke-password' })
    cookie = assertSessionCookie(login, 604800, false, 'HTTP login')
    for (const [label, headers, secure] of [
      ['forwarded HTTPS', { 'X-Forwarded-Proto': 'https' }, true],
      ['forwarded HTTPS first', { 'X-Forwarded-Proto': 'HTTPS , http' }, true],
      ['forwarded HTTP first', { 'X-Forwarded-Proto': 'http, https' }, false],
      ['Cloudflare HTTPS', { 'CF-Visitor': '{"scheme":"https"}' }, true],
      ['Cloudflare HTTP', { 'CF-Visitor': '{"scheme":"http"}' }, false],
      ['malformed Cloudflare header', { 'CF-Visitor': '{bad' }, false],
    ]) {
      const login = await request('/api/auth/login', 'POST', { password: 'smoke-password' }, null, headers)
      const session = assertSessionCookie(login, 604800, secure, label + ' login')
      const logout = await request('/api/auth/logout', 'POST', undefined, session, headers)
      assertSessionCookie(logout, 0, secure, label + ' logout')
    }
    console.log('PASS Secure cookie for forwarded HTTPS and Cloudflare login and logout')
    await json('/api/study','GET',undefined,401,null)
    const backup={format:'semiconductor-study',version:1,created:Date.now(),data:{'silicon-progress':'{}'}}
    assert.equal((await json('/api/study')).revision,0)
    await json('/api/study','PUT',{revision:0,backup:{...backup,data:{...backup.data,password:'x'}}},400)
    for (const created of [undefined, null, '0', -1, 0.5]) {
      await json('/api/study','PUT',{revision:0,backup:{...backup,created}},400)
    }
    assert.deepEqual(await json('/api/study','PUT',{revision:0,backup:{
      ...backup,data:{...backup.data,'silicon-note-ch01':'工'.repeat(700000)},
    }},413), {error:'JSON 请求超过 2 MB 上限'})
    await json('/api/study','PUT',{revision:0,backup})
    await json('/api/study','PUT',{revision:0,backup},409)
    assert.deepEqual((await json('/api/study')).backup,backup)
    assert.equal((await json('/api/auth/status')).authenticated, true)
    await json('/api/conversations/bad%2Fid', 'GET', undefined, 400)
    await json('/api/conversations/missing', 'GET', undefined, 404)
    console.log('PASS health, cookie authentication, route protection and ID validation')

    const a = await create({ cliAgent: 'shell' })
    const b = await create({ cliAgent: 'shell', title: 'B' })
    const c = await create({ cliAgent: 'shell', title: 'C' })
    const d = await create({ cliAgent: 'shell', title: 'D' })
    const renamed = await json(resource(b), 'PATCH', { title: '第二个对话', cliModel: 'test' })
    assert.equal(renamed.title, '第二个对话')
    assert.equal(renamed.cliModel, 'test')
    const watching = await stream(a)
    assert.deepEqual((await watching.next('snapshot')).conversation.messages, [])
    await fs.writeFile(path.join(output, 'unchanged.txt'), 'untouched')
    await fs.writeFile(path.join(output, 'updated.txt'), 'old')
    const command = "printf '开始\\n'; until test -f phase-a; do sleep 0.05; done; " +
      "printf '后台\\n'; until test -f release-a; do sleep 0.05; done; " +
      "printf 'data' > output/smoke.txt; printf 'new data' > output/updated.txt; printf '结束\\n' >&2"
    const submitted = await submit(a, command, { attachedFiles: ['input/test.txt'] })
    const first = submitted.assistantMessage.id
    assert.equal(submitted.conversation.title, Array.from(command).slice(0, 20).join(''))
    assert.deepEqual(submitted.userMessage.attachments, ['input/test.txt'])
    await watching.next('status', e => e.status === 'running' && e.messageId === first)
    const startedChunk = await watching.next('chunk')
    assert.match(startedChunk.text, /开始/)
    watching.close()
    await fs.writeFile(path.join(workspace, 'phase-a'), '')

    const held = await submit(b, 'printf held; while :; do :; done')
    await eventually(async () => (await get(b)).messages.at(-1).content === 'held')
    const queued = await submit(c, 'printf queued-done')
    const canceled = await submit(d, 'printf should-not-run')
    assert.equal(queued.assistantMessage.status, 'queued')
    const counts = await json('/api/conversations')
    assert.deepEqual([counts.runningTasks, counts.queuedTasks], [2, 2])
    assert.deepEqual(counts.items.map(item => item.updatedAt), counts.items.map(item => item.updatedAt).sort().reverse())
    const live = await eventually(async () => {
      const disk = JSON.parse(await fs.readFile(path.join(sessions, a + '.json'), 'utf8'))
      return disk.messages.at(-1).content.includes('后台') && disk
    })
    assert.equal(live.status, 'running')

    await json(resource(d) + '/stop', 'POST')
    assert.equal((await done(d, canceled.assistantMessage.id, 'stopped')).content, '')
    await json('/api/settings/concurrency', 'POST', { maxConcurrentTasks: 0 }, 400)
    await json('/api/settings/concurrency', 'POST', { maxConcurrentTasks: 3 })
    assert.equal((await done(c, queued.assistantMessage.id)).content, 'queued-done')
    await json('/api/settings/concurrency', 'POST', { maxConcurrentTasks: 1 })
    assert.equal((await json('/api/health')).runningTasks, 2)
    await json(resource(b) + '/stop', 'POST')
    assert.equal((await done(b, held.assistantMessage.id, 'stopped')).content, 'held')

    const resumed = await stream(a)
    assert.equal((await resumed.next('snapshot')).conversation.messages.at(-1).content, '开始\n后台\n')
    await fs.writeFile(path.join(workspace, 'release-a'), '')
    const endChunk = await resumed.next('chunk')
    assert.equal(endChunk.text, '结束\n')
    const event = await resumed.next('done')
    resumed.close()
    assert.equal(event.messageId, first)
    assert.equal(event.status, 'done')
    assert.equal(event.exitCode, 0)
    assert.deepEqual(event.outputFiles.sort((x, y) => x.name.localeCompare(y.name)), [
      { folder: 'output', name: 'smoke.txt', size: 4 }, { folder: 'output', name: 'updated.txt', size: 8 },
    ])
    const completed = await done(a, first)
    assert.equal(completed.content, '开始\n后台\n结束\n')
    assert.equal(completed.logs, undefined)
    assert.deepEqual(completed.outputFiles.sort((x, y) => x.name.localeCompare(y.name)), event.outputFiles)
    const downloaded = await request('/api/workspace/download/output/smoke.txt')
    assert.equal(await downloaded.text(), 'data')
    console.log('PASS JSON checkpoints, concurrency, stop, SSE reconnection and output discovery')

    const deleted = await create({ cliAgent: 'shell' })
    await submit(deleted, 'printf deleting; while :; do :; done')
    await eventually(async () => (await get(deleted)).messages.at(-1).content === 'deleting')
    await json(resource(deleted), 'DELETE')
    await json(resource(deleted), 'GET', undefined, 404)
    await assert.rejects(fs.stat(path.join(sessions, deleted + '.json')), { code: 'ENOENT' })

    const codex = await create({ cliAgent: 'codex', cliModel: 'smoke-model' })
    const codexEvents = await stream(codex)
    await codexEvents.next('snapshot')
    const codexFirst = await submit(codex, 'first turn')
    const codexNext = await submit(codex, 'second turn')
    await codexEvents.next('log', e => e.messageId === codexFirst.assistantMessage.id && e.text.includes('id: '))
    assert.equal((await done(codex, codexFirst.assistantMessage.id)).content, 'fresh OK')
    assert.equal((await done(codex, codexNext.assistantMessage.id)).content, 'resume OK')
    codexEvents.close()
    assert.equal((await get(codex)).externalSessionId, sessionOne)
    const fallback = await finish(codex, 'force fallback')
    assert.equal(fallback.content, 'fresh OK')
    assert.match(fallback.logs, /会话续接失败/)
    assert.equal((await get(codex)).externalSessionId, sessionTwo)

    const agy = await create({ cliAgent: 'agy' })
    assert.equal((await finish(agy, 'hello agy')).content, 'agy fresh')
    assert.equal((await finish(agy, 'return to agy')).content, 'agy resumed')
    assert.equal((await finish(agy, 'summary fallback')).content, 'agy fresh')

    const api = await create({ mode: 'api' })
    for (let i = 0; i < 8; i++) {
      assert.equal((await finish(api, 'question #' + i)).content, 'API 回答')
    }
    const last = apiCalls.at(-1)
    assert.equal(last.model, 'smoke-model')
    assert.equal(last.messages.length, 14)
    assert.equal(last.messages[1].content, 'question #1')
    assert.equal(last.messages.at(-1).content, 'question #7')
    console.log('PASS Codex session resume and fallback, AGY resume and summary fallback, API history and SSE parsing')

    if (checkDrive) {
      const remoteOut = path.join(drive, 'output')
      await fs.mkdir(remoteOut, { recursive: true })
      const name = '资料..bin'
      const full = path.join(remoteOut, name)
      const bytes = Buffer.alloc(2 * 1024 * 1024, 0xb7)
      await fs.writeFile(full, bytes)
      await fs.writeFile(path.join(drive, 'root.txt'), 'root')
      await fs.writeFile(path.join(remoteOut, 'empty.bin'), '')
      const root = await json('/api/workspace/gdrive-list')
      assert.deepEqual(root.items.map(x => x.name), ['root.txt'])
      const items = await json('/api/workspace/gdrive-list?sub=output')
      assert.deepEqual(items.items.map(x => x.name).sort(), ['empty.bin', name].sort())
      const response = await request('/api/workspace/gdrive-download/' + encodeURIComponent(name) + '?sub=output')
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-disposition'), /attachment/)
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes)
      const emptyFile = await request('/api/workspace/gdrive-download/empty.bin?sub=output')
      assert.equal(emptyFile.status, 200)
      assert.equal((await emptyFile.arrayBuffer()).byteLength, 0)
      await json('/api/workspace/gdrive-download/missing.bin?sub=output', 'GET', undefined, 404)
      await json('/api/workspace/gdrive-download/foo%2Fbar?sub=output', 'GET', undefined, 400)
      await json('/api/workspace/gdrive-list?sub=input', 'GET', undefined, 400)
      assert.deepEqual(await fs.readdir(path.join(workspace, 'input')), [])
      assert.deepEqual(await fs.readdir(path.join(sandbox, 'uploads')), [])
      await json('/api/workspace/pull-gdrive', 'POST', { name, sub: 'output' })
      assert.deepEqual(await fs.readFile(path.join(workspace, 'input', name)), bytes)
      await json('/api/workspace/push-gdrive', 'POST', { folder: 'output', name: 'smoke.txt' })
      assert.equal(await fs.readFile(path.join(remoteOut, 'smoke.txt'), 'utf8'), 'data')
      await json('/api/workspace/gdrive-file', 'DELETE', { name, sub: 'output' })
      await assert.rejects(fs.stat(full), { code: 'ENOENT' })
      await json('/api/workspace/gdrive-file', 'DELETE', { name: 'root.txt' })
      await assert.rejects(fs.stat(path.join(drive, 'root.txt')), { code: 'ENOENT' })

      async function upload(route, name, text) {
        const form = new FormData()
        form.append('file', new Blob([text]), name)
        const res = await fetch(base + route, {
          method: 'POST', body: form, headers: { cookie }, signal: AbortSignal.timeout(5000),
        })
        assert.equal(res.status, 200)
        return (await res.json()).files[0]
      }
      const transfer = await upload('/api/upload', 'relay.txt', 'relay body')
      await eventually(async () => (await json('/api/upload/list')).items
        .some(item => item.name === transfer.name && item.status === 'synced'))
      assert.equal(await fs.readFile(path.join(drive, transfer.name), 'utf8'), 'relay body')
      assert.deepEqual(await fs.readdir(path.join(sandbox, 'uploads')), [])
      await json('/api/upload/' + transfer.name, 'DELETE')
      const input = await upload('/api/workspace/upload', 'local.txt', 'local body')
      assert.equal(input.relPath, 'input/local.txt')
      assert.ok((await json('/api/workspace/files')).input.some(item => item.name === input.name))
      assert.equal(await (await request('/api/workspace/download/input/local.txt')).text(), 'local body')
      await json('/api/workspace/input/local.txt', 'DELETE')
      await assert.rejects(fs.stat(path.join(workspace, 'input', input.name)), { code: 'ENOENT' })
      console.log('PASS rclone root and output list, streaming binary and empty downloads, push, pull and delete')
      console.log('PASS legacy relay upload, async rclone move and workspace file operations')
    }

    const timeout = await create({ cliAgent: 'shell' })
    const overtime = await submit(timeout, 'while :; do :; done')
    assert.match((await done(timeout, overtime.assistantMessage.id, 'error')).logs, /超时 5s/)
    assert.equal((await json('/api/health')).runningTasks, 0)
    await stopServer()
    const stranded = JSON.parse(await fs.readFile(path.join(sessions, timeout + '.json'), 'utf8'))
    stranded.status = stranded.messages.at(-1).status = 'running'
    await fs.writeFile(path.join(sessions, timeout + '.json'), JSON.stringify(stranded))
    await start()
    assert.equal((await get(a)).messages.at(-1).content, '开始\n后台\n结束\n')
    assert.equal((await get(codex)).externalSessionId, sessionTwo)
    assert.equal((await json('/api/health')).maxConcurrentTasks, 2)
    const recovered = await get(timeout)
    assert.equal(recovered.status, 'error')
    assert.match(recovered.messages.at(-1).logs, /服务重启，任务已中断/)
    assert.ok(!(await fs.readdir(sessions)).some(name => name.endsWith('.tmp')))
    const logout = await request('/api/auth/logout', 'POST')
    assertSessionCookie(logout, 0, false, 'HTTP logout')
    console.log('PASS running deletion, timeout, process restart, disk reload and logout')
    const heartbeat = await stream(a, 25_000)
    await heartbeat.next('snapshot')
    assert.equal(await heartbeat.next('ping'), true)
    heartbeat.close()
    console.log('PASS 20-second SSE heartbeat')
  } catch (err) {
    if (serverLog) console.error(serverLog)
    throw err
  } finally {
    // Release any shell using a test gate before stopping the isolated server.
    await fs.writeFile(path.join(workspace, 'phase-a'), '').catch(() => {})
    await fs.writeFile(path.join(workspace, 'release-a'), '').catch(() => {})
    if (base && child && child.exitCode === null && cookie) {
      try {
        const list = await json('/api/conversations')
        await Promise.all(list.items.filter(item => ['queued', 'running'].includes(item.status))
          .map(item => json(resource(item.id) + '/stop', 'POST')))
      } catch { /* server may already have terminated */ }
    }
    await stopServer()
    upstream.close()
    await fs.rm(sandbox, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
}
