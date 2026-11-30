# 半导体制造工艺交互式学习项目总体规划 (`PLAN.md`)

> 本项目将斯坦福经典教材 *Integrated Circuit Fabrication: Science and Technology* (Plummer & Griffin) 转化为**手机优先、通俗易懂、工程直觉为主线 + 硬核深挖可折叠**的中文交互式学习网站（PWA），部署到 Cloudflare Pages / GitHub Pages 供用户在手机上随时离线/在线学习。

---

## 1. 版权与合规红线（双方必须遵守）
- `raw/` 目录下的原书 PDF 及拆章纯文本**仅用于本地学习参考，严禁复制到 `web/` 或发布到公网**（已在 `.gitignore` 中排除）。
- `content/` 中所有文字、类比、图解（Mermaid / SVG）、自测题必须为**原创重述与结构化提炼**，不逐段照抄原书英文或直接拷贝原书版权插图。
- 在“硬核深挖”块中可以标注 `原书参考页码：p.XX–YY` 方便用户对照翻书。

---

## 2. 学习风格规范（用户明确偏好）
1. **主线：通俗直觉 + 工程理解（默认展开）**
   - 先讲“为什么需要这一步 / 不做会怎样 / 生活中的类比”，再讲工艺是怎么做的。
   - 遇到专业术语首次出现时，给“中文（English）”，并在 `glossary` 术语表中保持一致。
   - 段落短小（适合手机竖屏阅读，每段不超过 3～4 行），多用要点列表、对比表格和示意图。
2. **扩展：🔬 硬核深挖（默认折叠，点击展开）**
   - 放核心物理/化学方程（用 LaTeX `$...$` / `$$...$$` 书写）、每个变量的物理意义、工程权衡（Trade-off）、关键工艺参数范围、原书对应页码。
   - 绝不让繁琐推导打断主线阅读节奏。

---

## 3. 统一术语对照表（双方严格遵守）
| 英文术语 | 统一中文译名 | 备注 |
| :--- | :--- | :--- |
| Wafer | 晶圆 | |
| Substrate | 衬底 | |
| Die | 裸片 / 管芯 | |
| Yield | 良率 | |
| FEOL / BEOL | 前道工艺 / 后道工艺（后端互连） | |
| Lithography | 光刻 | |
| Photoresist | 光刻胶 | |
| Thermal Oxidation | 热氧化 | |
| Doping / Diffusion | 掺杂 / 扩散 | |
| Ion Implantation | 离子注入 | |
| Annealing | 退火 | |
| Etching (Wet / Dry) | 刻蚀（湿法 / 干法） | 统一用“刻蚀”不用“蚀刻” |
| CMP | 化学机械抛光（CMP） | |
| Deposition (CVD / PVD / ALD) | 薄膜沉积（CVD / PVD / ALD） | 统一用“沉积” |
| Epitaxy | 外延 | |
| STI | 浅沟槽隔离（STI） | |
| High-K Metal Gate (HKMG) | 高k金属栅（HKMG） | |
| FinFET | 鳍式场效应晶体管（FinFET） | |
| Damascene | 大马士革工艺 | |
| Cleanroom | 洁净室 | |
| Gettering | 吸杂 | |

---

## 4. 统一章节数据契约 (`content/chXX.json`)

每一章保存为 `D:\Semiconductor-Study\content\ch01.json` ~ `ch11.json`（UTF-8 编码，严格合法 JSON）。
**每章至少包含 4～7 个小节（`sections`）和 6～10 道自测题（`quiz`），确保覆盖原书该章全部核心主干知识且易于手机分块消化。**

