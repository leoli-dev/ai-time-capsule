import { locale, tr, countMatches, countEntries } from './i18n.ts'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, Copy, ExternalLink,
  Link, Pause, Play, RotateCcw, Search, Shuffle, Sparkles, X } from 'lucide-react'
import { events, eventOf } from './archive'
import { accessNote } from './publication'
import { reportName, reportIndex, seriesOf, type ReportType } from './reports'
import { dossierPosts } from './dossier'
import { Evidence, Steps } from './Newsroom'
import { dateText, discovery, isHighlight, type Item } from './schema'
import { CategoryLabel, Cover, Dialog, Dismiss, Mark, Save, colorOf } from './ui'
import { connected, findIssues } from './issues'
import { readingOrder, topics } from './topics'

export function Finder({close,open,all,goIssue,initial=''}:{goIssue:(id?:string)=>void,close:()=>void,open:(e:Item,group:Item[])=>void,all:(q:string)=>void,initial?:string}){
  const [query,setQuery]=useState(initial)
  const [index,setIndex]=useState(0)
  const q=query.trim(), input=useRef<HTMLInputElement>(null)
  const recommend=[tr('圣诞节'),tr('影子公司'),'Hugging Face',tr('AI 婚礼'),tr('AI 干坏事'),tr('AI 自己的新闻'),'ChatGPT','Claude Code','DeepSeek','OpenClaw','MCP','Skills','Astra','Opus','Mythos',tr('黎曼猜想')]
  const {hits,query:subject}=useMemo(()=>q?discovery(events,q):{query:'',hits:['xmas-rumours','shadow-team','hf-incident','ai-wedding','chatgpt','riemann','r1','claude-code','claw','mythos'].map(eventOf)},[q])
  const matches=useMemo(()=>findIssues(subject),[subject])
  const selected=hits[index]
  function update(s:string){setQuery(s);setIndex(0);input.current?.focus()}
  const results=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{if(results.current)results.current.scrollTop=0},[q])
  return <Dialog css="search-dialog" label={tr('搜索档案')} close={close}>
    <div className="search-box">
      <Search size={21}/>
      <input ref={input} data-first-focus type="text" role="combobox" autoComplete="off" maxLength={80}
          value={query} aria-label={tr('搜索事件、模型或研究者')} aria-autocomplete="list" aria-expanded={!!hits.length}
          aria-controls="found" aria-activedescendant={selected?'found-'+selected.id:undefined}
          placeholder={tr('搜索事件、模型、机构或研究者…')} onChange={e=>update(e.target.value)}
          onKeyDown={e=>{
            if(e.nativeEvent.isComposing)return
            if(!hits.length){
              if(e.key==='Enter'&&matches.length){e.preventDefault();goIssue(matches.length===1?matches[0].id:undefined)}
              return
            }
            if(e.key==='ArrowUp'||e.key==='ArrowDown'){
              e.preventDefault()
              const next=(index+(e.key==='ArrowUp'?-1:1)+hits.length)%hits.length
              setIndex(next);document.getElementById('found-'+hits[next].id)?.scrollIntoView({block:'nearest'})
            }
            if(e.key==='Enter'&&selected){
              e.preventDefault()
              if((e.metaKey||e.ctrlKey)&&q)all(subject)
              else open(selected,q?hits:events)
            }
          }}/>
      {!!query&&<button className="icon-control" aria-label={tr('清空搜索')} onClick={()=>update('')}><X size={16}/></button>}
      <button className="esc" aria-label={tr('关闭搜索')} onClick={close}>Esc</button>
    </div>
    {!q&&<div className="search-recs"><strong>{tr('探索关键词')}</strong>
      <div>{recommend.map(s=><button key={s} onClick={()=>update(s)}>{s}</button>)}</div></div>}
    {!!matches.length&&<div className="found-questions">
      {matches.length<=6&&matches.slice(0,2).map(t=><button key={t.id} onClick={()=>goIssue(t.id)}>
        <span>{tr('相关问题')}</span>{t.title}<ArrowUpRight size={14}/></button>)}
      {matches.length>2&&<button onClick={()=>goIssue()}><span>{tr('问题索引')}</span>{tr('浏览全部问题')} <ArrowRight size={14}/></button>}
    </div>}
    <div className="found-head">
      <span role="status">{q?(subject===q?countMatches(hits.length):tr('相关「')+subject+tr('」 · ')+countEntries(hits.length)):tr('推荐阅读')}</span>
      {q&&hits.length>0&&<button onClick={()=>all(subject)}>{tr('在时间轴中查看')} <ArrowRight size={14}/></button>}
    </div>
    <div className="found" ref={results} id="found" role="listbox" aria-label={tr('搜索结果')}>
      {hits.map((e,i)=><button key={e.id} role="option" id={'found-'+e.id} aria-selected={i===index} tabIndex={-1}
        onClick={()=>open(e,q?hits:events)} className="mini" style={colorOf(e.cat)}
        onPointerMove={ev=>{if(ev.pointerType==='mouse'&&ev.movementY!==0)setIndex(i)}}>
        <span className="mini-mark"><Mark name={e.art}/></span>
        <span className="mini-caption"><strong>{e.title.split(/(Hugging Face|智能体)/).map((part,n)=>n%2?<span key={n} className="keep-term">{part}</span>:part)}</strong><small>{dateText(e.date)}<i/>{reportIndex.has(e.id)&&<>{reportName(e.id)}<i/></>}{e.org}</small></span>
        <CategoryLabel cat={e.cat}/><ChevronRight size={16}/>
      </button>)}
    </div>
    {!hits.length&&!matches.length&&<div className="empty"><Search size={28}/><h2>{tr('没有找到相符的事件')}</h2><p>{tr('试试更短的名称，或用空格分隔多个关键词。')}</p>
      <button className="text-control" onClick={()=>update('')}>{tr('清空搜索')}</button></div>}
    <div className="search-help"><span><ArrowUp size={13}/><ArrowDown size={13}/>{tr('选择')}</span><span>{tr('↵　阅读事件')}</span><span>{tr('Ctrl / ⌘ + ↵　查看全部')}</span></div>
  </Dialog>
}

