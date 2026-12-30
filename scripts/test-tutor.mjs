import { createRequire } from 'node:module'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const require = createRequire(new URL('../web/package.json', import.meta.url))
const build = require('esbuild').buildSync({
  stdin:{contents:`export * from './tutor';export {equations} from './equations';export {default as Tutor} from './CourseTutor'`,
    resolveDir:fileURLToPath(new URL('../web/src/', import.meta.url)),loader:'tsx'},
  bundle:true, write:false, platform:'node',format:'cjs',jsx:'automatic',
  loader:{'.css':'empty'},external:['react','react/*'],
})
const mod={exports:{}}
new Function('require','module','exports',build.outputFiles[0].text)(require,mod,mod.exports)
const { Tutor, equations, overlaps, buildSources, recommend, retrieve, tutorPrompt, modes } = mod.exports
const chapters = Array.from({length:11}, (_,i) =>
  JSON.parse(readFileSync(new URL('../content/ch'+String(i+1).padStart(2,'0')+'.json', import.meta.url))))
const progress = {completed:[],mistakes:{},resume:5}
const index = buildSources(chapters)
assert.equal(index.length,72)
assert.equal(recommend(index,chapters,progress).id,'ch05-s1')
progress.mistakes[chapters[7].quiz[0].id] = true
assert.equal(recommend(index,chapters,progress).id,chapters[7].quiz[0].sectionId)
const tracked = chapters[7].quiz[0]
const stable = {...progress, reviewPlan:'fsrs',
  history:{[tracked.id]:{due:1000, streak:3, tries:4, firstCorrect:false}}}
assert.deepEqual(recommend(index,chapters,stable,999),{id:'ch05-s1',count:0})
assert.deepEqual(recommend(index,chapters,stable,1000),{id:tracked.sectionId,count:1})
assert.equal(retrieve(index,'瞬态增强扩散 TED')[0].id,'ch08-s6')
assert.equal(retrieve(index,'电迁移')[0].id,'ch11-s6')
assert.deepEqual(retrieve(index,'','ch08-s4').map(hit=>hit.id),['ch08-s4'])
const fixed = [
  ['TED', 'ch08-s6', 'p.388–408'],
  ['式 11.23', 'ch11-s5', 'p.548'],
  ['548', 'ch11-s5', 'p.548'],
  ['原书 p.548', 'ch11-s5', 'p.548'],
  ['p.1', 'ch01-s1', 'p.1'],
  ['原书 p.1', 'ch01-s1', 'p.1'],
  ['第 9 页', 'ch01-s2', 'p.9'],
  ['1 页', 'ch01-s1', 'p.1'],
  ['C-V', 'ch06-s6', 'p.266–280'],
  ['Ｃ – Ｖ', 'ch06-s6', 'p.266–280'],
  ['I-V', 'ch11-s2', 'p.514–519, p.534–547'],
  ['p-n', 'ch01-s3', 'p.15–18'],
  ['high-k', 'ch01-s5', 'p.21–26'],
  ['硼', 'ch02-s1', 'p.34–37'],
  ['电迁移', 'ch11-s6', 'p.551–560'],
  ['Via', 'ch11-s3', 'p.519–530'],
  ['CMP', 'ch09-s6', 'p.451–461'],
  ['第 8.6 节', 'ch08-s6', 'p.388–408'],
]
for (const [query, section, reference] of fixed) {
  const [hit] = retrieve(index,query)
  assert.equal(hit?.id,section,query)
  assert(hit.reference.includes(reference),query)
  assert.equal(hit.section.id,section,query)
  console.log(query, hit.id, hit.reference)
}
assert(retrieve(index,'I-V').some(hit => hit.id === 'ch07-s6'))
assert.deepEqual(retrieve(index,'548')[0].formulas.map(eq => eq[0]),['11.22','11.23'])
for (const query of ['磷','砷','铜','硅','氧','铝','n+','p+','sio2','Si₃N₄']) assert(retrieve(index,query).length,query)
const noMatches = ['量子引力弦论','红烧肉食谱','what is a banana','i love music','xyzzy','a','i','p','1']
for (const query of noMatches) assert.deepEqual(retrieve(index,query,'ch08-s4'),[])
assert.deepEqual(retrieve(index,'式 99.999'),[])
assert.deepEqual(retrieve(index,'xyzzy'),[])
assert.equal(retrieve(index,'0.5 μm 电迁移')[0].id,'ch11-s6')
const em=retrieve(index,'电迁移')[0]
assert(overlaps(em,em.points[0])[0].length>0)
assert.deepEqual(overlaps(em,'zzzzz').flat(),[])
assert.equal(equations.length,395)
for(const [id,page,title,section] of equations) {
  const [hit] = retrieve(index,'式 '+id)
  assert.equal(hit.formulas[0][0],id)
  assert.equal(hit.id,section||id)
  assert(hit.reference.includes('p.'+page))
  for(const mode of Object.keys(modes)) {
    const prompt=tutorPrompt(hit,mode,'test-query','test-answer')
    for(const piece of [id,title,'test-query','test-answer']) assert(prompt.includes(piece))
    assert(!prompt.includes('mistakes'))
  }
}
const render=(extra={})=>require('react-dom/server').renderToStaticMarkup(
  require('react').createElement(Tutor,{chapters,progress,...extra}))
