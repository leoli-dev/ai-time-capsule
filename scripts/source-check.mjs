import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)).replace(/\/$/,'')
const check=readFileSync(new URL('./verify-links.mjs',import.meta.url),'utf8')
const run=spawnSync('ego-browser',['nodejs'],{
 input:'const projectRoot='+JSON.stringify(root)+';\n'+check,encoding:'utf8',stdio:['pipe','inherit','inherit']
})
if(run.error)throw run.error
process.exitCode=run.status??1
