import { displayMonth, locale, tr } from './i18n.ts'
import { annual } from './years.ts'
import { postTrail, witnesses, contextFiles, claims, claimCounts, verdicts, verdictKeys, firms, stamp, dossierNote, dossierTitle, dossierIntro } from './dossier.ts'
import { categories, cutoff, dateText, highlights, start, type Item } from './schema.ts'
import { topics, readingOrder, type Topic } from './topics.ts'
import { issues, fields, issueNote, fieldKeys, byField, type Issue } from './issues.ts'
import { tracks } from './tracks.ts'
import { reportTypes, reportName, reportIndex, series, typeKeys } from './reports.ts'
import responseLog from '../research/link-status.json' with {type:'json'}

const responses:Record<string,number> = responseLog.responses
export const responseDate=responseLog.date
export const accessNote=(url:string)=>responses[url]!==undefined && responses[url]!==200
export const flaggedCount=(events:Item[])=>new Set(events.flatMap(e=>e.sources.map(([,url])=>url).filter(accessNote))).size

export const fileTypes={
  csv:'text/csv;charset=utf-8', json:'application/json', md:'text/markdown;charset=utf-8',
}
export const asJSON=(events:Item[])=>JSON.stringify({
  from:dateText(start,'-'),asOf:dateText(cutoff,'-'), locale,
  yearInReview:Object.fromEntries(Object.entries(annual).map(([year,story])=>{
    const [title,summary,music,direction]=story[locale]
    return [year,{title,summary,music,direction,events:story.events}]
  })),
  categories, events, topics, fields, issues, tracks, highlights, reportTypes, series, christmas:{title:tr(dossierTitle),method:tr(dossierNote),postTrail,witnesses,contextFiles,claims,verdicts}, linkChecks:responseLog
},null,2)+'\n'

const encodeTable=(rows:string[][])=>'\ufeff'+rows.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')

export function referenceCSV(events:Item[]){
  const chapters=new Map<string,string[]>()
  for(const t of topics)for(const chapter of t.chapters)for(const id of chapter.ids){
    const list=chapters.get(id)??[]
    list.push(t.title+' / '+chapter.title)
    chapters.set(id,list)
  }
  return encodeTable([
    [tr('事件日期'),tr('事件标识'),tr('事件名称'),tr('资料标题'),tr('域名'),tr('原文链接'),tr('自动检查日'),tr('HTTP 状态码'),tr('所属专题与章节')],
    ...events.flatMap(e=>e.sources.map(([title,url])=>[
      dateText(e.date,'-'),e.id,e.title,title,new URL(url).hostname,url,
      responses[url]===undefined?'':responseDate,String(responses[url]??''),(chapters.get(e.id)??[]).join('　·　')
    ]))
  ])
}

export function asCSV(events:Item[],withReports=false){
  const rows=[[tr('日期'),tr('事件标识'),tr('事件名称'),tr('分类'),tr('机构与研究者'),tr('公开状态'),tr('事件摘要'),tr('编者解读'),tr('关键词'),tr('资料来源')],
    ...events.map(e=>[dateText(e.date,'-'),e.id,e.title,categories[e.cat].label,e.org,e.status,e.intro,e.insight,e.tags.join(tr('、')),
      e.sources.map(s=>s[0]+' '+s[1]).join('\n')])]
  if(withReports)rows.forEach((row,i)=>row.splice(4,0,i?reportName(events[i-1].id):tr('追踪类型')))
  return encodeTable(rows)
}

const range=()=>tr('ChronoAI · AI 时间胶囊　/　')+dateText(start)+' — '+dateText(cutoff)
const note=()=>tr('日期依照相应公告、论文、回顾或适用日。研究手稿、形式核验和奖项决定分开记录。外部资料可能更新或需订阅。')
const article=(e:Item,heading='###')=>{
  const sources=e.sources.map(([t,u])=>'- ['+t.replace(/[\[\]]/g,'')+']('+u.replace(/\(/g,'%28').replace(/\)/g,'%29')+')').join('\n')
  return [heading+' '+dateText(e.date)+'　'+e.title,e.org+' · '+categories[e.cat].label+' · '+e.status,
    e.intro,tr('**为什么重要**　')+e.insight,tr('关键词　')+e.tags.join(tr('、')),sources].join('\n\n')
}
export function savedText(entries:Item[]){
  return [tr('# AI 时间胶囊 · 我的收藏'),range()+'　/　'+entries.length+tr(' 条记录'),...entries.map(e=>article(e,'##')),note()].join('\n\n')+'\n'
}
export function topicText(t:Topic,lookup:(id:string)=>Item){
  const sections=t.chapters.map((c,i)=>['## '+String(i+1).padStart(2,'0')+'　'+c.title,
    c.note, ...c.ids.map(id=>article(lookup(id)))].join('\n\n'))
  return ['# '+t.title,range()+'　/　'+fields[t.field].name+'　/　'+readingOrder(t).length+tr(' 条记录'),'> '+t.question,
    t.standfirst,...sections,tr('## 继续追问'),t.after,'---',note()].join('\n\n')+'\n'
}
export function collectionText(entries:Item[]){
  const s=[tr('# AI 时间胶囊 · 编年索引'),range()+'　/　'+entries.length+tr(' 条记录'),note()]
  let last=''
  for(const item of entries){
    const m=item.date.slice(0,6)
    if(last!==m)s.push('## '+displayMonth(m))
    s.push(article(item));last=m
  }
  return s.join('\n\n')+'\n'
}

