import './visual-evidence.css'

const labels = {photo: '实拍参考', schematic: '教学示意', model: '模型推算'}

export default function VisualEvidence({kind}: {kind: keyof typeof labels}) {
  return <span className="visual-evidence" data-kind={kind}>{labels[kind]}</span>
}
