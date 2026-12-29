import {afterEach,beforeAll,beforeEach,expect,it,vi} from 'vitest'
import {act,cleanup,fireEvent,render,waitFor} from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import {App} from '../src/App'
import {events,eventOf} from '../src/archive'
import {asCSV,asJSON,collectionText,dossierText,issueText,reportText,topicText} from '../src/publication'
import {annual, type Year} from '../src/years'
import {languages,preferredLocale,storageName,displayMonth} from '../src/i18n'
import {localize} from '../src/localizedArchive'
import {normalize,search} from '../src/schema'
import {topics} from '../src/topics'
import {printHeight} from '../src/poster'
import {Score, trackUrl} from '../src/soundtrack'

const sourceRows=events.map(e=>[e.id,e.title,e.org,e.tags.join('|'),...e.sources.map(x=>x[1])])
const nodes=()=>[...document.querySelectorAll<HTMLButtonElement>('.ruler-body .year')]
const music=()=>document.querySelector<HTMLButtonElement>('.music-quick')!
const choose=(lang:string)=>fireEvent.change(document.querySelector('.language-picker select')!,{target:{value:lang}})
const clean=(text:string)=>expect(text.match(/.{0,24}(?:\p{Script=Han}|\bundefined\b|\b1 (?:events|entries|entrées|événements)\b).{0,24}/gu)?.slice(0,5)??[]).toEqual([])
const requests=vi.fn()
const starts=vi.fn(),stops=vi.fn(),volumes=vi.fn(),ramps=vi.fn()
let clock=0
class TestAudio {
  get currentTime(){return clock}
  destination={}
  createGain(){return {connect:vi.fn(),disconnect:vi.fn(),gain:{value:0,cancelScheduledValues:vi.fn(),
    setValueAtTime:vi.fn(),linearRampToValueAtTime:ramps,setTargetAtTime:volumes}}}
  createBufferSource(){return {connect:vi.fn(),disconnect:vi.fn(),start:starts,stop:stops,loop:false}}
  async decodeAudioData(){return {duration:60}}
  async resume(){}
  async close(){}
}
const response=()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})

beforeAll(()=>{
  class Observer{observe(){} unobserve(){} disconnect(){}}
  vi.stubGlobal('IntersectionObserver',Observer)
  vi.stubGlobal('ResizeObserver',Observer)
  vi.stubGlobal('AudioContext',TestAudio)
  vi.stubGlobal('fetch',requests)
  window.scrollTo=vi.fn()
  HTMLElement.prototype.scrollIntoView=vi.fn()
  HTMLElement.prototype.scrollTo=vi.fn()
  HTMLDialogElement.prototype.showModal=function(){this.open=true}
  HTMLDialogElement.prototype.close=function(){this.open=false}
  HTMLCanvasElement.prototype.getContext=vi.fn(()=>null) as typeof HTMLCanvasElement.prototype.getContext
})
beforeEach(()=>{
  vi.clearAllMocks()
  clock=0
  history.replaceState({},'','/')
  localStorage.clear()
  localize('zh')
  requests.mockReset().mockImplementation(async()=>response())
})
afterEach(()=>{cleanup();localize('zh')})

it('chooses a valid URL locale, supports portable file links and falls back to the reader preference',()=>{
  expect(preferredLocale()).toBe('zh')
  localStorage.setItem(storageName,'fr')
  history.replaceState({},'','/?lang=xx')
  expect(preferredLocale()).toBe('fr')
  history.replaceState({},'','/?lang=en#timeline?year=2026')
  expect(preferredLocale()).toBe('en')
  history.replaceState({},'','/#timeline?lang=fr&event=hf-incident')
  expect(preferredLocale()).toBe('fr')
})

it('round trips all archive fields, stable IDs and source URLs across languages',()=>{
  const height=printHeight(events)
  for(const lang of ['en','fr'] as const){
    localize(lang)
    const records=JSON.parse(asJSON(events))
    expect(records.locale).toBe(lang)
    expect(records.yearInReview['2026'].music).toBe(annual['2026'][lang][2])
    expect(printHeight(events)).toBeGreaterThan(height)
    expect(records.events.map((e:typeof events[number])=>[e.id,...e.sources.map(x=>x[1])])).toEqual(sourceRows.map(row=>[row[0],...row.slice(4)]))
    expect(records.events.length).toBe(713)
    // Identifiers such as the single-character category key are language-neutral metadata.
    const texts=[asCSV(events),collectionText(events),dossierText(events),issueText(events),reportText(events),...topics.map(t=>topicText(t,eventOf))]
    for(const content of texts)clean(content)
    expect(displayMonth('202612')).toBe(lang==='fr'?'décembre 2026':'December 2026')
  }
  localize('zh')
  expect(events.map(e=>[e.id,e.title,e.org,e.tags.join('|'),...e.sources.map(x=>x[1])])).toEqual(sourceRows)
  expect(displayMonth('202612')).toBe('2026 年 12 月')
})

