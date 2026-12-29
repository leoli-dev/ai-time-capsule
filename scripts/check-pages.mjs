import { readFileSync, readdirSync, copyFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
const root=new URL('../',import.meta.url), path=name=>new URL('docs/'+name,root)
const site=JSON.parse(readFileSync(new URL('package.json',root))).homepage
copyFileSync(new URL('src/art/capsule.webp',root),path('share.webp'))
const html=readFileSync(path('index.html'),'utf8')
const win=new JSDOM(html,{url:site}).window
const {document:d}=win
assert.equal(d.querySelectorAll('script[type=module]').length,1)
assert.ok(!d.querySelector('script[src],link[rel=stylesheet],base'))
assert.ok(existsSync(path('.nojekyll')))
assert.doesNotMatch(html,/data:audio\/mpeg|\/Users\/|file:\/\/\/|127\.0\.0\.1:\d+/)
for(const tag of d.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon],link[rel=manifest]')){
  assert.ok(tag.href.startsWith(site)&&existsSync(path(tag.href.slice(site.length))),tag.href)
}
for(const lang of ['zh','en','fr']){
  assert.equal(d.querySelector('link[hreflang="'+lang+'"]')?.href,site+'?lang='+lang)
}
assert.equal(d.querySelector('meta[property="og:image"]').content,site+'share.webp')
assert.equal(d.querySelectorAll('link[rel=icon]').length,3)
assert.equal(readFileSync(path('favicon.ico')).readUInt16LE(4),5)
const manifest=JSON.parse(readFileSync(path('site.webmanifest')))
assert.equal(new URL(manifest.start_url,site).href,site)
for(const icon of manifest.icons)assert.ok(existsSync(path(icon.src)))
for(const [px,file] of [[16,'favicon-16.png'],[32,'favicon-32.png'],[180,'apple-touch-icon.png'],[192,'icon-192.png'],[512,'icon-512.png']]){
  const png=readFileSync(path(file))
  assert.equal(png.readUInt32BE(16),px)
  assert.equal(png.readUInt32BE(20),px)
}
const songs=readdirSync(path('music/')).filter(f=>f.endsWith('.mp3')).sort()
assert.equal(songs.length,5)
for(const [i,file] of songs.entries()){
  const year=2022+i
  assert.ok(file.startsWith(year+'-'))
  assert.ok(html.includes('"music/'+file+'"'),file+' not linked relative to project root')
  assert.ok(readFileSync(path('music/'+file)).equals(readFileSync(new URL('src/music/'+year+'.mp3',root))))
}
win.close()
console.log('GitHub Pages inspected · static HTML · relative paths · app icons · five on-demand tracks')
