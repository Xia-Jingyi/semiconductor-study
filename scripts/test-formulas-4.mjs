import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { equations, findEquations, checks } from '../web/src/equations.ts'
const chapters = Array.from({length:11}, (_,i)=>JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const sections = new Map(chapters.flatMap(c=>c.sections.map(s=>[s.id,s.deepDive.content])))
const ids = new Set(equations.map(r=>r[0]))
assert.equal(ids.size,395)
assert.equal(equations.length,395)
for (const id of Object.keys(checks)) assert.ok(ids.has(id),id)
for (const [id,page,name,section] of equations) {
  assert.ok(name && Number.isInteger(page))
  if (section) {
    assert.ok(sections.has(section),id)
    const [a,b] = chapters[Number(section.slice(2,4))-1].bookPages.match(/[0-9]+/g).map(Number)
    assert.ok(page>=a && page<=b,id)
  } else assert.ok(id.startsWith('A1.') && page>=582 && page<=597)
  assert.deepEqual(findEquations('式 '+id,''),[[id,page,name,section]])
}
assert.equal(findEquations('','A1').length,26)
assert.equal(findEquations('（１１．２６）','9')[0][1],458)
assert.equal(findEquations('PDF 560','ch11-s5').length,2)
assert.equal(findEquations('8.41','').length,0)
assert.equal(findEquations('式 11.23','10').length,0)
const near=(x,y,tol)=>assert.ok(Math.abs(x-y)<tol, x+' vs '+y)
near(10/11*1e19/5e22/760*6e5,.14354,.00001)
near((.566-.543)/.543,.042,.0005)
near(2.2*3e-6*3.9*8.86e-14*(1e9+1e10)*1e9,25.1,.05)
for (const [v,nm] of [[.2,2.27],[.6,3.94]]) {
  near(Math.sqrt(2*11.7*8.854e-14*v/(1.602e-19*5e19))*1e7,nm,.005)
  assert.ok(sections.get('ch11-s2').includes(nm+' nm'))
}
near(1-2.51/3.27,.23,.003)
near((10-4)*(10-2)/100,.48,1e-12)
const rate=j=>j/1000*63.55/(2*96500*8.96)*6e5
assert.ok(sections.get('ch11-s5').includes(rate(3).toFixed(3)+'–'+rate(15).toFixed(3)))
near(1e-3/(100e-7)**2,1e7,.01)
near(1e6/35**2,816,.5)
near(.30**.25,.74,.001)
near(Math.sqrt(1.52e33*1273**3*Math.exp(-1.21/(8.62e-5*1273))),7.14e18,5e15)
console.log('395 printed equation labels and chapters 10–11 calculations passed')
