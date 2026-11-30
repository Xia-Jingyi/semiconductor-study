import type { Question } from './course'

export function QuizCard({ q, selected, onAnswer }: { q: Question; selected?: number; onAnswer: (option: number) => void }) {
  return <fieldset className="quiz-card">
    <legend>{q.question}</legend>
    <div className="options">{q.options.map((option, i) => <button key={i} type="button" aria-pressed={selected === i}
      className={selected === i ? i === q.answerIndex ? 'correct' : 'incorrect' : ''}
      onClick={() => onAnswer(i)}><span>{String.fromCharCode(65 + i)}</span>{option}</button>)}</div>
    {selected !== undefined && <div className="feedback" role="status"><strong>{selected === q.answerIndex ? '回答正确' : '答错了'} · 正确选项 {String.fromCharCode(65 + q.answerIndex)}</strong><p>{q.explanation}</p></div>}
  </fieldset>
}

