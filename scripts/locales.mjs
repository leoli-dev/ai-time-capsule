import { readdirSync, readFileSync } from 'node:fs'
import { createTranslator } from '../src/translateArchive.ts'
import { items } from './catalog.mjs'

const dir=new URL('../src/locales/archive/',import.meta.url)
const dictionaries=readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(new URL(f,dir),'utf8')))
export const translate=createTranslator(items,Object.assign(Object.create(null),...dictionaries))
