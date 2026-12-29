import { tr, countEntries, countRecords } from './i18n.ts'
import { type CSSProperties } from 'react'
import { ArrowDownWideNarrow, ArrowLeft, ArrowRight, ArrowUpRight, ArrowUpWideNarrow, Download, FileText } from 'lucide-react'
import { eventOf, events, months } from './archive'
import { byField, connected, fields, fieldKeys, issueEntries, issueNote, issues, type Field, type Issue } from './issues'
import { dateText, years, type Item } from './schema'
import { issueCSV, issueText, fileTypes } from './publication'
import { toFile } from './Read'
import { FieldSelector, MiniEntry } from './ui'

const color=(key:Field)=>({'--tint':fields[key].color} as CSSProperties)
const fmt=(n:number)=>String(n).padStart(2,'0')
const grouped=fieldKeys.map(key=>({key,list:byField(key)}))
const counts=new Map(issues.map(i=>[i,years.map(yr=>i.ids.filter(id=>eventOf(id).year===yr).length)]))
const highest=Math.max(...Array.from(counts.values()).flat())
const amount=(n:number)=>({'--strength':Math.round(9+45*Math.sqrt(n/highest))+'%'} as CSSProperties)
const across=(links:Issue[])=>new Set(links.flatMap(v=>v.ids))
type Go=(id?:string,year?:string,field?:Field,desc?:boolean)=>void
type Open=(item:Item,group:Item[])=>void

function Activity({records,field}:{records:Set<string>,field?:Field}){
  const points=months.map(m=>events.filter(e=>e.date.startsWith(m.key)&&records.has(e.id)).length)
  const scale=Math.max(...points)
  return <figure className="issue-volume" style={field?color(field):undefined}>
    <figcaption><span>{field?fields[field].name:tr('全档案')} {tr('· 月度收录')}</span><strong>{countEntries(records.size)}</strong></figcaption>
    <svg viewBox="0 0 398 59" role="img" aria-label={tr('从 2022 年 11 月至 2026 年 12 月，每月最多选录 ')+countEntries(scale)}>
      {points.map((n,i)=><rect key={i} rx="1.5" x={i*8} width={5} y={58-Math.max(1,n/scale*55)} height={Math.max(1,n/scale*55)}
        fill="var(--tint)" opacity={n ? .5+n/scale*.5 : .14}><title>{dateText(months[i].key)} · {countEntries(n)}</title></rect>)}
    </svg>
    <div><span>2022.11</span><span>2026.12</span></div>
  </figure>
}

export function IssueIndex({field,go}:{field?:Field,go:Go}){
  const groups=grouped.filter(g=>!field||g.key===field)
  const shown=groups.flatMap(g=>g.list)
  return <main id="content" className="bound sub-page issues-page">
    <div className="sub-intro issue-intro"><div>
      <h1>{tr('问题索引')}</h1>
      <p>{tr('从')} {fieldKeys.length} {tr('个方向、')}{issues.length} {tr('个问题回看这四年。选择一个问题读完整经过，或点年份下的数字，查看那一年的事件。')}</p>
      <div className="issue-exports">
        <button className="text-control" onClick={()=>toFile(tr('ChronoAI-问题索引.csv'),issueCSV(events),fileTypes.csv)}><Download size={15}/>{tr('导出全部 CSV')}</button>
        <button className="text-control" onClick={()=>toFile(tr('ChronoAI-问题索引.md'),issueText(events),fileTypes.md)}><FileText size={15}/>{tr('导出阅读索引')}</button>
      </div></div><Activity field={field} records={across(shown)}/>
    </div>
    <FieldSelector label={tr('选择问题方向')} field={field} select={f=>go(undefined,undefined,f)}/>
    <div className="issue-caption"><p role="status">{shown.length} {tr('个问题 ·')} {tr(issueNote)}{tr('圆点表示该年未选录。')}</p>
      <div className="intensity">{tr('少')}{[1,3,6,10,highest].map((n,i)=><i key={i} style={amount(n)}/>)}{tr('多')}</div>
    </div>
    <div className="question-matrix">
      <div className="q-line q-years" aria-hidden="true"><span>{tr('问题')}</span>{years.map(y=><span key={y}>{y}</span>)}<span>{tr('合计')}</span></div>
      {groups.map(({key,list})=><section key={key} className="q-group" style={color(key)} aria-labelledby={'field-'+key}>
        <h2 id={'field-'+key}><i/>{fields[key].name} <small>{fields[key].note}</small></h2>
        {list.map(q=><div className="q-line q-record" key={q.id}>
          <h3><button onClick={()=>go(q.id,undefined,field)}><span>{fmt(issues.indexOf(q)+1)}</span>{q.title}<ArrowUpRight size={16}/></button></h3>
          {counts.get(q)!.map((n,i)=>n?<button type="button" key={i} className="q-count" style={amount(n)}
            aria-label={q.title+' '+years[i]+tr(' 年，')+countEntries(n)} onClick={()=>go(q.id,years[i],field)}>{n}</button>:
            <span key={i} className="q-none" aria-hidden="true">·</span>)}
          <button type="button" className="q-total" aria-label={q.title+tr(' 共 ')+countEntries(q.ids.length)} onClick={()=>go(q.id,undefined,field)}>{q.ids.length}</button>
        </div>)}
      </section>)}
    </div>
  </main>
}

