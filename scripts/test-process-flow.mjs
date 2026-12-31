import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { flows, simulate } from '../web/src/process-flow.ts'
import { incidents, chains } from '../web/src/engineering.ts'

assert.deepEqual(flows.map(f => f.id), ['beol-damascene','feol-junction'])
for (const flow of flows) {
  assert.equal(flow.stages.length, 4)
  assert.equal(flow.presets.length, 2)
  for (const [,section] of flow.stages) {
    const chapter = JSON.parse(readFileSync(new URL('../content/' + section.split('-')[0] + '.json', import.meta.url)))
    assert(chapter.sections.some(s => s.id === section), section)
  }
  const {pathname, searchParams} = new URL(flow.caseLink.slice(1), 'https://example.org')
  assert.equal(pathname, '/bcd')
  const chain = chains.find(c => c.id === searchParams.get('chain'))
  assert(chain?.stages.some(s => s.caseId === searchParams.get('case')))
  assert(incidents.some(c => c.id === searchParams.get('case')))
  const corners = Array.from({length:16}, (_,mask) => flow.stages.map(([, , , ,min,max],i) => mask & (1<<i) ? max : min))
  for (const values of [flow.por, ...flow.presets.map(p => p[1]), ...corners]) {
    const {profile, metrics, driver} = simulate(flow, values)
    for (const [key,v] of Object.entries(profile)) {
      if (key === 'kind' || key === 'readings') continue
      assert(Number.isFinite(v) && (key === 'voidRate' ? v >= 0 && v < 1 : v > 0), key)
    }
    assert.equal(metrics.length, 4)
    assert(metrics.every(m => Number.isFinite(m.value) && m.value > 0 && Number.isFinite(m.delta)))
    if (values === flow.por) {
      assert(metrics.every(m => m.pass && m.delta === 0))
      assert.equal(driver, -1)
    } else if (!corners.includes(values)) {
      assert(metrics.some(m => !m.pass))
      assert.equal(driver, flow === flows[0] && flow.presets[1][1] === values ? 3 : 2)
    }
  }
  // Sweep each dial at POR and at every extreme combination of the other three.
  for (const base of [flow.por, ...corners]) {
    flow.stages.forEach(([, , , ,min,max,step],i) => {
      const values = [...base]
      let prev
      for (let n = 0; n <= Math.round((max-min)/step); n++) {
        values[i] = min + n*step
        const p = flow.calculate(values)
        if (prev && p.kind === 'cu') {
          if (i === 1 || i === 3) assert(p.area < prev.area && p.readings[1] > prev.readings[1])
          if (i === 3) assert(p.height < prev.height)
          if (i === 2 && prev.voidRate > 0) assert(p.voidRate < prev.voidRate && p.readings[3] > prev.readings[3])
        } else if (prev) {
          if (i === 1) assert(p.initial > prev.initial && p.depth > prev.depth)
          if (i === 2) assert(p.depth > prev.depth && p.activation > prev.activation && p.readings[1] < prev.readings[1])
          if (i === 3) assert(p.readings[2] < prev.readings[2])
        }
        prev = p
      }
    })
  }
}
const [beol] = flows
const starved = beol.calculate([180,8,.7,14])
assert(starved.voidRate > 0 && starved.readings[3] < beol.calculate(beol.por).readings[3])
console.log('Process flow passed: 32 corners, 2 POR, 4 excursions, monotonic sweeps and links')
