import { locale, tr } from './i18n.ts'
import { cats, categories, cutoff, dateText, getMonthCounts, isHighlight, start, type Item, years } from './schema.ts'

// Both the standalone print and the in-browser PNG use this exact renderer.
// The left column finishes in 2024. Read down each column, then across.
export const printWidth=1920
const margin=100, top=1076, head=137
const rowHeight=()=>locale==='zh'?94:115
const partitions=[years.slice(0,3),years.slice(3)]
const markerSet=(items:Item[],yr:string)=>items.filter(e=>e.year===yr&&isHighlight(e))
export function printHeight(items:Item[]){
  return top+Math.max(...partitions.map(col=>col.reduce((n,y)=>n+head+markerSet(items,y).length*rowHeight(),0)))+216
}
type PosterFonts={text:string,num:string}
const fonts:PosterFonts={text:'Manrope, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',num:'Space, "Avenir Next", sans-serif'}
export function drawPoster(ctx:CanvasRenderingContext2D,items:Item[],art:CanvasImageSource,face:PosterFonts=fonts){
  const slot=rowHeight()
  const W=printWidth,H=printHeight(items),right=W-margin,inner=right-margin
  const white='#f2f6ff',muted='#a8b9d0',dim='#879ab5',blue='#98c3ff',line='#253449'
  const label=(str:string,x:number,y:number,px:number,ink=white,w=500,align:CanvasTextAlign='left',limit=W,family=face.text)=>{
    ctx.font=w+' '+px+'px '+family
    const measured=ctx.measureText(str).width
    if(measured>limit)ctx.font=w+' '+Math.floor(px*limit/measured)+'px '+family
    ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle'
    ctx.fillText(str,x,y,limit)
  }
  function rule(x:number,y:number,w:number,h:number,color:string|CanvasGradient){
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  function disc(x:number,y:number,r:number,color:string){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  }
  const page=ctx.createLinearGradient(0,0,0,H)
  page.addColorStop(0,'#060a16');page.addColorStop(.26,'#0a1120');page.addColorStop(1,'#060a13')
  ctx.fillStyle=page;ctx.fillRect(0,0,W,H)
  // The entire hero asset is placed at its original aspect ratio.
  ctx.save()
  ctx.globalCompositeOperation='screen'
  ctx.drawImage(art,755,0,1196,1196*809/1942)
  ctx.restore()
  // Fade the page background into the edges of the rectangular header.
  const leftEdge=ctx.createLinearGradient(754,0,955,0)
  leftEdge.addColorStop(0,'#060a16');leftEdge.addColorStop(1,'#060a1600')
  rule(750,0,209,500,leftEdge)
  const baseEdge=ctx.createLinearGradient(0,434,0,498)
  baseEdge.addColorStop(0,'#080e1b00');baseEdge.addColorStop(1,'#080e1b')
  rule(0,434,W,67,baseEdge)
  ctx.save();ctx.translate(margin+28,104);ctx.rotate(-.64);ctx.lineWidth=3;ctx.strokeStyle=blue
  for(const [rx,ry] of [[33,12],[29,21],[21,27]]){
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.stroke()
  }
  ctx.restore()
  label('ChronoAI',margin+82,104,39,white,650,'left',380,face.num)
  label(tr('AI 时间胶囊'),margin-5,233,112,white,700,'left',695)
  label(dateText(start)+'    —    '+dateText(cutoff),margin,344,36,blue,550,'left',680,face.num)
  const months=getMonthCounts(items),major=items.filter(isHighlight)
  label(tr('从 ChatGPT 走向公众，回看 ')+major.length+tr(' 个里程碑'),margin,413,34,'#c8d6e9',500,'left',727)
  rule(margin,522,inner,2,line)
  label(tr('每月收录事件'),margin,600,42,white,650)
  label(items.length+tr(' 条记录    /    ')+months.length+tr(' 个月'),right,600,29,muted,500,'right')
  const stride=(inner-60)/months.length,base=886,chart=214
  const cap=Math.ceil(Math.max(...months.map(m=>m.total))/3)*3
  for(let i=0;i<=3;i++){
    const y=base-i/3*chart
    rule(margin+60,y,inner-60,2,line)
    label(String(i*cap/3),margin+40,y,24,dim,500,'right',60,face.num)
  }
  months.forEach((m,i)=>{
    const x=margin+61+i*stride
    let y=base
    for(const cat of cats){
      const dy=m.counts[cat]*chart/cap
      if(dy)rule(x+3,y-dy,stride-7,dy,categories[cat].color)
      y-=dy
    }
    if(!i||m.key.endsWith('01'))label(m.key.slice(0,4),x+(i?-1:-15),base+40,25,muted,550,'left',85,face.num)
  })
  cats.forEach((cat,i)=>{
    const pitch=inner/cats.length
    const x=margin+pitch*i+12
    disc(x,989,7,categories[cat].color)
    label(categories[cat].label,x+16,990,20,'#dbe6f7',550,'left',pitch-36)
    label(String(items.filter(e=>e.cat===cat).length),x+16,1023,22,muted,500,'left',64,face.num)
  })
  rule(margin,top-12,inner,2,line)
  const width=inner/2-44
  partitions.forEach((column,c)=>{
    const x=margin+c*(width+88)
    let y=top
    for(const year of column){
      const entries=markerSet(items,year)
      label(year,x,y+70,61,blue,600,'left',192,face.num)
      const nums=items.filter(e=>e.year===year).length
      label(tr('收录 ')+nums+tr(' 条'),x+width,y+70,25,muted,500,'right')
      rule(x+173,y+70,width-(locale==='zh'?340:430),2,line)
      y+=head
      if(entries.length>1)rule(x+119,y+24,2,(entries.length-1)*slot,'#384961')
      for(const e of entries){
        const color=categories[e.cat].color
        const ay=y+20
        label(dateText(e.date).slice(5),x,ay,29,color,550,'left',92,face.num)
        disc(x+120,ay,16,'#0a101d')
        disc(x+120,ay,8.5,color)
        const room=width-152
        const size=locale==='zh'?32:27
        ctx.font='600 '+size+'px '+face.text
        const lines=[e.title]
        if(locale!=='zh'&&ctx.measureText(e.title).width>room){
          // Split near the visual midpoint to keep both title lines readable.
          let best=Infinity
          for(const m of e.title.matchAll(/ /g)){
            const left=e.title.slice(0,m.index),right=e.title.slice(m.index+1)
            const widest=Math.max(ctx.measureText(left).width,ctx.measureText(right).width)
            if(widest<best){best=widest;lines[0]=left;lines[1]=right}
          }
        }
        lines.forEach((line,j)=>label(line,x+152,ay+j*33,size,white,600,'left',room))
        label(e.org+'  ·  '+e.status,x+152,ay+(lines.length===1?39:67),locale==='zh'?24:21,muted,450,'left',room)
        y+=slot
      }
    }
  })
  const bottom=H-169
  rule(margin,bottom,inner,2,line)
  label(tr('按列自上而下阅读。柱高只表示选集的收录数量，首尾月按实际日期截取。'),margin,bottom+57,25,muted,500,'left',inner-370)
  label(tr('研究公告、独立核验与授奖分别记录。完整资料及出处见《AI 时间胶囊》。'),margin,bottom+105,25,muted,500,'left',inner-370)
  label('ChronoAI',right,bottom+55,37,white,650,'right',380,face.num)
  label(tr('封存于 ')+dateText(cutoff),right,bottom+105,24,blue,500,'right')
}
