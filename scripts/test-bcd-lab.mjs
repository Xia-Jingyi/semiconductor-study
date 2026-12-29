import assert from 'node:assert/strict'
import { splitLot, interaction } from '../web/src/bcd-lab.ts'
import { modules } from '../web/src/bcd-course.ts'

assert.ok(modules.some(m => m.id === 'blocks'))
for (let i = 0; i <= 4; i++) {
  const { lots, pooled, within } = splitLot(i)
  const bCounts = lots.map(lot => lot.filter(w => w.condition === 'B').length)
  assert.deepEqual(bCounts, [i, 4 - i])
  assert.deepEqual(lots.map(lot => lot.length), [4, 4])
  assert.equal(pooled, [14, 4, -6, -16, -26][i])
  assert.deepEqual(within, i === 0 || i === 4 ? [null, null] : [-6, -6])
  assert.equal(pooled === within[0], i === 2)
}
const { base, experiment, average, contrast } = interaction(115)
const rows = modules.find(m => m.id === 'interaction').rows
assert.deepEqual(rows.map(row => row.slice(1).map(Number)), [base, experiment])
assert.equal(average, 0)
assert.equal(contrast, 60)
for (let value = 45; value <= 120; value += 5) {
  const result = interaction(value)
  assert.equal(result.contrast === 0, value === 55)
  assert.equal(result.average, (90 + value - 120 - 85) / 2)
  assert.equal(result.d1, value - 85)
  assert.equal(value - result.contrast, 55)
}
console.log('BCD split lot allocations, missing controls, interaction curves and source values passed')
