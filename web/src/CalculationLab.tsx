import { useState } from 'react'
import { labs } from './calculations'
import './calculation.css'

export default function CalculationLab({ sectionId }: { sectionId: string }) {
  const lab = labs[sectionId]
  const [value, setValue] = useState(lab?.start)
  if (!lab) return null
  return <section className="calc-lab" aria-label={lab.title}>
    <h3>{lab.title}</h3>
    <p>{lab.question}</p>
    <label>{lab.control}　{value}{lab.unit}
      <input type="range" min={lab.min} max={lab.max} step={lab.step} value={value}
        aria-valuetext={value + lab.unit} onChange={event => setValue(event.target.valueAsNumber)} />
    </label>
    <div className="calc-values">
      {Object.entries(lab.evaluate(value)).map(([label, result]) =>
        <output key={label}><small>{label}</small><strong>{result}</strong></output>)}
    </div>
    <button className="quiet" onClick={() => setValue(lab.start)}>恢复算例</button>
    <p className="muted">{lab.note}</p>
  </section>
}
