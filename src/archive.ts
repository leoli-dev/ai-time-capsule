import { parseRecords, getMonthCounts, highlights, type Reference } from './schema'
const years=import.meta.glob<string>('./data/*.txt',{query:'?raw',import:'default',eager:true})
const citations=import.meta.glob<Record<string,Reference[]>>('./data/refs-*.json',{import:'default',eager:true})
export const events=parseRecords(Object.values(years).join('\n'),Object.assign({},...Object.values(citations)))
export const eventMap = new Map(events.map(e=>[e.id,e]))
export const eventOf = (id:string) => eventMap.get(id)!
export const officialCount = new Set(events.flatMap(e=>e.sources.map(s=>s[1]))).size
export const major = highlights.map(eventOf)
export const months = getMonthCounts(events)
