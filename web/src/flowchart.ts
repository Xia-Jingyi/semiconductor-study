// The course uses a small, quoted flowchart dialect. Reject unsupported lines
// instead of silently dropping part of a lesson.
type Vertex = { id: string; label: string; decision: boolean; group?: string }
type Edge = { from: string; to: string; label: string; dashed: boolean }
type Graph = { horizontal: boolean; nodes: Vertex[]; groups: Vertex[]; edges: Edge[] }

export function parseFlowchart(code: string): Graph {
  const [header, ...lines] = code.trim().split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  if (!/^flowchart (TD|TB|LR)$/.test(header)) throw Error(header)
  const nodes = new Map<string, Vertex>()
  const groups: Vertex[] = []
  const edges: Edge[] = []
  let group: string | undefined
  function vertex(token: string, subgraph = false) {
    const match = /^(\w+)(?:\["([^"]+)"\]|\{"([^"]+)"\})?$/.exec(token)
    if (!match) throw Error(token)
    const [, id, box, diamond] = match
    if (box || diamond) {
      const v = { id, label: box ?? diamond, decision: !!diamond, group }
      if (subgraph) groups.push(v)
      else nodes.set(id, v)
    } else if (!nodes.has(id) && !groups.some(g => g.id === id)) throw Error(token)
    return id
  }
  for (const line of lines) {
    if (line.startsWith('subgraph ')) {
      group = vertex(line.slice(9), true)
      continue
    }
    if (line === 'end') { group = undefined; continue }
    const edge = /^(.*?)\s+(?:(-->|-\.->)(?:\|"([^"]+)"\|)?|-- "([^"]+)" -->|-\. "([^"]+)" \.->)\s+(.+)$/.exec(line)
    if (!edge) { vertex(line); continue }
    const [, source, arrow, pipe, solid, dotted, target] = edge
    const sources = source.split(' & ').map(s => vertex(s))
    const to = vertex(target)
    for (const from of sources) edges.push({ from, to, label: pipe ?? solid ?? dotted ?? '', dashed: arrow === '-.->' || !!dotted })
  }
  if (group || !nodes.size) throw Error('Incomplete flowchart')
  return { horizontal: header.endsWith('LR'), nodes: [...nodes.values()], groups, edges }
}

const escapeText = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const max = (values: number[]) => Math.max(0, ...values)

// Conservative advances for 14px CJK and Latin glyphs. Keep short words intact.
function wrap(label: string, limit: number) {
  const lines: string[] = []
  let line = '', width = 0
  for (const word of label.match(/[a-zA-Z0-9.]+|./gu) ?? []) {
    const size = (c: string) => /[a-z0-9. +()/-]/.test(c) ? (c === 'm' ? 15 : 10) : 15
    const length = sum([...word].map(size))
    if (width && width + length > limit) { lines.push(line); line = ''; width = 0 }
    for (const char of word) {
      if (width + size(char) > limit) { lines.push(line); line = ''; width = 0 }
      line += char
      width += size(char)
    }
  }
  if (line) lines.push(line)
  return lines
}

type Box = { width: number; height: number; svg: string }
const place = (box: Box, x: number, y: number) => '<g transform="translate(' + x + ' ' + y + ')">' + box.svg + '</g>'
function rect(width: number, height: number) {
  return '<rect width="' + width + '" height="' + height + '" rx="8"/>'
}
function text(lines: string[], width: number, height: number) {
  return lines.map((line, i) => '<text x="' + width/2 + '" y="' + (height/2 + (i-(lines.length-1)/2)*20) + '">' + escapeText(line) + '</text>').join('')
}
function boxFor(label: string, width: number, kind: 'node' | 'decision' | 'label') {
  const decision = kind === 'decision'
  const lines = wrap(label, decision ? width/2 - 8 : width - 16)
  const height = (lines.length * 20 + (kind === 'label' ? 6 : 16)) * (decision ? 2 : 1)
  const outline = decision ? '<polygon points="' + [width/2,0,width,height/2,width/2,height,0,height/2].join(' ') + '"/>' : rect(width,height)
  return { width, height, svg: '<g class="flow-' + kind + '">' + outline + text(lines,width,height) + '</g>' }
}

// Keep the first path through a loop and route its return along the outside.
function layers(nodes: Vertex[], edges: Edge[]) {
  const parents = new Map(nodes.map(n => [n.id, [] as string[]]))
  const depth = new Map<string, number>()
  function reaches(id: string, target: string): boolean {
    return id === target || parents.get(id)!.some(p => reaches(p, target))
  }
  for (const e of edges) {
    // A dashed cross-link between two branches must not push one below the other.
    if (e.dashed && edges.some(other => other.to === e.to && !other.dashed)) continue
    if (!reaches(e.from, e.to)) parents.get(e.to)!.push(e.from)
  }
  function rank(id: string): number {
    if (!depth.has(id)) depth.set(id, max(parents.get(id)!.map(p => rank(p) + 1)))
    return depth.get(id)!
  }
  const rows: Vertex[][] = []
  for (const node of nodes) (rows[rank(node.id)] ??= []).push(node)
  for (const [i, row] of rows.entries()) {
    if (!i) continue
    const position = (v: Vertex) => {
      const indices = parents.get(v.id)!.map(id => rows[i-1].findIndex(n => n.id === id)).filter(x => x >= 0)
      return sum(indices) / Math.max(1, indices.length)
    }
    row.sort((a,b) => position(a) - position(b))
  }
  return { rows, rank }
}

