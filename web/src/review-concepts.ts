import type { Chapter, Progress } from './course'

export const figureConcepts = [
  { id:'cmos-stack', name:'器件、接触与互连', sections:['ch02-s1'] },
  { id:'oxide-charges', name:'氧化层与界面电荷', sections:['ch06-s6'] },
  { id:'diffusion-gradient', name:'浓度梯度与扩散通量', sections:['ch07-s2'] },
  { id:'implant-straggle', name:'离子注入横向展宽', sections:['ch08-s3'] },
  { id:'implant-stopping', name:'核阻止与电子阻止', sections:['ch08-s4'] },
  { id:'etch-profile', name:'不同图形的刻蚀窗口', sections:['ch09-s4'] },
  { id:'cmp-topography', name:'凹陷与阵列侵蚀', sections:['ch09-s6'] },
  { id:'film-step-coverage', name:'台阶覆盖率', sections:['ch10-s5'] },
  { id:'gap-fill', name:'沟槽封口、空洞与超填', sections:['ch10-s6','ch11-s5'] },
  { id:'metal-si-contact', name:'金属与硅接触', sections:['ch11-s2'] },
  { id:'electromigration', name:'金属输运与空洞', sections:['ch11-s6'] },
]

export const conceptFor = (sectionId:string) => figureConcepts.find(c => c.sections.includes(sectionId))
export const figureHref = (sectionId:string) => '#/' + sectionId.split('-s')[0] + '?section=' + encodeURIComponent(sectionId)
export function readingTarget(view:string) {
  const [chapterPath, query] = view.split('?')
  return { chapterPath, sectionId: new URLSearchParams(query).get('section') ?? undefined }
}

export function getReviewItems(chapters:(Chapter|null)[], progress:Progress, recent:Record<string,number>, now=Date.now()) {
  return chapters.flatMap(c => c ? c.quiz.flatMap(q => {
    const wrong = Boolean(progress.mistakes[q.id])
    if (!wrong && recent[q.id] === undefined) return []
    return [{ c, q, due: wrong && (progress.history?.[q.id]?.due ?? 0) <= now, answeredHere: recent[q.id] !== undefined }]
  }) : [])
}
