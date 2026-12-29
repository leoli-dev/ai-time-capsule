import { tr } from './i18n.ts'
import { useEffect, useState } from 'react'
import { Download, ImageDown, ZoomIn, ZoomOut } from 'lucide-react'
import { events, major } from './archive'
import { Dialog, Dismiss } from './ui'
import { drawPoster, printHeight, printWidth } from './poster'
import capsule from './art/capsule.webp'

function PosterView({close}:{close:()=>void}){
  const height=printHeight(events)
  const [url,setURL]=useState('')
  const [error,fail]=useState(false)
  const [zoom,magnify]=useState(false)
  useEffect(()=>{
    let done=false,source=''
    const prepare=async()=>{
      const art=new Image()
      art.src=capsule
      await Promise.all([art.decode(),document.fonts.ready])
      if(done)return
      const canvas=document.createElement('canvas')
      canvas.width=printWidth
      canvas.height=height
      const ctx=canvas.getContext('2d',{alpha:false})
      if(!ctx)throw Error('Canvas unavailable')
      drawPoster(ctx,events,art)
      const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
      canvas.width=0
      if(done)return
      if(!blob)throw Error('PNG unavailable')
      source=URL.createObjectURL(blob)
      setURL(source)
    }
    prepare().catch(()=>{if(!done)fail(true)})
    return ()=>{done=true;if(source)URL.revokeObjectURL(source)}
  },[])
  return <Dialog css="poster-view" label={tr('里程碑长图')} close={close}>
    <div className="poster-actions">
      <h2>{tr('里程碑长图')}</h2>
      <span>{printWidth} × {height}</span>
      {url&&<a className="text-control" download={tr('AI-时间胶囊-里程碑.png')} href={url}><Download size={16}/>{tr('保存 PNG')}</a>}
      <Dismiss onClick={close}/>
    </div>
    <div className={'poster-body'+(zoom?' zoomed':'')} tabIndex={0} data-first-focus>
      {url?<img src={url} alt={tr('AI 时间胶囊，按月收录量与 ')+major.length+tr(' 个里程碑。文字版可在时间轴选择「仅看里程碑」。')}/>:
        <p role="status">{error?tr('当前浏览器无法生成长图，可返回数据图谱下载 CSV。'):tr('正在绘制时间长图…')}</p>}
    </div>
    {url&&<button className="icon-control poster-zoom" type="button" aria-label={zoom?tr('缩小长图'):tr('放大长图')} onClick={()=>magnify(!zoom)}>
      {zoom?<ZoomOut size={20}/>:<ZoomIn size={20}/>}</button>}
  </Dialog>
}
export function PosterButton(){
  const [preview,show]=useState(false)
  return <>
    <button type="button" className="pill" aria-haspopup="dialog" onClick={()=>show(true)}><ImageDown size={17}/>{tr('里程碑长图')}</button>
    {preview&&<PosterView close={()=>show(false)}/>}
  </>
}
