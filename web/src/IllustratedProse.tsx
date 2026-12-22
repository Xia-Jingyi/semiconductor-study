import type { ComponentType } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import Inline09 from './Inline09'
import Inline11 from './Inline11'
import './inline-lesson.css'

export type InlineKind = 'engineering' | 'deepDive'

type InlineProps = { id: string; kind: InlineKind }

// 与 Reading.tsx 中原有的 Prose 完全一致的渲染器，集中在此复用。
export function Prose({ text }: { text: string }) {
  return <div className="prose"><Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
    components={{ table: props => <div className="table-scroll" tabIndex={0}><table {...props} /></div> }}>{text}</Markdown></div>
}

const INLINE_COMPONENTS: Record<string, ComponentType<InlineProps>> = {
  ch09: Inline09,
  ch11: Inline11,
}

// 第 9、11 章逐节插图的落点：按节放在「引入该节核心机理的段落」之后。
// 数值是「在其后插入」的完整块序号（0 起，工程 / 深挖各自按主题取不同段落）；
// 切分只发生在空行边界，表格 / 公式 / 列表始终留在同一个块内，不会被拆开。
// 其余章节没有登记，走原样渲染分支。
const FIGURE_AFTER: Record<string, Record<InlineKind, number>> = {
  'ch09-s1': { engineering: 0, deepDive: 2 },
  'ch09-s2': { engineering: 1, deepDive: 2 },
  'ch09-s3': { engineering: 2, deepDive: 2 },
  'ch09-s4': { engineering: 1, deepDive: 0 },
  'ch09-s5': { engineering: 1, deepDive: 1 },
  'ch09-s6': { engineering: 2, deepDive: 1 },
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

export function IllustratedProse({ text, sectionId, kind }: { text: string; sectionId: string; kind: InlineKind }) {
  const Inline = INLINE_COMPONENTS[sectionId.slice(0, 4)]
  const after = FIGURE_AFTER[sectionId]?.[kind]
  const parts = splitBlocks(text)
  // 非第 9/11 章、未登记的小节或只有一段的正文：保持原渲染，不多字也不少字。
  if (!Inline || after === undefined || after < 0 || after >= parts.length - 1) {
    return <Prose text={text} />
  }
  const before = parts.slice(0, after + 1).join('\n\n')
  const rest = parts.slice(after + 1).join('\n\n')
  return <>
    <Prose text={before} />
    <Inline id={sectionId} kind={kind} />
    <Prose text={rest} />
  </>
}
