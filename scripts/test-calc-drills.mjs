import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { drills, drillGroups } from '../web/src/drill-catalog.ts'
import { generateDrill, gradeDrill } from '../web/src/calc-drills.ts'
import { experiments } from '../web/src/process-studio.ts'

const sections = new Set(Array.from({length:11}, (_, i) => {
  const file = '../content/ch' + String(i+1).padStart(2,'0') + '.json'
  return JSON.parse(readFileSync(new URL(file, import.meta.url))).sections.map(s => s.id)
}).flat())
// Independent checks in base units, using only the values displayed to the learner.
const checks = {
  'rayleigh-cd': (lambda,na,k) => lambda*k/na,
  'rayleigh-dof': (lambda,na,k) => lambda*k/na/na,
  'deal-grove': (b,v,t) => 2000*b*t / (Math.hypot(b/v,2*Math.sqrt(b*t)) + b/v),
  'arrhenius-diff': (a,b,e) => Math.exp(-e/8.617333262e-5/(b+273.15))/Math.exp(-e/8.617333262e-5/(a+273.15)),
  'diffusion-length': (d,t) => 2e7*Math.sqrt(d*1e-14*t*60),
  'implant-peak': (q,s) => q*1e13/(2.50662827463*s*1e-7)/1e18,
  'sheet-res': (rho,t) => rho*1e-8/(t*1e-9)*1000,
  'line-res-area': (r,w,h,x,y) => r*(w/x)*(h/y),
  'via-chain-rc': (total,line,n) => (total*1000-line*1000)/n,
  'black-mttf': (a,b,e,_,j1,j2,n) => Math.exp(n*Math.log(j1/j2) + e/8.617333262e-5*(a-b)/((a+273.15)*(b+273.15))),
  'rc-delay': (r,c,l) => (r*l)*(c*1e-15*l)*1e12,
  'spc-cpk': (u,l,m,s) => (u-l)/(6*s)*(1-Math.abs((2*m-l-u)/(u-l))),
}
assert.equal(drills.length,12)
assert.equal(generateDrill('spc-cpk',42).sectionId,'ch04-s6')
const extreme = gradeDrill('1e308',generateDrill('spc-cpk',42))
assert(!extreme.valid && extreme.relErrorPct === null)
assert.deepEqual(new Set(drills.map(d=>d.id)),new Set(Object.keys(checks)))
assert.equal(new Set(drills.map(d=>d.group)).size,4)
// Seed 42: B=.014, B/A=.041, t=2.7; 924→965 °C at 3.9 eV;
// 124→143 °C, .87 eV, J ratio 1/1.7, n=1.1; Cpk = 8/(3×1.9).
for (const [id, reference] of Object.entries({
  'deal-grove':88.01395, 'arrhenius-diff':3.49682, 'black-mttf':0.174763, 'spc-cpk':1.40351,
})) assert(Math.abs(generateDrill(id,42).answer/reference - 1) < 0.001,id)
for (const {id, group, sectionId, studioLab} of drills) {
  assert(drillGroups.includes(group) && sections.has(sectionId) && experiments.some(e=>e.id===studioLab),id)
  const unique = new Set()
  let maxError = 0
  for (let seed=0; seed<50; seed++) {
    const item = generateDrill(id, seed)
    const {answer:a,tolerance:t,stepHint,givens,decimals} = item
    assert.deepEqual(item,generateDrill(id,seed))
    assert.notDeepEqual(givens,generateDrill(id,seed+1).givens)
    assert([a,t].every(v=>Number.isFinite(v)&&v>0))
    assert.doesNotMatch(JSON.stringify(item),/NaN|Infinity|null/)
    const expected = checks[id](...givens.map(g=>g[1]))
    maxError = Math.max(maxError, Math.abs(a/expected-1))
    assert(maxError<0.001,id)
    for (const v of [a,a-t/2,a+t/2,a.toFixed(decimals)]) assert(gradeDrill(String(v),item).ok)
    for (const v of [a-2*t,a+2*t,a*10,a/10]) assert(!gradeDrill(String(v),item).ok)
    for (const v of ['', ' ', 'abc', 'NaN', 'Infinity', '1e500', '3nm', '0x12','1,2']) {
      assert.deepEqual(gradeDrill(v,item),{valid:false,ok:false,value:null,relErrorPct:null})
    }
    assert(!stepHint.includes(String(a)) && !stepHint.includes(a.toFixed(decimals)),id+' '+seed+' '+a+' '+stepHint)
    unique.add(a.toFixed(decimals))
  }
  assert(unique.size>=10)
  console.log(id,unique.size,'unique, max relative error',maxError)
}
const boundary = {answer:10,tolerance:1}
assert(gradeDrill('9',boundary).ok && gradeDrill('11',boundary).ok)
console.log('600 drill instances passed')
