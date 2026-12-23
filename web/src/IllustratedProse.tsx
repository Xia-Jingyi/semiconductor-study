import { lazy, Suspense } from 'react'
import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react'
import Markdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import FigureZoom from './FigureZoom'
import './inline-lesson.css'

export type InlineKind = 'engineering' | 'deepDive'

type InlineProps = { id: string; kind: InlineKind }

type LiProps = ComponentPropsWithoutRef<'li'> & {
  node?: { position?: { start?: { line?: number } } }
}

// 计算第 blockIndex 个空行块在原文中的首行号（1 起），用于匹配 mdast 的 node.position.start.line。
function blockStartLine(text: string, blockIndex: number): number | undefined {
  let block = -1
  let inBlock = false
  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '') {
      inBlock = false
      continue
    }
    if (!inBlock) {
      inBlock = true
      block++
      if (block === blockIndex) return i + 1
    }
  }
  return undefined
}

// 仅在 node.position.start.line 命中目标行的 li 末尾追加插图；解构掉 node，避免传入 DOM。
// 按行号匹配而非按 ol 内的 li 序号：正文被拆成多个 ol 时也只命中唯一一处，不会重复插图。
function liWithFigure(figure: ReactNode, line: number) {
  return function LiWithFigure({ node, children, ...props }: LiProps) {
    const hit = node?.position?.start?.line === line
    return <li {...props}>{children}{hit ? figure : null}</li>
  }
}

// 与 Reading.tsx 中原有的 Prose 完全一致的渲染器，集中在此复用。
export function Prose({ text, components }: { text: string; components?: Components }) {
  // Chinese words often follow a bold closing bracket without a space.
  // Separate the Markdown delimiter from adjacent Han text for CommonMark.
  const markdown = text.replace(/\*\*([^*\n]+)\*\*/gu, (match, body: string, offset: number) => {
    const before = /\p{Script=Han}/u.test(text[offset - 1] ?? '') && /^\p{P}/u.test(body)
    const after = /\p{Script=Han}/u.test(text[offset + match.length] ?? '') && /\p{P}$/u.test(body)
    return (before ? '\u200a' : '') + match + (after ? '\u200a' : '')
  })
  return <div className="prose"><Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
    components={{ table: props => <div className="table-scroll" tabIndex={0}><table {...props} /></div>, ...components }}>{markdown}</Markdown></div>
}

// 按章动态导入插图模块，Vite 会为每章单独拆包。
const INLINE_COMPONENTS: Record<string, ComponentType<InlineProps>> = {
  ch01: lazy(() => import('./Inline01')),
  ch02: lazy(() => import('./Inline02')),
  ch03: lazy(() => import('./Inline03')),
  ch04: lazy(() => import('./Inline04')),
  ch05: lazy(() => import('./Inline05')),
  ch06: lazy(() => import('./Inline06')),
  ch07: lazy(() => import('./Inline07')),
  ch08: lazy(() => import('./Inline08')),
  ch09: lazy(() => import('./Inline09')),
  ch10: lazy(() => import('./Inline10')),
  ch11: lazy(() => import('./Inline11')),
}

// 插图异步加载期间预留与原图接近的高度，避免正文跳动。
const figureFallback = <div className="inline-lesson-figure" style={{ minHeight: 220 }} aria-hidden="true" />

