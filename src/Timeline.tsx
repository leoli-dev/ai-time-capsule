import { tr, locale, displayMonth, countEvents, countEntries } from './i18n.ts'
import type { Soundtrack } from './soundtrack'
import { YearInReview } from './YearInReview'
import { isYear } from './years'
import { useEffect, useRef, useState } from 'react'
import { ArrowDownWideNarrow, ArrowUpWideNarrow, ArrowUpRight, Bookmark, CalendarDays, Check, ChevronDown, ChevronRight, CircleOff,
  LayoutGrid, List, Play, Shuffle, Sparkles, X } from 'lucide-react'
import { cats, categories, dateText, select, start, cutoff, years, type Filter, type Item } from './schema'
import { events, major } from './archive'
import { Arrow, CategoryLabel, colorOf, Dialog, Dismiss, Entry, StarField } from './ui'
import capsule from './art/capsule.webp'
import { series, type Series } from './reports'

export function Hero({play,random,lead,reports,dossier}:{dossier:()=>void,play:()=>void,random:()=>void,lead:(story:Series)=>void,reports:()=>void}){
  return <section className="hero" aria-labelledby="main-heading">
    <StarField/>
    <div className="bound hero-grid">
      <div className="hero-object">
        <img alt={tr('玻璃时间胶囊内有一片旋转的星云')} draggable="false" fetchPriority="high" width="1942" height="809" src={capsule}/>
      </div>
      <div className="hero-copy">
        <div className="period"><span>{dateText(start)}</span><i/><span>{dateText(cutoff)}</span></div>
        <h1 id="main-heading">{locale==='fr'?<>Capsule temporelle <span>de l’IA</span></>:<><span>AI</span> {tr('时间胶囊')}</>}</h1>
        <p>{tr('从 ChatGPT 走向公众，回看人工智能的')} <strong>{events.length}</strong> {tr('个关键时刻。')}</p>
        <div className="hero-actions">
          <button type="button" className="pill main-button" onClick={play} title={tr('依次播放 ')+major.length+tr(' 个里程碑')}>
            <Play fill="currentColor" size={16}/>{tr('回放里程碑')}</button>
          <button type="button" className="pill shuffle" onClick={random}>
            <Shuffle size={17}/>{tr('随机探索')}</button>
        </div>
        <div className="headlines">
          <button className="report-start" onClick={reports}>{tr('事件追踪')} <ChevronRight size={13}/></button>
          <button className="holiday-chip" onClick={dossier}>{tr('圣诞帖核查')}</button>
          {series.map(story=><button key={story.key} onClick={()=>lead(story)}>{story.label}</button>)}
        </div>
      </div>
    </div>
  </section>
}

const stops=['',...years]
function TimeRuler({year,change,items}:{year?:string,change:(v:string)=>void,items:Item[]}){
  const idx=Math.max(0,stops.indexOf(year??''))
  const counts=stops.map(y=>y?items.filter(e=>e.year===y).length:items.length)
  const move=(direction:number)=> {
    for(let i=idx+direction;i>=0&&i<stops.length;i+=direction)if(counts[i]>0)return i
    return -1
  }
  const earlier=move(-1), later=move(1)
  return <div className="time-ruler" role="group" aria-label={tr('按年份筛选事件')}>
    <Arrow side="prev" disabled={earlier<0} click={()=>change(stops[earlier])} label={tr('上一年份')}/>
    <div className="ruler-body">
      <div className="ruler-line" aria-hidden="true">
        {stops.slice(1).map(y=><div className="interval" key={y}>
          {Array.from({length:39},(_,i)=><i key={i} className={(i+1)%10===0?'tall':(i+1)%5===0?'medium':''}/>)}
        </div>)}
      </div>
      {stops.map((y,i)=><button className={'year '+(i===idx?'chosen':'')} key={y} onClick={()=>change(y)}
        aria-label={(y?y+tr(' 年'):tr('全部年份'))+tr('，')+countEvents(counts[i])} aria-pressed={i===idx}
        style={{left:i*20+'%'}} disabled={!counts[i]&&idx!==i} >
        <span className="year-text">{y||<><span className="full-word">{tr('全部年份')}</span><span className="short-word">{tr('全期')}</span></>}</span>
        <span className="node"/><span className="hover-count" aria-hidden="true">{countEvents(counts[i])}</span>
      </button>)}
    </div>
    <Arrow side="next" disabled={later<0} click={()=>change(stops[later])} label={tr('下一年份')}/>
  </div>
}