export function reportText(events:Item[]){
  const lookup=new Map(events.map(e=>[e.id,e]))
  const result=[tr('# 事件追踪'),range()+'　/　'+reportIndex.size+tr(' 条记录'),
    tr('同一事件的初报、复盘与后续可能分列数条。每条都注明了事件的公开状态和资料来源。文末各组按时间先后排列。'),tr('## 重点事件')]
  for(const story of series){
    const graphic=story.graphic
    const reference=lookup.get(graphic.source)!
    result.push('### '+story.title,story.overview,
      '**'+graphic.title+'**　'+graphic.scope+'　['+graphic.publisher+' · '+dateText(reference.date)+tr(' 复盘](')+reference.sources[0][1]+')',
      story.steps.map(([id,label])=>{
      const e=lookup.get(id)!
      return '- '+dateText(e.date)+'　'+label+'　'+e.title
    }).join('\n'))
  }
  for(const key of typeKeys){
    const group=reportTypes[key]
    result.push('## '+group.name+'　/　'+group.ids.length+tr(' 条'),group.note,...group.ids.map(id=>article(lookup.get(id)!)))
  }
  return [...result,note()].join('\n\n')+'\n'
}
const hooks=(events:Item[])=>{
  const lookup=new Map(events.map(e=>[e.id,e]))
  return (key:string)=>lookup.get(key)!
}
export function dossierCSV(events:Item[]){
  const get=hooks(events)
  return encodeTable([
    [tr('原分组'),tr('组内编号'),tr('核对问题'),tr('证据状态'),tr('编者核对'),tr('可对照档案'),tr('资料链接'),tr('英文源帖'),tr('中文整理'),tr('封存日期')],
    ...claims.map(c=>[c.firm,String(c.n),c.ask,verdicts[c.state].label,c.note,
      c.ids.map(id=>get(id).title).join('\n'),Array.from(new Set(c.ids.flatMap(id=>get(id).sources.map(r=>r[1])))).join('\n'),
      get(postTrail[0].id).sources[0][1],get(postTrail[2].id).sources[0][1],dateText(cutoff,'-')])
  ])
}
export function dossierText(events:Item[]){
  const get=hooks(events)
  const contents=['# '+tr(dossierTitle),range(),tr(dossierIntro),tr('## 从发帖到核查'),tr('| 阶段 | X 原帖 | UTC | 北京 | 加州 |'),'| --- | --- | --- | --- | --- |']
  const cites=(id:string)=>get(id).sources.map(([t,url])=>'- ['+t.replace(/[\[\]]/g,'')+']('+url.replace(/\(/g,'%28').replace(/\)/g,'%29')+')').join('\n')
  const timeline=postTrail.map(p=>'| '+p.role+' | ['+p.account+']('+get(p.id).sources[0][1]+') | '+stamp(p.time,'utc')+' | '+stamp(p.time,'beijing')+' | '+stamp(p.time,'california')+' |')
  const sections=[contents.slice(0,4).join('\n\n'),[...contents.slice(4),...timeline].join('\n'),
    ...postTrail.map(p=>p.role+'　'+p.note),tr('## 其他三篇署名帖'),
    ...witnesses.map(w=>'### '+w.caption+'　'+w.label+'\n\n'+get(w.id).intro+'\n\n'+get(w.id).insight+'\n\n'+cites(w.id)),
    tr('## 同期的法院文件与后续报道'),tr('这些资料可以独立查阅，不能为帖子中的匿名消息背书。'),...contextFiles.map(id=>article(get(id))),
    tr('## 18 条说法逐项核对'),tr(dossierNote),verdictKeys.map(k=>'- '+verdicts[k].label+tr('（')+claimCounts[k]+tr(' 条）　')+verdicts[k].help).join('\n')]
  for(const f of firms)sections.push('### '+f,...claims.filter(c=>c.firm===f).map(c=>[
    '#### '+c.n+'. '+c.ask,'**'+verdicts[c.state].label+'**　'+c.note,
    Array.from(new Set(c.ids.flatMap(id=>cites(id).split('\n')))).join('\n')
  ].join('\n\n')))
  return [...sections,note()].join('\n\n')+'\n'
}
export function issueCSV(events:Item[],selection:Issue[]=issues){
  const get=hooks(events)
  return encodeTable([
    [tr('方向'),tr('问题标识'),tr('问题'),tr('导读'),tr('日期'),tr('事件标识'),tr('事件名称'),tr('公开状态'),tr('资料链接')],
    ...selection.flatMap(t=>t.ids.map(id=>{
      const e=get(id)
      return [fields[t.field].name,t.id,t.title,t.intro,dateText(e.date,'-'),e.id,e.title,e.status,e.sources.map(r=>r[1]).join('\n')]
    }))
  ])
}
export function issueText(events:Item[]){
  const get=hooks(events)
  const parts=[tr('# AI 时间胶囊 · 问题索引'),range()+'　/　'+issues.length+tr(' 个问题'),tr(issueNote)]
  for(const field of fieldKeys){
    parts.push('## '+fields[field].name,fields[field].note)
    for(const t of byField(field)){
      parts.push('### '+t.title,t.intro,t.ids.map(id=>{
        const e=get(id)
        return '- '+dateText(e.date)+'　'+e.title+tr('　（')+e.status+tr('）　')+e.sources.map(([title,url])=>
          '['+title.replace(/[\[\]]/g,'')+']('+url.replace(/\(/g,'%28').replace(/\)/g,'%29')+')').join(' · ')
      }).join('\n'))
    }
  }
  return [...parts,note()].join('\n\n')+'\n'
}