function related(q:Issue){
  const shared=new Map<Issue,number>()
  for(const id of q.ids)for(const other of connected.get(id)??[]){
    if(other!==q)shared.set(other,(shared.get(other)??0)+1)
  }
  return [...shared].sort((a,b)=>b[1]-a[1]).slice(0,3)
}
export function IssueView({issue:q,year,desc,go,back,open,dossier}:{issue:Issue,year?:string,desc:boolean,go:Go,back:()=>void,open:Open,dossier:()=>void}){
  const totals=counts.get(q)!
  const current=years.find(y=>year===y&&totals[years.indexOf(y)])
  const group=issueEntries(q,eventOf,current,desc)
  const others=related(q)
  return <main id="content" className="bound sub-page question-view" style={color(q.field)}>
    <div className="question-nav"><button className="text-control" onClick={back}><ArrowLeft size={16}/>{tr('问题索引')}</button>
      <button className="text-control" onClick={()=>toFile('ChronoAI-'+q.id+(current?'-'+current:'')+'.csv',
        issueCSV(events,[{...q,ids:group.map(e=>e.id)}]),fileTypes.csv)}><Download size={15}/>{tr('导出')} {countEntries(group.length)}</button></div>
    <div className="question-head">
      <div><span>{fmt(issues.indexOf(q)+1)}</span><i/>{fields[q.field].name}</div>
      <h1>{q.title}</h1><p>{q.intro}</p>
      {q.id==='lab-voices'&&<button className="text-control" onClick={dossier}>{tr('查阅圣诞帖的 18 条核查记录')} <ArrowUpRight size={16}/></button>}
    </div>
    <div className="q-period" role="group" aria-label={tr('按问题年份筛选')}>
      <button aria-pressed={!current} onClick={()=>go(q.id,undefined,undefined,desc)}>{tr('全期')}<span>{q.ids.length}</span></button>
      {years.map((y,i)=><button key={y} className="q-period-year" disabled={!totals[i]} aria-pressed={current===y}
        onClick={()=>go(q.id,current===y?undefined:y,undefined,desc)}>{y}
        <span>{totals[i]||'—'}</span><i style={{width:totals[i]/Math.max(...totals)*100+'%'}}/></button>)}
    </div>
    <div className="q-results">
      <span role="status">{current?current+tr(' 年'):tr('全部年份')} · {countRecords(group.length)}</span>
      <button className="text-control" onClick={()=>go(q.id,current,undefined,!desc)}>{desc?<ArrowDownWideNarrow size={16}/>:<ArrowUpWideNarrow size={16}/>}{desc?tr('最新在前'):tr('最早在前')}</button>
    </div>
    <div className="q-list">
      {group.map(e=><MiniEntry item={e} key={e.id} open={()=>open(e,group)}/>)}
    </div>
    {others.length>0&&<section className="q-related"><h2>{tr('从相同事件继续追问')}</h2>
      {others.map(([item,n])=><button key={item.id} onClick={()=>go(item.id)}>
        <span>{item.title}</span><small>{n} {tr('条交集')}</small><ArrowRight size={17}/></button>)}
    </section>}
  </main>
}
