# Personal Agent Hub V2 后端完工报告

日期 2026-12-02

## 已交付

- `server/index.mjs` 接入统一 Cookie 鉴权。公开健康接口返回 rclone 配置和实时并发计数。保留上传中转、工作区文件接口和旧版控制台路由。
- `server/conversations.mjs` 实现对话 CRUD。对话 ID 严格校验，数据按对话写入独立 JSON，经临时文件刷盘和原子重命名提交。首条消息生成默认标题，列表按更新时间降序。
- 消息提交持久化后返回 HTTP 202。后台队列按提交顺序调度可运行的任务，同一对话串行执行。SSE 订阅只负责分发快照和增量，断线期间任务继续运行，增量约每 250 毫秒落盘，重连先收到最新快照。心跳周期为 20 秒。
- 默认并发数为 2。管理员可通过 `POST /api/settings/concurrency` 提交 `{"maxConcurrentTasks": 3}` 立即调整，重启后从环境变量重新读取。停止操作取消本对话的运行任务与待执行任务。删除对话先停止任务，再移除 JSON。超时按 `CLI_TIMEOUT_SEC` 结束任务。服务重启后将遗留的运行中和排队中任务标为中断错误。
- `server/agent-runner.mjs` 封装 CLI 子进程和 API 流读取。Codex 从 stderr 提取会话 ID，下一轮优先续接，非零退出时回退至新会话。AGY 尝试使用已捕获的会话 ID，缺失或不兼容时带最近三轮摘要发起请求。API 模式携带最多 12 条历史消息。CLI 标准输出和诊断日志独立存储，Shell 子进程的两路输出合并显示。
- 任务启动和结束时扫描共享 `output/` 的顶层文件，根据修改时间和大小发现新增或修改的文件。文件信息写入对应消息，并随 SSE `done` 事件发送。
- 云盘文件列表与拉取支持根目录及 `sub=output`。新增 `DELETE /api/workspace/gdrive-file`，通过 `rclone deletefile` 删除。新增 `GET /api/workspace/gdrive-download/:name`，通过 `rclone cat` 流式下载，服务端无需文件缓存。
- `server/.env.example` 补齐 `MAX_CONCURRENT_TASKS` 和 `SESSIONS_DIR`。Linux 的默认会话目录为 `/var/lib/semiconductor-hub/sessions`，Windows 的本地缺省目录为 `server/sessions`，已加入 Git 忽略规则。依赖仍为 Express 与 Busboy。本次写入范围为 `server/` 和本报告。

## 本地验证

在 Windows、Node.js v24.14.0、Git Bash 和 rclone v1.76.0 下运行。测试服务绑定本机随机端口，工作区、会话目录和 rclone 本地远端均设在独立临时目录。

| 检查 | 结果 |
| --- | --- |
| `node --check D:\Semiconductor-Study\server\index.mjs` 及其余三个新增或修改的 JS 模块 | 通过 |
| `node server/smoke.mjs` | 退出码 0 |
| 健康接口、登录和登出、Cookie 鉴权、对话 ID 校验 | 通过 |
| CRUD、会话原子存储、运行中增量落盘、服务重启恢复和中断状态处理 | 通过 |
| 真实 Bash 任务的并发、排队、动态调参、停止、删除和超时 | 通过 |
| SSE 断开后继续写盘、重连快照及后续事件、20 秒心跳 | 通过 |
| 输出文件新增及修改、排除未变动文件、工作区直下 | 通过 |
| Codex 续接与回退、AGY 续接与摘要回退、API 最近 12 条历史 | 通过，使用本地替身 |
| rclone 根目录及输出目录列表、二进制和空文件直下、推送、拉取与删除 | 通过，使用实际 rclone 和本地远端 |
| 原有中转上传、后台 rclone move 和工作区上传、列举、下载、删除 | 通过 |
| `git diff --check -- server status` | 通过 |

测试结束后停止本地测试服务并清理隔离数据。Azure 上的运行、真实 Google Drive 授权及真实 Codex、AGY 和外部模型 API 调用属于部署环境验证。共享 `output/` 的快照差异按任务的运行时间窗口计算，多个任务同时修改该目录时，同一文件可能出现在多个任务的输出卡片中。