```json
{
  "id": "ch01",
  "number": 1,
  "title": "历史回顾、摩尔定律与芯片的未来",
  "titleEn": "Historical Perspective, Moore's Law and Future Technology Prospects",
  "stage": "一、建立全局地图",
  "bookPages": "p.1–33",
  "readingMinutes": 15,
  "oneLiner": "用一句话概括本章核心：平面工艺和不断微缩的 MOS 晶体管，如何撑起了 60 年的摩尔定律。",
  "pipelinePosition": "全局总览（进入制造流水线之前）",
  "tldr": [
    "核心要点 1（简短直白）",
    "核心要点 2",
    "核心要点 3"
  ],
  "overviewDiagram": {
    "type": "mermaid",
    "title": "本章核心逻辑图",
    "code": "flowchart LR\n  A[\"平面工艺\"] --> B[\"MOS晶体管微缩\"] --> C[\"摩尔定律\"]"
  },
  "sections": [
    {
      "id": "ch01-s1",
      "title": "1.1 为什么芯片能把几十亿个元件装进指甲盖？",
      "intuition": "通俗直觉与生活类比（支持 Markdown，如加粗、列表、表格）",
      "engineering": "工程理解：工业界实际怎么做的、为什么这么选、关键权衡（支持 Markdown）",
      "keyTakeaways": [
        "记住这一条 1",
        "记住这一条 2"
      ],
      "diagram": {
        "type": "mermaid",
        "title": "可选：本节示意图标题",
        "code": "flowchart TD\n  A[\"步骤1\"] --> B[\"步骤2\"]"
      },
      "deepDive": {
        "title": "🔬 硬核深挖：Dennard 缩放定律与公式拆解",
        "bookRef": "原书 p.15–19",
        "content": "可选的硬核公式（支持 LaTeX 如 $L' = L/\\kappa$ 和块级公式 $$...$$）、物理机理与工程参数。"
      }
    }
  ],
  "quiz": [
    {
      "id": "ch01-q1",
      "question": "偏直觉理解的单选题题干",
      "options": [
        "选项 A",
        "选项 B",
        "选项 C",
        "选项 D"
      ],
      "answerIndex": 1,
      "explanation": "为什么选 B，以及其他选项错在哪里（简明清晰）。"
    }
  ],
  "keyTerms": [
    {
      "term": "平面工艺",
      "en": "Planar Process",
      "brief": "在一块硅片表面通过逐层光刻、氧化、掺杂批量制造晶体管和互连线的核心方法。"
    }
  ]
}
```

> **注意**：
> - `section.diagram` 可以为 `null`（不需要每节强行画图，但每章除了 `overviewDiagram` 外，建议至少有 2～3 个高质量 `section.diagram`）。
> - Mermaid 节点文字包含括号、冒号、斜杠等特殊字符时，**务必用双引号包裹**，例如 `A["光刻 (Lithography)"]`，避免渲染报错！
> - `web/` 读取 `content/ch01.json` ~ `ch11.json` 时应容错：即使某几章尚未生成，也优雅显示“撰写中”，全部生成后自动完整展示。

---

## 5. 目录与文件所有权（零冲突分工）

| 路径 / 文件 | 负责人 | 说明 |
| :--- | :--- | :--- |
| `PLAN.md`, `CODEX_TASKS.md`, `.gitignore` | Antigravity | 总规划、规范与交接单 |
| `scripts/extract_chapters.py`, `scripts/validate_content.py` | Antigravity | PDF 拆章与 JSON 校验脚本 |
| `content/ch01.json` ~ `content/ch06.json` | Antigravity | 第 1～6 章精读内容 |
| `content/glossary.json`, `content/meta.json` | Antigravity | 全局术语库与课程元信息 |
| `web/**` | **Codex** | 手机优先 PWA 静态学习网站（含构建、部署配置） |
| `content/ch07.json` ~ `content/ch11.json` | **Codex** | 第 7～11 章精读内容 |
| `status/ANTIGRAVITY_DONE.md` | Antigravity | Antigravity 完工报告 |
| `status/CODEX_DONE.md` | **Codex** | Codex 完工报告 |
| `reviews/antigravity_review_of_codex.md` | Antigravity | Antigravity 对 Codex 的 Review 报告 |
| `reviews/codex_review_of_antigravity.md` | **Codex** | Codex 对 Antigravity 的 Review 报告 |

---

## 6. 互相 Review 机制
1. **互不直接覆盖对方主责文件**：Review 发现问题先写入各自的 `reviews/*.md`（分级为 `P0 阻断/报错`、`P1 准确性/体验问题`、`P2 润色建议`）。
2. **谁负责、谁修复（通宵模式特例）**：
   - Codex 完工后，如果发现 `status/ANTIGRAVITY_DONE.md` 已存在，请立即对 `ch01`~`ch06` 做 Review 并写入 `reviews/codex_review_of_antigravity.md`。
   - Antigravity 完工并检测到 `status/CODEX_DONE.md` 后，会对 `web/` 和 `ch07`~`ch11` 做全面 Review 写入 `reviews/antigravity_review_of_codex.md`；如存在 `P0` 构建或渲染阻断问题，Antigravity 会直接修复以保证明早用户拿到的是 100% 可运行、可构建的成品，并在报告中清晰记录改动。