type DetailProps={goIssue:(id:string)=>void,item:Item,group:Item[],saved:boolean,toggle:(id:string)=>void,
  dossier?:()=>void,follow:(item:Item,group:Item[])=>void,browse:(key:ReportType)=>void,goTopic:(id:string)=>void,move:(e:Item)=>void,close:()=>void,
  mode:'read'|'play'|'random',random:()=>void,findTag:(tag:string)=>void}
const duration=15000

function Cite({e}:{e:Item}){
  const [state,setState]=useState<'idle'|'ok'|'text'>('idle')
  const local=window.location.protocol==='file:'
  const track=reportIndex.get(e.id)
  const section=dossierPosts.has(e.id)?'reports/christmas':track?'reports'+(seriesOf(e.id)?'':'/'+track):'timeline'
  const txt=local?e.title+tr('（')+dateText(e.date)+tr('）\n')+e.org+'\n'+e.sources.map(([t,u])=>t+'\n'+u).join('\n'):
    location.origin+location.pathname+'?lang='+locale+'#'+section+'?event='+encodeURIComponent(e.id)
  useEffect(()=>{
    if(state!=='ok')return
    const handle=setTimeout(()=>setState('idle'),2300);return ()=>clearTimeout(handle)
  },[state])
  return <>
    <button className="text-control" onClick={async()=>{
      if(state==='text'){setState('idle');return}
      try{await navigator.clipboard.writeText(txt);setState('ok')}catch{setState('text')}
    }}>{state==='ok'?<Check size={16}/>:local?<Copy size={16}/>:<Link size={16}/>}
      {state==='ok'?tr('已复制'):local?tr('复制引文'):tr('复制链接')}</button>
    {state==='text'&&<label className="manual-copy">{tr('选择并复制下方内容')}
      <textarea readOnly value={txt} rows={3} onFocus={ev=>ev.target.select()}/></label>}
  </>
}
export function Detail({goIssue,item:e,group,saved,toggle,goTopic,move,follow,browse,dossier,close,mode,random,findTag}:DetailProps){
  const track=reportIndex.get(e.id)
  const story=seriesOf(e.id)
  const related=topics.filter(t=>readingOrder(t).includes(e.id))
  const i=group.indexOf(e),prev=group[i-1],next=group[i+1]
  const player=mode==='play', isRandom=mode==='random'
  const [playing,setPlaying]=useState(player)
  const [ended,setEnded]=useState(false)
  const [speed,setSpeed]=useState(1)
  const [menu,setMenu]=useState(false)
  const [pageHidden,setHidden]=useState(document.hidden)
  const menuBox=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(menu)menuBox.current?.querySelector<HTMLElement>('[aria-current=true]')?.scrollIntoView({block:'center'})
  },[menu])
  const elapsed=useRef(0)
  const fill=useRef<HTMLDivElement>(null)
  const scroller=useRef<HTMLDivElement>(null)
  const stop=()=>setPlaying(false)
  const navigate=useCallback((item:Item|undefined)=>{
    if(!item)return
    setEnded(false);setMenu(false)
    move(item)
  },[move])
  useLayoutEffect(()=>{
    scroller.current?.scrollTo({top:0})
    elapsed.current=0
    if(fill.current)fill.current.style.transform='scaleX(0)'
  },[e])
  function playPause(){
    if(ended){navigate(group[0]);setPlaying(true);return}
    setMenu(false);setPlaying(p=>!p)
  }
  useEffect(()=>{
    const handle=()=>setHidden(document.hidden)
    document.addEventListener('visibilitychange',handle)
    return ()=>document.removeEventListener('visibilitychange',handle)
  },[])
  useEffect(()=>{
    if(!playing||menu||pageHidden||!player)return
    let prevTime=performance.now(),id:number
    const tick=(t:number)=>{
      elapsed.current+=Math.max(0,Math.min(250,t-prevTime))*speed
      prevTime=t
      const progress=Math.min(elapsed.current/duration,1)
      if(fill.current)fill.current.style.transform='scaleX('+progress+')'
      if(progress>=1){
        if(next)navigate(next)
        else{setPlaying(false);setEnded(true)}
      }else id=requestAnimationFrame(tick)
    }
    id=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(id)
  },[playing,menu,pageHidden,player,speed,navigate,next,e])
  useEffect(()=>{
    const keys=(ev:KeyboardEvent)=>{
      if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.target instanceof HTMLTextAreaElement)return
      if(ev.key==='Escape'&&menu){ev.preventDefault();setMenu(false);return}
      if(ev.key==='ArrowLeft'){ev.preventDefault();navigate(prev)}
      if(ev.key==='ArrowRight'){ev.preventDefault();navigate(next)}
      if(ev.code==='Space'&&player&&!(ev.target instanceof HTMLAnchorElement||ev.target instanceof HTMLButtonElement)){
        ev.preventDefault();playPause()
      }
    }
    document.addEventListener('keydown',keys)
    return ()=>document.removeEventListener('keydown',keys)
  })
  return <Dialog css="detail" label={e.title} close={close}>
    <div className="detail-bar">
      <div className="issue">
        {player?<><Sparkles size={16}/><button type="button" onClick={()=>{stop();setMenu(t=>!t)}} aria-expanded={menu}>{tr('里程碑回放')} <ChevronDown size={14}/></button></>:
          isRandom?<><Shuffle size={16}/>{tr('随机探索')}</>:track?<button className="track-button" type="button"
            aria-label={tr('查看全部')+reportName(e.id)} onClick={()=>browse(track)}>
            {reportName(e.id)}<ArrowUpRight size={14}/></button>:<><BookOpen size={16}/>{tr('事件档案')}</>}
        <span>{i+1} / {group.length}</span>
      </div>
      <div className="detail-btns"><Save item={e} saved={saved} toggle={toggle} wide/><Dismiss onClick={close}/></div>
    </div>
    {player&&<div className="progress"><div ref={fill}/></div>}
    {menu&&<div className="play-menu" ref={menuBox}>
      {group.map((entry,n)=><button key={entry.id} aria-current={entry===e} onClick={()=>{
        if(entry===e)setMenu(false);else navigate(entry)
      }}><span>{n+1}</span><time>{dateText(entry.date)}</time>{entry.title}</button>)}
    </div>}
    <div className="detail-scroll" tabIndex={0} data-first-focus ref={scroller}
      onScroll={ev=>{if(ev.currentTarget.scrollTop>25&&playing)stop()}}
      onPointerDown={ev=>{if((ev.target as HTMLElement).closest('a,button,textarea'))stop()}}>
      <Cover id={e.id} art={e.art} large/>
      <article className="sheet" aria-live="polite" key={e.id} style={colorOf(e.cat)}>
        <div className="sheet-meta"><time dateTime={dateText(e.date,'-')}>{dateText(e.date)}</time>
          <CategoryLabel cat={e.cat}/>{isHighlight(e)&&<span className="star-tag"><Sparkles size={14}/>{tr('里程碑')}</span>}</div>
        <h2>{e.title}</h2>
        <div className="byline"><span>{e.org}</span><span>{e.status}</span></div>
        <p>{e.intro}</p>
        <h3>{tr('为什么重要')}</h3>
        <p>{e.insight}</p>
        {story&&!player&&!isRandom&&<div className="inline-trace">
          <h3>{tr('事件进展')} <small>2026</small></h3>
          <Steps story={story} current={e.id} open={follow}/>
        </div>}
        {story?.lead===e.id&&<Evidence story={story}/>}
        {dossier&&dossierPosts.has(e.id)&&<button className="related dossier-more" onClick={dossier}><BookOpen size={16}/>{tr('圣诞帖核查 · 对照 18 条说法')}<ArrowUpRight size={16}/></button>}
        <div className="tags">{Array.from(new Set(e.tags)).map(tag=><button key={tag} title={tr('搜索 ')+tag} onClick={()=>findTag(tag)}># {tag}</button>)}</div>
        <div className="sheet-line"><h3>{tr('资料来源')} <em>{e.sources.length}</em></h3><Cite e={e}/></div>
        {e.sources.map(([t,url])=><a href={url} key={url} rel="noopener noreferrer" target="_blank" className="source" onFocus={stop}>
          <span>{t}<small>{new URL(url).hostname.replace(/^www\./,'')}{accessNote(url)&&tr(' · 访问可能受限')}</small></span><ExternalLink size={16}/></a>)}
        {!!connected.get(e.id)?.length&&<><h3 className="in-topics">{tr('相关问题')}</h3>
          {connected.get(e.id)!.map(t=><button className="related issue-related" key={t.id} onClick={()=>goIssue(t.id)}>
            <span>{t.title}</span><ArrowUpRight size={16}/></button>)}</>}
        {related.length>0&&<><h3 className="in-topics">{tr('收录于专题')}</h3>
          {related.map(t=><button className="related" key={t.id} onClick={()=>goTopic(t.id)}>
            <BookOpen size={15}/>{t.title}<ArrowUpRight size={16}/></button>)}</>}
      </article>
    </div>
    <div className="detail-bottom">
      <button type="button" disabled={!prev} title={prev?.title} onClick={()=>navigate(prev)}><ArrowLeft size={17}/>{tr('上一条')}</button>
      {player?<div className="player">
        <button type="button" className="play-btn" onClick={playPause} title={tr('空格键切换播放')}>
          {ended?<RotateCcw size={16}/>:playing?<Pause fill="currentColor" size={14}/>:<Play fill="currentColor" size={14}/>}
          {ended?tr('重播'):playing?tr('暂停'):tr('播放')}</button>
        <button title={tr('切换播放速度')} onClick={()=>setSpeed(s=>s===1?1.5:s===1.5?2:s===2?.5:1)}>{speed}×</button></div>:
        isRandom?<button type="button" className="repeat" onClick={random}><Shuffle size={16}/>{tr('再来一条')}</button>:
        <span className="key-help">{tr('←　→　切换事件')}</span>}
      <button type="button" disabled={!next} title={next?.title} onClick={()=>navigate(next)}>{tr('下一条')}<ArrowRight size={17}/></button>
    </div>
  </Dialog>
}
