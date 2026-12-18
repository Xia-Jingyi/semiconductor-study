# 硅工艺课

需要 Node.js 22.12 或更高版本。在 `web/` 中安装依赖并启动。

```powershell
npm ci
npm run dev
```

运行 `npm run build` 执行 TypeScript 检查并生成 `dist/`。构建时直接读取相邻的 `../content/`，把现有章节、术语表和课程元信息输出到 `dist/data/`。首次在线访问发布版并等到页脚显示「已可离线学习」后，可断网阅读、查看公式和图解、答题与复习。用 `npm run preview` 在本机验证发布版。手机实际使用需要 HTTPS，安装入口由浏览器提供。iOS Safari 可通过分享菜单添加到主屏幕。

## Cloudflare Pages

从仓库根目录构建，以保留 `web/` 和 `content/` 的相邻路径。构建命令填 `npm --prefix web ci && npm --prefix web run build`，构建输出目录填 `web/dist`。也可将本地生成的 `dist/` 作为目录上传到 Pages。

[Cloudflare Pages 构建配置](https://developers.cloudflare.com/pages/configuration/build-configuration/)

## GitHub Pages

默认相对路径支持 `https://<owner>.github.io/<repo>/`。通过 GitHub Actions 部署时，从仓库根目录检出，执行 `npm --prefix web ci` 和 `npm --prefix web run build`，将 `web/dist` 交给 Pages artifact 和 deploy 步骤。也可选择专用发布分支的根目录作为 Pages 来源，并将 `dist/` 的内容放入该分支根目录，包含 `.nojekyll`。所有页面用哈希路由，所以静态主机无需重写规则。特殊部署路径可通过 `SITE_BASE` 设置，例如 `/study/`。

[GitHub Pages 自定义部署工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)


### 读图辅导验收（9.4 / 10.6）

仓库根目录执行 `node scripts/test-figure-study.mjs`（Node 支持 TypeScript 类型擦除，与 `scripts/test-review.mjs` 相同）。该测试直接调用前端生产使用的图证、换帧状态和草稿函数；不会请求模型。

浏览器：分别以 390 px 卡片和 1440 px 全文打开 9.4 / 10.6，填写一句旧答案，再切帧。检查答案清空、图中标 A/B、页面题干和当前图证进入可编辑草稿，且点击「拟 AI 练习草稿」没有自动发送。普通「AI 练习本节」仍用旧草稿；静态预览不显示 AI 入口。

仅在已有后端确认为已配置 API 模式、使用空白会话且获准发送时验收模型回复（不使用会自动带入工作目录的 CLI 模式）：

- 9.4「清除窗口」：输入 A/B 互换的错答。图证是相同目标膜初厚 75，A 移除 57，B 移除 75。应纠正 A 留 18 个示意单位残膜、B 刚露出停层，不能把停层消耗当作已证实。
- 10.6「结束」：输入「口封住了，所以里面已经填满」。应指出 A 封口下的封闭区域是空洞、B 截面则连续填充。不能把表面封口误作无空洞。
- 额外的 A/B 互换和缺图反事实用确定性测试检查草稿内容；若另行获准做模型反事实，应分别跟随重新分配的图证、缺证时停止猜测。记录后端模型标识及原回复，不能以模拟服务器或草稿通过代替真实回复验收。

### 工艺图解与知识点复习验收

在仓库根目录用 Node.js 24 运行：

```powershell
node scripts/test-process-scenes.mjs
node scripts/test-review-concepts.mjs
node scripts/test-learning-log.mjs
node scripts/test-review.mjs
node scripts/test-figure-study.mjs
npm --prefix web run build
```

- 在 390px 触摸模拟检查卡片里的图、状态按钮、作答区域横拖不翻页，正文横扫仍可翻页。在 1440px 桌面用 Tab、Enter、Space 切换状态；卡片与全文都应有题、反馈及图证说明。
- 在错题复习中检验「今日到期」只列已经达到复习时间的错题，「全部错题」可提前练。通过「回看原图」在卡片与全文模式下打开指定小节和刷新。图内自测不计入章节 90 题的得分。7.2 没有现成的计分题，不用 7.3 的题替代。
- 合成错题验证使用单独浏览器配置，生产学习记录和现有 1/3 天复习间隔不迁移、不改写。测试不调用在线辅导。
- 新作答事件和原进度分开留在本浏览器，最多 500 条，只记题目 ID、选项编号、时间、正确性及练习类型；不回填旧事件、不发网络。清除站点数据会一并删除本机成绩、错题与日志。10/15 分钟按约 2 分钟/题估算，不代表实际用时。

### BCD 合成工程案例验收

用 `node scripts/test-bcd-cases.mjs` 核对三例题面及合成数据，并保留原 90 道题回归。第 2 / 9 / 11 章的「练 BCD 工艺整合案例」可在卡片和全文中直达。先选证据再揭晓，最后可以重新判断；三例不写错题、章节分或原工程应用练习笔记，也不发网络。手机的合成证据表可横向滚动，桌面可用 Tab、方向键、Space 与 Enter 操作；通过条件只是教学示例，不能作为放量或量产规格。
