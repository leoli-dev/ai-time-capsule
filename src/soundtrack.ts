import { useEffect, useRef, useState } from 'react'
import { isYear, type Year } from './years'

const audio=import.meta.glob<string>('./music/*.mp3',{eager:true,query:'?url',import:'default'})
export const trackUrl=(year:Year)=>audio['./music/'+year+'.mp3']
type Voice = {source:AudioBufferSourceNode,gain:GainNode,start:number,year:Year}
export type Playback = 'paused' | 'loading' | 'playing' | 'failed'

async function audioBytes(url:string,signal:AbortSignal){
  if(url.startsWith('data:')){
    const bytes=atob(url.slice(url.indexOf(',')+1))
    const buffer=new Uint8Array(bytes.length)
    for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i)
    return buffer.buffer
  }
  const response=await fetch(url,{signal})
  if(!response.ok)throw new Error('Audio unavailable')
  return response.arrayBuffer()
}

// A single context keeps the five loops on the same clock. Requests can finish
// out of order when the reader steps quickly through several years.
export class Score {
  private context?:AudioContext
  private master?:GainNode
  private request?:AbortController
  private voice?:Voice
  private resumeAt=0
  private resumeYear?:Year
  private level:number
  private update:(state:Playback)=>void
  private cache=new Map<Year,AudioBuffer>()
  constructor(volume:number,update:(state:Playback)=>void){this.level=volume;this.update=update}
  private fade(seconds:number){
    const playing=this.voice
    if(!playing||!this.context)return
    this.voice=undefined
    const now=this.context.currentTime
    const volume=playing.gain.gain
    volume.cancelScheduledValues(now)
    volume.setValueAtTime(volume.value,now)
    volume.linearRampToValueAtTime(0,now+seconds)
    playing.source.stop(now+seconds+.01)
  }
  volume(value:number){
    this.level=value
    if(this.master&&this.context)this.master.gain.setTargetAtTime(value,this.context.currentTime,.02)
  }
  async play(year:Year){
    this.request?.abort()
    const request=this.request=new AbortController()
    try{
      const ctx=this.context??=new AudioContext()
      if(!this.master){
        this.master=ctx.createGain()
        this.master.gain.value=this.level
        this.master.connect(ctx.destination)
      }
      // Resume synchronously within the click, before awaiting a download.
      const ready=ctx.resume()
      this.update('loading')
      await ready
      if(request.signal.aborted)return
      if(this.voice?.year===year){this.update('playing');return}
      let buffer=this.cache.get(year)
      if(!buffer){
        const bytes=await audioBytes(trackUrl(year),request.signal)
        if(request.signal.aborted)return
        buffer=await ctx.decodeAudioData(bytes)
        if(request.signal.aborted)return
        // Limit decoded PCM memory, especially on mobile.
        if(this.cache.size>=2)this.cache.delete(this.cache.keys().next().value!)
        this.cache.set(year,buffer)
      }
      const now=ctx.currentTime, offset=this.resumeYear===year?this.resumeAt%buffer.duration:0
      const source=ctx.createBufferSource(),gain=ctx.createGain()
      const fade=this.voice?.year ? .65 : .09
      source.buffer=buffer
      source.loop=true
      source.connect(gain)
      gain.connect(this.master)
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(1,now+fade)
      source.onended=()=>{source.disconnect();gain.disconnect()}
      source.start(now,offset)
      this.fade(fade)
      this.voice={source,gain,start:now-offset,year}
      this.resumeYear=undefined
      this.update('playing')
    }catch{
      if(!request.signal.aborted){this.fade(.2);this.update('failed')}
    }
  }
  pause(reset=false){
    this.request?.abort()
    if(this.voice&&this.context){
      this.resumeYear=this.voice.year
      this.resumeAt=Math.max(0,this.context.currentTime-this.voice.start)
    }
    if(reset)this.resumeYear=undefined
    this.fade(.16)
    this.update('paused')
  }
  dispose(){
    this.request?.abort()
    this.cache.clear()
    this.voice=undefined
    void this.context?.close()
  }
}
const pref='chronicle-score-'
function read(key:string){try{return localStorage.getItem(pref+key)}catch{return null}}
function save(key:string,value:string){try{localStorage.setItem(pref+key,value)}catch{/* File viewer */}}
function initialVolume(){
  const n=Number(read('volume')??.4)
  return Number.isFinite(n)&&n>=0&&n<=1?n:.4
}

export function useScore(initial?:string){
  const [level,setLevel]=useState(initialVolume)
  const [state,update]=useState<Playback>('paused')
  const [selected,select]=useState<Year>(isYear(initial)?initial:'2022')
  const muted=useRef(read('paused')==='yes')
  const score=useRef<Score|null>(null)
  const playing=state==='loading'||state==='playing'
  function player(){return score.current??=new Score(level,update)}
  useEffect(()=>()=>{
    score.current?.dispose()
    score.current=null
  },[])
  function year(y?:string,gesture=true){
    if(!isYear(y)){
      score.current?.pause(true)
      select('2022')
      return
    }
    select(y)
    if(playing||(gesture&&!muted.current))void player().play(y)
  }
  function volume(n:number){
    const value=Math.min(1,Math.max(0,n))
    setLevel(value)
    save('volume',String(value))
    score.current?.volume(value)
  }
  function toggle(){
    muted.current=playing
    save('paused',playing?'yes':'no')
    if(playing)player().pause()
    else{
      if(level===0){player();volume(.4)}
      void player().play(selected)
    }
  }
  const dismiss=()=>{if(state==='failed')update('paused')}
  return {year,selected,level,volume,state,playing,toggle,dismiss}
}
export type Soundtrack=ReturnType<typeof useScore>
