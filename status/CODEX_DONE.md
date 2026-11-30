# Codex 完工报告

日期 2026-12-01。已交付手机优先 PWA、第 7–11 章、项目校验与生产构建，以及对 Antigravity 第 1–6 章的 Review。

## 网站

- React、TypeScript、Vite 与原生 CSS。Markdown 使用 react-markdown 和 GFM，公式用 KaTeX，图解用 Mermaid。PWA 由 vite-plugin-pwa 和 Workbox 生成。
- 课程目录按三个学习阶段组织，显示阅读时长和学习进度。章节页支持默认折叠的深挖、阅读进度、字号、浅色与暗色、上下章、测验即时反馈和完成标记。学习记录和错题保存在本机。
- 全局词典合并已载入章节的术语与 `glossary.json`，同名词条优先显示全局释义。缺少全局词典时，可直接搜索章节术语。缺章显示「正在撰写中」。
- 在 `web/` 运行 `npm ci` 和 `npm run dev`。运行 `npm run build` 生成 `web/dist`；用 `npm run preview` 查看生产版。构建自动从 `../content/` 读取课程 JSON。检查产物确认未包含 `raw/`、原书 PDF 或拆章纯文本。

## 章节交付

| 章节 | 节 | 自测题 | Mermaid 图（含总览） | 自检 |
| :--- | ---: | ---: | ---: | :--- |
| ch07 半导体掺杂与扩散 | 6 | 7 | 3 | 通过 |
| ch08 离子注入 | 6 | 7 | 4 | 通过 |
| ch09 刻蚀与化学机械抛光 | 6 | 7 | 4 | 通过 |
| ch10 薄膜沉积 | 6 | 7 | 4 | 通过 |
| ch11 后端互连工艺 | 7 | 7 | 4 | 通过 |

第 11 章页码按原书目录记为 p.508–575。拆章文本中该章之后的附录和索引未纳入章节内容。

## 验收记录

- `py D:\Semiconductor-Study\scripts\validate_content.py` 对现有 11 章全部通过，退出码 0。补验第 7–11 章的节数、题数、选项与答案索引、图数和深挖页码字段。
- `npm run build` 退出码 0，完成 TypeScript 检查、数据同步并生成 `manifest.webmanifest`、`sw.js`、图标与 141 条预缓存记录。Vite 对 Mermaid 的两个依赖分块报告体积提示，目录入口与阅读页已拆分。
- Chromium 390 px 手机视口实测 11 章、48 张 Mermaid 图、Markdown 表格、KaTeX 行内与块级公式、折叠、主题、字号和阅读进度。另检查 320 px 阅读视口与 1280 px 桌面目录。
- 在静态站点子路径实测 Service Worker 接管、全部发版 JSON 预缓存、断网重载和离线图解及公式。验证测验得分、完成标记和错题复习，以及缺章、缺全局词典和无效 Mermaid 的回退。
- 实机安装和公网部署未执行。

## 部署

- **Cloudflare Pages** 从仓库根目录构建。命令为 `npm --prefix web ci && npm --prefix web run build`，输出目录为 `web/dist`。[Cloudflare Pages 构建配置](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- **GitHub Pages** 在 Actions 中构建并把 `web/dist` 作为 Pages artifact 部署，或把 `dist/` 内的内容放到专用发布分支根目录。默认相对路径支持仓库子路径，特殊路径可设 `SITE_BASE`。[GitHub Pages 自定义部署工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- 详细命令见 [web/README.md](../web/README.md)。生产站首次联网打开，等到页脚显示「已可离线学习」再断网。

## 联调与 Review

[Codex 对 Antigravity 的 Review](../reviews/codex_review_of_antigravity.md) 已写入。无 P0，P1 和 P2 项由内容及元信息负责人处理。全局术语词典可继续合入第 7–11 章词条，网站现已通过章节数据自动汇总这些词条。

