import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { searchIndex, search, labels } from '../web/src/global-search.ts'
import { dashboardStats } from '../web/src/dashboard-stats.ts'
import { courseRoute } from '../web/src/review-concepts.ts'

const read = name => JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url), 'utf8'))
const chapters = Array.from({ length: 11 }, (_, i) => read('ch' + String(i + 1).padStart(2, '0')))
const terms = [...new Map([...chapters.flatMap(c => c.keyTerms), ...read('glossary')]
  .map(t => [t.term.normalize('NFKC').replace(/\s+/g, ''), t])).values()]
const index = searchIndex({chapters, terms}, [
  {chapter: chapters[0], id: 'ch01-s1', title: '笔记', text: '原创测试内容', practice: false},
])
assert.deepEqual(Object.keys(labels).map(k => index.filter(i => i.kind === k).length), [72,12,395,177,130,10,15,1,12])
const find = q => search(index, q)
for (const [id, name] of [['beol-damascene','双大马士革'], ['feol-junction','浅结']]) {
  for (const query of ['工艺流', '串联', name])
    assert(find(query).some(hit => hit.href === '#/studio?mode=flow&flow=' + id), query)
}
for (const [query, id] of [['Cpk','spc-cpk'],['Deal-Grove','deal-grove'],['Black','black-mttf'],
  ['瑞利','rayleigh-cd'],['瑞利','rayleigh-dof'],['Arrhenius','arrhenius-diff'],['Via 孔阻','via-chain-rc']]) {
  assert(find(query).some(hit => hit.href === '#/review?mode=drills&drill=' + id), query)
}
assert.equal(find('动态计算').filter(hit => hit.href === '#/review?mode=drills&drill=' + hit.id).length, 12)
for (const [q,title] of [['Salicide','接触电阻'],['GOI','栅氧完整性'],['TDDB','栅氧完整性'],['桥接','IMD']]) {
  assert(find(q).some(i=>i.kind==='triage' && i.title.includes(title)),q)
}
for (const q of ['Wafer Map','Commonality','共因','Edge-Ring','Scratch','Repeater']) {
  const hits = find(q).filter(i=>i.href.startsWith('#/bcd?guide=wafermap&wafer='))
  assert.equal(hits.length, ['Wafer Map','Commonality','共因'].includes(q) ? 6 : 1, q)
  for (const hit of hits) assert(hit.href.endsWith('='+hit.id))
}
assert(find('TED').some(i => i.id === 'ch08-s6'))
assert(find('ＴＥＤ').some(i => i.kind === 'term' && i.detail.includes('TED')))
for (const q of ['式 11.23','11.23']) {
  assert.equal(find(q)[0].href, '#/atlas?mode=formula&q=11.23')
}
assert(find('鸟嘴').some(i => i.id === 'ch06-s5'))
assert(find('鸟嘴').some(i => i.kind === 'triage' && i.title.includes('STI')))
for (const kind of ['section','studio','case','triage']) assert(find('Via').some(i => i.kind === kind), kind)
for (const q of ['8.6','ch08-s6','CH08‑S6']) assert.equal(find(q)[0].id, 'ch08-s6')
for (const q of ['p.548','548','PDF 560']) assert(find(q).some(i => i.id === '11.23'))
assert.equal(find('原创测试')[0].href,'#/ch01?section=ch01-s1')
assert.equal(search(index,'式','equation').length,20)
assert(find('式').length <= 24 && find('式').filter(i => i.kind === 'equation').length <= 4)

for (const value of [null,'','{','null','{}','[]','false','{"chapters":null}',Symbol()]) {
  const stats = dashboardStats(chapters,terms,0,() => value,0)
  assert(Object.values(stats).every(v => v === 0))
}
const [a,b] = chapters[0].quiz.map(q => q.id)
const saved = {
  progress: {completed:['ch01'], attempts:{ch01:{answers:{[a]:1}}}, mistakes:{[a]:true,[b]:true},
    reviewPlan:'fsrs',history:{[a]:{tries:1,due:5,streak:1},[b]:{tries:1,due:15,streak:1}}},
  'reading-position':{chapters:{ch01:{visitedSections:['ch01-s1','ch01-s1','ch02-s1']}}},
  'bcd-units':['devices','devices'], engineering:{via:3,beol:2}, 'mastered-terms':{[terms[0].term]:true},
}
assert.deepEqual(dashboardStats(chapters,terms,1,k=>JSON.stringify(saved[k.slice(8)]),10),
  {visited:1,completed:1,practiced:2,due:1,active:1,units:1,cases:1,terms:1,notes:1})
for (const path of ['/notes','/glossary','/review','/atlas','/bcd','/course','/pipeline']) {
  const route = courseRoute(path + '?q=Via&guide=triage&mode=formula')
  assert(route.coursePage && route.chapterPath === path && route.params.get('q') === 'Via')
}
assert.equal(courseRoute('/review?chapter=ch08').params.get('chapter'),'ch08')
assert(!courseRoute('/agent?q=Via').coursePage)
const start = performance.now()
for (let i = 0; i < 1000; i++) find(['TED','式','Via','8.6','鸟嘴'][i % 5])
console.log('Global search, routes and dashboard passed.',index.length,'entries, mean',((performance.now()-start)/1000).toFixed(3),'ms')
