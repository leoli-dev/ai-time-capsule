import { tr, locale, choose, countEntries, storageName, type Locale } from './i18n.ts'
import { localize } from './localizedArchive'
import { useScore } from './soundtrack'
import { LanguagePicker, MusicButton } from './YearInReview'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Play as MusicButtonIcon, ArrowUp, Bookmark, Check, ChevronRight, Menu, Search, X } from 'lucide-react'
import { events, eventMap, eventOf, major } from './archive'
import { cats, years, cutoff, dateText, type Item, type Category, type Filter } from './schema'
import { IssueIndex, IssueView } from './QuestionIndex'
import { fields, getIssue, issueEntries, type Field } from './issues'
import { getTopic, readingOrder } from './topics'
import { Archive, Hero, scrollToFilters } from './Timeline'
import { About, Atlas, Reader, TopicIndex, exportMarkdown } from './Read'
import { Brand } from './ui'
import { Detail, Finder } from './Overlay'
import { Dossier } from './ClaimReview'
import { dossierTitle, dossierIds } from './dossier'
import { Reports, featureEntries, reportEntries } from './Newsroom'
import { reportTypes, seriesOf, type ReportType } from './reports'

const sections={timeline:'时间轴',reports:'事件追踪',issues:'问题索引',topics:'专题选集',atlas:'数据图谱',about:'关于',saved:'我的收藏'} as const
type Page=keyof typeof sections
type State={page:Page,issue?:string,field?:Field,dossier?:boolean,beat?:ReportType,topic?:string,filter:Filter,desc:boolean}
const home:State={page:'timeline',filter:{},desc:false}
function read(){
  const [path,query]=location.hash.slice(1).split('?'),[page,topic]=path.split('/')
  const p=new URLSearchParams(query)
  const cat=p.get('cat') as Category
  const field=p.get('field') as Field
  const issue=page==='issues'?getIssue(topic):undefined
  const essay=page==='topics'?getTopic(topic):undefined
  const year=p.get('year')??'',month=p.get('month')??''
  return {
    page:Object.hasOwn(sections,page)?page as Page:'timeline' as Page,
    field:(page==='issues'||(page==='topics'&&(!essay||essay.field===field)))&&Object.hasOwn(fields,field)?field:undefined,
    issue:issue?.id,
    dossier:page==='reports'&&topic==='christmas',
    beat:page==='reports'&&Object.hasOwn(reportTypes,topic)?topic as ReportType:undefined,
    topic:essay?.id, desc:p.get('order')==='recent',
    filter:{year:years.includes(year)?year:undefined,cat:cats.includes(cat)?cat:undefined,
      month:year&&/^(0[1-9]|1[0-2])$/.test(month)?month:undefined,q:p.get('q')?.slice(0,80),mark:p.get('highlights')==='1'}
  }
}
function hash(s:State,event?:string){
  const p=new URLSearchParams(), f=s.filter
  if(location.protocol==='file:'&&locale!=='zh')p.set('lang',locale)
  if(s.field)p.set('field',s.field)
  if(f.year)p.set('year',f.year)
  if(f.month)p.set('month',f.month)
  if(f.cat)p.set('cat',f.cat)
  if(f.q)p.set('q',f.q)
  if(f.mark)p.set('highlights','1')
  if(s.desc)p.set('order','recent')
  if(event)p.set('event',event)
  return '#'+s.page+(s.dossier?'/christmas':s.topic||s.beat||s.issue?'/'+(s.topic||s.beat||s.issue):'')+(p.size?'?'+p:'')
}
function localRead<T,>(name:string,fallback:T):T{
  try{return JSON.parse(localStorage.getItem('chronicle-v1-'+name)??'null')??fallback}catch{return fallback}
}
function storeLocal(name:string,value:unknown){
  try{localStorage.setItem('chronicle-v1-'+name,JSON.stringify(value));return true}catch{return false}
}
type Reading={item:Item, group:Item[],mode:'play'|'read'|'random'}
function restoreDetail():Reading|null{
  const item=eventMap.get(new URLSearchParams(location.hash.split('?')[1]).get('event')||'')
  if(!item)return null
  const list=history.state?.group?.map(eventOf).filter(Boolean)
  const story=seriesOf(item.id)
  const route=read()
  const reports=route.dossier?dossierIds.map(eventOf):route.page==='reports'?reportEntries(route.beat):[]
  const issue=getIssue(route.issue)
  const topic=getTopic(route.topic)
  const listOnPage=issue?issueEntries(issue,eventOf,route.filter.year,route.desc):topic?readingOrder(topic).map(eventOf):[]
  const fallback=listOnPage.includes(item)?listOnPage:route.dossier&&reports.includes(item)?reports:story?featureEntries(story):reports.includes(item)?reports:events
  return {item,group:list?.includes(item)?list:fallback,mode:history.state?.mode||'read'}
}
// Some standalone-file viewers disallow rewriting a file: URL. In that case
// navigation is kept in React; reading and search do not depend on URL access.
let addressable=true
function writeHistory(method:'replaceState'|'pushState',data:object,href?:string){
  if(!addressable)return
  try{history[method](data,'',href)}
  catch{addressable=false}
}
const pageSet=Object.keys(sections).filter(k=>k!=='saved') as Page[]
export function App(){
  const [route,setRoute]=useState<State>(read)
  const [reading,setReading]=useState<Reading|null>(restoreDetail)
  const [language,setLanguage]=useState(locale)
  const score=useScore(route.page==='timeline'?route.filter.year:undefined)
  const scoreRef=useRef(score)
  scoreRef.current=score
  const routeRef=useRef(route)
  routeRef.current=route
  const [finder,setFinder]=useState(false)
  const [menu,setMenu]=useState(false)
  const [list,setView]=useState(()=>localRead('list',false))
  const [saved,bookmark]=useState<string[]>(()=>{
    const ids=localRead<string[]>('bookmarks',[])
    return Array.isArray(ids)?ids.filter(id=>eventMap.has(id)):[]
  })
  const [notice,say]=useState('')
  const [pinned,setPinned]=useState(window.scrollY>30)
  const [take,takeMore]=useState<number>(history.state?.take||16)
  const [top,setTop]=useState(false)
  const menuRef=useRef<HTMLDivElement>(null)
  const {page,filter,desc}=route
  const issue=getIssue(route.issue)
  const topic=page==='topics'&&route.topic?getTopic(route.topic):undefined
  const changeLanguage=(next:Locale)=>{
    localize(next)
    setLanguage(next)
    setMenu(false)
    say('')
    try{localStorage.setItem(storageName,next)}catch{/* Session only */}
    const url=new URL(location.href)
    if(url.protocol!=='file:')url.searchParams.set('lang',next)
    url.hash=hash(route,reading?.item.id)
    writeHistory('replaceState',history.state,url.href)
  }
  const changeView=(v:boolean)=>{setView(v);storeLocal('list',v)}
  const toggle=(id:string)=>{
    const removing=saved.includes(id)
    const next=removing?saved.filter(i=>i!==id):[id,...saved]
    const persistent=storeLocal('bookmarks',next)
    bookmark(next)
    say(persistent?(removing?tr('已取消收藏'):tr('已加入我的收藏')):tr('此浏览器限制本地存储，仅在本次浏览中保留'))
  }
  useEffect(()=>{
    if(!notice)return
    const t=setTimeout(()=>say(''),1900)
    return ()=>clearTimeout(t)
  },[notice])
  useEffect(()=>{
    document.title=(reading?.item.title||issue?.title||topic?.title||(route.dossier&&tr(dossierTitle))||(page==='timeline'?tr('AI 时间胶囊'):tr(sections[page])))+' · ChronoAI'
  },[reading,issue,topic,page,route.dossier,language])
  useLayoutEffect(()=>{
    if(!history.state?.chrono)writeHistory('replaceState',{chrono:true})
    history.scrollRestoration='manual'
    const back=()=>{
      const next=read()
      const previous=routeRef.current
      if(next.page==='timeline'&&(previous.page!=='timeline'||next.filter.year!==previous.filter.year))
        scoreRef.current.year(next.filter.year,false)
      // Keep a language change across Back/Forward and in copied URLs.
      const url=new URL(location.href)
      if(url.protocol!=='file:'&&(locale!=='zh'||url.searchParams.has('lang')))url.searchParams.set('lang',locale)
      url.hash=hash(next,new URLSearchParams(url.hash.split('?')[1]).get('event')||undefined)
      if(url.href!==location.href)writeHistory('replaceState',history.state,url.href)
      setReading(restoreDetail());setFinder(false);setMenu(false);setRoute(next)
      takeMore(history.state?.take||16)
      const y=history.state?.y
      requestAnimationFrame(()=>{
        if(next.beat && y==null)document.getElementById('records-index')?.scrollIntoView({block:'start',behavior:'instant'})
        else window.scrollTo({top:y??0,behavior:'instant'})
      })
    }
    const scroll=()=>{setPinned(window.scrollY>30);setTop(window.scrollY>740)}
    const sameTab=(event:StorageEvent)=>{
      if(event.key==='chronicle-v1-bookmarks')bookmark(localRead('bookmarks',[]))
    }
    if(read().beat&&!history.state?.y)
      requestAnimationFrame(()=>document.getElementById('records-index')?.scrollIntoView({block:'start',behavior:'instant'}))
    window.addEventListener('popstate',back);window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('storage',sameTab)
    return ()=>{window.removeEventListener('popstate',back);window.removeEventListener('scroll',scroll);window.removeEventListener('storage',sameTab)}
  },[])
  useEffect(()=>{
    const onKey=(event:KeyboardEvent)=>{
      if(event.isComposing)return
      if(event.key==='Escape'&&menu){setMenu(false);menuRef.current?.querySelector('button')?.focus()}
      const input=event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement
      if(reading)return
      if((event.key.toLowerCase()==='k'&&(event.metaKey||event.ctrlKey))||(!input&&event.key==='/'&&!event.altKey&&!event.metaKey&&!event.ctrlKey)){
        event.preventDefault();setMenu(false);setFinder(f=>!f)
      }
    }
    const outside=(e:PointerEvent)=>{if(menu&&!menuRef.current?.contains(e.target as Node))setMenu(false)}
    document.addEventListener('keydown',onKey)
    document.addEventListener('pointerdown',outside)
    return ()=>{document.removeEventListener('keydown',onKey);document.removeEventListener('pointerdown',outside)}
  },[reading,menu])

  const remember=()=>writeHistory('replaceState',{...history.state,chrono:true,y:window.scrollY,take})
  const goto=(s:State,position:'start'|'filter'|'keep'='start')=>{
    if(!reading)remember()
    if(s.page==='timeline'&&(s.filter.year!==filter.year||page!=='timeline'))score.year(s.filter.year)
    const h=hash(s)
    if(location.hash!==h){
      const method=reading?'replaceState':'pushState'
      writeHistory(method,{chrono:true,take:16},h)
    }
    setReading(null);setFinder(false);setMenu(false);setRoute(s);takeMore(16)
    if(position==='start')window.scrollTo({top:0,behavior:'instant'})
    else scrollToFilters(position==='filter')
    requestAnimationFrame(()=>{
      const title=document.querySelector('main')
      if(position==='start'&&title instanceof HTMLElement){
        title.setAttribute('tabindex','-1');title.focus({preventScroll:true})
      }
      if(h===location.hash)rememberAfter()
    })
  }
  function rememberAfter(){writeHistory('replaceState',{...history.state,chrono:true,y:window.scrollY})}
  const section=(page:Page)=>goto({...home,page})
  const goIssue=(id?:string,year?:string,field?:Field,reverse=false)=>{
    const ref=page==='issues'&&!issue?{field:route.field,y:window.scrollY}:history.state?.issueIndex
    goto({...home,page:'issues',issue:id,field:id?(field??route.field):field,filter:{year},desc:reverse},id&&id===issue?.id?'keep':'start')
    if(id&&ref)writeHistory('replaceState',{...history.state,issueIndex:ref})
  }
  const backIssues=()=>{
    const ref=history.state?.issueIndex
    goIssue(undefined,undefined,ref?.field??route.field)
    if(ref)requestAnimationFrame(()=>{window.scrollTo({top:ref.y,behavior:'instant'});rememberAfter()})
  }
  const openDossier=()=>goto({...home,page:'reports',dossier:true})
  const changeReports=(beat?:ReportType)=>{
    if(!reading)remember()
    const next={...home,page:'reports' as const,beat}
    if(hash(next)!==location.hash)writeHistory(reading?'replaceState':'pushState',{chrono:true},hash(next))
    setReading(null);setRoute(next)
    requestAnimationFrame(()=>{
      const section=document.getElementById('records-index')
      if(reading&&section){
        section.setAttribute('tabindex','-1')
        section.focus({preventScroll:true})
      }
      section?.scrollIntoView({block:'start',behavior:'instant'})
      rememberAfter()
    })
  }
  const explore=(filter:Filter)=>goto({...home,filter},'filter')
  const filterTopics=(field?:Field)=>goto({...home,page:'topics',field})
  const goTopic=(id?:string)=>{
    const ref=page==='topics'&&!topic?{y:window.scrollY,field:route.field}:history.state?.topicIndex
    const field=page==='topics'&&(!id||route.field===getTopic(id)?.field)?route.field:undefined
    goto({...home,page:'topics',topic:id,field})
    if(id&&ref&&ref.field===field)writeHistory('replaceState',{...history.state,topicIndex:ref})
    else if(!id&&ref&&ref.field===field)requestAnimationFrame(()=>{window.scrollTo({top:ref.y,behavior:'instant'});rememberAfter()})
  }
  const open=(e:Item,group:Item[],mode:Reading['mode']='read')=>{
    setFinder(false);setMenu(false)
    remember()
    writeHistory('pushState',{detail:true,chrono:true,group:group.map(g=>g.id),take,mode,y:window.scrollY},hash(route,e.id))
    setReading({item:e,group,mode})
  }
  const followStory=(item:Item,group:Item[])=>{
    if(!reading)return open(item,group)
    writeHistory('replaceState',{...history.state,group:group.map(entry=>entry.id),mode:'read'},hash(route,item.id))
    setReading({item,group,mode:'read'})
  }
  const move=useCallback((e:Item)=>{
    writeHistory('replaceState',{...history.state},hash(route,e.id))
    setReading(r=>r&&({...r,item:e}))
  },[route])
  function close(){
    if(addressable&&history.state?.detail) history.back()
    else {setReading(null);writeHistory('replaceState',{chrono:true},hash(route))}
  }
  function random(){
    const pool=events.filter(e=>e.id!==reading?.item.id)
    const item=pool[Math.floor(Math.random()*pool.length)]
    if(reading)move(item);else open(item,events,'random')
  }
  const nav=pageSet.map(k=>
    <a href={'#'+k} key={k} aria-current={page===k?'page':undefined} onClick={ev=>{
        if(ev.ctrlKey||ev.metaKey||ev.shiftKey)return
        ev.preventDefault();section(k)
      }}>{tr(sections[k])}</a>)
  return <>
    <header className={pinned?'pinned':''}>
      <a className="skip" href="#content" onClick={ev=>{
      ev.preventDefault();const start=document.querySelector<HTMLElement>('main')
      start?.setAttribute('tabindex','-1');start?.focus()
    }}>{tr('跳到正文')}</a>
      <div className="bound head-inner">
        <a className="brand" href="#timeline" aria-label={tr('ChronoAI 时间胶囊首页')} onClick={ev=>{ev.preventDefault();section('timeline')}}><Brand/></a>
        <nav aria-label={tr('主导航')} className="main-nav">{nav}</nav>
        <div className="head-right">
          <LanguagePicker change={changeLanguage}/>
          <MusicButton score={score} mini/>
          <button className="search" aria-label={tr('搜索事件')} title={tr('搜索事件 (⌘ K)')} onClick={()=>{setMenu(false);setFinder(true)}}>
            <Search size={17}/><span>{tr('搜索事件')}</span><kbd>{/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
          <button className={'saved-nav'+(page==='saved'?' here':'')} title={tr('我的收藏')} aria-label={tr('我的收藏，')+countEntries(saved.length)} onClick={()=>section('saved')}>
            <Bookmark size={20} fill={page==='saved'?'currentColor':'none'}/>{!!saved.length&&<span>{saved.length}</span>}
          </button>
          <div className="mobile" ref={menuRef}>
            <button className="icon-control" aria-expanded={menu} aria-label={menu?tr('关闭菜单'):tr('打开菜单')} onClick={()=>setMenu(!menu)}>{menu?<X size={22}/>:<Menu size={22}/>}</button>
            {menu&&<nav aria-label={tr('移动端导航')}>{nav}</nav>}
          </div>
        </div>
      </div>
    </header>
    {page==='timeline'||page==='saved'?<main id="content">
      {page==='timeline'&&<Hero dossier={openDossier} reports={()=>section('reports')} lead={story=>open(eventOf(story.lead),featureEntries(story))} play={()=>open(major[0],major,'play')} random={random}/>}
      <Archive score={score} filter={filter} desc={desc} savedOnly={page==='saved'} open={open} take={take} more={()=>takeMore(n=>n+Math.min(n,96))}
        change={(f,d=desc)=>goto({...route,filter:f,desc:d},'keep')} list={list} setList={changeView} saved={saved} toggle={toggle}
        exportSaved={exportMarkdown} goHome={()=>section('timeline')}/>
    </main>:route.dossier?<Dossier open={open} back={()=>section('reports')}/>:page==='reports'?<Reports dossier={openDossier} active={route.beat} change={changeReports} open={open} saved={saved} toggle={toggle}/>
      :page==='issues'?issue?<IssueView key={issue.id} issue={issue} year={filter.year} desc={desc} go={goIssue} back={backIssues} open={open} dossier={openDossier}/>:<IssueIndex field={route.field} go={goIssue}/>
      :page==='topics'?topic?<Reader topic={topic} open={open} field={route.field} goTopic={goTopic}/>:<TopicIndex goTopic={goTopic} field={route.field} select={filterTopics}/>:
      page==='atlas'?<Atlas open={open} explore={explore}/>:<About explore={explore} goTopic={goTopic}/>}
    <footer className="bound">
      <span>ChronoAI <i/> {tr('封存于')} {dateText(cutoff)}</span>
      <button onClick={()=>section('about')}>{tr('编选说明与资料下载')}<ChevronRight size={15}/></button>
    </footer>
    {top&&<button className="to-top arrow" aria-label={tr('回到页首')} title={tr('回到页首')} onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><ArrowUp size={18}/></button>}
    {finder&&<Finder goIssue={goIssue} initial={filter.q} close={()=>setFinder(false)} open={open} all={q=>explore({q})}/>}
    {reading&&<Detail goIssue={goIssue} item={reading.item} group={reading.group} saved={saved.includes(reading.item.id)} toggle={toggle}
      mode={reading.mode} move={move} follow={followStory} dossier={route.dossier?undefined:openDossier} browse={changeReports} close={close} goTopic={goTopic} random={random} findTag={q=>explore({q})}/>}
    {score.state==='failed'&&<div role="alert" className="toast player-error">
      {choose('未能播放配乐，请再次点播放。','Music unavailable. Press play to retry.','Musique indisponible. Relancez la lecture.')}
      <button onClick={score.toggle}><MusicButtonIcon size={16}/>{tr('播放')}</button>
      <button aria-label={tr('关闭')} onClick={score.dismiss}><X size={18}/></button>
    </div>}
    {!reading&&notice&&<div role="status" className="toast"><Check size={15}/>{notice}</div>}
  </>
}
