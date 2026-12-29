import { createCanvas,loadImage } from '@napi-rs/canvas'
import {readFile,writeFile} from 'node:fs/promises'

const icon=new URL('../public/',import.meta.url)
const svg=await readFile(new URL('favicon.svg',icon),'utf8')
const render=async size=>{
  // Rasterize the vector at 4x for small tabs and downsample.
  const scale=Math.max(size,160)
  const vector=svg.replace('width="64" height="64"',`width="${scale}" height="${scale}"`)
  const canvas=createCanvas(size,size), c=canvas.getContext('2d')
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  c.drawImage(await loadImage(Buffer.from(vector)),0,0,size,size)
  return canvas.toBuffer('image/png')
}
const files=new Map([[16,'favicon-16.png'],[32,'favicon-32.png'],[180,'apple-touch-icon.png'],[192,'icon-192.png'],[512,'icon-512.png']])
for(const [size,file] of files)await writeFile(new URL(file,icon),await render(size))

const sizes=[16,32,48,64,256]
const header=Buffer.alloc(6+16*sizes.length)
header.writeUInt16LE(1,2)
header.writeUInt16LE(sizes.length,4)
const parts=[header]
let offset=header.length
for(const [i,size] of sizes.entries()){
  const png=await render(size)
  const p=6+i*16
  header[p]=header[p+1]=size===256?0:size
  header.writeUInt16LE(1,p+4)
  header.writeUInt16LE(32,p+6)
  header.writeUInt32LE(png.length,p+8)
  header.writeUInt32LE(offset,p+12)
  parts.push(png)
  offset+=png.length
}
await writeFile(new URL('favicon.ico',icon),Buffer.concat(parts))
