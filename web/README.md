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