type ViewProps={
  list:boolean, setList:(v:boolean)=>void,
  saved:string[], toggle:(id:string)=>void,
  open:(e:Item,group:Item[])=>void
}
function ViewSwitch({list,setList}:Pick<ViewProps,'list'|'setList'>){
  return <div className="switch" role="group" aria-label={tr('浏览方式')}>
    <button aria-label={tr('卡片视图')} aria-pressed={!list} title={tr('卡片视图')} onClick={()=>setList(false)}><LayoutGrid size={17}/></button>
    <button aria-label={tr('列表视图')} aria-pressed={list} title={tr('列表视图')} onClick={()=>setList(true)}><List size={19}/></button>
  </div>
}
function Order({desc,change}:{desc:boolean,change:(value:boolean)=>void}){
  const ref=useRef<HTMLDivElement>(null)
  const [isOpen,setOpen]=useState(false)
  useEffect(()=>{
    if(!isOpen)return
    const closeOutside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)}
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);ref.current?.querySelector('button')?.focus()}}
    document.addEventListener('pointerdown',closeOutside)
    document.addEventListener('keydown',escape)
    return ()=>{document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',escape)}
  },[isOpen])
  const Icon=desc?ArrowDownWideNarrow:ArrowUpWideNarrow
  return <div className="order" ref={ref} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false)}}>
    <button type="button" className="order-label" aria-label={desc?tr('排序，最新优先'):tr('排序，最早优先')} aria-expanded={isOpen}
      onClick={()=>setOpen(!isOpen)}><Icon size={17}/><span>{desc?tr('最新优先'):tr('最早优先')}</span><ChevronDown size={14}/></button>
    {isOpen&&<div className="order-list">{[tr('最早优先'),tr('最新优先')].map((s,i)=>
      <button key={s} type="button" onClick={()=>{change(i===1);setOpen(false);ref.current?.querySelector('button')?.focus()}}>
        {s}{desc===(i===1)&&<Check size={15}/>}</button>)}</div>}
  </div>
}
export function scrollToFilters(force=false){
  requestAnimationFrame(()=>{
    const el=document.querySelector('#archive')
    const top=document.querySelector('header')?.getBoundingClientRect().height??0
    if(el&&(force||el.getBoundingClientRect().top<top))el.scrollIntoView({block:'start',behavior:'instant'})
  })
}
function Results({items,list,saved,toggle,open,take,more}:ViewProps&{items:Item[],take:number,more:()=>void}){
  return <>
    <h2 className="sr-only">{tr('事件档案')}</h2>
    <section aria-label={tr('事件档案')} className={'entries '+(list?'as-list':'as-grid')}>
      {items.slice(0,take).map(e=><Entry key={e.id} item={e} open={()=>open(e,items)} saved={saved.includes(e.id)} toggle={toggle}/>)}
    </section>
    {items.length>0&&<div className="more">
      {take<items.length&&<button className="pill" onClick={more}>{tr('加载更多')}<ChevronDown size={16}/></button>}
      <span>{tr('已显示')} {Math.min(items.length,take)} / {items.length} {tr('条事件')}</span>
      {items.length>8&&<button className="text-control" onClick={()=>scrollToFilters(true)}>{tr('回到时间轴')} <span>↑</span></button>}
    </div>}
  </>
}

