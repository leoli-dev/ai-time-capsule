import { ArrowUpRight, AudioLines, Globe2, LoaderCircle, Music2, Pause, Play, Volume1, VolumeX } from 'lucide-react'
import type { CSSProperties } from 'react'
import { annual, type Year } from './years'
import { eventOf } from './archive'
import { choose, languages, languageNames, locale, type Locale } from './i18n'
import type { Item } from './schema'
import type { Soundtrack } from './soundtrack'

export function LanguagePicker({change}:{change:(next:Locale)=>void}){
  return <label className="language-picker">
    <Globe2 size={16} aria-hidden="true"/>
    <span aria-hidden="true">{locale==='zh'?'中':locale.toUpperCase()}</span>
    <select value={locale} aria-label={choose('切换语言','Change language','Changer de langue')}
      onChange={e=>change(e.target.value as Locale)}>
      {languages.map(id=><option lang={id} value={id} key={id}>{languageNames[id]}</option>)}
    </select>
  </label>
}
const color={2022:'#a3c8ff',2023:'#8edcc6',2024:'#c8acff',2025:'#f5bd86',2026:'#80d7f3'}
export function MusicButton({score,mini=false}:{score:Soundtrack,mini?:boolean}){
  const {state,playing,selected,toggle}=score
  const name=annual[selected][locale][2]
  const action=playing?choose('暂停配乐','Pause music','Suspendre la musique'):choose('播放配乐','Play music','Écouter la musique')
  const label=action+' · '+selected+' · '+name
  return <button type="button" title={label} aria-label={label} data-track={selected} data-playback={state}
    className={mini?'music-quick icon-control':'music-toggle'} onClick={toggle}>
    {state==='loading'?<LoaderCircle className="spin" size={17}/>:mini?playing?<AudioLines size={19}/>:<Music2 size={18}/>:
      playing?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}
  </button>
}

type Props={year:Year,score:Soundtrack,open:(e:Item,group:Item[])=>void}
export function YearInReview({year,score,open}:Props){
  const story=annual[year]
  const [heading,summary,name,theme]=story[locale]
  const group=story.events.map(eventOf)
  const rhythm=[8,14,21,14,10,17,26,28,15,9,16,19,12,7,10,20,26,22,13,17,14,9,7,14,9,6,11,7,4]
  return <section className="year-review" style={{'--year':color[year]} as CSSProperties} aria-labelledby="year-heading">
    <div className="year-summary">
      <div className="year-caption">{year}　/　{choose('年度回顾','Year in review','Bilan de l’année')}</div>
      <h2 id="year-heading">{heading}</h2>
      <p>{summary}</p>
      <div className="year-sources">
        {group.map((item,i)=><button type="button" key={item.id} title={item.title} onClick={()=>open(item,group)}>
          <span>{String(i+1).padStart(2,'0')}</span>{item.title}<ArrowUpRight size={13}/>
        </button>)}
      </div>
    </div>
    <div className="score-panel">
      <div className="music-row">
        <MusicButton score={score}/>
        <div><span className="track-label">{choose('年度配乐','Soundtrack','Bande originale')}</span>
          <h3>{name}</h3></div>
        <span aria-hidden="true" className={'waveform '+(score.state==='playing'&&score.level?'live':'')}>
          {rhythm.map((v,i)=><i key={i} style={{height:v+'px',animationDelay:(i%9)*-.19+'s',animationDuration:(.63+(i%7)*.11)+'s'}}/>)}
        </span>
      </div>
      <p>{theme}</p>
      <label className="score-level">
        {score.level?<Volume1 size={17}/>:<VolumeX size={17}/>}
        <input aria-label={choose('配乐音量','Music volume','Volume de la musique')} type="range" min={0} max={100} step={1}
          value={Math.round(score.level*100)} onChange={e=>score.volume(e.target.valueAsNumber/100)}/>
        <span>{Math.round(score.level*100)}%</span>
      </label>
    </div>
  </section>
}
