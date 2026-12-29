/** A small, deterministic print for each archive record. No network or animation loop. */
const hues:Record<string,number> = {
  hunyuan:215, flux:285, langchain:169, xai:218, openai:166, anthropic:20, claude:21, claudecode:21, apple:220, codex:214, midjourney:204, gemini:236, geminicli:235,
  google:215, meta:219, mcp:273, stability:266, microsoft:205, deepmind:216, deepseek:221, openclaw:3,
  qwen:254, kimi:221, nvidia:91, mistral:28, minimax:349, nano:46, nanobanana:46, baidu:215, chatglm:226, github:255,
  sigma:245, scale:34, network:211, pulse:169, dna:177, layers:256, terminal:209, compass:197, atom:242,
  geometry:191, orbit:211, wave:220, aperture:296, points:273, chip:204, suno:348, cursor:208, grok:220
}
const TAU=Math.PI*2
function seed(input:string){
  let next=127
  for(const v of input)next=Math.imul(next+v.charCodeAt(0),1664525)+1013904223
  return ()=>((next=Math.imul(next,1664525)+1013904223>>>0)/4294967296)
}
function aura(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,c:string){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,'transparent')
  ctx.fillStyle=g
  ctx.fillRect(x-r,y-r,r*2,r*2)
}
export function print(canvas:HTMLCanvasElement,art:string,key:string,large=false) {
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)return
  const rand=seed(key), hue=(hues[art]??Math.floor(rand()*355))+rand()*14-7
  const alt=hue+(rand()>.5?1:-1)*(24+rand()*33)
  const w=800,h=386, scale=large?1.55:.94
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx.scale(scale,scale)
  const col=(t:number,l:number,a:number)=>'hsla('+t+',86%,'+l+'%,'+a+')'
  ctx.fillStyle=col(hue,6.5,1);ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  const flip=rand()>.5
  if(flip){ctx.translate(w,0);ctx.scale(-1,1)}
  aura(ctx,170,340,542,col(hue,38,.58))
  aura(ctx,742,0,420,col(alt,42,.42))
  const type:Record<string,number>={sigma:2,geometry:1,deepseek:0,orbit:2,network:3,dna:4,atom:2,layers:1,pulse:0,chip:3,scale:5}
  const family=type[art]??Math.floor(rand()*6)
  const phase=rand()*TAU
  if(family===0||family===4) {
    // A particle fabric, or two intertwined helices.
    const freq=rand()*1.5+4.1
    for(let j=0;j<82;j++){
      const d=j/82, r=family===4?j%2:0
      ctx.fillStyle=col(hue+d*(alt-hue),70,.25+d*.36)
      for(let x=-3;x<w;x+=3.25) {
        const u=x/w
        const angle=freq*u+phase+d*1.7+r*Math.PI
        const y=family===4?194+Math.cos(angle)*123+Math.sin(d*4)*37:
          151+d*127+Math.sin(angle)*(56+d*46)+Math.cos(16*u+phase+d*3.8)*36+(u-.5)*96
        const a=Math.pow(rand(),4)*1.35+(j%9===0?1.15:.48)
        ctx.fillRect(x,y,a,a)
      }
    }
  } else if(family===1){
    // Paper-thin inclined layers.
    ctx.translate(365,183);ctx.rotate(-.32-rand()*.37)
    for(let j=-9;j<=9;j++) {
      const s=(j+9)/18
      const g=ctx.createLinearGradient(0,0,0,96)
      g.addColorStop(0,col(hue+(alt-hue)*s,76,.58))
      g.addColorStop(.075,col(hue+(alt-hue)*s,62,.18))
      g.addColorStop(1,col(hue,45,0))
      ctx.save();ctx.translate(0,j*45)
      ctx.beginPath();ctx.moveTo(-670,-44)
      ctx.bezierCurveTo(-220,100*j/8,10,-150,175,-10)
      ctx.bezierCurveTo(336,120,488,-88,701,-88)
      ctx.lineTo(701,150);ctx.lineTo(-670,150);ctx.closePath()
      ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=col(alt,72,.13);ctx.lineWidth=.95;ctx.stroke()
      ctx.restore()
    }
    ctx.setTransform(scale,0,0,scale,0,0)
  } else if(family===2){
    // The family of projected orbital ellipses.
    const cx=400+rand()*95,cy=175+rand()*38
    aura(ctx,cx,cy,333,col(hue,44,.18))
    for(let j=0;j<106;j++){
      const t=j/105
      ctx.beginPath()
      ctx.strokeStyle=col(hue+(alt-hue)*t,71,.08+.12*Math.cos(t*14)*Math.cos(t*14))
      ctx.lineWidth=j%11===0?1.55:.72
      ctx.ellipse(cx,cy,211+t*179,65+(1-t)*61,-.93+.83*t,0,TAU)
      ctx.stroke()
    }
    for(let i=0;i<1600;i++){
      const t=rand(),a=rand()*TAU,v=207+t*224
      const x=v*Math.cos(a), y=68*Math.sin(a)+(1-t)*65*Math.sin(a)
      const b=-.93+.83*t
      ctx.fillStyle=col(hue,80,rand()*.74)
      const z=.3+rand()**4*2.1
      ctx.fillRect(cx+x*Math.cos(b)-y*Math.sin(b),cy+x*Math.sin(b)+y*Math.cos(b),z,z)
    }
  } else if(family===3){
    const points=Array.from({length:114},()=>({x:rand()*830-14,y:rand()*416-14,z:.3+rand()**3}))
    for(const [i,a] of points.entries()){
      for(let j=i+1;j<points.length;j++){
        const b=points[j], t= Math.hypot(b.x-a.x,b.y-a.y)/109
        if(t>=1)continue
        ctx.strokeStyle=col(alt,77,(1-t)*.54)
        ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
      }
      aura(ctx,a.x,a.y,a.z*13,col(hue,71,.54))
      ctx.fillStyle=col(alt,82,.94)
      ctx.beginPath();ctx.arc(a.x,a.y,a.z*2.35,0,TAU);ctx.fill()
    }
  } else {
    // Twisted, striated ribbons.
    const a=rand()*270,b=rand()*360
    for(let j=0;j<164;j++){
      const t=j/164
      ctx.strokeStyle=col(hue+(alt-hue)*t,65,.04+rand()*.13)
      ctx.lineWidth=.38+rand()*1.7
      ctx.beginPath()
      ctx.moveTo(-20,64+240*t)
      ctx.bezierCurveTo(214,a+Math.cos(t*5+phase)*270,350,b,520,80+185*Math.sin(t*2.4+phase))
      ctx.bezierCurveTo(687,202+t*278,773,45,831,t*307+32)
      ctx.stroke()
    }
  }
  for(let i=0;i<500;i++){
    const s=rand()**6*1.4+.28
    ctx.fillStyle=col(hue,92,rand()*.5)
    ctx.fillRect(rand()*w,rand()*h,s,s)
  }
  ctx.globalCompositeOperation='source-over'
  aura(ctx,400,190,270,'rgba(0,3,16,.44)')
}
export function stars(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const rand=seed('ChronoAI')
  const w=canvas.clientWidth,h=canvas.clientHeight
  const dpr=Math.min(window.devicePixelRatio,2)
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
  for(let i=0;i<w*h/1080;i++){
    const x=w*rand(),y=h*rand(),p=rand()
    const s=(rand()**4*1.85+.46)
    ctx.fillStyle='rgba(196,218,255,'+(rand()*.75+.13)*(x<w*.45?.68:1)+')'
    ctx.beginPath();ctx.arc(x,y,s/2,0,TAU);ctx.fill()
    if(p>.979){
      aura(ctx,x,y,s*4.5,'rgba(96,164,255,.43)')
      ctx.fillStyle='rgba(188,218,255,.67)'
      ctx.fillRect(x-s*2.4,y,s*4.8,.52);ctx.fillRect(x,y-s*2.4,.52,s*4.8)
    }
  }
}
