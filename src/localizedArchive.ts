import { events } from './archive'
import { intl, choose, type Locale } from './i18n'
import { createTranslator } from './translateArchive'

const files=import.meta.glob<Record<string,string[]>>('./locales/archive/*.json',{eager:true,import:'default'})
const translate=createTranslator(events,Object.assign(Object.create(null),...Object.values(files)))

export function localize(next:Locale){
  translate(next)
  document.documentElement.lang=intl()
  const description=choose(
    '沿着时间轴、研究专题和原始资料，回顾 2022 至 2026 年的人工智能发展。',
    'Explore AI from 2022 to 2026 through a timeline, research essays, primary sources and original music.',
    'Explorez l’IA de 2022 à 2026 à travers une chronologie, des articles, des sources et cinq compositions originales.'
  )
  for(const el of document.querySelectorAll('meta[name="description"], meta[property="og:description"]'))el.setAttribute('content',description)
}
