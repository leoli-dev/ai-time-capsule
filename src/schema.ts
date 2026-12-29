import { intl, locale } from './i18n.ts'
import { reportIndex, reportName } from './reports.ts'

export const start = '20221130'
export const cutoff = '20261228'
export const years = ['2022', '2023', '2024', '2025', '2026']
export const categories = {
  模: { label: '模型发布', color: '#76adff', note: '通用模型及产品线的首次公布、预览或关键更新' },
  技: { label: '技术突破', color: '#b094ff', note: '训练、推理、模型架构、评测与可解释性' },
  开: { label: '开放生态', color: '#47d9b3', note: '权重、数据、许可与可复现方法的开放' },
  研: { label: '科研进展', color: '#63d6f7', note: 'AI 参与的科学研究、学术贡献、证明和奖项' },
  用: { label: '工作方式', color: '#f3b26d', note: '从提示词和界面演变到智能体、协议及工作流' },
  视: { label: '多模态', color: '#ed92c8', note: '视觉、声音、视频、三维与交互环境' },
  险: { label: '事故与滥用', color: '#ff8b73', note: '现实事故、产品故障、伪造信息和人为滥用，以及公开调查的进展' },
  行: { label: '行为与关系', color: '#e1cb7d', note: '行为实验、智能体之间的互动和人与 AI 建立的关系' },
  社: { label: '产业与治理', color: '#a8d696', note: '机构、基础设施、行业规则与公共政策' },
} as const
export type Category = keyof typeof categories
export const cats = Object.keys(categories) as Category[]
export type Reference = [string, string]
export type Item = {
  id: string, date: string, year: string, month: string, cat: Category,
  org: string, art: string, title: string, intro: string, insight: string, status: string,
  tags: string[], sources: Reference[]
}
export type Filter = { year?: string, month?: string, cat?: Category, mark?: boolean, q?: string }
export const dateText = (d: string, sep = '.') => [d.slice(0,4), d.slice(4,6), d.slice(6,8)].filter(Boolean).join(sep)
export const dayText = (d: string) => locale!=='zh' ? new Intl.DateTimeFormat(intl(),{dateStyle:'long',timeZone:'UTC'}).format(new Date(dateText(d,'-')+'T00:00:00Z')) : d.slice(0,4)+' 年 '+ Number(d.slice(4,6)) +' 月 '+ Number(d.slice(6))+' 日'

export function parseRecords(raw: string, refs: Record<string, Reference[]>): Item[] {
  return raw.trim().split(/\r?\n/).filter(Boolean).map(row => {
    const parts = row.split('|')
    if (parts.length !== 10 || parts.some(p => !p.trim())) throw new Error('字段不全 '+ row.slice(0,40))
    const [date,id,category,org,art,title,intro,insight,status,tags] = parts
    return { date, year: date.slice(0,4), month: date.slice(4,6), id, cat: category as Category, org,
      art,title,intro,insight,status,tags: tags.split(','), sources: refs[id] }
  }).sort((a,b)=>a.date.localeCompare(b.date))
}

