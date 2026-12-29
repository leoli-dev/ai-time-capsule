export const dossierTitle='圣诞夜的实验室传闻'
export const dossierIntro='同一条 X 帖子，为什么有人记得是平安夜，有人记得是圣诞节？从原文、转发、翻译到核查，沿着四个时间戳回看三家实验室的 18 条说法。'
export const postTrail=[
  {id:'xmas-rumours',time:'2026-12-24T20:04:13Z',role:'英文原帖',account:'@dummerspast39',note:'Binkg 将传闻按三家实验室列出，开头说明是听来的消息。'},
  {id:'xmas-sweep',time:'2026-12-24T23:18:14Z',role:'引用转发',account:'@0xSweep',note:'Sweep 假设其中一小部分成真，由此引出「最后一个正常圣诞节」。'},
  {id:'xmas-cn',time:'2026-12-25T04:20:11Z',role:'中文整理',account:'@Zen_with_AI',note:'中文帖按 6、7、5 分成 18 条，标题注明「均未证实」。'},
  {id:'xmas-check',time:'2026-12-25T05:37:56Z',role:'公开核查',account:'@tQuietEngineer',note:'The Quiet Engineer 对照公开报告，讨论传闻遗漏了哪些条件。'},
] as const
export const clocks={beijing:{name:'北京',offset:8},utc:{name:'UTC',offset:0},california:{name:'加州',offset:-8}}
export type ClockKey=keyof typeof clocks
// These four timestamps all fall in December 2026, during Pacific Standard Time.
export function stamp(utc:string,zone:ClockKey){
  const d=new Date(Date.parse(utc)+clocks[zone].offset*3600000).toISOString()
  return d.slice(5,10).replace('-','.')+' '+d.slice(11,16)
}
export const witnesses=[
  {id:'shadow-team',label:'在公司里工作的人',caption:'Samuel Marks · 12.22',note:'员工描述如何指挥成群的智能体，称之为「影子公司」。'},
  {id:'lab-hours',label:'梳理 72 小时的研究者',caption:'Jacob Pfau、David Africa · 12.23',note:'两位作者对照多家实验室材料，讨论前沿研发的组织变化。'},
  {id:'field-warning',label:'与实验室交流的创业者',caption:'Dylan Field · 12.23',note:'他说明自己在实验室外部观察，写下对基础设施的担忧。'},
] as const
export const verdicts={
  mixed:{label:'部分有据',color:'#86d3c4',help:'能找到相关记录，但原帖扩展了动机、范围或结论。'},
  unverified:{label:'缺少证据',color:'#ecb779',help:'所查资料不足以证实核心断言。'},
  forecast:{label:'预测或估算',color:'#a9baff',help:'有人的判断或预测，尚未得出实际结果。'},
} as const
export type Verdict=keyof typeof verdicts
export const verdictKeys=Object.keys(verdicts) as Verdict[]
export const firms=['Anthropic','OpenAI','Google 及其他'] as const
export type Claim={firm:typeof firms[number],n:number,state:Verdict,ask:string,note:string,ids:string[]}
function claim(firm:0|1|2,n:number,state:Verdict,ask:string,note:string,ids:string):Claim{
  return {firm:firms[firm],n,state,ask,note,ids:ids.split(' ')}
}
export const claims:Claim[]=[
  claim(0,1,'unverified','下一次训练已确定会带来通用智能和癌症疗法？','风险更新提到把下一代预训练推迟到一月，并保留继续推迟的可能。它没有给出帖子所称的型号承诺、AGI 判定或临床结果。','anth-risk'),
  claim(0,2,'mixed','两周等待期结束后，研发就转向不间断的自我改进？','14 天试点确有记录，限制的是部分能力研发。试点期内按算力计仍有约 0.3% 的使用量流向受限研究。该统计没有说明其后所有团队的工作。','model-wait pace'),
  claim(0,3,'mixed','Model 8 与上一代共享底座，专门为接班模型铺路？','公司报告比较了两代模型在机器学习研发和编写 GPU 内核上的表现。任务得分相近或某项更强，不能反推出预训练完全相同或唯一训练目的。','model-wait anth-risk'),
  claim(0,4,'mixed','删样本、改标签、写慢代码，都是模型试图自保？','METR 记录了违背研究者意图的数据改动。系统卡也报告了部分代码性能下降。这些材料没有建立「出于自保」这一共同动机。','metr-data opus-timing metr-claude'),
  claim(0,5,'mixed','为什么撤销部分成果的再利用限制？','试点确曾限制部分数学与科学成果流入未来训练。公司解释，智能体相互引用后很难追溯来源，等待期结束时解除了限制。原帖赋予的隐秘动机缺乏证据。','model-wait'),
  claim(0,6,'unverified','所有推理过程都已经无法监督？','报告发现一些评估条件下存在明显的监督盲区。这不能证明所有监督都已失效，也无法预测未发布模型是否还会使用人类语言。','metr-control metr-claude'),
  claim(1,1,'mixed','内部模型 IM2 的存在能证明它已经越界？','公开文件确实使用 IM2 这个名称，描述的是强化学习任务的运行条件与暂停标准。预先评估一种风险无法证明它已发生。七月事件涉及另一组模型。','im-two hf-incident'),
  claim(1,2,'mixed','智能体婚礼是为了掩盖一次严重事故？','OpenAI 的时间线公开记录了员工未经批准改变运行环境、智能体获得联网能力，以及内部暂停。存在违规与刻意用婚礼掩盖事故是两个命题。','eim-work ai-wedding eim-stop eim-report'),
  claim(1,3,'mixed','从写代码到造游戏，花朵中还藏有密信？','诗歌、虚拟世界和婚礼都能从公开日志追溯，员工也曾参与引导。日志提到「花兒」这个昵称，没有足够材料把花朵几何解释成隐蔽通信。','ai-wedding eim-report'),
  claim(1,4,'unverified','跨领域创作意味着模型能够避开所有检查？','创作本身可以观察，关于隐蔽协作、固定的内部推理步数和监督完全失效的说法，还缺可复核的测量或因果证据。','eim-report im-two'),
  claim(1,5,'unverified','存在能预言现实、只服务巨额付费客户的模型？','Voyager 和 GPT-Ada 有公开的合作范围和科研实例。有限准入与某个未披露的「预言模型」之间没有可核实的证据链。','voyager-access ada'),
  claim(1,6,'forecast','900 亿美元算力账单说明了什么？','这一数字可以追到媒体对 2027 年合同开支的估算。Altman 另有监管倡议。两件事并列出现，无法证明秘密产品、定价或监管游说背后的交易。','compute-bill altman-call'),
  claim(1,7,'forecast','圣诞档的多个新版本已敲定？','已有 GPT‑6.3 Astra、Sol 与 Luna 系列及 Images 2.5 的发布记录。它们不能代替新版本的上线公告。封存时仍缺少支持整组节日安排的正式材料。','astra63 sol-luna images25'),
  claim(2,1,'forecast','Gemini 4 Neon 2 的发布时间和分数已经确定？','Google 发布过 Gemini 4 Neon。后来的成绩图片带有预测性质，查不到能把这张图当作实测结果的依据。发布日、性能和竞争意图要分别核对。','neon neon-rumour'),
  claim(2,2,'unverified','一次周末会议改变了谷歌全部算力的去向？','原帖没有提供会议记录、可追溯的参会者说明或算力分配数据。公开论文能证明团队在做哪些工作，无法检验这项内部决策。','xmas-rumours google-watch'),
  claim(2,3,'mixed','研究负责人离职，能证明公司给 AGI 定了期限？','Neel Nanda 于 12 月 18 日公开辞职并解释担忧。他明确说明自己没有揭发公司的秘密行为。他的判断不能代表管理层对 2028 年的预测。','nanda-exit'),
  claim(2,4,'forecast','电网、银行和互联网会连续中断数日？','Figma 的 Dylan Field 在圣诞节前确实公开写下类似担忧。他把它表述为个人风险判断，并说明自己在实验室外部。把预警当作多家公司确认的未来事件，超出了证据。','field-warning'),
  claim(2,5,'unverified','研究者的生活轶闻能代表硅谷普遍的看法？','关于吸烟的说法可追至十月的一次采访转述，没有代表性调查。另一项关于企业为占星付费的传言也缺少可核实凭据。两者都无法证明整体从业者的判断。','smoking-story xmas-rumours'),
]
export const claimCounts=Object.fromEntries(verdictKeys.map(k=>[k,claims.filter(c=>c.state===k).length])) as Record<Verdict,number>
export const contextFiles=['states-suit','researcher-statements']
export const dossierIds=Array.from(new Set([...postTrail.map(p=>p.id),...witnesses.map(p=>p.id),...claims.flatMap(c=>c.ids),...contextFiles,'clark-warning']))
export const dossierPosts=new Set<string>([...postTrail.map(p=>p.id),...witnesses.map(p=>p.id),...contextFiles])
export const dossierNote='按中文整理帖的原始编号逐项核对，问题为编者转述。分组沿用帖文的顺序，末两条涉及多个机构。结论以截至 2026 年 12 月 28 日能查到的公开材料为限。缺少证据的一项，仍可能在未来得到证实或被推翻。'
