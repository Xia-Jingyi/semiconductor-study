import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { expansionScenes } from '../web/src/process-figure-scenes.ts'

const legacy = ['ch06-s6','ch07-s2','ch08-s3','ch08-s4','ch09-s6','ch10-s5','ch11-s5','ch11-s6']
const added = ['ch06-s1','ch06-s4','ch07-s1','ch07-s4','ch10-s1','ch10-s3','ch11-s4']
const targets = [...legacy, ...added]
assert.deepEqual(Object.keys(expansionScenes).sort(), targets.sort())
for (const id of legacy) {
  assert.equal(new URL(expansionScenes[id].source).protocol, 'https:', id)
}
for (const [id, scene] of Object.entries(expansionScenes)) {
  const chapter = JSON.parse(readFileSync(new URL('../content/' + id.split('-s')[0] + '.json', import.meta.url), 'utf8'))
  assert.equal(chapter.sections.filter(section => section.id === id).length, 1, id)
  assert(scene.title.trim() && scene.question.trim() && scene.answer.trim(), id)
  if (scene.source) assert.equal(new URL(scene.source).protocol, 'https:', id)
  else {
    const sectionNo = `${Number(id.split('-')[0].slice(2))}.${Number(id.split('-')[1].slice(1))}`
    assert(scene.basis && scene.basis.includes(sectionNo), id)
  }
  assert(scene.stages.length >= 2, id)
  assert.equal(new Set(scene.stages.map(stage => stage.label.trim())).size, scene.stages.length, id)
  assert.equal(new Set(scene.stages.map(stage => stage.note.trim())).size, scene.stages.length, id)
  assert(scene.stages.every(({ label, note }) => label.trim() && note.trim()), id)
}
console.log(targets.length, 'expansion scenes validated against course content')
