// Two lots of four wafers. A and B also get four wafers each.
// No within-cell noise, so an unbalanced allocation isolates composition bias.
export function splitLot(l1B: number) {
  const lots = [100, 120].map((base, i) => {
    const countB = i === 0 ? l1B : 4 - l1B
    return Array.from({ length: 4 }, (_, j) => {
      const condition = j < countB ? 'B' : 'A'
      return { condition, value: base - (condition === 'B' ? 6 : 0) }
    })
  })
  const mean = (condition: string) => lots.flat().reduce((sum, w) =>
    sum + (w.condition === condition ? w.value : 0), 0) / 4
  const meanA = mean('A')
  const meanB = mean('B')
  const within = lots.map(lot => {
    const a = lot.find(w => w.condition === 'A')
    const b = lot.find(w => w.condition === 'B')
    return a && b ? b.value - a.value : null
  })
  return { lots, meanA, meanB, pooled: meanB - meanA, within }
}

// Difference of differences in original response units, without factor coding.
export function interaction(experimentB: number) {
  const base = [120, 90]
  const experiment = [85, experimentB]
  const d0 = base[1] - base[0]
  const d1 = experiment[1] - experiment[0]
  return { base, experiment, d0, d1, contrast: d1 - d0, average: (d1 + d0) / 2 }
}
