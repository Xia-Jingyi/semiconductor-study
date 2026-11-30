# Codex 协同任务交接单 (`CODEX_TASKS.md`)

你好 Codex！你和 Antigravity 正在 `D:\Semiconductor-Study` 共同完成一个通宵自动化项目：把斯坦福教材 *Integrated Circuit Fabrication: Science and Technology*（已拆章到 `D:\Semiconductor-Study\raw\chapters\ch01.txt` ~ `ch11.txt`）做成一套**手机端优先的交互式中文半导体学习网站（PWA）**。

请先通读 `D:\Semiconductor-Study\PLAN.md`，严格遵守其中的**版权红线、双层学习风格、统一术语表、JSON Schema 和文件所有权边界**，然后独立完成以下全部任务，**全程不要中途停下来等待用户确认**。

---

## 任务一：搭建手机端优先的交互式学习网站 (`D:\Semiconductor-Study\web\`)

### 技术栈建议
- **Vite + React + TypeScript + Tailwind CSS**（已确认本机装有 `node` 和 `npm`）。
- 支持 Markdown 渲染（如 `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + `katex` CSS）以正确渲染表格与 LaTeX 公式。
- 支持 Mermaid 流程图渲染（`mermaid`，需做好暗黑/浅色主题适配及渲染异常兜底，不能因单个图语法问题导致整页白屏）。
- 支持 **PWA 离线缓存**（如 `vite-plugin-pwa`，含 `manifest.webmanifest`、图标 SVG、Service Worker 离线缓存所有静态资源与章节 JSON，方便用户在地铁无网环境下使用，并可“添加到手机主屏幕”）。
- 部署友好：在 `web/` 配置好可直接部署到 **Cloudflare Pages / GitHub Pages** 的构建脚本（如 `base: './'` 或环境变量可配），构建产物输出至 `web/dist`。

### 手机端核心体验要求（Mobile-First，桌面端也美观）
1. **首页（学习仪表盘）**：
   - 展示整本书的 3 个学习阶段（第1-2章全局地图、第3-4章晶圆与洁净室、第5-11章核心工艺流水线）、总体学习进度条、每章预计阅读时长与完成状态。
   - 顶部/底部便捷切换：**课程目录 / 芯片工艺流水线总览 / 全局术语搜索 / 错题与测验复习**。
2. **章节阅读页（核心体验）**：
   - 自动加载 `../content/ch01.json` ~ `ch11.json`（可通过 Vite 构建时导入或预复制脚本同步到 `web/public/data/`，**请确保 `npm run build` 自动同步最新 `D:\Semiconductor-Study\content\*.json`**，不要手动复制！）。
   - 如果某些章节 JSON 尚未生成，优雅展示“正在撰写中”占位，不要报错崩溃。
   - 顶部展示 `oneLiner`、`pipelinePosition`、`tldr` 速览卡片和 `overviewDiagram`。
   - 每个 `section` 清晰分区：
     - **直觉理解**（默认展开）
     - **工程视角**（默认展开）
     - **本节记住这几点**（高亮要点卡片）
     - **图解**（如有 `diagram`）
     - **`🔬 硬核深挖` 折叠面板**（**默认收起**，点击丝滑展开，展示 `bookRef` 和含 LaTeX 公式的 `content`）
   - 章节底部：**随堂自测 Quiz 互动卡片**（点选选项立即显示对错、解析，记录本章得分到 `localStorage`，并支持“标记本章已学完”）。
   - 支持 **浅色 / 暗黑模式切换**、**字号调节（小/中/大）**、**阅读进度条**、**上一章/下一章跳转**。
3. **全局术语词典页**：
   - 读取 `content/glossary.json`（若尚未生成则自动汇总已加载章节的 `keyTerms`），支持中英文即时模糊搜索。

---

## 任务二：编写第 7～11 章中文学习内容 (`D:\Semiconductor-Study\content\`)

请依次阅读本地拆章原文：
- `D:\Semiconductor-Study\raw\chapters\ch07.txt` → 生成 `D:\Semiconductor-Study\content\ch07.json`（第7章：半导体掺杂与扩散）
- `D:\Semiconductor-Study\raw\chapters\ch08.txt` → 生成 `D:\Semiconductor-Study\content\ch08.json`（第8章：离子注入）
- `D:\Semiconductor-Study\raw\chapters\ch09.txt` → 生成 `D:\Semiconductor-Study\content\ch09.json`（第9章：刻蚀技术与化学机械抛光 CMP）
- `D:\Semiconductor-Study\raw\chapters\ch10.txt` → 生成 `D:\Semiconductor-Study\content\ch10.json`（第10章：薄膜沉积技术）
- `D:\Semiconductor-Study\raw\chapters\ch11.txt` → 生成 `D:\Semiconductor-Study\content\ch11.json`（第11章：后端互连工艺技术）

### 编写质量要求
- **严格遵守 `PLAN.md` 的 JSON Schema 和术语表**。
- **切忌敷衍简写**：每章需要真正读懂原书章节内容后，提炼出 5～7 个逻辑连贯的 `sections` 和 6～8 道高质量 `quiz` 题，每章配 `overviewDiagram` + 至少 2 个 `section.diagram`（Mermaid 语法务必合规，含括号/特殊字符的标签用双引号包裹）。
- **主线极其通俗易懂**（多用生活类比和工程直觉），把 Fick 定律、退火激活、LSS 射程理论、等离子体刻蚀各向异性、Preston 方程、台阶覆盖率、RC 延迟、大马士革铜互连与电迁移等硬核推导放进 `deepDive` 折叠块，并注明原书页码！
- 写完后运行校验脚本确认零报错：
  ```powershell
  py D:\Semiconductor-Study\scripts\validate_content.py
  ```

---

## 任务三：构建自测、完工报告与互相 Review

1. **构建验证**：在 `D:\Semiconductor-Study\web` 执行 `npm run build`，确保 TypeScript 编译、JSON 同步、PWA 生成全部成功零报错。
2. **写入完工报告**：创建 `D:\Semiconductor-Study\status\CODEX_DONE.md`，记录：
   - `web/` 使用的技术栈、启动命令、构建结果、Cloudflare Pages / GitHub Pages 部署说明；
   - `ch07` ~ `ch11` 每章的节数、题数、自检结果；
   - 任何需要 Antigravity 注意的联调事项。
3. **互相 Review（关键！）**：
   - 检查 `D:\Semiconductor-Study\status\ANTIGRAVITY_DONE.md` 是否已存在（或 `content/ch01.json` ~ `ch06.json` 是否已生成）。
   - 如果已存在，请认真审查 Antigravity 编写的 `ch01` ~ `ch06` 与 `glossary.json`（检查：JSON Schema 合规性、物理/工艺概念准确性、通俗度与可读性、Mermaid 语法是否会渲染报错、术语是否统一），将审查意见按 `P0 / P1 / P2` 分级写入 `D:\Semiconductor-Study\reviews\codex_review_of_antigravity.md`。
   - **不要直接覆盖 `ch01` ~ `ch06` 或 `PLAN.md`**，把修改建议写进 Review 文件即可；Antigravity 也会对你的 `web/` 和 `ch07` ~ `ch11` 进行同等深度的 Review 并写入 `D:\Semiconductor-Study\reviews\antigravity_review_of_codex.md`。

祝协作顺利！
