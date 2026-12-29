import { tr, choose as inLanguage, displayMonth, countEntries } from './i18n.ts'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, Download, FileText, LibraryBig, Link2, TableProperties, X } from 'lucide-react'
import { categories, cats, type Category, cutoff, dateText, dayText, type Filter, type Item, select, years } from './schema'
import { eventOf, events, months, officialCount, major } from './archive'
import { readingOrder, topics, topicsFor, type Topic } from './topics'
import { CategoryLabel, colorOf, Cover, FieldSelector, MiniEntry } from './ui'
import { issues, fieldKeys, fields, type Field } from './issues'
import { ModelTracks } from './ModelTracks'
import { asCSV, asJSON, collectionText, fileTypes, flaggedCount, dossierCSV, dossierText, issueCSV, issueText, referenceCSV, reportText, responseDate, savedText, topicText } from './publication'
import { PosterButton } from './PosterView'
import notices from '../THIRD-PARTY-NOTICES.txt?raw'

export const toFile = (name:string,body:string,type='text/plain;charset=utf-8')=>{
  const url=URL.createObjectURL(new Blob([body],{type}))
  const a=document.createElement('a')
  a.href=url
  a.download=name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2500)
}
export function exportMarkdown(entries:Item[]){
  toFile(tr('ChronoAI-我的收藏.md'),savedText(entries),fileTypes.md)
}
function exportCSV(){toFile(tr('ChronoAI-事件索引.csv'),asCSV(events),fileTypes.csv)}

type Methods={open:(e:Item,group:Item[])=>void,explore:(f:Filter)=>void,goTopic:(id?:string)=>void}
export function TopicIndex({goTopic,field,select}:Pick<Methods,'goTopic'>&{field?:Field,select:(field?:Field)=>void}){
  const list=topicsFor(field)
  return <main id="content" className="bound sub-page topic-index">
    <div className="sub-intro"><h1>{tr('专题选集')}</h1>
      <p role="status">{field?fields[field].name+' · '+list.length+tr(' 篇专题，')+fields[field].note+tr('。'):tr('从 ')+fieldKeys.length+tr(' 个方向读 ')+topics.length+tr(' 篇专题，沿着每篇文章的线索回到事件和原始资料。')}</p>
    </div>
    <FieldSelector label={tr('选择专题方向')} field={field} select={select}/>
    <div className="topic-grid">
      {list.map(t=><article key={t.id} className="topic-card">
        <Cover art={t.image} id={t.image}/>
        <div className="topic-caption">
          <span><BookOpen size={15}/>{fields[t.field].name}　{t.chapters.length} {tr('节')}　{readingOrder(t).length} {tr('条事件')}</span>
          <h2><button type="button" className="card-hit" onClick={()=>goTopic(t.id)}>{t.title} <ArrowUpRight size={20}/></button></h2>
          <p>{t.question}</p>
        </div>
      </article>)}
    </div>
  </main>
}
export function Reader({topic:t,open,goTopic,field}:Pick<Methods,'goTopic'|'open'>&{topic:Topic,field?:Field}){
  const list=topicsFor(field)
  const order=readingOrder(t).map(eventOf), next=list[(list.indexOf(t)+1)%list.length]
  const [active,setActive]=useState(0)
  const jump=(i:number)=>{
    const part=document.getElementById('part-'+i)
    part?.scrollIntoView({block:'start'})
    part?.focus({preventScroll:true})
  }
  useEffect(()=>{
    const parts=Array.from(document.querySelectorAll<HTMLElement>('.chapters section'))
    const refresh=()=>{
      const threshold=Math.max(180,window.innerHeight*.25)
      const count=parts.filter(el=>el.getBoundingClientRect().top<=threshold).length
      setActive(Math.max(0,count-1))
    }
    refresh()
    window.addEventListener('scroll',refresh,{passive:true})
    window.addEventListener('resize',refresh)
    return ()=>{window.removeEventListener('scroll',refresh);window.removeEventListener('resize',refresh)}
  },[t])
  return <main id="content" className="bound sub-page reader">
    <div className="reader-nav">
      <button className="text-control back" onClick={()=>goTopic()}><ArrowLeft size={17}/>{tr('专题选集')}</button>
      <button className="text-control" type="button" title={tr('将本篇文章、记录和来源保存为 Markdown')}
        onClick={()=>toFile('ChronoAI-'+t.title+'.md',topicText(t,eventOf),fileTypes.md)}><Download size={16}/>{tr('导出本篇')}</button>
    </div>
    <div className="reader-lead">
      <div><p className="overline">{fields[t.field].name}　/　{order.length} {tr('条事件')}</p>
        <h1>{t.title}</h1><p>{t.question}</p></div>
      <Cover art={t.image} id={t.image} large/>
    </div>
    <div className="reader-columns">
      <nav aria-label={tr('本篇目录')} className="contents">
        <strong>{tr('本篇目录')}</strong>
        {t.chapters.map((ch,i)=><button key={ch.title} aria-current={active===i?'location':undefined} onClick={()=>jump(i)}>{ch.title}</button>)}
      </nav>
      <label className="chapter-select">
        <span>{tr('目录')}</span><strong>{String(active+1).padStart(2,'0')}　{t.chapters[active]?.title}</strong><ChevronDown size={16}/>
        <select aria-label={tr('跳转到章节')} value="" onChange={e=>{if(e.target.value)jump(Number(e.target.value))}}>
          <option disabled value="">{tr('本篇目录')}</option>
          {t.chapters.map((ch,i)=><option value={i} key={ch.title}>{i+1}　{ch.title}</option>)}
        </select>
      </label>
      <article className="chapters">
        <p className="standfirst">{t.standfirst}</p>
        {t.chapters.map((ch,i)=><section key={ch.title} id={'part-'+i} tabIndex={-1}>
          <h2><span>{String(i+1).padStart(2,'0')}</span>{ch.title}</h2>
          <p>{ch.note}</p>
          <div className="story-events">
            {ch.ids.map(id=><MiniEntry key={id} item={eventOf(id)} open={e=>open(e,order)}/>)}
          </div>
        </section>)}
        <aside className="after"><b>{tr('继续追问')}</b><p>{t.after}</p></aside>
        <button className="next-topic" onClick={()=>goTopic(next.id)}><span>{tr('下一篇')}　<strong>{next.title}</strong></span><ArrowRight size={21}/></button>
      </article>
    </div>
  </main>
}

