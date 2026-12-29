import { tr } from './i18n.ts'
import { useEffect, useLayoutEffect, useRef, type ReactNode, type CSSProperties, type RefObject } from 'react'
import { Aperture, Atom, AudioLines, Bookmark, ChartNoAxesCombined, ChevronLeft, ChevronRight, Compass, Cpu, Dna, HeartPulse,
  Layers, Orbit, Scale, Shapes, Terminal, Triangle, Waypoints, X } from 'lucide-react'
import { fieldKeys, fields, type Field } from './issues'
import { brands } from './art/marks'
import jade from './art/covers/jade.webp'
import machine from './art/covers/machine.webp'
import point from './art/covers/point.webp'
import constitution from './art/covers/constitution.webp'
import lake from './art/covers/lake.webp'
import boundary from './art/covers/boundary.webp'
import { print, stars } from './art/textures'
import { categories, type Category, dateText, type Item } from './schema'

const covers:Record<string, string>={'ai-wedding':lake, 'hf-incident':boundary, lake, boundary, chatgpt:jade, alphacode:machine, cai:constitution, pointe:point, machine, point,constitution}
const symbols:Record<string,typeof Cpu>={atom:Atom,aperture:Aperture, chip:Cpu, compare:ChartNoAxesCombined,compass:Compass, dna:Dna,
  geometry:Triangle, layers:Layers, network:Waypoints, orbit:Orbit, points:Shapes, pulse:HeartPulse, scale:Scale, terminal:Terminal, wave:AudioLines}

export function FieldSelector({field,select,label}:{field?:Field,select:(field?:Field)=>void,label:string}){
  return <div aria-label={label} role="group" className="issue-filters">
    <button type="button" className="filter" aria-pressed={!field} onClick={()=>select()}>{tr('全部')}</button>
    {fieldKeys.map(key=><button type="button" key={key} style={{'--tint':fields[key].color} as CSSProperties}
      className="filter" aria-pressed={field===key} onClick={()=>select(field===key?undefined:key)}><i/>{fields[key].name}</button>)}
  </div>
}

export function Brand(){
  return <span className="logotype">
    <svg viewBox="0 0 46 46" fill="none" aria-hidden="true">
      <defs><linearGradient id="enamel" x1="8" y1="4" x2="36" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff"/><stop offset=".45" stopColor="#bcd9ff"/><stop offset="1" stopColor="#619aff"/>
      </linearGradient></defs>
      <g stroke="url(#enamel)" transform="rotate(-37 23 23)" strokeWidth="2.5">
        <ellipse cx="23" cy="23" rx="22" ry="8.5"/>
        <ellipse cx="23" cy="23" rx="19.4" ry="14.7"/>
        <ellipse cx="23" cy="23" rx="14.2" ry="18.6"/>
      </g>
    </svg>
    ChronoAI
  </span>
}

export function StarField(){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const c=canvas.current!
    const resize=new ResizeObserver(()=>stars(c))
    resize.observe(c)
    return ()=>resize.disconnect()
  },[])
  return <canvas ref={canvas} aria-hidden="true" className="sky"/>
}

export function Mark({name}:{name:string}){
  const graphic=brands[name], Symbol=symbols[name]??Shapes
  if(graphic)return <img className="art-mark" src={graphic} alt="" draggable="false"/>
  if(name==='sigma')return <span className="art-mark notation">ζ(s)</span>
  return <Symbol aria-hidden="true" className="art-mark" strokeWidth={1.4}/>
}
export function Cover({art,id,large=false}:{art:string,id:string,large?:boolean}){
  const image=covers[id]
  const canvas=useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>{
    const c=canvas.current
    if(!c)return
    const draw=()=>print(c,art,id,large)
    if(large||!('IntersectionObserver' in window)){draw();return}
    // A long reading session can mount the entire collection. Retain the
    // canvas bitmap only near the viewport, and reconstruct it deterministically.
    let painted=false
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.at(-1)?.isIntersecting
      if(visible&&!painted){draw();painted=true}
      if(!visible&&painted){c.width=1;c.height=1;painted=false}
    }, {rootMargin:'760px 0px'})
    observer.observe(c)
    return ()=>observer.disconnect()
  },[art,id,large])
  return <div aria-hidden="true" className={'cover '+(image?'exhibit ':'')+'art-'+art+' id-'+id}>
    {image?<img src={image} className="illustration" alt="" draggable="false"/>:<canvas ref={canvas}/>}
    {(!image||id==='chatgpt')&&<Mark name={art}/>}
  </div>
}

