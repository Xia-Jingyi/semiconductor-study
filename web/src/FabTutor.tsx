import { useRef, useState } from 'react'
import { buildFabPrompt } from './fab-tutor'
import type { FabStep } from './fab-steps'
import './fab-tutor.css'

export default function FabTutor({
  selected,
  shown,
  answer,
  onAnswer,
  onStudy,
}: {
  selected: FabStep
  shown: FabStep
  answer: string
  onAnswer: (s: string) => void
  onStudy?: (prompt: string) => void
}) {
  const [copyStatus, setCopyStatus] = useState('')
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const promptRef = useRef<HTMLPreElement>(null)
  const trimmed = answer.trim()
  const hasAnswer = trimmed.length > 0
  const prompt = buildFabPrompt(selected, shown, trimmed)

  function selectPrompt() {
    if (detailsRef.current) detailsRef.current.open = true
    const node = promptRef.current
    if (!node) return
    const range = document.createRange()
    range.selectNodeContents(node)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  }

  async function copyPrompt() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(prompt)
      setCopyStatus('已复制，可粘贴到 AI 对话中。')
    } catch {
      selectPrompt()
      setCopyStatus('自动复制失败。请长按下方提示文本复制，或用键盘复制选中内容。')
    }
  }

  return (
    <div className="ftutor" aria-label="故障思考题导师辅导">
      <div className="ftutor-head">
        <strong>导师辅导</strong>
        <span>{hasAnswer ? '已作答 · 可请导师点评' : '未作答 · 可请导师提问'}</span>
      </div>

      <label className="ftutor-field">
        <span>我的作答（选填）</span>
        <textarea
          value={answer}
          onChange={e => { setCopyStatus(''); onAnswer(e.target.value) }}
          rows={3}
          maxLength={1000}
          placeholder="写下排查顺序和判断依据，再请导师点评…"
        />
      </label>

      <div className="ftutor-actions">
        <button type="button" className="ftutor-btn" disabled={!answer} onClick={() => { setCopyStatus(''); onAnswer('') }}>清空作答</button>
        <button type="button" className="ftutor-btn" onClick={() => void copyPrompt()}>复制提示</button>
        {onStudy && (
          <button type="button" className="ftutor-btn ftutor-btn-primary" onClick={() => onStudy(prompt)}>
            {hasAnswer ? '打开 AI 导师草稿 · 请点评' : '打开 AI 导师草稿 · 请提问'}
          </button>
        )}
      </div>

      <p className="ftutor-note">
        {onStudy
          ? '仅打开可编辑草稿；发送前可修改内容，AI 不会自动提问或点评。'
          : '静态版可将提示复制到 AI 对话中，作答不会自动发送。'}
      </p>
      {copyStatus && <p className="ftutor-status" role="status">{copyStatus}</p>}

      <details className="ftutor-prompt" ref={detailsRef}>
        <summary>展开查看完整提示</summary>
        <pre className="ftutor-prompt-text" ref={promptRef}>{prompt}</pre>
      </details>
    </div>
  )
}
