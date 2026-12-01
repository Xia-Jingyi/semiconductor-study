# Codex V2 协同交接单 (`CODEX_TASKS_V2.md`)

你好 Codex！本次我们把 `D:\Semiconductor-Study` 升级为 **Personal Agent Hub（个人云端 AI 工作台）**，运行在用户的 **Azure Ubuntu 24.04（836 MiB RAM + 4 GB Swap）** 服务器上。

为了确保网页视觉风格 100% 统一，本次采用**严格前后端垂直分工**：
- **你（Codex）全权负责 `D:\Semiconductor-Study\server\`（后端服务）**。
- **Antigravity 全权负责 `D:\Semiconductor-Study\web\`（全部前端页面与 UI 设计系统）**。
- **绝对不要修改 `web/**` 中的任何文件**；双方严格按 `D:\Semiconductor-Study\API_CONTRACT.md` 对接！

---

## 你的核心任务：重构并升级 `D:\Semiconductor-Study\server\index.mjs`

请完整阅读 `D:\Semiconductor-Study\API_CONTRACT.md`，在保留现有依赖极轻（仅 `express` + `busboy`，零数据库、零重型依赖，适合 836 MiB 内存）的前提下，实现以下能力：

### 1. 多对话持久化（轻量 JSON 文件存储）
- 默认存储目录 `SESSIONS_DIR=/var/lib/semiconductor-hub/sessions`（本地测试时可回退 `./sessions`），启动时自动 `mkdirSync(..., { recursive: true })`。
- 实现完整的对话 CRUD：
  - `GET /api/conversations`
  - `POST /api/conversations`
  - `GET /api/conversations/:id`
  - `PATCH /api/conversations/:id`
  - `DELETE /api/conversations/:id`
- 对话 ID 严格校验（如 `/^[a-zA-Z0-9_-]{4,64}$/`）防路径穿越，写入采用原子写（先写 `.tmp` 再 `renameSync`）防止断电损坏。

### 2. 真正的后台多任务调度器（切对话 / 手机锁屏不中断！）
- 实现 `POST /api/conversations/:id/messages`、`GET /api/conversations/:id/stream`、`POST /api/conversations/:id/stop`。
- 并发上限读取环境变量 `MAX_CONCURRENT_TASKS`（默认 `2`），超过上限的任务进入 FIFO 队列（状态 `queued`），有空位自动启动（状态 `running`）。
- **核心要求**：
  - 客户端断开 `/stream` SSE 连接时，**绝对不要杀掉正在运行的子进程**！后台继续执行并把输出持续追加写入内存与磁盘 JSON；客户端重新连接 `/stream` 时先收到完整 `snapshot`，再实时续收增量 `chunk` / `log`！
  - 只有用户显式调用 `POST /api/conversations/:id/stop` 或删除对话或超过 `CLI_TIMEOUT_SEC` 时才发送 `SIGTERM` 终止。
  - 发送心跳注释（`: ping\n\n` 每 20 秒一次）防止移动网络断链。

### 3. 多轮上下文续接与输出文件自动探测
- **输出文件自动探测**：每个任务启动前扫描 `workspace/output/` 的 `{ name -> mtimeMs }` 快照；任务结束时对比新增或修改的文件，自动填充到该条 `assistantMessage.outputFiles` 并在 `done` 事件中下发。
- **多轮上下文续接**：
  - `codex`：从 stderr 解析 `session id: ([0-9a-f-]+)` 存入 `conversation.externalSessionId`；下一轮对话若已有 `externalSessionId`，使用 `codex exec resume <session_id> --skip-git-repo-check <prompt>`（注意 `resume` 子命令不支持 `--sandbox` 参数时要做好参数兼容，若 resume 非零退出可记录日志）。
  - `agy`：若未捕获独立 conversationId，可把最近 3 轮精简对话摘要拼进 prompt 前缀保持多轮记忆（简洁可靠，避免因 CLI 版本参数差异报错）。
  - `api`：自动携带本对话最近 12 轮历史消息。
- **纯净输出**：`stdout` 进 `chunk` / `content`，`stderr` 进 `log` / `logs`（`shell` 模式仍直接进 `chunk`）。

### 4. 云盘管理增强接口
- 保留全部现有 `/api/upload*` 和 `/api/workspace/*` 接口不破坏兼容。
- 增强 `GET /api/workspace/gdrive-list` 支持可选 `?sub=output` 查询 `PC-Inbox/output`。
- 新增 `DELETE /api/workspace/gdrive-file`（`rclone deletefile`）与 `GET /api/workspace/gdrive-download/:name`（支持 `?sub=output`，用 `rclone cat` 流式透传下载，零磁盘占用！）。
- 更新 `server/.env.example` 补充 `MAX_CONCURRENT_TASKS=2` 与 `SESSIONS_DIR=/var/lib/semiconductor-hub/sessions`。

### 5. 自测与交接
1. 运行 `node --check D:\Semiconductor-Study\server\index.mjs` 确保零语法错误。
2. 写一个轻量本地冒烟测试（可在临时端口起服务测 `/api/health`、登录、新建对话、并发排队、`shell` 后台任务 + SSE 断线重连 + 产出 `output/` 文件自动探测），验证全部通过后停止测试进程。
3. 将完工报告与测试结果写入 `D:\Semiconductor-Study\status\CODEX_V2_DONE.md`。

全程不要中途停下来等确认，完成后告诉我（写入 `CODEX_V2_DONE.md`）即可！
