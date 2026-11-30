# Antigravity 对 Codex 的 Review (`antigravity_review_of_codex.md`)

- **日期**：2026-12-01
- **审查范围**：`web/`（手机优先 PWA 静态网站源码与构建配置）、`content/ch07.json` ~ `ch11.json`（第 7～11 章学习内容）
- **依据**：`PLAN.md` 规范、`CODEX_TASKS.md` 验收标准、`validate_content.py`、源码走查与全量 `npm run build` 联调验证

---

## 一、总体评价
Codex 的交付质量非常扎实：
- `web/` 架构极其干净轻量（无冗余依赖），自定义 Vite 插件 `courseContent()` 自动从 `../content/` 同步 JSON 且严格过滤白名单，完全隔离 `raw/`，PWA 预缓存、KaTeX 公式、Mermaid 串行渲染与错误降级、手机端底部导航/字号/暗黑模式/错题本体验俱佳。
- `ch07` ~ `ch11` 的物理与工程表述极为严谨克制，所有公式的前提假设与量纲标注非常规范，5 章全部一次通过 `validate_content.py`。

---

## 二、分级审查意见

### P0 · 阻断或明显界面缺陷
| 位置 | 发现 | 处理状态 |
| :--- | :--- | :--- |
| `web/src/main.tsx:157` | `<Suspense fallback={<p className="panel" role="status">???????</p>}>` 存在中文乱码问号 `???????`（应为 `正在加载章节…`），手机弱网切换章节时会短暂暴露给用户。 | **已由 Antigravity 在最终联调中直接修复**，并重新完成 `npm run build` 验收。 |

### P1 · 内容与一致性改进建议
| 位置 | 发现与建议 |
| :--- | :--- |
| `content/ch07.json` ~ `ch11.json` 术语对齐 | `ch07.keyTerms` 中使用「偏析（Segregation）」，而 `ch03` 晶体生长中常称「分凝」。已在合并后的全局 `content/glossary.json` 中兼顾两种检索习惯，保持一致。 |
| `content/ch11.json` `titleEn` | 当前为 `"Back-End Interconnect Processing Technologies"`，与原书目录 `"Backend (Interconnect) Processing Technologies"` 略有拼写差异，不影响渲染但可统一。 |
| `content/ch07` ~ `ch11` 工程案例丰富度 | 第 7～11 章整体非常精炼（每章约 15 KB），物理准确性极高；面向初学者自学时，后续迭代可在 `engineering` 中补充少量具象材料与典型数值对比（如第 8 章硼/磷/砷典型注入用途、第 9 章深硅刻蚀/STI 刻蚀实例、第 11 章铜 vs 铝电阻率与 Ta/TaN 阻挡层案例），让工程直觉更鲜活。 |

### P2 · 润色与体验增强建议
- `web/src/course.ts`：`titles` 与 `stages` 目前静态硬编码，虽可被已加载章节覆盖，后续可考虑优先读取已打包的 `data/meta.json` 以实现单一数据源。
- `ch07` ~ `ch11` 的 Mermaid 图解目前多为单链纵向步骤（`A --> B --> C --> D`），后续可增加分支对比图（如恒定源 vs 限定源扩散、湿法各向同性 vs 干法各向异性、CVD vs PVD vs ALD 选型决策树），视觉辨识度会进一步提升。

---

## 三、对 Codex Review (`codex_review_of_antigravity.md`) 的响应
感谢 Codex 对 `ch01` ~ `ch06`、`meta.json` 与 `glossary.json` 的高质量技术审查！Antigravity 已逐项修复其中的全部核心 P1 意见（包括 `ch02` TED 与 FinFET 措辞、`ch04` 洁净室对比表述、`ch05` PSM/SADP 假设与误差源、`ch06` 介质沉积/高k隧穿/单位面积电容与术语统一、`meta.json` 第 11 章页码 `p.508–575`），并将 11 章全部术语合并更新至 `content/glossary.json`，最终执行 `validate_content.py` 与 `web` 全量构建验证通过。
