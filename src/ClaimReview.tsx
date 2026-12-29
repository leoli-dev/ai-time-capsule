import { tr } from './i18n.ts'
import { useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowUpRight, ArrowRight, ChevronDown, Download, FileText } from 'lucide-react'
import { eventOf, events } from './archive'
import { type Item } from './schema'
import { dossierTitle, dossierIntro, dossierIds, dossierNote, postTrail, clocks, stamp, claims, claimCounts, witnesses, contextFiles, verdicts, verdictKeys, firms, type Claim, type Verdict, type ClockKey } from './dossier'
import { dossierCSV, dossierText, fileTypes } from './publication'
import { toFile } from './Read'

const chain=dossierIds.map(eventOf)
const accent=(key:Verdict)=>({'--sign':verdicts[key].color} as CSSProperties)
const claimKey=(c:Claim)=>firms.indexOf(c.firm)+'-'+c.n
const pad=(n:number)=>String(n).padStart(2,'0')

function Signal(){
  return <svg className="signal" viewBox="-166 -166 332 332" aria-hidden="true">
    <defs>
      <radialGradient id="snowcore"><stop stopColor="#c4ffff"/><stop offset=".14" stopColor="#a4edff" stopOpacity=".89"/><stop offset=".58" stopColor="#409bc9" stopOpacity=".11"/><stop offset="1" stopColor="#499cff" stopOpacity="0"/></radialGradient>
      <linearGradient id="ice-line" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7fd5ec"/><stop offset=".6" stopColor="#74bacf"/><stop offset="1" stopColor="#e1fffa"/></linearGradient>
    </defs>
    <g fill="none" stroke="#74c3e3" strokeOpacity=".23">
      {[47,87,127,151].map(r=><circle key={r} r={r} strokeDasharray={r%3?'1 4':'none'}/>)}
      <ellipse rx="163" ry="64" transform="rotate(-23)"/><ellipse rx="163" ry="64" transform="rotate(38)"/>
    </g>
    {[0,1,2,3,4,5].map((n)=><g transform={'rotate('+n*60+')'} key={n}>
      <path d="M0 -135V0L31 -54 -31 -54 0 0M-5 -46V-85L-21 -101V-122M5 -46V-85L21 -101V-122M-30 -119L0 -89 30 -119M-45 -65L0 -110 45 -65" stroke="url(#ice-line)" strokeWidth="1.1" fill="none" opacity=".83"/>
      {[-1,1].map(side=><path key={side} d="M0 -28L48 -76H60M23 -51V-74L48 -99M0 -43L32 -75V-91M43 -71V-84M0 -54L20 -74" transform={'scale('+side+' 1)'} stroke="#9ad8fc" strokeWidth="1.1" fill="none" opacity=".74"/>)}
      {[[-48,-99],[48,-99],[-30,-119],[30,-119],[-21,-101],[21,-101],[0,-88],[0,-48]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i<2?2.1:1.42} fill="#d3f3ff"/>)}
      {[[-21,-122],[0,-136],[21,-122]].map(([x,y],p)=><g key={p} transform={'translate('+x+' '+y+')'}>
        <circle r="11" fill="url(#snowcore)"/><circle r="3.2" fill="#dcfbff"/>
      </g>)}
    </g>)}
    <circle r="53" fill="url(#snowcore)"/>
  </svg>
}

export function DossierLink({show}:{show:()=>void}){
  return <button type="button" className="dossier-link" onClick={show}>
    <Signal/>
    <span><small>{tr('12.24 — 12.25　/　X 原帖追踪')}</small>
      <strong>{tr(dossierTitle)}</strong><span>{tr('沿着 4 条原帖，核对 18 个说法')}</span>
    </span><ArrowUpRight size={22} aria-hidden="true"/>
  </button>
}

