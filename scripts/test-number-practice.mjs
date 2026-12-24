import assert from 'node:assert/strict'
import { checkNumber, drills } from '../web/src/number-practice.ts'
const values = [64,1.8,1,81.87,52.95,60,24,10,240,2,100.4]
assert.equal(Object.keys(drills).length,values.length)
values.forEach((v,i)=>{
  const [,prompt,unit,target,hint,solution] = drills['ch'+String(i+1).padStart(2,'0')]
  assert.ok(prompt && unit && hint && solution)
  assert.equal(checkNumber(String(v),target),'correct')
  assert.equal(checkNumber(String(v*1.02),target),'retry')
})
for(const s of ['', '   ', 'NaN', '∞','12nm','1.2.3']) assert.equal(checkNumber(s,1),'invalid')
assert.equal(checkNumber('１，８',1.8),'correct')
assert.equal(checkNumber('99',100),'correct')
assert.equal(checkNumber('101',100),'correct')
assert.equal(Math.round(300*8.617e-5*1e4),259)
assert.equal((1.85e11*Math.exp(-2.5/(8.63e-5*973))).toFixed(5),'0.02173')
assert.equal((300*(.01*.2*2.5e18+1e16)/5e22*1e4).toFixed(1),'0.9')
console.log('11 end-of-chapter calculations, input and rounding checks passed')
