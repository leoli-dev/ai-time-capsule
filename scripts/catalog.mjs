import { readFileSync, readdirSync } from 'node:fs'
import { parseRecords, years, highlights } from '../src/schema.ts'
export const get = file => readFileSync(new URL('../src/data/'+file,import.meta.url),'utf8')
export const refSets = readdirSync(new URL('../src/data',import.meta.url)).filter(f=>f.startsWith('refs-')).map(f=>JSON.parse(get(f)))
export const refs = Object.assign({},...refSets)
export const items = parseRecords(years.map(y=>get(y+'.txt')).join('\n'),refs)
export const byID = new Map(items.map(e=>[e.id,e]))
export const sourceCount=new Set(items.flatMap(e=>e.sources.map(s=>s[1]))).size
export const milestoneCount=highlights.length
