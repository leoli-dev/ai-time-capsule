import assert from 'node:assert/strict'
import { byID, items, get, refSets } from './catalog.mjs'
import { makeTracks, periods, tracks } from '../src/tracks.ts'
import { years, cats, categories, highlights, cutoff, start, dateText, search, select, getMonthCounts } from '../src/schema.ts'
import { topics, topicsFor, readingOrder } from '../src/topics.ts'
import { fieldKeys, byField, issues, connected, getIssue, issueEntries, findIssues } from '../src/issues.ts'
import { accessNote } from '../src/publication.ts'
import checks from '../research/link-status.json' with {type:'json'}
import { claims, firms, dossierIds, postTrail, stamp, witnesses } from '../src/dossier.ts'
import { reportIndex, typeKeys, reportTypes, series } from '../src/reports.ts'

assert.equal(items.length, byID.size,'Duplicate event IDs')
assert.equal(items.length,refSets.flatMap(set=>Object.keys(set)).length,'Missing, duplicated or unreferenced sources')
assert.equal(items.at(0).date,start)
assert.equal(items.at(-1).date,cutoff)
const urls = new Set()
for(const e of items) {
  assert.match(e.id,/^[a-z0-9]+(-[a-z0-9]+)*$/)
  assert.match(e.date,/^20\d{6}$/)
  assert.ok(get(e.year+'.txt').includes('|'+e.id+'|'), e.id+' in wrong year')
  assert.equal(dateText(e.date,'-'), new Date(dateText(e.date,'-')).toISOString().slice(0,10))
  assert.ok(cats.includes(e.cat)&&categories[e.cat].color, e.id+' category')
  assert.ok(e.sources?.length, e.id+' missing sources')
  assert.ok(e.intro.length>=25 && e.insight.length>=35,e.id+' concise description')
  assert.equal(e.tags.length,new Set(e.tags).size,e.id+' duplicate keyword')
  assert.ok(e.tags.every(t=>t && t.trim()===t),e.id+' empty keyword')
  assert.equal(e.sources.length,new Set(e.sources.map(([,u])=>u)).size, e.id+' duplicate link')
  for (const [title,href] of e.sources) {
    const url=new URL(href)
    assert.ok(title.trim().length>1&&!/Internal Error|Checking your browser|^\\N$/.test(title),e.id+' '+title)
    assert.ok(url.protocol==='https:'&&url.host.includes('.')&&!url.username&&!url.password, 'Invalid reference '+e.id)
    assert.ok(!/utm_|utm=|fbclid|msockid|__cf_chl_tk|CJEVENT|ampSessionId|ampDeviceId|=undefined|^https?:\/\/t\.co\//i.test(href))
    urls.add(href)
  }
}
assert.deepEqual([...urls].sort(),Object.keys(checks.responses).sort(),'Archive and link-check record diverge')
for(const e of items)assert.ok(e.sources.some(([,url])=>!accessNote(url)),e.id+' must provide at least one reachable source')
assert.equal(new Set(issues.map(q=>q.id)).size,issues.length)
assert.equal(connected.size,items.length)
assert.deepEqual([...connected.keys()].sort(),[...byID.keys()].sort(),'Every event should have a question')
assert.ok(fieldKeys.every(f=>byField(f).length>0))
assert.deepEqual(fieldKeys.flatMap(byField),issues)
for (const q of issues) {
  assert.equal(q,getIssue(q.id))
  assert.ok(q.title.endsWith('？')&&q.intro.length>=30&&q.ids.length>2,q.id)
  assert.equal(q.ids.length,new Set(q.ids).size,q.id+' repeated references')
  assert.ok(q.ids.every(key=>connected.get(key).includes(q)&&byID.has(key)))
  const sorted=items.filter(e=>q.ids.includes(e.id))
  assert.deepEqual(issueEntries(q,id=>byID.get(id)),sorted,q.id+' not ordered')
  assert.deepEqual(years.flatMap(yr=>issueEntries(q,id=>byID.get(id),yr)),sorted)
  assert.deepEqual(issueEntries(q,id=>byID.get(id),undefined,true),[...sorted].reverse())
}
for (const [term,id] of [['删库','guardrails'],['MCP','protocols'],['圣诞节','lab-voices'],['未成年人','children'],['论文造假','peer-review'],['AI婚礼','social']]){
  assert.ok(findIssues(term).some(q=>q.id===id),term+' must find question')
}
console.log('Questions',fieldKeys.length,'fields ·',issues.length,'questions ·',issues.reduce((n,t)=>n+t.ids.length,0),'links to',connected.size,'events')
assert.equal(new Set(topics.map(t=>t.id)).size, topics.length, 'Duplicate topic IDs')
assert.ok(fieldKeys.every(field=>topicsFor(field).length>1))
assert.deepEqual(fieldKeys.flatMap(topicsFor).map(t=>t.id).sort(),topics.map(t=>t.id).sort())
const refsFound=new Set()
for(const topic of topics){
  for(const p of topic.chapters)for(const id of p.ids){assert.ok(byID.has(id),'missing in '+topic.id+': '+id);refsFound.add(id)}
  assert.equal(readingOrder(topic).length,topic.chapters.flatMap(c=>c.ids).length,'Repeating events in '+topic.id)
}
assert.deepEqual([...refsFound].sort(),[...byID.keys()].sort(),'Every event should appear in a research essay')
const reportIDs=typeKeys.flatMap(k=>reportTypes[k].ids)
assert.equal(reportIDs.length,reportIndex.size,'Each tracked entry must have just one type')
assert.deepEqual(reportIDs.filter(id=>reportIndex.get(id)!=='voices').sort(),items.filter(e=>e.cat==='险'||e.cat==='行').map(e=>e.id).sort())
assert.deepEqual(firms.map(f=>claims.filter(c=>c.firm===f).map(c=>c.n)),[[1,2,3,4,5,6],[1,2,3,4,5,6,7],[1,2,3,4,5]])
for(const id of dossierIds)assert.ok(byID.has(id), 'Missing cross-reference '+id)
for(const p of [...postTrail,...witnesses])assert.match(byID.get(p.id).sources[0][1],/^https:\/\/x\.com\//)
for(const p of postTrail)assert.equal(p.time.slice(0,10).replaceAll('-',''),byID.get(p.id).date)
assert.equal(stamp(postTrail[0].time,'beijing'),'12.25 04:04')
assert.equal(stamp(postTrail[0].time,'california'),'12.24 12:04')
for(const key of typeKeys){
  let previous=''
  for(const id of reportTypes[key].ids){
    const event=byID.get(id)
    assert.ok(event && event.date>=previous, id+' report date order')
    assert.ok(refsFound.has(id),id+' must feature in at least one research topic')
    previous=event.date
  }
}
for(const track of series){
  const chart=track.graphic
  assert.ok(chart.count<=chart.total && chart.count>0 && chart.scale>0 && chart.columns>0)
  assert.equal(chart.total%(chart.scale*chart.columns),0)
  assert.equal(chart.count%chart.scale,0)
  assert.ok(chart.scope.replaceAll(',','').includes(String(chart.total)))
  assert.ok(chart.context.replaceAll(',','').includes(String(chart.total)))
  assert.ok(chart.scope.includes(String(chart.count)))
  assert.ok(track.steps.some(([id])=>id===chart.source))
  assert.ok(byID.get(chart.source).sources[0][0].includes(chart.publisher))
  if(track.key==='wedding')assert.equal(chart.total,17*16/2)
  const dates=track.steps.map(([id])=>byID.get(id)?.date)
  assert.equal(track.steps.length,4)
  assert.ok(track.steps.every(([id])=>reportIndex.has(id)))
  assert.deepEqual(dates,[...dates].sort())
  assert.ok(track.steps.some(([id])=>id===track.lead))
  assert.ok(highlights.includes(track.lead))
}
for(const [term,id] of [
    ['GEO','geo-ads'],['AI投毒','geo-ads'],['大数据杀熟','same-cart'],['AI替岗','hangzhou-job'],['圣诞节 2026','xmas-rumours'],
    ['圣诞节','xmas-rumours'],['X 爆料','xmas-rumours'],['圣诞爆料','xmas-rumours'],['影子公司','shadow-team'],['前沿 AI 实验室','lab-hours'],
    ['ChatGPT针对 hugging face那次事故','hf-incident'],['Hugging Face 入侵','hf-incident'],
    ['HuggingFace 事故','hf-incident'],['抱抱脸事故','hf-incident'],['AI 干坏事','hf-incident'],
    ['ChatGPT AI婚礼','ai-wedding'],['AI 婚礼','ai-wedding'],['ChatGPT的AI婚礼','ai-wedding'],
    ['AI 自己的新闻','ai-wedding'],['AI各种自己的新闻','ai-wedding'],['最近chatgpt的AI婚礼','ai-wedding'],
    ['各种AI干坏事的新闻','hf-incident'],['AI agent 婚礼','ai-wedding'],['EIM-1','ai-wedding'],['日本婚礼','okayama'],
    ['AI 勒索','sim-blackmail'],['AI 删库','replit-db'],['AI 官僚主义','claude-permission']
]){
  assert.equal(search(items,term,true)[0]?.id,id,'Unexpected top result for '+term)
}
assert.ok(['ai-wedding','okayama'].every(id=>search(items,'AI 婚礼',true).some(e=>e.id===id)))
for(const [q,types] of [['各种AI干坏事的新闻',['incident','misuse']],['AI各种自己的新闻',['agency','test','bond']]]){
  assert.deepEqual(search(items,q).map(e=>e.id).sort(), types.flatMap(k=>reportTypes[k].ids).sort())
}
console.log('Report entries',reportIDs.length,'·',typeKeys.map(k=>reportTypes[k].name+' '+reportTypes[k].ids.length).join(' / '))
const modelIds = new Set()
for(const {name,releases} of tracks) {
  let prev=''
  for(const {id,label} of releases){
    const item=byID.get(id)
    assert.ok(item,name+' missing '+id)
    assert.ok(label&&item.date>=prev,name+' release order '+id)
    assert.ok(!modelIds.has(id),name+' duplicate '+id)
    prev=item.date;modelIds.add(id)
  }
}
const expanded=[]
for(const [i,range] of periods.entries()){
  const {rows,marks}=makeTracks(i,id=>byID.get(id))
  assert.ok(marks.every(m=>m.x>=0&&m.x<=100))
  for(const r of rows) for(const m of r.items){
    if(i) expanded.push(m.id)
    else assert.ok(m.main)
    assert.ok(m.event.date>=range.from&&m.event.date<=range.to&&m.x>=0&&m.x<=100)
  }
}
assert.deepEqual(expanded.sort(),[...modelIds].sort(),'Year-specific model views cover the full model set exactly once')
assert.equal(new Set(highlights).size,highlights.length)
assert.ok(highlights.every((id,i)=>byID.has(id)&&(!i||byID.get(id).date>=byID.get(highlights[i-1]).date)))
const totals=getMonthCounts(items)
assert.equal(totals.length,50)
assert.equal(totals.reduce((a,b)=>a+b.total,0),items.length)
for(const m of totals){
  assert.equal(Object.values(m.counts).reduce((a,b)=>a+b,0),m.total)
  for (const c of cats)assert.equal(m.counts[c],select(items,{cat:c,year:m.key.slice(0,4),month:m.key.slice(4)}).length)
}
for(const [term,id] of [['ChatGPT','chatgpt'],['Claude Code','claude-code'],['OpenClaw','claw'],['DeepSeek R1','r1'],['ASTRA','astra6'],['Astra','astra'],['Opus','opus'],['mythe','mythos'],['黎曼猜想','riemann'],['MCP','mcp'],['skill','skills'],['prompt engineering','prompt'],['GPT-4o','gpt4o'],['Qwen4','qwen4'],['2026-12-28','ai-draft'],['2026.11.20','riemann']]){
  assert.ok(search(items,term,true).slice(0,8).some(e=>e.id===id),term+' missing prominent match '+id)
}
for(const [term,id] of [['ChatGPT 发布','chatgpt'],['Claude Code 发布','claude-code'],['DeepSeek 发布','deepseek-coder'],['agent','autogpt'],['mythe','mythos'],['黎曼猜想被攻破','riemann'],['2026年11月20日','riemann'],['2024年5月14日','astra']])
  assert.equal(search(items,term,true)[0]?.id,id,'Expected first search result for '+term)
console.log('Model comparison',tracks.length,'groups ·',modelIds.size,'markers')
for(const [category,desc] of Object.entries(categories)) {
  assert.ok(select(items,{cat:category}).length,desc.label)
}
console.log('Verified',items.length,'events ·',urls.size,'distinct sources ·',topics.length,'reading paths ·',refsFound.size,'events linked in stories ·',highlights.length,'highlights')
console.log('Year',years.map(y=>y+' '+select(items,{year:y}).length).join(' / '))
console.log(cats.map(c=>categories[c].label+' '+select(items,{cat:c}).length).join(' / '))