function Heatmap({explore}:Pick<Methods,'explore'>){
  const matrix=cats.map(cat=>years.map(year=>select(events,{year,cat}).length))
  const max=Math.max(...matrix.flat())
  return <section className="viz heatmap">
    <h2>{tr('每年的关注点')}</h2><p>{tr('颜色越亮，同类收录越多。选择一个数字，查看构成它的原始事件。')}</p>
    <div className="mat-wrap">
      <table><caption className="sr-only">{tr('各年份和类别的归档数量')}</caption>
        <thead><tr><th scope="col">{tr('类别')}</th>{years.map(year=><th key={year} scope="col"><button onClick={()=>explore({year})}>{year}</button></th>)}<th scope="col">{tr('合计')}</th></tr></thead>
        <tbody>
          {cats.map((cat,i)=><tr key={cat} style={colorOf(cat)}>
            <th scope="row"><button onClick={()=>explore({cat})}><CategoryLabel cat={cat}/></button></th>
            {years.map((year,j)=><td key={year}>
              <button className="tile" disabled={!matrix[i][j]} onClick={()=>explore({year,cat})}
                aria-label={year+tr(' 年，')+categories[cat].label+' '+countEntries(matrix[i][j])} style={{'--density':(matrix[i][j]/max)*42+6+'%'} as CSSProperties}>{matrix[i][j]||'–'}</button>
            </td>)}
            <td><button onClick={()=>explore({cat})}>{matrix[i].reduce((a,b)=>a+b,0)}</button></td>
          </tr>)}
          <tr><th scope="row">{tr('合计')}</th>
            {years.map(year=><td key={year}><button onClick={()=>explore({year})}>{select(events,{year}).length}</button></td>)}
            <td><button onClick={()=>explore({})}>{events.length}</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
}