// 全部 11 章逐节插图的落点：按节放在「引入该节核心机理的段落」之后。
// 数值是「在其后插入」的完整块序号（0 起，工程 / 深挖各自按主题取不同段落）；
// 切分只发生在空行边界，表格 / 公式 / 列表始终留在同一个块内，不会被拆开。
// 公式列表整体留在同一块内，落点只取块与块之间的空行，不会把公式从配套正文切断。
// 单段正文（如 ch04-s2 工程栏）落点即段尾，也在段尾正常显示插图。
const FIGURE_AFTER: Record<string, Record<InlineKind, number>> = {
  'ch01-s1': { engineering: 1, deepDive: 1 },
  'ch01-s2': { engineering: 0, deepDive: 1 },
  'ch01-s3': { engineering: 2, deepDive: 1 },
  'ch01-s4': { engineering: 0, deepDive: 0 },
  'ch01-s5': { engineering: 1, deepDive: 0 },
  'ch01-s6': { engineering: 1, deepDive: 1 },
  'ch02-s1': { engineering: 0, deepDive: 0 },
  'ch02-s2': { engineering: 0, deepDive: 1 },
  'ch02-s3': { engineering: 1, deepDive: 0 },
  'ch02-s4': { engineering: 0, deepDive: 1 },
  'ch02-s5': { engineering: 1, deepDive: 1 },
  'ch02-s6': { engineering: 0, deepDive: 1 },
  'ch02-s7': { engineering: 1, deepDive: 1 },
  'ch03-s1': { engineering: 1, deepDive: 0 },
  'ch03-s2': { engineering: 0, deepDive: 0 },
  'ch03-s3': { engineering: 0, deepDive: 1 },
  'ch03-s4': { engineering: 1, deepDive: 0 },
  'ch03-s5': { engineering: 0, deepDive: 1 },
  'ch03-s6': { engineering: 0, deepDive: 0 },
  'ch03-s7': { engineering: 1, deepDive: 0 },
  'ch04-s1': { engineering: 0, deepDive: 1 },
  'ch04-s2': { engineering: 0, deepDive: 1 },
  'ch04-s3': { engineering: 0, deepDive: 1 },
  'ch04-s4': { engineering: 1, deepDive: 1 },
  'ch04-s5': { engineering: 0, deepDive: 1 },
  'ch04-s6': { engineering: 0, deepDive: 1 },
  'ch05-s1': { engineering: 1, deepDive: 0 },
  'ch05-s2': { engineering: 1, deepDive: 0 },
  'ch05-s3': { engineering: 0, deepDive: 1 },
  'ch05-s4': { engineering: 0, deepDive: 0 },
  'ch05-s5': { engineering: 0, deepDive: 0 },
  'ch05-s6': { engineering: 0, deepDive: 1 },
  'ch05-s7': { engineering: 0, deepDive: 0 },
  'ch05-s8': { engineering: 0, deepDive: 1 },
  'ch06-s1': { engineering: 1, deepDive: 0 },
  'ch06-s2': { engineering: 0, deepDive: 0 },
  'ch06-s3': { engineering: 1, deepDive: 1 },
  'ch06-s4': { engineering: 0, deepDive: 1 },
  'ch06-s5': { engineering: 2, deepDive: 0 },
  'ch06-s6': { engineering: 1, deepDive: 1 },
  'ch06-s7': { engineering: 2, deepDive: 1 },
  'ch07-s1': { engineering: 0, deepDive: 1 },
  'ch07-s2': { engineering: 1, deepDive: 1 },
  'ch07-s3': { engineering: 0, deepDive: 0 },
  'ch07-s4': { engineering: 0, deepDive: 0 },
  'ch07-s5': { engineering: 0, deepDive: 1 },
  'ch07-s6': { engineering: 1, deepDive: 1 },
  'ch08-s1': { engineering: 0, deepDive: 0 },
  'ch08-s2': { engineering: 1, deepDive: 0 },
  'ch08-s3': { engineering: 0, deepDive: 0 },
  'ch08-s4': { engineering: 0, deepDive: 0 },
  'ch08-s5': { engineering: 0, deepDive: 1 },
  'ch08-s6': { engineering: 0, deepDive: 0 },
  'ch09-s1': { engineering: 0, deepDive: 2 },
  'ch09-s2': { engineering: 1, deepDive: 2 },
  'ch09-s3': { engineering: 2, deepDive: 2 },
  'ch09-s4': { engineering: 1, deepDive: 0 },
  'ch09-s5': { engineering: 1, deepDive: 1 },
  'ch09-s6': { engineering: 2, deepDive: 1 },
  'ch10-s1': { engineering: 1, deepDive: 1 },
  'ch10-s2': { engineering: 1, deepDive: 1 },
  'ch10-s3': { engineering: 1, deepDive: 0 },
  'ch10-s4': { engineering: 1, deepDive: 0 },
  'ch10-s5': { engineering: 1, deepDive: 1 },
  'ch10-s6': { engineering: 1, deepDive: 1 },
  'ch11-s1': { engineering: 0, deepDive: 0 },
  'ch11-s2': { engineering: 2, deepDive: 1 },
  'ch11-s3': { engineering: 1, deepDive: 1 },
  'ch11-s4': { engineering: 1, deepDive: 0 },
  'ch11-s5': { engineering: 2, deepDive: 0 },
  'ch11-s6': { engineering: 1, deepDive: 1 },
  'ch11-s7': { engineering: 1, deepDive: 1 },
}

function splitBlocks(text: string): string[] {
  return text.split(/\n\s*\n/).map(block => block.trim()).filter(Boolean)
}

export function IllustratedProse({ text, sectionId, kind, interlude }: { text: string; sectionId: string; kind: InlineKind; interlude?: ReactNode }) {
  const Inline = INLINE_COMPONENTS[sectionId.slice(0, 4)]
  const after = FIGURE_AFTER[sectionId]?.[kind]
  // 未登记章节、未登记的小节或负落点：保持原渲染，不多字也不少字。
  if (!Inline || after === undefined || after < 0) {
    return <Prose text={text} />
  }
  // 只在插图组件局部包 Suspense，正文仍同步渲染。
  const figure = <Suspense fallback={figureFallback}><FigureZoom><Inline id={sectionId} kind={kind} /></FigureZoom></Suspense>
  // ch01 / ch02 的 deepDive 正文是 loose 有序列表，且可能被打断成多个 ol；
  // 按空行块首行号匹配 li 的 node.position.start.line，仅命中唯一 li 插入插图，避免多 ol 重复。
  if (kind === 'deepDive' && (sectionId.startsWith('ch01-') || sectionId.startsWith('ch02-'))) {
    const line = blockStartLine(text, after)
    if (line === undefined) return <Prose text={text} />
    return <Prose text={text} components={{ li: liWithFigure(figure, line) }} />
  }
  const parts = splitBlocks(text)
  // 落点为最后一块（含单段正文）时也必须显示：段尾插图，rest 为空。
  if (after >= parts.length) {
    return <Prose text={text} />
  }
  const before = parts.slice(0, after + 1).join('\n\n')
  const rest = parts.slice(after + 1).join('\n\n')
  return <>
    <Prose text={before} />
    {figure}
    {interlude}
    {rest && <Prose text={rest} />}
  </>
}