it('keeps distinct keywords in every export and restores original Chinese aliases',()=>{
  const zh=asJSON(events)
  for(const lang of ['fr','en','fr'] as const){
    localize(lang)
    const records=JSON.parse(asJSON(events))
    for(const row of [...records.events,...records.issues]){
      expect(new Set(row.tags.map(normalize)).size, row.id).toBe(row.tags.length)
    }
    expect(eventOf('clay').org).toContain('Clay')
    expect(eventOf('brutalist').org).toContain('Brady Corbet')
    expect(eventOf('slop-word').tags).not.toContain(lang==='fr'?'Hydrologie':'Hydrology')
    expect(eventOf('flood').tags).toContain(lang==='fr'?'Hydrologie':'Hydrology')
    expect(eventOf('hf-incident').tags).toContain('Hugging Face')
  }
  localize('zh')
  expect(asJSON(events)).toBe(zh)
})

it('can find the requested cases across scripts, punctuation and accents',()=>{
  for(const l of languages){
    localize(l)
    for(const [term,id] of [['AI 婚礼','ai-wedding'],['mariage d’IA','ai-wedding'],['Hugging Face incident','hf-incident'],
        ['Noel','xmas-rumours'],['Christmas','xmas-rumours'],['圣诞节','xmas-rumours'],['Claude Mythos','mythos']]){
      expect(search(events,term,true).slice(0,4).map(e=>e.id),l+' '+term).toContain(id)
    }
  }
})

it('preserves the active filter, source buttons and title when changing language, without autoplay',()=>{
  history.replaceState({},'','/#timeline?year=2026&highlights=1')
  render(<App/>)
  for(const l of ['en','fr','zh'] as const){
    choose(l)
    expect(location.search).toBe('?lang='+l)
    expect(location.hash).toBe('#timeline?year=2026&highlights=1')
    expect(localStorage.getItem(storageName)).toBe(l)
    expect(document.querySelector('#year-heading')!.textContent).toBe(annual['2026'][l][0])
    expect(document.querySelector('.music-row h3')).toHaveTextContent(annual['2026'][l][2])
    expect(document.querySelectorAll('.year-sources button')).toHaveLength(3)
    expect(document.querySelector('.year-sources button')).toHaveTextContent(eventOf('hf-incident').title)
    expect(music().dataset.playback).toBe('paused')
    if(l!=='zh')clean(document.querySelector('main')!.textContent!)
  }
  expect(requests).not.toHaveBeenCalled()
})

it('starts one matching loop per year, honors pause and remembers volume',async()=>{
  render(<App/>)
  const list=Object.keys(annual) as Year[]
  for(const [i,y] of list.entries()){
    fireEvent.click(nodes()[i+1])
    await waitFor(()=>expect(music().dataset.playback).toBe('playing'))
    expect(music().dataset.track).toBe(y)
    expect(document.querySelector('.year-summary p')).toHaveTextContent(annual[y].zh[1])
    expect(requests.mock.calls.at(-1)?.[0]).toBe(trackUrl(y))
  }
  expect(new Set(requests.mock.calls.map(a=>a[0])).size).toBe(5)
  expect(starts).toHaveBeenCalledTimes(5)
  expect(stops).toHaveBeenCalledTimes(4)
  expect(ramps).toHaveBeenCalledWith(0,.65)
  const vol=document.querySelector('.score-level input')!
  fireEvent.change(vol,{target:{value:'61'}})
  expect(volumes).toHaveBeenCalledWith(.61,0,.02)
  choose('fr')
  expect(music().dataset.playback).toBe('playing')
  expect(starts).toHaveBeenCalledTimes(5)
  fireEvent.click(music())
  fireEvent.click(nodes()[2])
  expect(music().dataset.track).toBe('2023')
  expect(music().dataset.playback).toBe('paused')
  expect(requests).toHaveBeenCalledTimes(5)
  cleanup()
  render(<App/>)
  expect(document.querySelector('.score-level input')).toHaveValue('61')
  fireEvent.click(nodes()[3])
  expect(music().dataset.playback).toBe('paused')
  fireEvent.click(music())
  await waitFor(()=>expect(music().dataset.playback).toBe('playing'))
  fireEvent.click(nodes()[0])
  expect(music().dataset.playback).toBe('paused')
  expect(document.querySelector('.year-review')).toBeNull()
})

it('cancels stale downloads and resumes the same loop at its previous position',async()=>{
  const update=vi.fn()
  const score=new Score(.3,update)
  let finish!: (value:ReturnType<typeof response>)=>void
  requests.mockReturnValueOnce(new Promise(resolve=>{finish=resolve}))
  const pending=score.play('2022')
  await vi.waitFor(()=>expect(requests).toHaveBeenCalledTimes(1))
  await score.play('2023')
  expect(requests.mock.calls[0][1].signal.aborted).toBe(true)
  finish(response())
  await pending
  expect(starts).toHaveBeenCalledTimes(1)
  clock=64.25
  score.pause()
  clock=88
  await score.play('2023')
  expect(starts).toHaveBeenLastCalledWith(88,4.25)
  expect(requests).toHaveBeenCalledTimes(2)
  score.dispose()
})

it('recovers from an unavailable audio file without losing the year selection',async()=>{
  requests.mockResolvedValueOnce({ok:false})
  render(<App/>)
  fireEvent.click(nodes()[3])
  await waitFor(()=>expect(music().dataset.playback).toBe('failed'))
  fireEvent.click(document.querySelector('.player-error button:last-child')!)
  expect(music().dataset.track).toBe('2024')
  await act(async()=>{fireEvent.click(music())})
  expect(music().dataset.playback).toBe('playing')
  expect(requests).toHaveBeenCalledTimes(2)
})
