import {readFileSync,statSync} from 'node:fs'
import {JSDOM, VirtualConsole} from 'jsdom'
import {issues} from '../src/issues.ts'
import {claims} from '../src/dossier.ts'
import {topics} from '../src/topics.ts'
import {reportIndex, series} from '../src/reports.ts'
import assert from 'node:assert/strict'
const file=new URL('../dist/index.html',import.meta.url)
const source=readFileSync(file,'utf8')
assert.ok(statSync(file).size<12500000,'offline package bigger than expected')
assert.equal((source.match(/data:audio\/mpeg;base64,/g)??[]).length,5,'offline soundtrack missing')
assert.match(source,/href="data:image\/svg\+xml;base64,/)
assert.doesNotMatch(source,/<link[^>]+href="\.\//)
const diagnostics=[]
const vc=new VirtualConsole()
vc.on('jsdomError',e=>diagnostics.push(String(e)))
vc.on('error',e=>diagnostics.push(String(e)))
const dom=new JSDOM(source,{url:file.href,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc})
const {window:w}=dom
const d=w.document
w.addEventListener("error",e=>console.error(e.message,e.error?.stack?.split("\n").slice(0,4)))
const mod=d.querySelector('script[type=module]')
assert.ok(mod?.textContent.length>100000)
assert.equal(d.querySelectorAll('script[src],link[rel=stylesheet],link[rel=modulepreload]').length,0)
assert.equal(d.querySelectorAll('style').length,1)
assert.doesNotMatch(d.querySelector('style').textContent,/url\(["']?(https?:|\.\/|\/)/)
assert.match(d.querySelector('style').textContent,/@media\s*\(?max-width/)
let requests=0
w.fetch=()=>{requests++;throw Error('unexpected network fetch')}
class Watch{observe(){}disconnect(){}}
w.IntersectionObserver=Watch
w.ResizeObserver=Watch
w.scrollTo=w.HTMLElement.prototype.scrollIntoView=w.HTMLElement.prototype.scrollTo=()=>{}
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
w.HTMLCanvasElement.prototype.getContext=()=>null
const ready= async selector=>{
  for(let i=0;i<100;i++){
    const el=d.querySelector(selector)
    if(el)return el
    await new Promise(resolve=>setTimeout(resolve,10))
  }
  throw new Error('Not rendered: '+selector+' '+JSON.stringify(diagnostics))
}
try{
  w.eval(mod.textContent)
  const heading=await ready('h1')
  assert.equal(heading.textContent,'AI 时间胶囊')
  assert.equal(d.querySelectorAll('article.entry').length,16)
  for(const img of d.images)assert.ok(img.src.startsWith('data:image/'))
  d.querySelector('[data-key="chatgpt"] .card-hit').click()
  const dlg=await ready('dialog[open]')
  assert.match(dlg.textContent,/ChatGPT 向公众开放/)
  assert.match(dlg.textContent,/复制引文/)
  assert.equal(dlg.querySelector('.source').hostname,'openai.com')
  dlg.querySelector('.save').click()
  await ready('dialog .save.saved')
  dlg.querySelector('.close').click()
  await new Promise(resolve=>setTimeout(resolve,120))
  d.querySelector('.main-nav [href="#atlas"]').click()
  await ready('.graph')
  assert.equal(d.querySelectorAll('.bar').length,50)
  assert.ok(d.querySelectorAll('[data-model]').length>50)
  d.querySelector('[data-model="mythos"]').click()
  const marker=await ready('dialog[open]')
  assert.match(marker.textContent,/Claude Mythos/)
  marker.querySelector('.close').click()
  await new Promise(resolve=>setTimeout(resolve,120))
  d.querySelector('.main-nav [href="#topics"]').click()
  await ready('.topic-grid')
  assert.equal(d.querySelectorAll('.topic-card').length,topics.length)
  d.querySelector('.main-nav [href="#issues"]').click()
  await ready('.question-matrix')
  assert.equal(d.querySelectorAll('.q-record').length,issues.length)
  d.querySelector('.q-record .q-count').click()
  await ready('.question-view')
  assert.equal(d.querySelectorAll('.q-list .mini').length,issues[0].ids.length)
  d.querySelector('.question-head button').click()
  await ready('#claim-table')
  assert.equal(d.querySelectorAll('.claim-item').length,claims.length)
  assert.equal(d.querySelectorAll('.post-trail a[href^="https://x.com/"]').length,4)
  d.querySelector('.zone-switch button:last-child').click()
  await ready('.zone-switch button:last-child[aria-pressed=true]')
  assert.match(d.querySelector('.post-trail time').textContent,/12.24 12:04/)
  d.querySelector('.main-nav [href="#reports"]').click()
  await ready('.report-row')
  assert.equal(d.querySelectorAll('[data-report]').length,reportIndex.size)
  assert.equal(d.querySelectorAll('.leads .trace button').length,series.flatMap(story=>story.steps).length)
  d.querySelector('.leads .trace-wedding .card-hit').click()
  const story=await ready('dialog[open]')
  assert.match(story.textContent,/EIM‑1/)
  assert.match(story.textContent,/嫁衣/)
  assert.equal(story.querySelectorAll('.evidence-marks i').length,136)
  assert.equal(story.querySelectorAll('.evidence-marks .lit').length,71)
  assert.equal(story.querySelector('.trace [aria-current=step]').getAttribute('aria-label'),'2026.12.18 湖畔婚礼')
  assert.equal(requests,0)
  assert.deepEqual(diagnostics,[])
  console.log('Single-file build mounted at file: URL. Media, reading, local session, chart, topics, cases, issue matrix and X dossier verified without network.')
}finally{w.close()}