type Open=(e:Item,group:Item[])=>void
export function Dossier({open,back}:{open:Open,back:()=>void}){
  const [zone,clock]=useState<ClockKey>('beijing')
  const [filter,narrow]=useState<Verdict>()
  const [expanded,setExpanded]=useState<Set<string>>(()=>new Set(claims.filter(c=>c.n===1).map(claimKey)))
  const list=claims.filter(c=>!filter||c.state===filter)
  const allOpen=list.every(c=>expanded.has(claimKey(c)))
  const view=(id:string)=>open(eventOf(id),chain)
  const focus=(c:Claim)=>{
    const key=claimKey(c)
    narrow(undefined)
    setExpanded(new Set([...expanded,key]))
    requestAnimationFrame(()=>{
      const el=document.getElementById('claim-'+key)
      el?.scrollIntoView({block:'center'})
      el?.querySelector('button')?.focus({preventScroll:true})
    })
  }
  return <main id="content" className="bound story-page">
    <div className="story-nav">
      <button onClick={back}><ArrowLeft size={16}/>{tr('事件追踪')}</button>
      <button onClick={()=>toFile(tr('ChronoAI-圣诞帖核查.md'),dossierText(events),fileTypes.md)}><FileText size={15}/>{tr('导出全文')}</button>
    </div>
    <div className="dossier-banner">
      <Signal/>
      <div className="story-kicker">{tr('2026.12.24 — 12.25　/　X 原帖追踪')}</div>
      <h1>{tr(dossierTitle)}</h1><p>{tr(dossierIntro)}</p>
    </div>
    <section className="story-phase" aria-labelledby="trace-title">
      <div className="story-row">
        <h2 id="trace-title">{tr('从发帖到核查')} <small>{tr('9 小时 33 分')}</small></h2>
        <div className="zone-switch" role="group" aria-label={tr('选择显示时区')}>
          {(Object.keys(clocks) as ClockKey[]).map(k=><button key={k} aria-pressed={zone===k} onClick={()=>clock(k)}>{clocks[k].name}</button>)}
        </div>
      </div>
      <div className="post-trail">
        {postTrail.map(p=><article key={p.id}>
          <time dateTime={p.time}>{stamp(p.time,zone)}</time><div className="trail-rule"/>
          <h3><button onClick={()=>view(p.id)}>{p.role} <ArrowRight size={15}/></button></h3>
          <p>{p.note}</p>
          <a href={eventOf(p.id).sources[0][1]} target="_blank" rel="noopener noreferrer" aria-label={tr('在 X 查看 ')+p.account+tr(' 的')+p.role}>{p.account} <ArrowUpRight size={14}/></a>
        </article>)}
      </div>
    </section>
    <section className="story-phase" aria-labelledby="witness-title">
      <h2 id="witness-title">{tr('还有三篇更早的署名帖')}</h2>
      <p className="story-note">{tr('亲历、资料综述与行业预警能回答不同的问题。这三篇都早于 Binkg 的传闻合集。')}</p>
      <div className="witnesses">{witnesses.map(p=><button key={p.id} onClick={()=>view(p.id)}>
        <span>{p.caption}</span><strong>{p.label}<ArrowUpRight size={16}/></strong><span>{p.note}</span>
      </button>)}</div>
    </section>
    <section className="story-phase court-context" aria-labelledby="court-title">
      <h2 id="court-title">{tr('宣誓陈述能说明什么？')}</h2>
      <p className="story-note">{tr('四州诉讼的材料在圣诞帖之前已公开。12 月 28 日，路透社对照七名研究人员的陈述与公司回应。文件可以查证，部分指控仍有争议，无法据此确认帖中的匿名消息。')}</p>
      <div>{contextFiles.map(id=><button key={id} aria-label={tr('12 月 ')+eventOf(id).date.slice(6)+tr(' 日，')+eventOf(id).title} onClick={()=>view(id)}><span>12.{eventOf(id).date.slice(6)}</span>{eventOf(id).title}<ArrowUpRight size={16}/></button>)}</div>
    </section>
    <section id="claim-table" className="story-phase" aria-labelledby="checks-title">
      <div className="story-row"><h2 id="checks-title">{tr('18 条说法逐项核对')}</h2>
        <button className="text-control" onClick={()=>toFile(tr('ChronoAI-圣诞帖核查.csv'),dossierCSV(events),fileTypes.csv)}><Download size={15}/>{tr('导出核查表')}</button></div>
      <p className="story-note">{tr(dossierNote)}</p>
      <div className="check-map">{firms.map(f=><div key={f}><strong>{f}</strong><div>
        {claims.filter(c=>c.firm===f).map(c=><button key={c.n} style={accent(c.state)} onClick={()=>focus(c)} title={c.ask}
          aria-label={f+tr(' 第 ')+c.n+tr(' 条，')+verdicts[c.state].label+tr('，')+c.ask}>{pad(c.n)}</button>)}
      </div></div>)}</div>
      <div className="evidence-filters" role="group" aria-label={tr('按核查结论筛选')}>
        <button className="filter" aria-pressed={!filter} onClick={()=>narrow(undefined)}>{tr('全部')} {claims.length}</button>
        {verdictKeys.map(k=><button className="filter" key={k} aria-pressed={filter===k} onClick={()=>narrow(filter===k?undefined:k)}
          style={accent(k)}><i/>{verdicts[k].label} {claimCounts[k]}</button>)}
      </div>
      <div className="check-sort">
        <span role="status">{filter?verdicts[filter].help:tr('选择编号可以跳到对应的证据。')}</span>
        <button onClick={()=>setExpanded(new Set(allOpen?[]:list.map(claimKey)))}>{allOpen?tr('全部收起'):tr('全部展开')}</button>
      </div>
      {firms.map(f=>{
        const rows=list.filter(c=>c.firm===f)
        return rows.length>0&&<div className="claim-group" key={f}>
          <h3>{f} <span>{rows.length}</span></h3>
          {rows.map(c=>{
            const id=claimKey(c),on=expanded.has(id)
            return <article className="claim-item" id={'claim-'+id} key={id} style={accent(c.state)}>
              <h4><button aria-expanded={on} aria-controls={'evidence-'+id} onClick={()=>{
                const next=new Set(expanded)
                if(on)next.delete(id);else next.add(id)
                setExpanded(next)
              }}>
                <span className="claim-index">{pad(c.n)}</span><span className="claim-question">{c.ask}</span>
                <span className="claim-state"><i/>{verdicts[c.state].label}</span><ChevronDown size={18}/>
              </button></h4>
              <div className="claim-notes" hidden={!on} id={'evidence-'+id}>
                <p>{c.note}</p>
                <div>{c.ids.map(id=><button key={id} onClick={()=>view(id)}>{eventOf(id).title}<ArrowUpRight size={14}/></button>)}</div>
              </div>
            </article>
          })}
        </div>
      })}
    </section>
  </main>
}
