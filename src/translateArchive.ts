import { categories, clearSearchCache, normalize, rememberKeywords, type Item } from './schema.ts'
import { topics } from './topics.ts'
import { fields, issues } from './issues.ts'
import { claims, clocks, firms, postTrail, verdicts, witnesses } from './dossier.ts'
import { reportTypes, series } from './reports.ts'
import { tracks, periods } from './tracks.ts'
import { choose, setLocale, type Locale } from './i18n.ts'

type Binding = { target:Record<string,unknown>, key:string, original:string, variants:string[] }

export function archiveContent(events:Item[]){
  return [events,topics,issues,fields,categories,claims,clocks,firms,postTrail,verdicts,witnesses,reportTypes,series,tracks,periods]
}

// The reader, charts and bookmarks reference the same records. Bind each field
// once to its original value, leaving identifiers and citation URLs untouched.
export function createTranslator(events:Item[], translations:Record<string,string[]>){
  const bindings:Binding[]=[]
  const indexed=new WeakSet<object>()
  function index(value:unknown){
    if(!value||typeof value!=='object'||indexed.has(value))return
    indexed.add(value)
    const target=value as Record<string,unknown>
    for(const [key,original] of Object.entries(target)){
      if(typeof original==='string'){
        if(key!=='cat' && Object.hasOwn(translations,original))
          bindings.push({target,key,original,variants:translations[original]})
      }else index(original)
    }
  }
  for(const e of events){
    const terms=[e.title,e.org,...e.tags]
    rememberKeywords(e,terms.flatMap(w=>[w,...(translations[w]??[])]))
  }
  // Some Chinese keywords and their English aliases translate to the same tag.
  // Keep the full lists bound for future switches and for cross-language search.
  const tagLists=[...events,...issues].map(record=>({record,all:record.tags}))
  index(archiveContent(events))
  return (next:Locale)=>{
    setLocale(next)
    for(const {target,key,original,variants} of bindings)
      target[key]=choose(original,variants[0],variants[1])
    for(const {record,all} of tagLists)
      record.tags=next==='zh' ? all : [...new Map(all.map(tag=>[normalize(tag),tag])).values()]
    clearSearchCache()
  }
}
