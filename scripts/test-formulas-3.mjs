import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const load = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const implant = JSON.parse(load('content/ch08.json'))
const etch = JSON.parse(load('content/ch09.json'))
const implantFigures = load('web/src/Inline08.tsx')
const etchFigures = load('web/src/Inline09.tsx')
const { exp, sqrt, PI, log } = Math
const near = (x, target, tol) => assert.ok(Math.abs(x-target) < tol, x+' != '+target)
const ref = (chapter, index) => chapter.sections[index-1].deepDive.content

// Implant masking, p.367. Independently integrate the Gaussian tail.
const peak = 2e15 / (sqrt(2*PI) * 15.2e-7)
const limit = 36.2 + 15.2 * sqrt(2 * log(peak / 1e16))
assert.ok(ref(implant,3).includes(limit.toFixed(2)))
let tail = 0
for (let u = (107-56.1)/22 + 0.00005; u < 10; u += 0.0001)
  tail += exp(-u*u/2) * 0.0001 / sqrt(2*PI)
near(2e15 * tail, 2.06877e13, 1e8)
assert.ok(ref(implant,3).includes('2.1\\times 10^{13}'))
near(0.025 * 1e5, 2500, 1e-9)
near(30e3/(2*15),1000,1e-9)
near(5e23/(1200*1e3/1e-4),4.2e13,4e11)

const e = Number(implantFigures.match(/const crossover = ([\d.]+)/)[1])
const sn = 0.5*log(1+1.1383*e)/(e+0.01321*e**0.21226+0.19593*sqrt(e))
near(sn,0.16*sqrt(e),1e-5)

// p.393–396. Recompute from parameters, using temperature in kelvin.
const kT = c => 8.617333262e-5*(c+273.15)
const volume = 4*PI*(2.7e-8)**3
const superSat = c => exp((2.96-1.77)/kT(c))/(volume*3.3e23)
const lifetime = c => volume*127e-7*5e13*exp((1.77+1.8)/kT(c))/51
for (const c of [750,1000,1200])
  assert.ok(ref(implant,6).includes(superSat(c).toFixed(0)))
assert.ok(ref(implant,6).includes(lifetime(800).toFixed(0)))
assert.ok(ref(implant,6).includes((lifetime(1200)*1000).toFixed(2)))

// Etch and CMP, pp.414–415, 444–446 and 450–455.
assert.equal(4.5/0.18,25)
const ratio = [2800,1400,47].map(v=>Math.round(v/47)).join(':')
assert.ok(ref(etch,1).includes(ratio) && etch.quiz[1].explanation.includes(ratio))
near(Math.acos(1/sqrt(3))*180/PI,54.7,0.05)
const lateral = 0.01*0.2*2.5e18/5e22
const vertical = lateral + 1e16/5e22
near(lateral*300*1e7,300,1e-6)
near(vertical*300*1e7,900,1e-6)
const rate = x => 1-1/(1+x+0.1)
assert.ok(etchFigures.includes((rate(10)/rate(0)).toFixed(2)))
near(1-exp(-1),0.63,0.005)
near(1-25/500,0.95,1e-8)
console.log('implantation, TED, wet and dry etch, ALE and CMP examples passed')