export function Atlas({explore,open}:Pick<Methods,'explore'|'open'>){
  const [cat,setCat]=useState<Category>()
  const volume=(m:typeof months[number])=>cat?m.counts[cat]:m.total
  const max=Math.max(...months.map(volume))
  const limit=Math.max(3,Math.ceil(max/3)*3)
  const [selected,choose]=useState(months.length-1)
  const [hover,over]=useState(-1)
  const shown=hover>=0?hover:selected, current=months[shown]
  const month=months[selected], box=useRef<HTMLDivElement>(null)
  const filter={year:month.key.slice(0,4),month:month.key.slice(4),cat}
  const items=select(events,filter)
  const label=(m:typeof month)=>displayMonth(m.key)
  useEffect(()=>{
    const btn=box.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if(btn&&box.current)box.current.scrollLeft=btn.offsetLeft-box.current.clientWidth/2
  },[selected])
  return <main id="content" className="bound sub-page atlas">
    <div className="sub-intro with-side">
      <div><h1>{tr('数据图谱')}</h1><p>{tr('对照产品的发布节奏，查看')} {events.length} {tr('条事件的月度与年度分布。图中数量仅代表本选集的收录范围。')}</p></div>
      <div className="atlas-actions">
        <PosterButton/>
        <button type="button" className="pill" onClick={exportCSV}><Download size={16}/>{tr('下载数据')}</button>
      </div>
    </div>
    <ModelTracks open={open}/>
    <section className="viz">
      <div className="viz-head"><h2>{tr('每月事件分布')}</h2><span><b>{label(current)}</b>　{countEntries(volume(current))}</span></div>
      <div className="legend" role="group" aria-label={tr('图表类别')}>
        <button className="filter" aria-pressed={!cat} onClick={()=>setCat(undefined)}>{tr('全部')}</button>
        {cats.map(c=><button key={c} style={colorOf(c)} className="filter" aria-pressed={cat===c} onClick={()=>setCat(v=>v===c?undefined:c)}><CategoryLabel cat={c}/></button>)}
      </div>
      <div className="graph-holder" ref={box}>
        <div className="graph">
          {[0,1,2,3].map(n=><div key={n} className="gridline" aria-hidden="true" style={{bottom:n/3*100+'%'}}><span>{n*limit/3}</span></div>)}
          {months.map((m,i)=><div key={m.key} className="bar-wrap">
            <button className="bar" aria-pressed={selected===i} aria-label={label(m)+tr('，')+countEntries(volume(m))} onClick={()=>choose(i)}
              onFocus={()=>over(i)} onBlur={()=>over(-1)} onPointerEnter={()=>over(i)} onPointerLeave={()=>over(-1)}
              onKeyDown={e=>{
                if(!['ArrowLeft','ArrowRight'].includes(e.key))return
                e.preventDefault()
                const next=Math.max(0,Math.min(months.length-1,i+(e.key==='ArrowLeft'?-1:1)))
                choose(next);box.current?.querySelectorAll('button')[next].focus()
              }}>
              {cats.map(c=><i key={c} style={{height:(cat&&c!==cat?0:100*m.counts[c]/limit)+'%',background:categories[c].color}}/>)}
            </button>
            {(i===0||m.key.endsWith('01')||m.key.endsWith('07'))&&
              <span className="bar-time">{m.key.endsWith('07')?tr('7 月'):m.key.slice(0,4)}</span>}
          </div>)}
        </div>
      </div>
      <p className="graph-hint">{tr('选择柱线查看当月记录。2022 年从 11 月 30 日起，2026 年截至 12 月 28 日。')}</p>
      <div className="month-head"><h3>{label(month)}<small>　{countEntries(items.length)}</small></h3>
        {!!items.length&&<button className="text-control" onClick={()=>explore(filter)}>{tr('在时间轴中查看')} <ArrowUpRight size={16}/></button>}</div>
      <div className="month-picks">{items.map(e=><MiniEntry key={e.id} item={e} open={()=>open(e,items)} showYear={false}/>)}</div>
      {!items.length&&<p className="short-empty">{tr('这个月没有收录')}{cat?categories[cat].label:''}{tr('事件。')}<button onClick={()=>{if(cat)setCat(undefined);else choose(months.length-1)}}>{cat?tr('查看全部类别'):tr('回到最近月份')}</button></p>}
    </section>
    <Heatmap explore={explore}/>
  </main>
}

