import { useMemo } from "react"
import type { Question } from './course'

export function QuizCard({ q, selected, onAnswer }: { q: Question; selected?: number; onAnswer: (option: number) => void }) {
  const order = useMemo(() => {
    const indices = q.options.map((_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indices[i], indices[j]] = [indices[j], indices[i]]
    }
    return indices
  }, [q])
  return <fieldset disabled={selected !== undefined} className="quiz-card">
    <legend>{q.question}</legend>
    <div className="options">{order.map((i, position) => <button key={i} type="button" aria-pressed={selected === i}
      className={selected === i ? i === q.answerIndex ? 'correct' : 'incorrect' : ''}
      onClick={() => onAnswer(i)}><span>{String.fromCharCode(65 + position)}</span>{q.options[i]}</button>)}</div>
    {selected !== undefined && <div className="feedback" role="status"><strong>{selected === q.answerIndex ? '回答正确' : '答错了'} · 正确选项 {String.fromCharCode(65 + order.indexOf(q.answerIndex))}</strong><p>{q.explanation}</p></div>}
  </fieldset>
}

