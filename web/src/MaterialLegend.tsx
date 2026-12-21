import { materials } from './materials'
import './material-legend.css'

type MaterialKey = keyof typeof materials

const defaultLabels: Record<MaterialKey, string> = {
  si: '硅',
  dielectric: '介质',
  metal: '金属',
  gate: '栅',
  doped: '掺杂区',
  plug: '接触孔',
  accent: '强调色',
  white: '浅色文字',
  dark: '深色背景',
  defect: '缺陷',
  resist: '光刻胶',
  light: '曝光光',
  water: '超纯水',
  mask: '掩模',
}

export default function MaterialLegend({
  keys,
  labels,
}: {
  keys: MaterialKey[]
  labels?: Partial<Record<MaterialKey, string>>
}) {
  if (keys.length === 0) return null
  return <div className="material-legend" role="list" aria-label="材料图例">
    {keys.map(key => (
      <span role="listitem" key={key}>
        <i style={{ background: materials[key] }} aria-hidden="true" />
        {labels?.[key] ?? defaultLabels[key]}
      </span>
    ))}
  </div>
}