// u runs across a layer, v follows the arrows. Swap axes for LR diagrams.
function layout(nodes: Vertex[], edges: Edge[], lr: boolean, available: number, children?: Map<string, Box>): Box {
  const { rows, rank } = layers(nodes, edges)
  const across = max(rows.map(row => row.length))
  const width = lr ? 132 : Math.max(134, Math.min(238, Math.floor((available-24)/across)-16))
  const boxes = new Map(nodes.map(n => [n.id, children?.get(n.id) ?? boxFor(n.label, width, n.decision ? 'decision' : 'node')]))
  const span = (b: Box) => lr ? b.height : b.width
  const length = (b: Box) => lr ? b.width : b.height
  const at = (b: Box, u: number, v: number) => lr ? place(b,v,u) : place(b,u,v)
  const point = (u: number,v: number) => lr ? [v,u] : [u,v]
  const breadth = (row: Vertex[]) => sum(row.map(n => span(boxes.get(n.id)!) + 16))
  const total = max(rows.map(breadth))
  const labels = edges.map(e => e.label ? boxFor(e.label, Math.min(width,160), 'label') : null)
  const side = (e: Edge) => rank(e.to) !== rank(e.from) + 1
  const positions = new Map<string, { u: number; start: number; end: number; top: number; bottom: number }>()
  let cursor = 20, body = '', paths = '', captions = ''
  for (const [i, row] of rows.entries()) {
    const gap = max(edges.map((e,k) => rank(e.to) === i && !side(e) && labels[k] ? length(labels[k]!) : 0))
    if (i) cursor += 44 + gap
    const size = max(row.map(n => length(boxes.get(n.id)!)))
    let offset = (total - breadth(row))/2 + 8
    for (const n of row) {
      const box = boxes.get(n.id)!
      const start = cursor + (size - length(box))/2
      positions.set(n.id, { u: offset + span(box)/2, start, end: start + length(box), top: cursor, bottom: cursor + size })
      body += at(box, offset, start)
      offset += span(box) + 16
    }
    cursor += size
  }
  let extent = total + 8
  for (const [i,e] of edges.entries()) {
    const a = positions.get(e.from)!, b = positions.get(e.to)!
    const label = labels[i]
    const points = [point(a.u,a.end)]
    if (side(e)) {
      const lane = extent + (label ? span(label)/2 : 8)
      points.push(point(a.u,a.bottom+12), point(lane,a.bottom+12), point(lane,b.top-14), point(b.u,b.top-14))
      if (label) captions += at(label,lane-span(label)/2,(a.bottom+b.top-length(label))/2)
      extent = lane + (label ? span(label)/2 : 8) + 6
    } else {
      // Distinct fan-in targets need separate rails, e.g. the etch overview.
      const bend = a.bottom + (edges.some(other => other !== e && other.to === e.to) ? 23 : 14)
      points.push(point(a.u,bend), point(b.u,bend))
      if (label) captions += at(label,b.u-span(label)/2,b.top-length(label)-14)
    }
    points.push(point(b.u,b.start-8))
    const arrow = [point(b.u-4,b.start-9),point(b.u+4,b.start-9),point(b.u,b.start-1)]
    paths += '<polyline points="' + points.join(' ') + '"' + (e.dashed ? ' stroke-dasharray="5 4"' : '') + '/><polygon class="flow-tip" points="' + arrow.join(' ') + '"/>'
  }
  const [w,h] = point(extent,cursor+20)
  return { width:w, height:h, svg: paths + body + captions }
}

function draw(graph: Graph, lr: boolean, available: number) {
  const { nodes, edges, groups } = graph
  if (!groups.length) return layout(nodes,edges,lr,available)
  const children = new Map<string,Box>()
  const links: Edge[] = []
  const groupOf = (id: string) => nodes.find(n => n.id === id)?.group ?? id
  for (const e of edges) {
    const from = groupOf(e.from), to = groupOf(e.to)
    if (from !== to) links.push({ ...e, from, to })
  }
  for (const g of groups) {
    const members = nodes.filter(n => n.group === g.id)
    const inner = edges.filter(e => groupOf(e.from) === g.id && groupOf(e.to) === g.id)
    const chart = layout(members, inner, lr, available - 48)
    const title = wrap(g.label, chart.width - 12)
    const top = title.length*20 + 10
    const height = top + chart.height
    children.set(g.id, { width: chart.width, height, svg: '<g class="flow-group">' + rect(chart.width,height) + text(title,chart.width,top) + place(chart,0,top) + '</g>' })
  }
  // Independent comparisons can stack on narrow screens without adding a link.
  const stack = !links.length && sum([...children.values()].map(c => c.width + 16)) > available
  return layout(groups,links,stack || lr,available,children)
}

export function renderFlowchart(code: string, available = Infinity) {
  const graph = parseFlowchart(code)
  let box = draw(graph,graph.horizontal,available)
  if (graph.horizontal && box.width > available * 1.2) box = draw(graph,false,available)
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + box.width + '" height="' + box.height + '" viewBox="0 0 ' + box.width + ' ' + box.height + '">' + box.svg + '</svg>'
}
