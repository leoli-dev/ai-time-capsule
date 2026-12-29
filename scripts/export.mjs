import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { items, byID, sourceCount, milestoneCount } from './catalog.mjs'
import { asCSV, asJSON, collectionText, dossierCSV, dossierText, issueCSV, issueText, flaggedCount, referenceCSV, reportText, responseDate, topicText } from '../src/publication.ts'
import { translate } from './locales.mjs'
import { annual } from '../src/years.ts'
import { topics } from '../src/topics.ts'
import { cutoff, dateText, start, getMonthCounts } from '../src/schema.ts'
import { tracks } from '../src/tracks.ts'
import { fieldKeys, fields, issues } from '../src/issues.ts'
import { reportIndex, reportTypes, typeKeys } from '../src/reports.ts'
const release=new URL('../release/',import.meta.url)
const save=(path,body)=>writeFileSync(new URL(path,release),body)
mkdirSync(new URL('研究专题/',release),{recursive:true})
copyFileSync(new URL('../dist/index.html',import.meta.url),new URL('AI-时间胶囊.html',release))
save('编年索引.md',collectionText(items))
save('事件索引.csv',asCSV(items))
save('事件追踪.csv',asCSV(items.filter(e=>reportIndex.has(e.id)),true))
save('事件追踪.md',reportText(items))
save('圣诞帖核查.md',dossierText(items))
save('圣诞帖核查.csv',dossierCSV(items))
save('问题索引.md',issueText(items))
save('问题索引.csv',issueCSV(items))
save('出处索引.csv',referenceCSV(items))
save('完整档案.json',asJSON(items))
topics.forEach((t,i)=>save('研究专题/'+String(i+1).padStart(2,'0')+' '+t.title+'.md',topicText(t,id=>byID.get(id))))
const readme=[
  '# AI 时间胶囊 · 阅读版',
  dateText(start)+' — '+dateText(cutoff)+'　/　ChronoAI',
  '## 从哪里开始',
  '解压后用浏览器直接打开 [AI 时间胶囊](AI-时间胶囊.html)。这个文件包含中英法三种语言的正文、图像、交互图表、检索和五首年度配乐，可以单独保存。外部资料链接仍需联网。',
  '[English](en/README.md) · [Français](fr/README.md)',
  '## 五年回顾与配乐',
  '点击年份可阅读当年概览并开始播放。切换年份，音乐会淡入淡出。手动暂停后需主动恢复。配乐由 OpenAI Sound 根据五段回顾生成，再经剪辑和循环处理。英法文由机器辅助翻译，经过部分校订，查证请对照原始资料。',
  ...Object.entries(annual).map(([y,s])=>'### ['+y+' · '+s.zh[0]+'](AI-时间胶囊.html#timeline?year='+y+')\n\n'+s.zh[1]+'\n\n**'+s.zh[2]+'**　'+s.zh[3]),
  '## 站内导航',
  '在时间轴选择年份或主题，点开卡片可看事件、解读和来源。也可以直接回放 '+milestoneCount+' 个里程碑。按 / 检索，按 Esc 关闭浮层。收藏仅保存在当前浏览器中，换设备前可以在收藏页导出清单。',
  '数据图谱提供 '+tracks.length+' 组模型和产品的日期对照、'+getMonthCounts(items).length+' 个月的收录分布和年度分类矩阵。全期图选择了部分型号，按年查看时会展开更多版本。',
  '## 从问题出发',
  '打开[问题索引](AI-时间胶囊.html#issues)，从 '+fieldKeys.length+' 个方向、'+issues.length+' 个问题中选择一条阅读线索。点击年份下的数字，筛选这一年。每个事件至少出现在一个问题里，同一事件也会出现在多个问题里。',
  '- [问题索引全文](问题索引.md) 按时间列出每个问题的相关记录和资料链接。\n- [问题与事件对应表](问题索引.csv) 可以按领域、问题、日期与记录状态筛选。',
  '## 圣诞帖核查',
  '从[英文原帖与中文转述](AI-时间胶囊.html#reports/christmas)追溯传播时间，对照更早的署名发言、四州诉讼附件和媒体报道。发帖属实并不能证实帖中的传闻。',
  '- [逐项核查](圣诞帖核查.md) 收录时区换算、材料和讨论。\n- [核查表](圣诞帖核查.csv) 按原分组和编号整理 18 条说法。',
  '## 事件追踪',
  '沿着 Hugging Face 入侵和 EIM‑1 集体婚礼的四个日期分别追踪进展。再从'+typeKeys.map(k=>reportTypes[k].name).join('、')+'等角度阅读 '+reportIndex.size+' 条记录。多次报道同一件事的不同阶段会分别计入，条目数不等于事故数。',
  '- [事件追踪全文](事件追踪.md) 按类型编排，包含每条记录的解读和资料来源。\n- [事件追踪表](事件追踪.csv) 可按追踪类型、公开状态和事件日期筛选。',
  '## 编年材料',
  '- [里程碑长图](AI-时间胶囊-里程碑.png) 为两列版面，先读左列，再读右列。\n- [编年索引](编年索引.md) 按月排列正文和链接。\n- [事件索引](事件索引.csv) 可用电子表格软件打开，采用带 BOM 的 UTF-8 编码。\n- [出处索引](出处索引.csv) 的 '+items.reduce((n,e)=>n+e.sources.length,0)+' 行引文列出事件、出处、网址、关联章节和封存时的 HTTP 状态码。同一资料可以对应多条事件。\n- [完整档案](完整档案.json) 包含分类、事件、问题、专题、模型图谱、圣诞帖核查与里程碑的有序索引。',
  '## 专题阅读',
  ...fieldKeys.map(field=>'### '+fields[field].name+'\n\n'+topics.map((t,i)=>t.field===field?'- ['+t.title+'](研究专题/'+encodeURIComponent(String(i+1).padStart(2,'0')+' '+t.title+'.md')+')　'+t.question:'').filter(Boolean).join('\n')),
  '## 编选说明',
  '选集汇集 '+items.length+' 个节点与 '+sourceCount+' 个不同的资料链接，优先采用机构公告、论文、正式文件、原始项目记录和研究者的核验材料。日期依照各条所记事件，部分来源会更新，读者所在时区也可能与发布者不同。收录数量反映编辑选择，并不等于全球活动总量。',
  '原型、模型预览、权重开放与正式服务分别记载。科研成果要区分实验结果、同行评议、形式化核验和奖项决定。网站中的封面与纹理为示意图。更多细节见站内「关于」。',
  '在 '+responseDate+' 的自动检查中，'+flaggedCount(items)+' 个链接未返回 HTTP 200。状态码只反映当次请求，无法判断全文是否公开或观点是否成立。外链可用性会改变，个别期刊、媒体和平台限制自动访问，或对读者设有订阅要求。请优先查看同条记录里的其他资料。',
]
save('阅读说明.md',readme.join('\n\n')+'\n')
const html=readFileSync(new URL('AI-时间胶囊.html',release),'utf8')
if(!html.includes('Copyright (c) 2023 LobeHub')||!html.includes('Space Grotesk Project Authors'))throw Error('License notice absent')
console.log('Exported single-file site, timeline, research files and',topics.length,'topic chapters')
copyFileSync(new URL('AI-时间胶囊.html',release),new URL('ChronoAI.html',release))
for(const code of ['LICENSE','THIRD-PARTY-NOTICES.txt']){
  copyFileSync(new URL('../'+code,import.meta.url),new URL(code,release))
}
for(const lang of ['en','fr']){
  translate(lang)
  const fr=lang==='fr'
  const path=lang+'/'
  mkdirSync(new URL(path+'essays/',release),{recursive:true})
  const exports=[
    ['events.csv',asCSV(items)],['timeline.md',collectionText(items)],['archive.json',asJSON(items)],
    ['sources.csv',referenceCSV(items)],['reports.csv',asCSV(items.filter(e=>reportIndex.has(e.id)),true)],
    ['reports.md',reportText(items)],['questions.csv',issueCSV(items)],['questions.md',issueText(items)],
    ['christmas.csv',dossierCSV(items)],['christmas.md',dossierText(items)],
  ]
  for(const [file,content] of exports)save(path+file,content)
  const lines=[
    fr?'# ChronoAI · Capsule temporelle de l’IA':'# ChronoAI · AI Time Capsule',
    fr?'[Ouvrir le site hors ligne](../AI-时间胶囊.html#timeline?lang=fr) · [中文](../阅读说明.md) · [English](../en/README.md)':
       '[Open the offline website](../AI-时间胶囊.html#timeline?lang=en) · [中文](../阅读说明.md) · [Français](../fr/README.md)',
    fr?'Choisissez une année pour lire le bilan et lancer la musique. Après une pause manuelle, relancez la lecture avec le bouton de lecture. Les sources externes nécessitent une connexion.':'Choose a year to read the review and start its music. After pausing manually, use the play button to resume. External sources require a connection.',
    fr?'Les traductions assistées par IA ont été partiellement révisées. Vérifiez les sources originales. Les cinq morceaux générés avec OpenAI Sound à partir des bilans annuels ont été adaptés pour la lecture en boucle.':
       'The machine-assisted translations were selectively edited. Check the original sources. Five tracks generated with OpenAI Sound from the annual reviews were edited for continuous playback.',
    fr?'## Documents et données':'## Reading and data',
    exports.map(([name])=>'- ['+name+']('+name+')').join('\n')+'\n- [milestones.png](milestones.png)',
    fr?'## Bilans et bande originale':'## Year in review and soundtrack',
    ...Object.entries(annual).map(([year,s])=>{
      const [title,copy,track,music]=s[lang]
      return '### ['+year+' · '+title+'](../AI-时间胶囊.html#timeline?lang='+lang+'&year='+year+')\n\n'+copy+'\n\n**'+track+'** · '+music
    }),
    fr?'## Articles':'## Essays',
  ]
  topics.forEach((topic,i)=>{
    const name='essays/'+topic.id+'.md'
    save(path+name,topicText(topic,id=>byID.get(id)))
    lines.push((i+1)+'. ['+topic.title+']('+name+') · '+topic.question)
  })
  save(path+'README.md',lines.join('\n\n')+'\n')
}
translate('zh')
