import { Children, cloneElement, isValidElement } from 'react'
import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react'
import Markdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import Inline02 from './Inline02'
import Inline03 from './Inline03'
import Inline04 from './Inline04'
import Inline06 from './Inline06'
import Inline07 from './Inline07'
import Inline08 from './Inline08'
import Inline09 from './Inline09'
import Inline10 from './Inline10'
import Inline11 from './Inline11'
import './inline-lesson.css'

export type InlineKind = 'engineering' | 'deepDive'

type InlineProps = { id: string; kind: InlineKind }

type OlProps = ComponentPropsWithoutRef<'ol'> & { node?: unknown }

// 在有序列表指定序号（0 起）的 li 末尾追加插图，仅计 li 子节点，保持单个 ol、li 序号、p 与公式不变。
function olWithFigure(figure: ReactNode, after: number) {
  return function OlWithFigure({ children, node, ...props }: OlProps) {
    void node
    let liIndex = 0
    const items = Children.map(children, child => {
      if (!isValidElement<{ children?: ReactNode }>(child) || child.type !== 'li') return child
      const index = liIndex++
      if (index !== after) return child
      return cloneElement(child, {}, <>{child.props.children}{figure}</>)
    })
    return <ol {...props}>{items}</ol>
  }
}

// 与 Reading.tsx 中原有的 Prose 完全一致的渲染器，集中在此复用。
export function Prose({ text, components }: { text: string; components?: Components }) {
  return <div className="prose"><Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
    components={{ table: props => <div className="table-scroll" tabIndex={0}><table {...props} /></div>, ...components }}>{text}</Markdown></div>
}

const INLINE_COMPONENTS: Record<string, ComponentType<InlineProps>> = {
  ch02: Inline02,
  ch03: Inline03,
  ch04: Inline04,
  ch06: Inline06,
  ch07: Inline07,
  ch08: Inline08,
  ch09: Inline09,
  ch10: Inline10,
  ch11: Inline11,
}

// 第 2、3、4、6、7、8、9、10、11 章逐节插图的落点：按节放在「引入该节核心机理的段落」之后。
// 数值是「在其后插入」的完整块序号（0 起，工程 / 深挖各自按主题取不同段落）；
// 切分只发生在空行边界，表格 / 公式 / 列表始终留在同一个块内，不会被拆开。
// 公式列表整体留在同一块内，落点只取块与块之间的空行，不会把公式从配套正文切断。
// 单段正文（如 ch04-s2 工程栏）落点即段尾，也在段尾正常显示插图。
// 其余章节没有登记，走原样渲染分支。
const FIGURE_AFTER: Record<string, Record<InlineKind, number>> = {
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
  'ch07-s6': { engineering: 0, deepDive: 1 },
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

export function IllustratedProse({ text, sectionId, kind }: { text: string; sectionId: string; kind: InlineKind }) {
  const Inline = INLINE_COMPONENTS[sectionId.slice(0, 4)]
  const after = FIGURE_AFTER[sectionId]?.[kind]
  // 未登记章节、未登记的小节或负落点：保持原渲染，不多字也不少字。
  if (!Inline || after === undefined || after < 0) {
    return <Prose text={text} />
  }
  // ch02 的 deepDive 全篇是一个 loose 有序列表，切分会使 ol 变两个且改变 p 结构；
  // 改为在完整渲染的 ol 中按 li 序号插入插图。
  if (sectionId.startsWith('ch02-') && kind === 'deepDive') {
    return <Prose text={text} components={{ ol: olWithFigure(<Inline id={sectionId} kind={kind} />, after) }} />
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
    <Inline id={sectionId} kind={kind} />
    {rest && <Prose text={rest} />}
  </>
}
