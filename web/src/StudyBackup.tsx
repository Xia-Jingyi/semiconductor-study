import { useRef, useState } from 'react'
import { loadCourse, withStudyStorage, type Chapter } from './course'
import { maxBytes, studyBackup } from './study-backup'

type Preview = ReturnType<ReturnType<typeof studyBackup>['preview']>

export default function StudyBackup({chapters}: {chapters?: (Chapter|null)[]}) {
  const picker = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Preview>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function transfer(file?: File) {
    setBusy(true)
    setMessage('')
    setPending(undefined)
    try {
      const backup = studyBackup(chapters ?? (await loadCourse()).chapters)
      if (file) {
        if (file.size > maxBytes) throw Error('备份超过 16 MB，请检查文件。')
        const text = await file.text()
        setPending(await withStudyStorage(() => backup.preview(text, localStorage)))
      } else {
        const text = await withStudyStorage(() => backup.exportText(localStorage))
        const blob = new Blob([text], {type:'application/json'})
        if (blob.size > maxBytes) throw Error('备份超过 16 MB，请先精简笔记。')
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = 'semiconductor-study-' + Date.now() + '.json'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 60000)
        setMessage('已请求下载。请确认文件已保存，再传到另一台设备。')
      }
    } catch (e) {
      setMessage(e instanceof SyntaxError ? '无法解析 JSON，未修改本机记录。' :
        e instanceof Error ? e.message : '无法访问本机学习记录。')
    } finally { setBusy(false) }
  }

  async function restore() {
    if (!pending || busy) return
    setBusy(true)
    try {
      await withStudyStorage(pending.apply)
      location.reload()
    } catch (e) {
      setMessage(e instanceof Error ? e.message : '导入失败，请检查浏览器存储权限。')
      setPending(undefined)
    } finally { setBusy(false) }
  }

  return <details className="deep study-backup">
    <summary>备份与迁移学习进度</summary>
    <div className="deep-content">
      <p>在原设备导出文件，再到新设备导入。文件含阅读位置、笔记、答题与复习记录、术语、虚拟晶圆厂步骤及 BCD 单元与工程实训进度。文件为明文，请妥善保管。</p>
      <div style={{display:'flex', flexWrap:'wrap', gap:10}}>
        <button className="quiet" disabled={busy} onClick={() => transfer()}>导出 JSON</button>
        <button className="quiet" disabled={busy} onClick={() => picker.current?.click()}>选择备份文件</button>
        <input hidden ref={picker} type="file" accept=".json,application/json" onChange={e => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void transfer(file)
        }}/>
      </div>
      {message && <p role="status">{message}</p>}
      {pending && <div aria-live="polite">
        <p>本机　{pending.current}</p>
        <p>备份（{pending.created.toLocaleString('zh-CN')}）　{pending.incoming}</p>
        <p><strong>导入会覆盖全部本机学习记录，包括仅在本机保存的笔记。</strong>请先导出本机备份并关闭其他课程标签页，确认后页面会刷新。</p>
        <button className="quiet" onClick={() => setPending(undefined)}>取消</button>{' '}
        <button className="primary" disabled={busy} onClick={restore}>确认替换并刷新</button>
      </div>}
    </div>
  </details>
}
