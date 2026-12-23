import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const chapters = [1,2,3,4].map(i => JSON.parse(read('content/ch0' + i + '.json')))
const section = (ch, s) => chapters[ch - 1].sections[s - 1]
const lesson = (ch, s) => Object.values(section(ch,s)).map(x => x?.content ?? x).join(' ')
const contains = (ch,s,text) => assert.ok(lesson(ch,s).includes(text), ch+'.'+s+' missing '+text)
const k = 8.617333262e-5 // eV/K
const q = 1.602176634e-19
const at = (a, eV, degC) => a * Math.exp(-eV / (k * (degC + 273.15)))
for (const ch of chapters) for (const s of ch.sections) {
  for (const value of [s.intuition,s.engineering,s.deepDive.content,...s.keyTakeaways]) {
    assert.equal(value.split('$').length % 2, 1, s.id)
  }
}
contains(1,1,(25/3).toFixed(2)+' nm')
assert.equal(Math.round(k*300*Math.LN10*1e3),60)
assert.equal(1e10*3.5e-10,3.5)
contains(2,1,(1/(1.6e-19*450*1e15)).toFixed(1))
assert.equal(200*.2/1,40)
contains(2,6,(3*3.9/20).toFixed(3))
const scheil = (k0,f) => k0*(1-f)**(k0-1)
assert.equal(scheil(.35,0),.35)
assert.ok(scheil(.35,.9)>scheil(.35,.5))
contains(3,5,(at(5e22,2.36,1000)/1e13).toFixed(2)+'\\times10^{13}')
contains(3,5,(at(2.31e21,1.08,1000)/1e17).toFixed(2)+'\\times10^{17}')
assert.ok(read('web/src/Inline03.tsx').includes('−E_f/(1000 k_B ln10)'))
const cox = 3.9*8.8541878e-14/2e-7
contains(4,1,(q*2e10/cox*1000).toFixed(2)+'\\text{ mV}')
assert.equal(Math.round(1/(1e-16*1e7*1e-3)),1e12)
contains(4,4,(at(5.5e20,.89,1000)/1e17).toFixed(2)+'\\times10^{17}')
contains(4,4,(at(.13,2.53,1000)/1e-11).toFixed(2)+'\\times10^{-11}')
contains(4,5,'e^{-A_C D}')
assert.equal((100*.95**50).toFixed(1),'7.7')
contains(4,5,(100*.99**50).toFixed(1)+'\\%')
const cp = (106-94)/(6*1.03)
const cpk = Math.min(106-98.9,98.9-94)/(3*1.03)
contains(4,6,cp.toFixed(2))
contains(4,6,'= '+cpk.toFixed(2)+'$。原书')
assert.ok(read('web/src/Inline04.tsx').includes('C_pl = '+cpk.toFixed(2)))
console.log('Chapters 1–4: numerical examples, captions and math delimiters passed')