export function CategoryLabel({cat}:{cat:Category}){
  return <span className="category" style={{'--accent':categories[cat].color} as CSSProperties}>
    <i aria-hidden="true"/>{categories[cat].label}
  </span>
}
export const colorOf = (cat:Category)=>({'--accent':categories[cat].color}) as CSSProperties

type SavedProps={item: Item, saved: boolean, toggle:(id:string)=>void}
export function Save({item,saved,toggle,wide=false}:SavedProps&{wide?:boolean}){
  const title=saved?tr('取消收藏'):tr('收藏事件')
  return <button type="button" className={'save '+(wide?'text-control':'icon-control')+(saved?' saved':'')}
    aria-label={title+' '+item.title} title={title} aria-pressed={saved} onClick={()=>toggle(item.id)}>
    <Bookmark size={wide?17:18} fill={saved?'currentColor':'none'}/>{wide&&(saved?tr('已收藏'):tr('收藏'))}
  </button>
}
export function Entry({item:e,saved,toggle,open}:{open:(item:Item)=>void}&SavedProps){
  return <article className="entry" style={colorOf(e.cat)} data-key={e.id}>
    <Cover art={e.art} id={e.id}/>
    <div className="entry-body">
      <div className="entry-meta"><time dateTime={dateText(e.date,'-')}>{dateText(e.date)}</time><b/><CategoryLabel cat={e.cat}/></div>
      <h3><button className="card-hit" onClick={()=>open(e)}>{e.title}</button></h3>
      <p>{e.intro}</p>
      <div className="entry-credit"><span>{e.org}</span><ChevronRight size={16} aria-hidden="true"/></div>
    </div>
    <Save item={e} saved={saved} toggle={toggle} />
  </article>
}

export function MiniEntry({item,open,showYear=true}:{item:Item,open:(item:Item)=>void,showYear?:boolean}){
  return <button type="button" className="mini" onClick={()=>open(item)} style={colorOf(item.cat)}>
    <span className="mini-mark" aria-hidden="true"><Mark name={item.art}/></span>
    <span className="mini-caption"><strong>{item.title}</strong>
      <small>{dateText(item.date).slice(showYear?0:5)}<i/>{item.org}</small>
    </span>
    <ChevronRight size={17} />
  </button>
}

export function Arrow({side,click,label,disabled=false}:{side:'prev'|'next',click:()=>void,label:string,disabled?:boolean}){
  const I=side==='prev'?ChevronLeft:ChevronRight
  return <button type="button" className="arrow" onClick={click} disabled={disabled} aria-label={label} title={label}><I size={19}/></button>
}

export function Dialog({label,css,close,children,dialogRef}:
  {label:string,css:string,close:()=>void,children:ReactNode,dialogRef?:RefObject<HTMLDialogElement|null>}){
  const own=useRef<HTMLDialogElement>(null)
  const ref=dialogRef??own
  useLayoutEffect(()=>{
    const dlg=ref.current!, el=document.activeElement
    const was=document.body.style.overflow
    document.body.style.overflow='hidden'
    dlg.showModal()
    const first=dlg.querySelector<HTMLElement>('[data-first-focus]')
    if(first)first.focus({preventScroll:true})
    return ()=>{
      dlg.close()
      document.body.style.overflow=was
      if(el instanceof HTMLElement&&el.isConnected)el.focus({preventScroll:true})
    }
  },[ref])
  const isDown=useRef(false)
  return <dialog ref={ref} aria-label={label} className={'modal '+css}
    onCancel={ev=>{ev.preventDefault();close()}}
    onPointerDown={e=>{isDown.current=e.target===e.currentTarget}}
    onClick={e=>{if(e.target===e.currentTarget&&isDown.current)close()}}>
    <div className="modal-content">{children}</div>
  </dialog>
}
export function Dismiss({onClick}:{onClick:()=>void}){
  return <button type="button" className="icon-control close" title={tr('关闭 (Esc)')} aria-label={tr('关闭')} onClick={onClick}><X size={20}/></button>
}
