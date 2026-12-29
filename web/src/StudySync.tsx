import {useEffect,useState} from 'react'
import {studyBackup} from './study-backup'
import {readLocal,type Chapter} from './course'

const key='silicon-sync'
type Base={revision:number; hash:string}
async function digest(data:unknown){
  const bytes=new TextEncoder().encode(JSON.stringify(data))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('-')
}

// Only mount on the authenticated, single-owner hub. Pull on the dashboard
// to avoid reloading while the learner is working in a chapter.
export default function StudySync({chapters,home}:{chapters:(Chapter|null)[];home:boolean}){
  const [enabled,toggle]=useState(()=>!!readLocal('sync',null))
  const [message,status]=useState('')
  const [conflict,choose]=useState<{summary:string; pull:()=>void; push:()=>void}>()
  useEffect(()=>{
    if(!enabled)return
    let active=true, busy=false
    const controller=new AbortController()
    const signal=controller.signal
    async function check(){
      if(busy||document.hidden||!localStorage.getItem(key))return
      busy=true
      try{
        const api=studyBackup(chapters)
        const base=readLocal<Base|null>('sync',null)
        const local=JSON.parse(api.exportText(localStorage))
        const hash=await digest(local.data)
        const res=await fetch('/api/study',{signal,cache:'no-store'})
        if(!res.ok)throw Error('无法连接同步服务')
        const {revision,backup}=await res.json()
        const remoteHash=backup?await digest(backup.data):''
        if(!active)return
        if(JSON.stringify(local.data)!==JSON.stringify(JSON.parse(api.exportText(localStorage)).data))return
        const save=(revision:number,hash:string)=>{
          if(!active||!localStorage.getItem(key))return
          localStorage.setItem(key,JSON.stringify({revision,hash}))
          status('已同步 · 版本 '+revision)
          choose(undefined)
        }
        async function push(){
          choose(undefined)
          const response=await fetch('/api/study',{method:'PUT',headers:{'Content-Type':'application/json'},signal,
            body:JSON.stringify({revision,backup:local})})
          if(!response.ok)throw Error(response.status===413?'记录超过服务端大小限制，请改用文件迁移':'同步未完成，将重新核对版本')
          save((await response.json()).revision,hash)
        }
        if(hash===remoteHash)save(revision,hash)
        else if(!backup)await push()
        else if(base?.revision===revision)await push()
        else if(!home) status('回到首页接收远端进度')
        else{
          const preview=api.preview(JSON.stringify(backup),localStorage)
          function pull(){
            preview.apply()
            save(revision,remoteHash)
            location.reload()
          }
          if(base?.hash===hash)pull()
          else{
            status('两端记录不同，已暂停自动同步。先导出备份，再选择保留哪一份。')
            choose({summary:'本机 '+preview.current+' ／ 远端 '+preview.incoming,
              pull:()=>{try{pull()}catch{status('本机有变化，请刷新后重新核对')}},
              push:()=>{void push().catch(()=>status('写入失败，请重新核对版本'))}})
          }
        }
      }catch(e){if(active)status(e instanceof Error?e.message:'同步失败')}
      finally{busy=false}
    }
    void check()
    const timer=setInterval(check,20000)
    return ()=>{active=false;controller.abort();clearInterval(timer)}
  },[enabled,home,chapters])
  if(!home)return null
  return <details className="deep"><summary>私有设备同步 · {enabled?message||'检查中':'关闭'}</summary>
    <p>启用后，每 20 秒向当前工作台同步学习记录和明文笔记。首页接收更新并刷新。共用同一工作台密码的人可访问同一份数据。关闭后保留服务端副本。</p>
    <button className="quiet" onClick={()=>{
      if(enabled)localStorage.removeItem(key)
      else localStorage.setItem(key,'{}')
      toggle(!enabled);choose(undefined);status('')
    }}>{enabled?'停止同步':'启用自动同步'}</button>
    {conflict&&<div><p>{conflict.summary}</p>
      <button className="quiet" onClick={()=>{if(confirm('用远端记录替换本机全部学习数据？'))conflict.pull()}}>保留远端</button>
      <button className="quiet" onClick={()=>{if(confirm('用本机记录替换远端全部学习数据？'))conflict.push()}}>保留本机</button>
    </div>}
  </details>
}