export function About({explore,goTopic}:Pick<Methods,'explore'|'goTopic'>){
  const [done,setDone]=useState(false)
  return <main id="content" className="bound sub-page about">
    <div className="sub-intro"><h1>{tr('关于这枚时间胶囊')}</h1>
      <p>{dateText(events[0].date)} — {dateText(cutoff)}　{tr('/　封存版')}</p></div>
    <div className="about-content">
      <article>
        <h2>{tr('一份能回到原文的编年选集')}</h2>
        <p>{tr('2022 年 11 月 30 日，ChatGPT 以研究预览的方式面向公众开放。四年后的书桌上，AI 可以操作电脑、协助研究，甚至和数学家一起写出形式化证明。这份选集收录')} {events.length} {tr('个节点，编为')} {topics.length} {tr('篇专题。')}</p>
        <p>{tr('时间胶囊停在')} {dayText(cutoff)}{tr('。选编时，我们关注能带来新能力或新用法、改变模型获取条件、影响行业治理，或留下可核查科研成果的事件。对可能引发损害的事故和模型表现出的意外行为，我们也收录了当事人的原始记录与后续调查。覆盖范围侧重中英文资料可核实的事件，取舍会受公开程度和资料可得性影响。')}</p>
        <h2>{tr('怎样阅读一条记录')}</h2>
        <p>{tr('每条记录把当时发生的事与编者解读分开。全站列出')} {officialCount} {tr('个不同的资料链接，优先选择论文、发布机构、官方代码仓库和正式公告。部分历史节点以当事人回顾或同期报道补充。厂商评测保留为厂商主张，研究预印本、形式化核验与奖项决定分别标出。')}</p>
        <p>{tr('日期以相应公告、论文首次提交、期刊发表或规则适用日为准。原型出现、正式定名、资格开放和正式商用有时相隔数月。各机构采用的时区不同，个别记录可能与读者当地日期相差一天。网页后续更新也可能改变日期或访问条件。')}</p>
        <p>{tr('「开放权重」表示有可获取的模型参数，许可条件随项目而变。能下载参数不代表获得完整训练数据、可自由商用或满足严格开源定义。专题')} <button className="inline-link" onClick={()=>goTopic('weights')}>{tr('谁能拥有一个模型？')}</button>{tr('讨论了这些差异。')}</p>
        <h2>{tr('怎样读懂一场事故')}</h2>
        <p>{tr('「事件追踪」分开记录现实事故、行为实验、智能体活动、人机关系，人为滥用与误传，以及业界声音。每条注明调查、披露或报道状态。公司说明、个人自述和法院裁决能提供的证据不同。模拟环境中的威胁、生成但未执行的计划和真实的越权行动也要分别看待。')}</p>
        <p>{tr('同一事件可能在发生、披露和复盘时各占一条。看看')} <button className="inline-link" onClick={()=>goTopic('boundaries')}>{tr('Hugging Face 事件')}</button> {tr('如何逐步查清，再对照')} <button className="inline-link" onClick={()=>goTopic('agent-life')}>{tr('智能体的湖畔婚礼')}</button>{tr('中人和模型各自做过的事。检索支持「ChatGPT 婚礼」等通俗说法，正文保留实际涉及的模型或产品名称。')}</p>
        <p>{tr('圣诞帖核查按北京时间、加州当地时间和 UTC 对照 X 原帖。中文转述里的 18 条说法分别列明可核查部分、缺少的证据和对未来的判断。查看')} <button className="inline-link" onClick={()=>goTopic('inside-labs')}>{tr('实验室专题')}</button>{tr('，从署名发言读到调查材料。')}</p>
        <h2>{tr('怎样核查数学成果')}</h2>
        <p>{tr('证明助手检查特定定义和命题下的推导。人还需要确认陈述对应原问题，并理解证明的核心。克雷数学研究所的奖项另有发表、时间与学界接受度条件。可对照')} <button className="inline-link" onClick={()=>goTopic('proof')}>{tr('数学专题')}</button> {tr('中的证明原件、独立核验与研究所声明。')}</p>
        <h2>{tr('分类与统计')}</h2>
        <p>{tr('每条事件只计入一个主要类别，相关术语可通过搜索跨类查找。')}{major.length} {tr('个里程碑是从全表中再次选出的短篇回顾。时间尺按年份等距，模型对照图按实际日期等距，月度分布图按自然月等距，所有统计均来自本站记录。')}</p>
        <p>{tr('问题索引从')} {fieldKeys.length} {tr('个方向提出')} {issues.length} {tr('个问题。同一事件可能与多个问题相关，因此不同问题的条数不能直接相加。颜色深浅只表示本版的收录密度，不能用来推断现实中的事故发生率或全球研究活动总量。')}</p>
        <div className="key-list">{cats.map(cat=><button key={cat} onClick={()=>explore({cat})}>
          <CategoryLabel cat={cat}/><span>{categories[cat].note}</span><ChevronRight size={16}/></button>)}</div>
        <h2>{tr('资料与图像')}</h2>
        <p>{tr('本站可脱网浏览和检索。收藏与视图偏好仅保存在当前浏览器，移动离线文件或改用其他浏览器前，可在收藏页导出清单。外部链接需要联网，部分期刊可能要求订阅。导出资料包括编者撰写的记录和原文链接。')}</p>
        <p>{tr('出处索引按引用逐行列出对应事件、专题章节、网址和访问记录。')}{responseDate.replaceAll('-','.')} {tr('自动检查时，有')} {flaggedCount(events)} {tr('个链接未返回 HTTP 200，已标注「访问可能受限」。状态码只反映当次请求，无法判断全文是否公开或观点是否成立。')}</p>
        <p>{inLanguage(
          '档案以中文编写，英文和法文译文由模型辅助生成，经过部分校订。链接指向原始资料，查证时请以原文为准。五首年度配乐由 OpenAI Sound 根据年度回顾生成，经过剪辑和循环处理。',
          'The archive was written in Chinese. Machine-assisted English and French translations have been selectively edited. Check the original linked sources for precise wording. OpenAI Sound generated five instrumental pieces from the annual reviews. Each piece was edited to loop.',
          'Les archives ont été rédigées en chinois. Les traductions assistées par IA en anglais et en français ont fait l’objet d’une révision partielle. Consultez les sources originales pour vérifier les formulations. OpenAI Sound a généré cinq pièces instrumentales à partir des bilans annuels. Chacune a été montée pour être jouée en boucle.'
        )} <a className="inline-link" href="https://github.com/leoli-dev/ai-time-capsule" target="_blank" rel="noopener noreferrer">{inLanguage('在 GitHub 查看源码','Source code on GitHub','Code source sur GitHub')} <ArrowUpRight size={14}/></a></p>
        <p>{tr('主视觉和部分事件封面使用 AI 生成的示意图，其余纹理由代码绘制。它们不作为史料。品牌图形来自 Lobe Icons，界面图标来自 Lucide，西文字体为 Manrope 和 Space Grotesk。商标归各自权利人所有。')}</p>
        <details className="third-party"><summary>{tr('第三方字体、图标及代码许可')}</summary><pre lang="en">{notices}</pre></details>
      </article>
      <aside>
        <LibraryBig size={24}/><h3>{tr('带走这份档案')}</h3>
        <p>{tr('包括')} {events.length} {tr('条记录、关键词、时间与原始出处。导出语言随界面切换。')}</p>
        <button onClick={exportCSV}><TableProperties size={17}/>{tr('下载 CSV 索引')} <Download size={16}/></button>
        <button onClick={()=>toFile(tr('ChronoAI-出处索引.csv'),referenceCSV(events),fileTypes.csv)}>
          <Link2 size={17}/>{tr('出处索引 CSV')} <Download size={16}/></button>
        <button onClick={()=>{toFile(tr('ChronoAI-完整档案.json'),asJSON(events),fileTypes.json);setDone(true)}}>
          <FileText size={17}/>{tr('完整档案 JSON')} {done?<Check size={16}/>:<Download size={16}/>}</button>
        <button onClick={()=>toFile(tr('ChronoAI-编年索引.md'),collectionText(events),fileTypes.md)}>
          <BookOpen size={17}/>{tr('编年索引 Markdown')} <Download size={16}/></button>
        <button onClick={()=>toFile(tr('ChronoAI-事件追踪.md'),reportText(events),fileTypes.md)}>
          <BookOpen size={17}/>{tr('事件追踪 Markdown')} <Download size={16}/></button>
        <button onClick={()=>toFile(tr('ChronoAI-问题索引.csv'),issueCSV(events),fileTypes.csv)}>
          <TableProperties size={17}/>{tr('问题索引 CSV')} <Download size={16}/></button>
        <button onClick={()=>toFile(tr('ChronoAI-问题索引.md'),issueText(events),fileTypes.md)}>
          <BookOpen size={17}/>{tr('问题索引 Markdown')} <Download size={16}/></button>
        <button onClick={()=>toFile(tr('ChronoAI-圣诞帖核查.csv'),dossierCSV(events),fileTypes.csv)}>
          <TableProperties size={17}/>{tr('圣诞帖核查 CSV')} <Download size={16}/></button>
        <button onClick={()=>toFile(tr('ChronoAI-圣诞帖核查.md'),dossierText(events),fileTypes.md)}>
          <BookOpen size={17}/>{tr('圣诞帖核查 Markdown')} <Download size={16}/></button>
        {done&&<div className="saved-note">{tr('已生成档案')} <button aria-label={tr('收起提示')} onClick={()=>setDone(false)}><X size={12}/></button></div>}
      </aside>
    </div>
  </main>
}
