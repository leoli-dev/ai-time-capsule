import { tr } from './i18n.ts'
import { ArrowUpRight, ChevronRight, Download } from 'lucide-react'
import { eventOf, events } from './archive'
import { reportIndex, reportName, reportTypes, series, typeKeys, type ReportType, type Series } from './reports'
import { dateText, type Item } from './schema'
import { asCSV, fileTypes } from './publication'
import { DossierLink } from './ClaimReview'
import { toFile } from './Read'
import { colorOf, Cover, Mark, Save } from './ui'

const archive = events.filter(e=>reportIndex.has(e.id)).reverse()
export const reportEntries=(active?:ReportType)=>active?archive.filter(e=>reportIndex.get(e.id)===active):archive
type Open = (item:Item,group:Item[])=>void
export const featureEntries=(s:Series)=>s.steps.map(([id])=>eventOf(id))
export function Steps({story,current,open}:{story:Series,current?:string,open:Open}){
  const entries=featureEntries(story)
  return <div className={'trace trace-'+story.key} role="group" aria-label={story.label+tr('进展')}>
    {story.steps.map(([id,label],i)=>{
      const entry=entries[i]
      return <button type="button" key={id} title={entry.title} aria-current={id===current?'step':undefined}
        aria-label={dateText(entry.date)+' '+label} onClick={()=>open(entry,entries)}>
        <time dateTime={dateText(entry.date,'-')}>{dateText(entry.date).slice(5)}</time>
        <i aria-hidden="true"/><span>{label}</span>
      </button>
    })}
  </div>
}
export function Evidence({story}:{story:Series}){
  const g=story.graphic
  const reference=eventOf(g.source)
  const [title,url]=reference.sources[0]
  return <figure className={'evidence trace-'+story.key} aria-label={g.title}>
    <figcaption>
      <strong>{g.title}</strong>
      <a href={url} target="_blank" rel="noopener noreferrer" title={title}>
        {g.publisher} · {dateText(reference.date)}<ArrowUpRight size={13} aria-hidden="true"/>
      </a>
    </figcaption>
    <div className="evidence-body">
      <div className="evidence-marks" aria-hidden="true" style={{gridTemplateColumns:'repeat('+g.columns+',1fr)'}}>
        {Array.from({length:g.total/g.scale},(_,i)=><i key={i} className={i<g.count/g.scale?'lit':undefined}/>)}
      </div>
      <div className="evidence-number">
        <span>{g.qualifier} <b>{g.count}</b> {g.unit}</span>
        <small>{g.context}</small>
      </div>
    </div>
    <div className="evidence-key">{g.key}</div>
  </figure>
}
type Props={
  dossier:()=>void, open:Open, active?:ReportType, change:(k?:ReportType)=>void,
  saved:string[],toggle:(id:string)=>void
}
export function Reports({dossier,open,active,change,saved,toggle}:Props){
  const list=reportEntries(active)
  const name=active?reportTypes[active].name:tr('事件追踪')
  return <main id="content" className="bound sub-page reports">
    <div className="sub-intro">
      <h1>{tr('事件追踪')}</h1>
      <p>{tr('从实验室到真实世界，追问 AI 做了什么、谁参与其中，又留下了哪些证据。')}</p>
    </div>
    <DossierLink show={dossier}/>
    <section className="leads" aria-label={tr('重点事件')}>
      {series.map(story=><article className={'report-feature trace-'+story.key} key={story.key}>
        <div className="report-front">
          <Cover id={story.cover} art={eventOf(story.lead).art}/>
          <div className="feature-intro">
            <h2><button type="button" className="card-hit" onClick={()=>open(eventOf(story.lead),featureEntries(story))}>
              {story.title}<ArrowUpRight size={21}/>
            </button></h2>
            <p>{story.overview}</p>
          </div>
        </div>
        <Steps story={story} open={open}/>
      </article>)}
    </section>
    <section className="records-index" aria-labelledby="report-heading" id="records-index">
      <div className="reports-heading">
        <h2 id="report-heading">{tr('按类型查阅')}</h2>
        <button type="button" className="text-control" onClick={()=>toFile('ChronoAI-'+name+'.csv',asCSV([...list].reverse(),true),fileTypes.csv)}>
          <Download size={16}/>{tr('导出')} {list.length} {tr('条记录')}
        </button>
      </div>
      <div role="group" aria-label={tr('追踪类型')} className="report-filters">
        {[undefined,...typeKeys].map(k=><button type="button" key={k??'all'} aria-pressed={k===active}
          className="filter" onClick={()=>change(k===active?undefined:k)}>
          {k?reportTypes[k].name:tr('全部')}<span>{k?reportTypes[k].ids.length:archive.length}</span>
        </button>)}
      </div>
      <p className="records-note" role="status">{active?reportTypes[active].note:tr('按日期从近到远排列。同一事件的披露、调查和后续处置可能各占一条。')}</p>
      <div className="report-list">
        {list.map(e=><article key={e.id} data-report={e.id} className="report-row" style={colorOf(e.cat)}>
          <time dateTime={dateText(e.date,'-')}>{dateText(e.date)}</time>
          <span className="mini-mark" aria-hidden="true"><Mark name={e.art}/></span>
          <h3><button className="card-hit" onClick={()=>open(e,list)}>{e.title}</button></h3>
          <span className="report-kind">{reportName(e.id)}</span>
          <span className="report-evidence">{e.status}</span>
          <Save item={e} saved={saved.includes(e.id)} toggle={toggle}/>
          <ChevronRight className="row-more" aria-hidden="true" size={17}/>
        </article>)}
      </div>
    </section>
  </main>
}
