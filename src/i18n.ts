import messages from './locales/ui.json' with { type: 'json' }

export const languages = ['zh','en','fr'] as const
export type Locale = typeof languages[number]
export const languageNames = {zh:'简体中文',en:'English',fr:'Français'}
export let locale:Locale = 'zh'
export const isLocale = (value: unknown): value is Locale => languages.some(l => l===value)
export const intl = () => ({zh:'zh-CN',en:'en-US',fr:'fr-FR'})[locale]
export const choose = (zh:string,en:string,fr:string) => locale==='zh'?zh:locale==='en'?en:fr
export const tr = (key:keyof typeof messages) => locale==='zh'?key:messages[key][locale==='en'?0:1]
export const setLocale = (lang:Locale) => {locale=lang}
export function displayMonth(key:string,short=false) {
  const [y,m]=[+key.slice(0,4),+key.slice(4,6)]
  if(locale==='zh')return (short?'':y+' 年 ')+m+' 月'
  return new Intl.DateTimeFormat(intl(),{month:short?'short':'long',year:short?undefined:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1)))
}
export const countEvents=(n:number)=>n+choose(' 条事件',n===1?' event':' events',n>1?' événements':' événement')
export const countEntries=(n:number)=>n+choose(' 条',n===1?' entry':' entries',n>1?' entrées':' entrée')
export const countRecords=(n:number)=>n+choose(' 条记录',n===1?' record':' records',n>1?' fiches':' fiche')
export const countMatches=(n:number)=>n+choose(' 条匹配事件',n===1?' matching event':' matching events',n>1?' résultats':' résultat')
export const storageName='chronicle-v1-locale'
export function preferredLocale(){
  const request=new URLSearchParams(location.search).get('lang')
  const fileLang=new URLSearchParams(location.hash.split('?')[1]).get('lang')
  if(isLocale(fileLang))return fileLang
  if(isLocale(request))return request
  try{const previous=localStorage.getItem(storageName);if(isLocale(previous))return previous}catch{/* private or file: mode */}
  return 'zh'
}