assert(render().includes('复制导师提示'))
assert(!render().includes('带到工作台确认'))
assert(render({onStudy:()=>assert.fail('unexpected handoff')}).includes('带到工作台确认'))
for (const query of noMatches) {
  globalThis.sessionStorage = { getItem:() => JSON.stringify({ text:query }) }
  try {
    const html = render()
    assert(html.includes('当前教材与本地索引中未找到匹配内容'))
    assert(html.includes('完整式号或章节号'))
    assert(!html.includes('tutor-result'))
    assert(!html.includes('复制导师提示'))
  } finally {
    delete globalThis.sessionStorage
  }
}

if (process.argv.includes('--dist')) {
  const dir = new URL('../web/dist/', import.meta.url)
  const textual = /\.(?:html|css|js|json|map|svg|txt|webmanifest|xml)$/i
  const names = /\bVITE_[A-Z0-9_]*(?:KEY|TOKEN|PASSWORD|SECRET)[A-Z0-9_]*\b|\b(?:ADMIN_PASSWORD|SESSION_SECRET|LLM_API_KEY)["']?\s*[:=]\s*["']?[\w-]{4,}/i
  const tokens = /\b(?:sk-(?:proj-|ant-)?[\w-]{20,}|AIza[\w-]{35}|gh[pousr]_[\w]{30,}|github_pat_[\w_]{30,}|AKIA[A-Z0-9]{16})\b|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/
  for (const entry of readdirSync(dir,{ recursive:true, withFileTypes:true })) {
    if (!entry.isFile() || !textual.test(entry.name)) continue
    const content = readFileSync(entry.parentPath + '/' + entry.name, 'utf8')
    assert(!names.test(content), 'secret configuration identifier in ' + entry.name)
    assert(!tokens.test(content), 'credential-shaped token in ' + entry.name)
  }
  const sw = readFileSync(new URL('sw.js',dir), 'utf8')
  const navigation = sw.match(/\bNavigationRoute\(\s*\w+\.createHandlerBoundToURL\(["']index\.html["']\),\s*\{\s*denylist:\s*\[([^\]]+)\]/)
  assert(navigation, 'NavigationRoute must configure a denylist for the app shell')
  for (const rule of [/\/photos\//, /^\/api\//]) {
    assert(navigation[1].includes(rule.toString()), 'missing navigation rule ' + rule)
  }
  const urls = [...sw.matchAll(/\{url:"([^"]+)"/g)].map(match => match[1])
  const bytes = urls.reduce((sum,url) => sum + statSync(new URL(url,dir)).size, 0)
  assert.equal(urls.filter(url => /^data\/ch\d\d\.json$/.test(url)).length,11)
  assert(!urls.some(url => /\.(?:ttf|woff)$|\/cynefin-|\/cytoscape\.|\/swimlanes-/.test(url)))
  assert(!urls.some(url => /mermaid|flowDiagram|dagre/i.test(url)))
  assert(urls.some(url => /\/Reading-/.test(url)))
  assert(urls.some(url => url.endsWith('/nist-nanowire-preview.jpg')))
  assert(bytes <= 3_300_000, 'precache bytes ' + bytes)
  console.log('Dist credential scan, navigation denylist and precache passed:', urls.length, 'entries,', bytes, 'bytes')
}
console.log('Tutor search, recommendations, 395 references, prompt modes and offline SSR passed')
