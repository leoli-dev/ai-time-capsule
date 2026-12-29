import { displayMonth } from './i18n.ts'
import { cutoff, dateText, start, type Item } from './schema.ts'

type Release = {id:string, label:string, main:boolean}
type Track = {name:string, art:string, color:string, releases:Release[]}
function track(name:string,art:string,color:string,models:[string,string,boolean?][]):Track {
  return {name,art,color,releases:models.map(([id,label,main=true])=>({id,label,main}))}
}

// Every marker, including technical reports and first previews, is dated from
// the corresponding archive record. A smaller set appears in the overview.
export const tracks:Track[]=[
  track('OpenAI','openai','#66debe',[
    ['chatgpt','ChatGPT'],['gpt4','GPT-4'],['gpt4-turbo','GPT-4 Turbo'],['gpt4o','GPT-4o'],['mini','4o mini',false],
    ['o1','o1'],['o3','o3 预告',false],['o3-mini','o3-mini',false],['gpt45','GPT-4.5',false],
    ['gpt41','GPT-4.1',false],['o3-live','o3'],['gpt-oss','gpt-oss',false],['gpt5','GPT-5'],['gpt-codex','5-Codex',false],
    ['gpt51','GPT-5.1',false],['gpt52','GPT-5.2'],['codex53','5.3-Codex',false],['gpt54','GPT-5.4',false],
    ['gpt55','GPT-5.5'],['sol','5.6 Sol',false],['astra6','GPT-6 Astra'],['sol-luna','6 Sol / Luna',false],
    ['astra62','GPT-6.2',false],['astra63','GPT-6.3']
  ]),
  track('Anthropic','claude','#ffa467',[
    ['claude','Claude'],['claude100','100K',false],['claude2','Claude 2'],['opus','3 Opus'],['sonnet35','3.5 Sonnet'],
    ['claude-code','3.7 Sonnet',false],['claude4','Claude 4'],['opus41','Opus 4.1',false],['sonnet45','Sonnet 4.5',false],['haiku45','Haiku 4.5',false],['opus45','Opus 4.5'],['opus46','Opus 4.6',false],
    ['sonnet46','Sonnet 4.6',false],['mythos','Mythos'],['opus47','Opus 4.7',false],['opus48','Opus 4.8',false],
    ['fable','Fable 5',false],['opus5','Opus 5'],['fable51','Fable 5.1',false],['opus55','Opus 5.5',false],
    ['fable52','Fable 5.2',false],['opus56','Opus 5.6']
  ]),
  track('Google','gemini','#8ebaff',[
    ['bard','Bard'],['palm2','PaLM 2'],['gemini','Gemini 1.0'],['gemini15','1.5'],
    ['astra','Project Astra'],['gemini2','2.0 Flash'],['gemini25','2.5 Pro'],['gemini3','3 Pro'],
    ['gemini3-flash','3 Flash',false],['gemini31','3.1 Pro',false],['gemini35','3.5 Flash'],
    ['argon','4 Argon'],['carbon','4 Carbon',false],['neon','4 Neon'],['live4','4 Live',false]
  ]),
  track('Meta','meta','#5aceee',[
    ['llama','LLaMA'],['llama2','Llama 2'],['code-llama','Code Llama',false],['llama3','Llama 3'],
    ['llama31','Llama 3.1'],['llama4','Llama 4'],['muse','Muse Spark']
  ]),
  track('DeepSeek','deepseek','#7e98ff',[
    ['deepseek-coder','Coder'],['deepseek-llm','LLM'],['grpo','Math',false],['deepseek-vl','VL',false],['deepseek-v2','V2'],['r1-lite','R1 Lite',false],
    ['deepseek-v3','V3'],['r1','R1'],['janus-pro','Janus-Pro',false],['r1-update','R1-0528',false],
    ['deepseek31','V3.1',false],['deepseek-exp','V3.2 Exp',false],['deepseek32','V3.2'],['deepseek4','V4'],['vision4','V4 视觉',false],['deepseek41','V4.1 Flash'],['ds1214','12 月更新',false]
  ]),
  track('通义千问','qwen','#bba0ff',[
    ['qwen','Qwen-7B'],['qwen2','Qwen2'],['qwen25','2.5'],['qwq','QwQ',false],['qwq32','QwQ-32B',false],['qwen3','Qwen3'],['qwen3-coder','3 Coder',false],['qwen-next','3 Next',false],['qwen3-vl','3 VL',false],
    ['qwen35','3.5'],['qwen38','3.8'],['qwen4','Qwen4']
  ]),
  track('智谱','chatglm','#71d9d9',[
    ['glm','ChatGLM'],['glm45','GLM-4.5'],['glm46','GLM-4.6',false],['glm47','GLM-4.7',false],['glm5','GLM-5'],
    ['glm51','5.1',false],['glm52','5.2',false],['glm53','5.3',false],['glm54','GLM-5.4']
  ]),
  track('Kimi','kimi','#f393bc',[
    ['kimi-window','Kimi 200 万字'],['kimi-one','k1.5'],['kimi-k2','K2'],['kimi-think','K2 Thinking',false],['kimi25','K2.5'],['kimi26','K2.6',false],
    ['kimi3','K3'],['kimi31','K3.1 Pro',false],['kimi32','K3.2']
  ]),
  track('Mistral','mistral','#efa577',[
    ['mistral','7B'],['mixtral','Mixtral'],['mistral-large','Large'],['mistral-small','Small 3',false],['mistral-med','Medium 3'],
    ['mistral-three','Large 3'],['ml4','Large 4'],['mistral-five','5 Nano / Flash']
  ]),
  track('MiniMax','minimax','#f3c576',[
    ['minimax-01','01'],['minimax-m1','M1'],['minimax','M2'],['minimax25','M2.5'],['minimax3','M3']
  ]),
  track('Grok','grok','#b1c5dd',[
    ['grok','Grok'],['grok1','Grok-1 开放',false],['grok3','Grok 3'],['grok4','Grok 4'],['grok47','Grok 4.7']
  ]),
]
export const periods=[
  {label:'全期',from:start,to:cutoff},
  {label:'2022–23',from:start,to:'20231231'},
  {label:'2024',from:'20240101',to:'20241231'},
  {label:'2025',from:'20250101',to:'20251231'},
  {label:'2026',from:'20260101',to:cutoff},
]
export const utc=(date:string)=>Date.parse(dateText(date,'-')+'T00:00:00Z')
export function makeTracks(index:number,lookup:(id:string)=>Item) {
  const {from,to}=periods[index]
  const placement=(date:string)=>100*(utc(date)-utc(from))/(utc(to)-utc(from))
  const marks = !index ? ['2023','2024','2025','2026'].map(y=>({label:y,x:placement(y+'0101')}))
    : ['01','04','07','10'].map(m=>({label:displayMonth('2023'+m,true),x:placement((index===1?'2023':from.slice(0,4))+m+'01')}))
  const rows=tracks.map(t=>{
    const items=t.releases.map(r=>({...r,event:lookup(r.id)}))
      .filter(v=>!index?v.main:(v.event.date>=from&&v.event.date<=to))
      .map(v=>({...v,x:placement(v.event.date)}))
    return {...t,items}
  }).filter(t=>t.items.length>0)
  return {marks,rows}
}