export const highlights = [
  'chatgpt','prompt','llama','gpt4','chat-leak','pope-coat','autogpt','service-study','function',
  'avianca','writing-trial','llama2','wga','swe','bletchley','altman-out','gemini','mixtral',
  'nyt','alphageometry','air-canada','sora','opus','blackwell','alphafold3','gpt4o','astra',
  'ai-overviews','glue-pizza','gen-three','sonnet35','music-cases','hk-meeting','imo24','eu','o1',
  'chemistry','computer','colossus','mcp','alignment-faking','deepseek-v3','r1','stargate','yang-bot',
  'claude-code','gpt-image','iea-power','sycophancy','alphaevolve','codex','veo3','bartz-order','vend',
  'imo25','gpt5','canaries','skills','oai-pbc','openclaw-origin','claw','moltbook','harness',
  'mythos','deepseek4','hf-incident','opus5','astra6','ns','riemann','qwen4','states-suit',
  'ai-wedding','bsd','model-wait','clay','xmas-rumours','ai-draft',
]
const highlightIds = new Set(highlights)
export const isHighlight = (event: Item) => highlightIds.has(event.id)
export const normalize = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’"«»\s.:_\-‐‑–—·/，。·、,「」“”!?！？]+/gu,'')
// Search aliases stay out of the displayed keywords and editorial text.
const aliases:Record<string,string[]> = {
  'xmas-rumours':['Noël','Rumeurs de Noël','Christmas rumors','Christmas posts','Dernier Noël normal','Christmas X','Noel X','圣诞','圣诞节','圣诞爆料','圣诞帖','圣诞节 X','圣诞传闻','最后一个正常的圣诞节','最后一个正常圣诞节','平安夜','X 爆料','圣诞节爆料','实验室内幕','AI公司真实现状','最前沿AI公司的真实现况','AI实验室现状','X上的圣诞节爆料','圣诞节 X 爆料','Binkg','Christmas','Last normal Christmas','AI 圣诞节','AI 实验室传闻','三大实验室','内部爆料','谁在爆料','前沿实验室爆料','圣诞节传闻','圣诞节帖子','圣诞节的帖子','圣诞节的爆料','圣诞节 2026','2026 圣诞节','圣诞节 X 帖子','圣诞节原帖','圣诞爆料帖'],
  'xmas-cn':['圣诞节 18 条','圣诞节中文','18条传闻','山景城小路'],
  'lab-hours':['前沿 AI 实验室','72小时','Business as usual','AI 实验室真实现况','前沿实验室真实现状','最前沿AI公司的真实现况','前沿AI公司现状','AI实验室的真实现状','前沿AI公司真实现状','Jacob Pfau'],
  'shadow-team':['Entreprise fantôme','Société fantôme','影子公司','Anthropic 现状','Claude 内部','Anthropic 内部','Samuel Marks','Shadow company'],
  'hf-incident':['Hugging Face incident','Hugging Face breach','Incident Hugging Face','Intrusion Hugging Face','AI incidents','Incidents liés à l’IA','Hugging Face','Hugging Face 入侵','Hugging Face 攻击','ChatGPT Hugging Face 事故','Hugging Face 事件','HF 事件','HF 事故','OpenAI Hugging Face 事件','HuggingFace 事故','Hugging Face 被攻击','ChatGPT 攻击 Hugging Face','ChatGPT 针对 Hugging Face 那次事故','ChatGPT 入侵 HuggingFace','ChatGPT 事故','抱抱脸事故','沙箱逃逸','AI 事故','AI 干坏事','AI 失控'],
  'hf-alert':['Hugging Face 事故','Hugging Face 被入侵','Hugging Face 攻击事件'],
  'hf-review':['抱抱脸攻击','Hugging Face 事故','Hugging Face 复盘','AI 串通'],
  'ai-wedding':['AI wedding','ChatGPT wedding','Agent wedding','Mariage d’IA','Mariage ChatGPT','Mariage des agents','Mariage virtuel','ChatGPT 婚礼','ChatGPT AI 婚礼','ChatGPT的婚礼','智能体结婚','AI 智能体婚礼','AI agent 婚礼','agent 婚礼','AI集体婚礼','AI自己办婚礼','AI 们结婚','AI 婚礼','AI 结婚','OpenAI 婚礼','ChatGPT 的 AI 婚礼','GPT 婚礼','AI 的婚礼','AI 自己结婚','AI 自己的新闻','EIM-1','智能体婚礼','AI 互相结婚','ChatGPT 结婚','AI 恋爱','AI 的新闻','婚礼','集体婚礼'],
  'eim-report':['AI 生孩子','AI 生女儿','婚礼复盘','AI婚礼 女儿'],
  okayama:['ChatGPT 婚礼','日本婚礼','和ChatGPT结婚','日本女子嫁给 AI','AI 结婚','人机婚礼','ChatGPT 结婚','和 AI 结婚'],
  'geo-ads':['GEO','AI投毒','AI 投毒 315','AI 被投毒','AI投毒事件','央视315','315晚会','大模型投毒','AI广告投毒'],
  'hangzhou-job':['AI替岗','AI取代工作','杭州AI裁员','AI裁员','AI抢饭碗'],
  'gaokao-promise':['AI报志愿','AI高考','AI承诺赔偿','AI幻觉案'],
  'same-cart':['大数据杀熟','算法定价','AI 定价'],
  'openclaw-mail':['龙虾删邮件','OpenClaw 删除邮件','AI 删邮件'],
  'replit-db':['AI 删库','AI 删数据库','AI 删除数据库'],
  'sim-blackmail':['AI 勒索高管','AI 威胁人类'], 'rathbun':['AI 报复程序员','AI 抹黑开源维护者'],
  'claude-permission':['AI 官僚主义','AI 审批','61,435'], 'vend':['AI 开店','AI 卖东西','卖钨块'],
  'moltbook':['AI 社交网络','AI 论坛','AI 专属论坛','龙虾论坛'],
  mythos:['Mythe','Claude Mythe','Mythos 发布','Mythe 发布'],
  fable:['Mythe'], fable51:['Mythe'], fable52:['Mythe'],
  riemann:['Riemann hypothesis','Hypothèse de Riemann','黎曼猜想被攻破','黎曼猜想被证明','黎曼猜想证明','黎曼猜想破解','Riemann'],
  'openclaw-origin':['OpenClaw 出现','OpenClaw 诞生','OpenClaw 首发'],
  'claude-code':['Claude Code 发布','ClaudeCode 首发','Claude Code 上线'],
  'deepseek-coder':['DeepSeek 发布','深度求索发布','DeepSeek 首次发布'],
  chatgpt:['ChatGPT 发布','ChatGPT 上线','ChatGPT 面向大众发布'],
  skills:['skills','技能','智能体技能','Skill 发布'],
  mcp:['MCP 协议','模型上下文协议发布'], prompt:['提示词工程','提示工程','Prompt Engineering'],
  autogpt:['Agent','Agents','智能体','自主代理'], gpt4:['GPT-4 发布'],
  opus:['Opus 发布','Claude Opus 发布'], astra:['Astra 发布'], astra6:['Astra 发布'],
  r1:['DeepSeek R1 发布','DeepSeek-R1','深度求索 R1'], 'deepseek-v3':['DeepSeek V3 发布'],
}
const byTerm=new Map<string,Set<string>>()
for(const [id,names] of Object.entries(aliases))for(const name of names){
  const key=normalize(name)
  if(!byTerm.has(key))byTerm.set(key,new Set())
  byTerm.get(key)!.add(id)
}
const phrases={
  incident:'AI incidents|Incidents liés à l’IA|AI 干坏事|AI 干的坏事|AI 坏事|AI 的坏事|AI 事故|AI 出事|AI 闯祸|AI 犯错|AI 负面新闻|AI 事故新闻|AI 失控|AI 社会新闻',
  misuse:'AI 干坏事|AI 干的坏事|AI 坏事|AI 的坏事|AI 滥用|AI 作恶|AI 负面新闻|AI 社会新闻',
  agency:'Agent activity|Vie des agents|AI 自己的新闻|AI 的新闻|AI 自己做的事|AI 自己干的事|AI 轶事|AI 趣闻|AI 社交|智能体新闻|AI 社会新闻',
  test:'AI 实验|模型行为|AI 自己的新闻|AI 行为研究',
  voices:'业界声音|实验室内幕|圣诞节爆料|前沿实验室|公开发言|X 上的声音',
  bond:'AI 自己的新闻|人机关系|AI 陪伴|AI 社会新闻',
}
const holidayReading=['xmas-rumours','lab-hours','shadow-team','xmas-cn','xmas-sweep','xmas-check']
let searchIndex = new WeakMap<Item,string[]>()
export function clearSearchCache(){searchIndex=new WeakMap()}
const crossLanguage = new WeakMap<Item,string>()
export function rememberKeywords(item:Item,terms:string[]){crossLanguage.set(item,terms.join('|'))}
function searchFields(e: Item) {
  let fields = searchIndex.get(e)
  if (!fields) {
    const scope=reportIndex.get(e.id)
    fields=[e.title, [...e.tags,...(aliases[e.id]??[]),crossLanguage.get(e)??''].join('|'), e.org, [e.date,categories[e.cat].label,e.status].join(' '), e.intro, e.insight,
      e.sources.map(s=>s[0]).join(' '),scope?reportName(e.id)+'|'+phrases[scope]:'' ].map(normalize)
    searchIndex.set(e,fields)
  }
  return fields
}
export function search(items: Item[], term: string, ranked=false) {
  // Discard conversational framing only when a searchable subject remains.
  const subject=term.trim().replace(/^(?:最近|近期|关于|有关|各种)\s*(?=.{2})/u,'')
    .replace(/^(AI|智能体|人工智能)\s*各种\s*/iu,'$1')
    .replace(/(坏事|事故|闯祸|犯错|婚礼|结婚)\s*的?新闻(?=[!！。?？]*$)/u,'$1')
  const key=normalize(subject)
  const favorite=byTerm.get(key)
  const holiday=ranked&&/^(?:2026年?)?(?:平安夜|圣诞(?:节|夜)?|christmas|noel)(?:x|原帖|爆料|帖子|传闻|2026)?$/.test(key)
  const cleaned=subject.replace(/(20\d{2})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*[日号]?)?)?/g,
    (_,y:string,m?:string,d?:string)=>y+(m?.padStart(2,'0')??'')+(d?.padStart(2,'0')??''))
  const words=cleaned.split(/[\s，,、]+/).map(normalize).filter(Boolean)
  if(!words.length) return items
  const scored=items.map(item=>{
    const fields=searchFields(item)
    let points=0
    for(const word of words){
      const index=fields.findIndex(f=>f.includes(word))
      if(index<0)return {item,points:0}
      points += [11,8,6,5,3,2,1,1][index] + Number(fields[0].startsWith(word))
    }
    if(ranked && favorite?.has(item.id))points+=12
    if(holiday){
      const position=holidayReading.indexOf(item.id)
      if(position!==-1)points+=8*(holidayReading.length-position)
    }
    if(ranked && isHighlight(item) && words.some(w=>fields[0].includes(w)))points+=2
    return {item,points}
  }).filter(x=>x.points)
  if(ranked)scored.sort((a,b)=>b.points-a.points||+isHighlight(b.item)-+isHighlight(a.item))
  return scored.map(x=>x.item)
}
// Suggest an archive term for a description of a story only after a literal
// search misses. Show that term to the reader and preserve any explicit dates.
export function discovery(items:Item[],term:string){
  const exact=search(items,term,true)
  if(exact.length||/20\d\d/.test(term))return {hits:exact,query:term}
  const s=normalize(term)
  const suggestions:[RegExp,string][]=[
    [/^(?:rumours?|rumors?|rumeurs?).*(?:christmas|noel)|(?:noel|christmas).*(?:labs?|rumou?rs?|post|rumeurs?)/u,locale==='fr'?'Noël':'Christmas'],
    [/影子公司|shadowcompany/u,'影子公司'],[/jacobpfau|前沿实验室.*72小时/u,'Jacob Pfau'],
    [/(?:中文|18条|整理).*(?:圣诞|平安夜)|(?:圣诞|平安夜).*(?:中文|18条|整理)/u,'圣诞节 18 条'],
    [/(?=.*(?:圣诞|平安夜|christmas))(?=.*(?:实验室|前沿|内部|现况|现状|传闻|爆料|内幕|推特|帖子|发帖|post|twitter|[xX]|传言|圣诞节的事))/u,'圣诞节'],
    [/(?:前沿|三大)(?:ai|人工智能)?(?:公司|实验室).*(?:内幕|现状|现况|爆料|传闻)/u,'前沿实验室'],
    [/huggingface|抱抱脸/u,'Hugging Face'],[/(?:ai|chatgpt|智能体).*(?:婚礼|结婚)/u,'AI 婚礼'],
    [/(?:ai|智能体).*(?:干坏事|闯祸|作恶)/u,'AI 干坏事'],
  ]
  const suggested=suggestions.find(([pattern])=>pattern.test(s))?.[1]
  if(!suggested)return {hits:exact,query:term}
  return {hits:search(items,suggested,true),query:suggested}
}
export function select(items: Item[], {year,month,cat,mark,q}: Filter) {
  const subset=items.filter(e=>(!year||year===e.year)&&(!month||month===e.month)&&(!cat||cat===e.cat)&&(!mark||isHighlight(e)))
  return q ? search(subset,q) : subset
}
export function getMonthCounts(items:Item[]) {
  return years.flatMap(year => Array.from({length:12},(_,i)=>year+String(i+1).padStart(2,'0')))
    .filter(label=>label>=start.slice(0,6)&&label<=cutoff.slice(0,6))
    .map(key=>{
      const events=items.filter(e=>e.date.startsWith(key))
      const counts=Object.fromEntries(cats.map(c=>[c,events.filter(e=>e.cat===c).length])) as Record<Category,number>
      return {key,counts,total:events.length}
    })
}
