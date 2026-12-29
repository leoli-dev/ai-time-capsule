// Optional public source check. Run from the repository root with "npm run sources".
// The launcher provides the absolute project path to the ego-browser Node runtime.
// Only public URLs. No browsing profile, cookies, authentication or private data are sent.
const fs = await import('node:fs/promises')
const root=projectRoot+'/'
await fs.mkdir(root+'qa',{recursive:true})
const files=(await fs.readdir(root+'src/data')).filter(file=>file.endsWith('.json'))
const events = Object.assign({},...await Promise.all(files.map(async name=>JSON.parse(await fs.readFile(root+'src/data/'+name,'utf8')))))
const links=[...new Set(Object.values(events).flat().map(item=>item[1]))]
const old=await fs.readFile(root+'qa/reachability.json','utf8').then(s=>JSON.parse(s)).catch(()=>({}))
const audits=Object.fromEntries(links.filter(url=>old[url]?.code===200).map(url=>[url,old[url]]))
const groups=Object.values(Object.groupBy(links.filter(url=>!audits[url]),url=>new URL(url).hostname))
const test = async url=>{
  try {
    const resp=await fetch(url, {signal:AbortSignal.timeout(13500), headers:{Accept:'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8'}})
    const result={code:resp.status, ...(resp.url!==url ? {to:resp.url.split('?')[0]}:{} ) }
    if(resp.headers.get('content-type')?.includes('html') && resp.ok) {
       let s=''
       const td=new TextDecoder()
       for await(const chunk of resp.body){s+=td.decode(chunk,{stream:true}); if (/<\/title>/i.test(s)||s.length>120000) break}
       result.title=s.match(/<title[^>]*>(.*?)<\/title>/si)?.[1]?.trim().slice(0,155)
    } else {await resp.body?.cancel()}
    audits[url]=result
  } catch(e) {audits[url]={code:0,message:String(e?.cause?.message || e?.message).slice(0,180)}}
}
groups.sort((a,b)=>b.length-a.length)
const worker = async () => {
   while(groups.length) {
      const list=groups.shift()
      for (const url of list) {
         await test(url)
         if(list.length>1)await new Promise(resolve=>setTimeout(resolve,340))
      }
   }
}
await Promise.all(Array.from({length:8},worker))
await fs.writeFile(root+'qa/reachability.json',JSON.stringify(Object.fromEntries(links.map(u=>[u,audits[u]])),null,2))
console.log(Object.fromEntries(Object.entries(Object.groupBy(Object.values(audits),x=>x.code)).map(([k,v])=>[k,v.length])))