export function Archive(props: ViewProps & {
  filter:Filter, desc:boolean, change:(f:Filter,desc?:boolean)=>void, take:number, more:()=>void, savedOnly?:boolean,
  score:Soundtrack,goHome:()=>void, exportSaved:(items:Item[])=>void
}){
  const {filter:f,change,desc,list,setList,savedOnly,saved,take,more}=props
  const base=savedOnly?events.filter(e=>saved.includes(e.id)):events
  const options=select(base,{q:f.q,mark:f.mark,cat:f.cat})
  const result=select(base,f)
  if(desc)result.reverse()
  const pills=useRef<HTMLDivElement>(null)
  const [optionsOpen,setOptionsOpen]=useState(false)
  const [overflows,setOverflows]=useState(false)
  const active=!!f.cat||!!f.year||!!f.q||!!f.mark
  useEffect(()=>{
    const bar=pills.current
    const node=bar?.querySelector<HTMLElement>('[aria-pressed=true]')
    if(!node||!bar||bar.scrollWidth<=bar.clientWidth)return
    bar.scrollTo({left:node.offsetLeft+node.offsetWidth/2-bar.clientWidth/2,behavior:'instant'})
  },[f.cat,locale])
  useEffect(()=>{
    const bar=pills.current
    if(!bar)return
    const measure=()=>{
      // Do not let the overflow control's own width make the layout oscillate.
      const area=bar.parentElement!
      const end=area.querySelector<HTMLElement>('.toolbar-end')!
      const available=area.clientWidth-end.offsetWidth-(parseFloat(getComputedStyle(area).columnGap)||0)
      const last=bar.lastElementChild as HTMLElement
      setOverflows(last.offsetLeft+last.offsetWidth>available+1)
    }
    const resize=new ResizeObserver(measure)
    resize.observe(bar)
    resize.observe(bar.lastElementChild!)
    measure()
    return ()=>resize.disconnect()
  },[!!saved.length,savedOnly])
  const group=optionsOpen?select(base,{...f,cat:undefined}):[]
  const onYear=(year:string)=>{
    if((year||undefined)===f.year)props.score.year(year)
    change({...f,year:year||undefined,month:undefined})
    if(year&&window.innerWidth<=835)scrollToFilters(true)
  }
  return <div className={'bound collection'+(savedOnly?' saved-collection':'')} id="archive">
    {savedOnly&&<div className="sub-intro with-side">
      <div><h1>{tr('我的收藏')}</h1><p>{saved.length?tr('本机已收藏 ')+saved.length+tr(' 条事件，可导出含摘要与出处的阅读清单。'):tr('把想要重读的事件留在这里。收藏保存在当前浏览器。')}</p></div>
      {saved.length>0&&<button type="button" className="pill" onClick={()=>props.exportSaved(base)}>{tr('导出收藏')} <ArrowUpRight size={16}/></button>}
    </div>}
    {savedOnly&&!base.length?<div className="empty">
      <Bookmark size={34}/><h2>{tr('还没有收藏')}</h2><p>{tr('点击事件卡片上的书签，随时回到这段历史。')}</p>
      <button className="pill" onClick={props.goHome}>{tr('浏览时间轴')} <ChevronRight size={17}/></button>
    </div>:<>
      {!savedOnly&&<TimeRuler items={options} year={f.year} change={onYear}/>}
      {!savedOnly&&isYear(f.year)&&<YearInReview year={f.year} score={props.score} open={props.open}/>}
      <div className="toolbar">
        <div className="toolbar-main">
          <div className="cat-scroller" ref={pills} role="group" aria-label={tr('按类别筛选')}>
            <button className="filter all-filter" aria-pressed={!f.cat} onClick={()=>change({...f,cat:undefined})}>{tr('全部')}</button>
            {cats.map(cat=><button key={cat} style={colorOf(cat)} className="filter" aria-pressed={f.cat===cat}
              onClick={()=>change({...f,cat:f.cat===cat?undefined:cat})}><CategoryLabel cat={cat}/></button>)}
          </div>
          {overflows&&<button className="icon-control expand-cats" type="button" aria-label={tr('查看全部类别')} aria-haspopup="dialog"
            aria-expanded={optionsOpen} onClick={()=>setOptionsOpen(true)}><ChevronDown size={18}/></button>}
          <div className="toolbar-end">
            <button aria-label={tr('仅看里程碑')} title={tr('仅看里程碑')} aria-pressed={!!f.mark} className="only-major" onClick={()=>change({...f,mark:!f.mark})}><Sparkles size={17}/></button>
            <Order desc={desc} change={d=>change(f,d)}/>
            <ViewSwitch list={list} setList={setList}/>
          </div>
        </div>
        {active&&<div className="filter-status" role="status">
          {f.q&&<button onClick={()=>change({...f,q:undefined})}>{tr('搜索「')}{f.q}{tr('」')}<X size={14}/></button>}
          {f.year&&<button onClick={()=>onYear('')}>{f.month?displayMonth(f.year+f.month):f.year+tr(' 年')}<X size={14}/></button>}
          {f.cat&&<button onClick={()=>change({...f,cat:undefined})}>{categories[f.cat].label}<X size={14}/></button>}
          {f.mark&&<button onClick={()=>change({...f,mark:false})}>{tr('里程碑')}<X size={14}/></button>}
          <span>{countEvents(result.length)}</span><button className="clear-link" onClick={()=>change({})}>{tr('全部重置')}</button>
        </div>}
        {!active&&<span className="sr-only" role="status">{tr('共')} {countEvents(result.length)}</span>}
      </div>
      {optionsOpen&&<Dialog css="category-sheet" label={tr('按类别筛选')} close={()=>setOptionsOpen(false)}>
        <div className="sheet-title"><h2>{tr('按类别筛选')}</h2><Dismiss onClick={()=>setOptionsOpen(false)}/></div>
        <div className="category-choices">
          {[undefined,...cats].map(cat=>{
            const n=cat?group.filter(e=>e.cat===cat).length:group.length
            return <button key={cat||'all'} aria-pressed={cat===f.cat} disabled={!n&&!!cat} onClick={()=>{
              setOptionsOpen(false)
              change({...f,cat})
            }}>
              {cat?<CategoryLabel cat={cat}/>:<span>{tr('全部类别')}</span>}
              <small>{countEntries(n)}</small>{cat===f.cat&&<Check size={17}/>}
            </button>
          })}
        </div>
      </Dialog>}
      {result.length?<Results {...props} take={take} more={more} items={result}/>:<div className="empty">
        <CircleOff size={31}/><h2>{tr('这组条件下没有事件')}</h2><p>{tr('可以扩大年份范围或换个关键词。')}</p>
        <button className="pill" onClick={()=>change({})}><CalendarDays size={16}/>{tr('显示全部事件')}</button>
      </div>}
    </>}
  </div>
}
