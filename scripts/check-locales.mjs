import { readFileSync, readdirSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
import { items, byID } from './catalog.mjs'
import { years } from '../src/schema.ts'
import { archiveContent } from '../src/translateArchive.ts'
import { languages } from '../src/i18n.ts'
import { annual } from '../src/years.ts'

const read=file=>JSON.parse(readFileSync(new URL('../src/locales/'+file,import.meta.url),'utf8'))
const han=/\p{Script=Han}/u
function validate(key,values,allowEmpty=false){
  assert.ok(Array.isArray(values)&&values.length===2,'Expected an [English, French] pair for '+key)
  for(const [i,v] of values.entries()){
    const label=languages[i+1]+' for '+key
    assert.ok(typeof v==='string'&&(allowEmpty||v.trim().length>0),'Empty translation in '+label)
    assert.doesNotMatch(v,han,'Untranslated text in '+label)
    assert.doesNotMatch(v,/[\u0000-\u0008\uFFFD]|<\||(\b.{10,}?)\1\1/iu,'Encoding error or repeated text in '+label)
  }
}
const ui=read('ui.json')
for(const [key,pair] of Object.entries(ui))validate(key,pair,true)
const dictionary=new Map()
for(const file of readdirSync(new URL('../src/locales/archive/',import.meta.url)).filter(f=>f.endsWith('.json'))){
  for(const [key,pair] of Object.entries(read('archive/'+file))){
    assert.ok(!dictionary.has(key),'Duplicate translation for '+key)
    validate(key,pair)
    dictionary.set(key,pair)
  }
}
const keys=new Set()
function visit(obj){
  for(const [key,value] of Object.entries(obj)){
    if(typeof value==='string'&&key!=='cat'&&han.test(value))keys.add(value)
    if(value&&typeof value==='object')visit(value)
  }
}
visit(archiveContent(items))
const missing=[...keys].filter(key=>!dictionary.has(key))
assert.deepEqual(missing,[],'Missing archive translations: '+missing.join(' | '))
// Keep translated magnitudes consistent with the cited originals.
const expectTerms=(id,english,french)=>{
  const [en,fr]=dictionary.get(byID.get(id).intro)
  assert.match(en,english,id+' English')
  assert.match(fr,french,id+' French')
}
expectTerms('deepseek-llm',/\b2 trillion\b/,/\b2\s000 milliards\b/)
expectTerms('hf-review',/\b70,000 messages\b/,/\b70\s000 messages\b/)
for(const id of ['kimi-k2','kimi-think','kimi3','kimi32'])expectTerms(id,/Moonshot AI/,/Moonshot AI/)
expectTerms('class-detector',/Vanderbilt/,/Vanderbilt/)
expectTerms('xmas-cn',/@Zen_with_AI/,/@Zen_with_AI/)
for(const id of ['class-detector','vanderbilt']){
  const record=byID.get(id)
  for(const name of [record.org,record.sources[0][0]])
    for(const translated of dictionary.get(name))assert.match(translated,/Vanderbilt/)
}
assert.deepEqual(Object.keys(annual),years)
const titles=new Set()
for(const [year,story] of Object.entries(annual)){
  assert.equal(new Set(story.events).size,3)
  for(const id of story.events)assert.equal(byID.get(id)?.year,year,'Invalid annual reference '+id)
  for(const lang of languages){
    const copy=story[lang]
    assert.equal(copy.length,4)
    assert.ok(copy.every(s=>s.trim().length>0))
    if(lang!=='zh')assert.doesNotMatch(copy.join(''),han)
    titles.add(copy[2])
  }
  assert.ok(statSync(new URL('../src/music/'+year+'.mp3',import.meta.url)).size>100_000)
}
assert.equal(titles.size,years.length*languages.length)
console.log('Verified '+languages.join('/')+' · '+Object.keys(ui).length+' UI messages · '+keys.size+' archive strings · '+years.length+' year summaries and soundtracks')
