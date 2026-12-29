import { tr } from './i18n.ts'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { eventOf } from './archive'
import { makeTracks, periods } from './tracks'
import { dateText, type Item } from './schema'
import { Mark } from './ui'
import './model-tracks.css'


type Open=(e:Item,group:Item[])=>void

export function ModelTracks({open}:{open:Open}) {
  const [index,zoom]=useState(0)
  const [current,focus]=useState('chatgpt')
  const holder=useRef<HTMLDivElement>(null)
  const [edges,setEdges]=useState({left:false,right:false})
  const {rows,marks}=makeTracks(index,eventOf)
  const row=rows.find(r=>r.items.some(m=>m.id===current))||rows[0]
  const pick=row.items.find(r=>r.id===current)||row.items[0]
  const count=rows.reduce((sum,t)=>sum+t.items.length,0)
  function shift(direction:number){
    const el=holder.current!
    el.scrollBy({left:direction*Math.max(135,el.clientWidth*.58),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  function nudge(el:HTMLButtonElement){
    const scroller=holder.current!
    const lab=scroller.querySelector<HTMLElement>('.lab')!
    const left=lab.getBoundingClientRect().right+6
    const right=scroller.getBoundingClientRect().right-8
    const pos=el.getBoundingClientRect()
    if(pos.left<left||pos.right>right)
      scroller.scrollLeft+=(pos.right+pos.left-left-right)/2
  }
  useEffect(()=>{
    const box=holder.current!
    const update=()=>{
      const left=box.scrollLeft>2,right=box.scrollLeft+box.clientWidth<box.scrollWidth-2
      setEdges(e=>left===e.left&&right===e.right?e:{left,right})
    }
    box.scrollLeft=0
    const resize=new ResizeObserver(update)
    resize.observe(box)
    box.addEventListener('scroll',update,{passive:true})
    update()
    return ()=>{resize.disconnect();box.removeEventListener('scroll',update)}
  },[index])
  return <section className="viz tracks" aria-labelledby="tracks-title">
    <div className="viz-head">
      <h2 id="tracks-title">{tr('模型发布对照')}</h2>
      <div className="periods" role="group" aria-label={tr('对照时段')}>
        {periods.map((p,i)=><button type="button" key={p.label} aria-pressed={index===i}
          onClick={()=>{zoom(i);focus(makeTracks(i,eventOf).rows[0].items[0].id)}}>{p.label}</button>)}
      </div>
    </div>
    <p>{tr('按公开日期对齐')} {rows.length} {tr('组产品的')} {count} {tr('个节点。')}{index?tr('点击名称查看发布、预览或技术报告的原始记录。'):tr('选择年份展开更多版本，点击名称阅读原始记录。')}</p>
    {(edges.left||edges.right)&&<div className="pan-controls"><span>{tr('左右滑动查看同一时期的发布')}</span>
      <button type="button" className="icon-control" aria-label={tr('查看较早发布')} disabled={!edges.left} onClick={()=>shift(-1)}><ChevronLeft size={17}/></button>
      <button type="button" className="icon-control" aria-label={tr('查看较晚发布')} disabled={!edges.right} onClick={()=>shift(1)}><ChevronRight size={17}/></button></div>}
    <div className="lanes-scroll" ref={holder}>
      <div className="lanes">
        <div className="lanes-grid" aria-hidden="true">{marks.map(m=>
          <span key={m.label} style={{left:m.x+'%'}}><i>{m.label}</i></span>)}</div>
        {rows.map(track=><div key={track.name} className="lane" style={{'--brand':track.color} as CSSProperties}>
          <div className="lab"><Mark name={track.art}/><span>{track.name}</span></div>
          <div className="lane-models" role="group" aria-label={track.name+tr(' 发布记录')}>
            <div className="lane-line" aria-hidden="true" style={{left:track.items[0].x+'%',right:100-track.items.at(-1)!.x+'%'}}/>
            {track.items.map(({event,x,label,id},n)=>{
              const close=track.items.some((v,j)=>j!==n&&Math.abs(v.x-x)<1.22)
              return <button key={id} type="button"
                className={'release-marker '+(n%2?'below':'above')+(close?' tight':'')+(id===current?' lit':'')}
                style={{left:x+'%'}} title={dateText(event.date)+'　'+event.title}
                aria-label={track.name+tr('，')+label+tr('，')+dateText(event.date)} data-model={id}
                onFocus={ev=>{focus(id);nudge(ev.currentTarget)}} onPointerEnter={()=>focus(id)}
                onClick={()=>open(event,track.items.map(r=>r.event))}
                onKeyDown={ev=>{
                  if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return
                  ev.preventDefault()
                  const buttons=ev.currentTarget.parentElement!.querySelectorAll('button')
                  const dest=ev.key==='Home'?0:ev.key==='End'?buttons.length-1:n+(ev.key==='ArrowLeft'?-1:1)
                  buttons[dest]?.focus({preventScroll:true})
                }}>
                <i aria-hidden="true"/><span>{label}</span>
              </button>
            })}
          </div>
        </div>)}
      </div>
    </div>
    <button className="focus-model" type="button" onClick={()=>open(pick.event,row.items.map(r=>r.event))}>
      <time>{dateText(pick.event.date)}</time>
      <strong>{pick.event.title}</strong><span>{pick.event.status}</span>
      <ArrowUpRight size={17}/>
    </button>
  </section>
}
