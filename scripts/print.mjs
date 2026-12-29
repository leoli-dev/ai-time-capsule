import { translate } from './locales.mjs'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { mkdirSync,writeFileSync } from 'node:fs'
import { drawPoster, printHeight, printWidth } from '../src/poster.ts'
import { items } from './catalog.mjs'
const root=new URL('../',import.meta.url)
const out=new URL('release/',root)
mkdirSync(out,{recursive:true})
mkdirSync(new URL('qa/',root),{recursive:true})
const image=await loadImage(new URL('src/art/capsule.webp',root))
const cn=['Hiragino Sans GB','PingFang SC','Microsoft YaHei','Noto Sans CJK SC','Heiti SC','WenQuanYi Micro Hei'].find(f=>GlobalFonts.has(f))
if(!cn)throw new Error('Install a Simplified Chinese font to render the standalone poster (e.g. Noto Sans CJK SC).')
const en=['Avenir Next','DejaVu Sans','Arial'].find(f=>GlobalFonts.has(f))??cn
for(const lang of ['zh','en','fr']){
  translate(lang)
  if(lang!=='zh')mkdirSync(new URL(lang+'/',out),{recursive:true})
  const art=createCanvas(printWidth,printHeight(items))
  drawPoster(art.getContext('2d'),items,image,{text:'"'+en+'", "'+cn+'"',num:'"'+en+'", "'+cn+'"'})
  writeFileSync(new URL(lang==='zh'?'AI-时间胶囊-里程碑.png':lang+'/milestones.png',out),art.toBuffer('image/png'))
  const thumb=createCanvas(960,art.height/2)
  const ctx=thumb.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(art,0,0,960,art.height/2)
  writeFileSync(new URL('qa/print-'+lang+'.png',root),thumb.toBuffer('image/png'))
  console.log('Timeline graphic',art.width,art.height,cn,en)
}
