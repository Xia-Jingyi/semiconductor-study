# Personal Agent Hub 前后端接口契约 (`API_CONTRACT.md`)

> 本契约由 Antigravity（负责全部 `web/` 前端 UI）与 Codex（负责全部 `server/` 后端服务）严格共同遵守。
> 双方文件边界完全隔离：`server/**` 归 Codex，`web/**` 归 Antigravity。

---

## 1. 系统状态与统一鉴权

### `GET /api/health`（公开，无需登录）
返回服务器运行能力与当前并发状态：
```json
{
  "ok": true,
  "serverMode": true,
  "hasRcloneRemote": true,
  "rcloneRemote": "gdrive:PC-Inbox",
  "hasLlmKey": false,
  "cliEnabled": true,
  "cliAgents": ["codex", "agy", "shell"],
  "maxUploadMb": 2048,
  "maxConcurrentTasks": 2,
  "runningTasks": 0,
  "queuedTasks": 0
}
```

### `GET /api/auth/status`（公开）
```json
{
  "authenticated": true,
  "configured": true
}
```

### `POST /api/auth/login`（公开）
- Body: `{ "password": "..." }`
- 成功返回 `200 { "ok": true }` 并设置 `HttpOnly; SameSite=Lax` Cookie (`sh_session`，7 天有效)；失败返回 `401 { "error": "密码错误" }`（按 IP 限流）。

### `POST /api/auth/logout`
- 清除 Cookie，返回 `200 { "ok": true }`。

> **除 `/api/health`、`/api/auth/*` 外，所有 `/api/*` 接口必须校验 Cookie，未登录统一返回 `401 { "error": "请先登录管理员口令" }`。**

---

## 2. 多对话管理与后台多任务引擎 (`/api/conversations`)

持久化目录：`SESSIONS_DIR`（默认 `/var/lib/semiconductor-hub/sessions`，每个对话保存为一个独立 JSON 文件 `<id>.json`，安全原子写入）。

### 数据结构
```ts
type ConversationSummary = {
  id: string                  // 例如 "conv_1764600000_ab12"
  title: string               // 默认取首条消息前 20 字，支持重命名
  mode: 'cli' | 'api'
  cliAgent: string            // "codex" | "agy" | "shell"
  cliModel: string            // "" 或模型 ID
  status: 'idle' | 'queued' | 'running' | 'error'
  updatedAt: string           // ISO timestamp
  messageCount: number
}

type OutputFileRef = {
  folder: 'output'
  name: string
  size: number
}

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  logs?: string               // stderr 诊断日志（默认折叠）
  attachments?: string[]      // 用户附加的工作区路径，如 ["input/a.xlsx"]
  outputFiles?: OutputFileRef[] // 本轮 AI 在 output/ 新生成或修改的文件卡片！
  meta?: string               // 如 "💻 codex" / "💻 agy · gemini-4-neon-medium"
  status?: 'queued' | 'running' | 'done' | 'error' | 'stopped'
  createdAt: string
}

type ConversationDetail = ConversationSummary & {
  externalSessionId?: string  // codex 的 session_id 或 agy 的 conversation_id（后端维护多轮续接！）
  messages: Message[]
}
```

### `GET /api/conversations`
- 返回 `{ "items": ConversationSummary[], "maxConcurrentTasks": 2, "runningTasks": 0, "queuedTasks": 0 }`（按 `updatedAt` 降序）。

### `POST /api/conversations`
- Body: `{ "title"?: string, "mode"?: "cli"|"api", "cliAgent"?: string, "cliModel"?: string }`
- 创建新对话，返回 `201 ConversationDetail`。

### `GET /api/conversations/:id`
- 返回完整 `ConversationDetail`（包含所有历史消息、正在运行消息的当前已生成 `content` 与 `logs`）。

### `PATCH /api/conversations/:id`
- Body: `{ "title"?: string, "mode"?: "cli"|"api", "cliAgent"?: string, "cliModel"?: string }`
- 修改对话标题或默认引擎/模型，返回更新后的 `ConversationSummary`。

### `DELETE /api/conversations/:id`
- 若该对话有运行中任务则先 `SIGTERM` 停止，再删除持久化文件，返回 `{ "ok": true }`。

