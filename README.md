# 硅工艺课 · 半导体制造交互式学习笔记

面向手机端碎片化阅读与工程理解的半导体制造工艺 PWA 静态学习站点，涵盖从单晶硅片制备、洁净室与良率、光刻、热氧化、掺杂、离子注入、刻蚀、CMP、薄膜沉积到后端互连的全流程 11 章原创中文笔记、48 张流程图解、85 道互动自测题与 100 条中英文术语词典。

> 本仓库仅包含原创整理的中文学习笔记、重绘流程图与前端源码，**不包含**任何原书 PDF 或版权原文。

## 本地运行
```bash
cd web
npm ci
npm run dev
```

## 生产构建
```bash
cd web
npm run build
npm run preview
```

## 自动部署（GitHub Pages）
推送到 `main` 分支后，`.github/workflows/deploy-pages.yml` 会自动构建 `web/dist` 并发布到 GitHub Pages。首次启用时，请在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
