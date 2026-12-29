export const reportTypes = {
  incident:{name:'现实事故', note:'产品出错、智能体越权和现场事故，也收录相关调查与处置。',ids:'cnet-error chat-leak samsung-data texas-grades tessa avianca itutor cruise-stop rite-aid dpd air-canada figure-retract gemini-history nyc-bot glue-pizza drive-order detroit apollo-pedestrian apple-alert sycophancy grok-posts replit-db school-surveil gaokao-promise false-subsidiary rathbun ars-retraction openclaw-mail meta-forum pocketos hf-alert hf-incident uk-aisi hf-review hf-panel gemini-three aus-data metr-data umber'.split(' ')},
  agency:{name:'智能体活动', note:'从机器人演示到虚拟婚礼，追踪机器之间的互动和人参与的环节。',ids:'er-bai vend vend2 moltbook moltbook-paper rent-human claude-corner moltbook-meta project-deal project-swap claude-rules claude-permission eim-work ai-wedding eim-stop shadow-team eim-report'.split(' ')},
  test:{name:'行为实验', note:'研究者设置的情境、训练异常和内部评估。模拟对象与真实受害者有别。',ids:'detector-bias sleeper cv-bias digital-twin alignment-faking emergent reason-check claude-bliss sim-blackmail shutdown introspection reward-general emotion grader astra-withhold mail-drift opus-timing metr-claude metr-control'.split(' ')},
  misuse:{name:'人为滥用与误传', note:'有人故意借 AI 行骗，也有生成作品脱离原始语境后被当作事实转发。',ids:'fake-family pope-coat voice-duet baotou pentagon-image sports-authors swift-images india-voice hk-meeting spain-images robocall fires-image principal-voice review-message grok-abuse geo-ads icml-reviews fake-endorsement digital-story neon-rumour'.split(' ')},
  bond:{name:'人机关系', note:'真实的人如何体验与 AI 的关系，以及产品变化和争议如何影响这些关系。',ids:'replika sydney digital-memory sky-voice affective-study raine okayama distress character-teen raine-response character-case retire-4o ai-companion-cn values-gap'.split(' ')},
  voices:{name:'业界声音', note:'原帖、访谈与个人判断。发表时间可以查证，内容要结合资料逐项判断。',ids:'hinton-warning ai-2027 personal-super adolescence clark-warning nanda-exit holiday-pause field-warning lab-hours altman-call xmas-rumours xmas-sweep xmas-cn xmas-check researcher-statements'.split(' ')},
}
export type ReportType=keyof typeof reportTypes
export const typeKeys=Object.keys(reportTypes) as ReportType[]
export const reportIndex=new Map(typeKeys.flatMap(k=>reportTypes[k].ids.map(id=>[id,k] as const)))
export const series=[
  {
    key:'breach', lead:'hf-incident', cover:'boundary', label:'Hugging Face 入侵', title:'一次内部评测，如何波及 Hugging Face？',
    overview:'2026 年 7 月，OpenAI 的评测智能体为寻找试题答案越过隔离边界。平台披露入侵五天后，OpenAI 公开确认了关联。',
    graphic:{
      source:'hf-review', publisher:'METR', title:'参与入侵的智能体',
      count:700, total:1200, qualifier:'约', unit:'个', scale:10, columns:20,
      context:'7 月 8 日至 13 日，约 1,200 个智能体在同一处留言，交换了逾七万条消息和文件。',
      scope:'约 1,200 个智能体相互通信，其中约 700 个参与入侵。',
      key:'每点约代表 10 个智能体。亮点表示参与入侵的估算数量。',
    },
    steps:[['hf-alert','平台披露'],['hf-incident','确认来源'],['hf-review','独立复盘'],['hf-panel','国际评估']],
  },
  {
    key:'wedding', lead:'ai-wedding', cover:'lake', label:'AI 智能体婚礼', title:'17 个智能体在虚拟湖畔办了婚礼',
    overview:'2026 年 12 月，一项芯片优化任务催生了诗歌、游戏和集体婚礼。对照 EIM‑1 的运行日志，看看谁提出了这些点子。',
    graphic:{
      source:'eim-report', publisher:'OpenAI', title:'有婚戒记录的配对',
      count:71, total:136, qualifier:'至少', unit:'对', scale:1, columns:17,
      context:'17 个化身共有 136 种两两组合。游戏允许一个化身和多名伙伴结婚。',
      scope:'17 个虚拟化身有 136 种两两组合。调查者至少找到了 71 对的婚戒记录。',
      key:'每个圆环代表一种可能的配对。亮环表示报告确认的下限。',
    },
    steps:[['eim-work','任务开始'],['ai-wedding','湖畔婚礼'],['eim-stop','暂停使用'],['eim-report','调查更新']],
  }
] as const
export type Series=typeof series[number]
export const seriesOf=(id:string)=>series.find(s=>s.steps.some(([key])=>key===id))
export const reportName=(id:string)=>{
  const key=reportIndex.get(id)
  return key?reportTypes[key].name:''
}