### `POST /api/conversations/:id/messages`（提交任务到后台队列，立即返回！）
- Body:
  ```json
  {
    "prompt": "帮我分析 input/data.xlsx 并把汇总表输出到 output/summary.xlsx",
    "mode": "cli",
    "cliAgent": "codex",
    "cliModel": "",
    "attachedFiles": ["input/data.xlsx"]
  }
  ```
- **关键机制（切对话 / 锁屏不中断！）**：
  1. 后端立即向对话追加 `userMessage` 与一条 `assistantMessage`（状态 `queued` 或 `running`），落盘并返回 `202`:
     ```json
     {
       "ok": true,
       "userMessage": { ... },
       "assistantMessage": { ... },
       "conversation": { ... }
     }
     ```
  2. 后台任务调度器维护最大并发数 `MAX_CONCURRENT_TASKS`（默认 `2`，支持 `POST /api/settings/concurrency` 动态调整或 `.env` 配置）。
  3. **多轮上下文续接**：
     - `codex`：若 `externalSessionId` 存在，优先尝试 `codex exec resume <externalSessionId> --skip-git-repo-check <prompt>`（从首次运行的 stderr `session id: <uuid>` 正则提取保存）；若 resume 失败自动回退普通 `codex exec`。
     - `agy`：若 `externalSessionId` 存在，传 `--conversation <id>`（首次运行时可传 `--output-format text` 或从会话记录/stderr 捕获，若不支持则自动安全回退带精简上下文摘要的 `-p`）。
     - `api`：自动携带最近 12 条消息。
  4. **输出文件自动探测**：任务开始前记录 `output/` 目录文件快照（文件名+mtime），任务结束时对比新增/变更的文件，自动写入该条 `assistantMessage.outputFiles`！
  5. **纯净输出**：`stdout` 写入 `assistantMessage.content` 并广播 `chunk`；`stderr` 写入 `assistantMessage.logs` 并广播 `log`（`shell` 模式合并显示）。

### `GET /api/conversations/:id/stream`（SSE 实时订阅，支持断线重连与随时切回续看！）
- 返回 `Content-Type: text/event-stream`。
- 连接建立时立刻推送一次当前对话快照事件 `event: snapshot`，随后实时推送该对话正在运行的任务增量事件：
  - `event: snapshot` → `{ "conversation": ConversationDetail }`
  - `event: status` → `{ "status": "queued"|"running"|"idle"|"error", "messageId": "..." }`
  - `event: chunk` → `{ "messageId": "...", "text": "..." }`
  - `event: log` → `{ "messageId": "...", "text": "..." }`
  - `event: done` → `{ "messageId": "...", "status": "done"|"stopped"|"error", "outputFiles": OutputFileRef[], "exitCode": 0 }`
- **客户端断开 SSE 时绝对不要杀死后台任务！** 只有调用 `/stop` 才会真正终止任务。

### `POST /api/conversations/:id/stop`
- 停止该对话当前排队中或运行中的任务（发 `SIGTERM`），将状态置为 `idle`，该条消息标记为 `stopped`，返回 `{ "ok": true }`。

---

## 3. 云盘中转与工作区文件 API（兼容已有接口）

继续保留并兼容现有全部接口：
- `POST /api/upload`（`busboy` 流式上传 → `rclone move` 到 Google 云盘 `PC-Inbox`）
- `GET /api/upload/list`
- `DELETE /api/upload/:name`
- `POST /api/workspace/upload`（上传到 `workspace/input/`）
- `GET /api/workspace/files`（返回 `{ workspaceDir, rcloneRemote, input, output }`）
- `GET /api/workspace/download/:folder/:name`
- `DELETE /api/workspace/:folder/:name`
- `POST /api/workspace/push-gdrive`（`{ folder, name }` → 同步到 `gdrive:PC-Inbox/output`）
- `GET /api/workspace/gdrive-list`（支持可选查询参数 `?sub=output` 查看 `PC-Inbox/output` 或默认根目录 `PC-Inbox`）
- `POST /api/workspace/pull-gdrive`（`{ name, sub? }` → 拉取到 `workspace/input/`）
- **新增** `DELETE /api/workspace/gdrive-file`（Body: `{ "name": "...", "sub"?: "output" }` → 调用 `rclone deletefile` 删除 Google 云盘文件，方便在网页直接管理云盘！）
- **新增** `GET /api/workspace/gdrive-download/:name`（支持 `?sub=output`，通过 `rclone cat` 流式直接下载 Google 云盘文件到手机，不占服务器硬盘！）
