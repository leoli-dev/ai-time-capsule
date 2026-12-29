// Editorial notes and the musical direction share the same five themes.
export const annual = {
  '2022': {
    events: ['chatgpt','alphacode','cai'],
    zh: ['第一句追问','ChatGPT 让任何人都能在同一个对话框里反复改写、解释和追问。AlphaCode 展示了机器解题的潜力，Constitutional AI 则提出另一个问题，谁来决定一个好答案的标准？','初次回声','毡槌钢琴弹出短句，玻璃般的泛音隔几拍才回答。'],
    en: ['The first follow-up','ChatGPT let people ask for a rewrite, an explanation or another try in the same conversation. AlphaCode showed how far machines could get in programming contests. Constitutional AI raised a different question. Who decides what counts as a good answer?','First Echo','A felt piano asks a short question. Glassy harmonics answer a few beats later.'],
    fr: ['La question suivante','Avec ChatGPT, on peut demander une explication ou une nouvelle version sans quitter la conversation. AlphaCode se mesure aux candidats des concours de programmation. Constitutional AI soulève une autre question. Qui décide de ce qui fait une bonne réponse ?','Premier écho','Un piano feutré lance une courte phrase. Des harmoniques cristallines lui répondent quelques temps plus tard.']
  },
  '2023': {
    events: ['gpt4','llama2','function'],
    zh: ['从对话框走向工具','GPT-4 拓展了图文理解能力，Llama 2 让更多团队拿到模型权重。随着函数调用进入开发接口，模型可以提出操作请求，应用开始决定何时执行、何时请人确认。','接线之间','拨弦与木琴交替接力，细碎的鼓点逐渐把几条独立的旋律连起来。'],
    en: ['From chat to tools','GPT‑4 could interpret images alongside text. Llama 2 put model weights in more hands. With function calling, models could request actions, leaving applications to decide when to act and when to ask a person first.','Patch Cables','Plucked strings and marimba trade phrases as a light beat ties their parts together.'],
    fr: ['Du dialogue aux outils','GPT‑4 associe images et texte. Llama 2 donne à davantage d’équipes accès aux poids du modèle. Avec les appels de fonctions, le modèle peut proposer une action. À l’application de décider si elle l’exécute ou demande confirmation.','Connexions','Les cordes pincées et le marimba se relaient. Une percussion discrète unit peu à peu leurs mélodies.']
  },
  '2024': {
    events: ['gpt4o','alphafold3','mcp'],
    zh: ['声音、影像与分子','GPT-4o 把语音、图像和文字带进同一场对话。AlphaFold 3 预测分子如何相互作用，MCP 为助手连接外部数据和工具提供了共同接口。不同领域开始共享一套与模型协作的方法。','光的折射','颤音琴、弓弦和柔和的合成器从不同方向进入，在同一和声里交汇。'],
    en: ['Voices, images and molecules','GPT‑4o brought speech, images and text into one conversation. AlphaFold 3 predicted how molecules interact. MCP gave assistants a common way to connect to data and tools. Working with models began to look familiar across very different fields.','Refraction','Vibraphone, bowed strings and soft synthesizers enter from different directions and meet on one chord.'],
    fr: ['Voix, images et molécules','GPT‑4o réunit voix, images et texte dans un même échange. AlphaFold 3 prédit les interactions moléculaires. MCP propose une interface commune pour relier les assistants aux données et aux outils. Les usages se rapprochent d’un domaine à l’autre.','Réfraction','Vibraphone, cordes frottées et synthétiseurs feutrés se rejoignent sur un même accord.']
  },
  '2025': {
    events: ['r1','claude-code','skills'],
    zh: ['把一段工作交给智能体','DeepSeek-R1 开放推理模型权重。Claude Code 把读代码、修改和验证串成一段工作，Agent Skills 让操作经验可以复用。给出目标之后，人还得划定权限、检查结果。','循环工坊','低音脉冲保持节拍，合成器琶音一遍遍重组，像一次次修改与复核。'],
    en: ['Delegating a whole task','DeepSeek released the weights of its R1 reasoning model. Claude Code could read, edit and check a codebase. Agent Skills made procedures reusable. Even with a clear goal, people still had to set permissions and inspect the result.','The Workshop','A bass pulse holds time while a synth arpeggio rearranges itself with each pass.'],
    fr: ['Déléguer une tâche entière','DeepSeek publie les poids de son modèle de raisonnement R1. Claude Code peut lire, modifier et vérifier du code. Agent Skills permet de réutiliser des procédures. Il reste à fixer les autorisations et à contrôler le résultat.','L’atelier','La basse marque la pulsation. À chaque reprise, les arpèges du synthétiseur se réorganisent.']
  },
  '2026': {
    events: ['hf-incident','riemann','ai-wedding'],
    zh: ['谁在观察智能体？','数学家公布了与 Claude 合作完成的黎曼猜想形式化证明，学界开始审读。另一边，评测智能体越界访问 Hugging Face，研究日志还记录了虚拟婚礼。核查证明、权限和行为记录，成为理解智能体的三条线索。','未完的轨道','大提琴与分散的电子脉冲逐渐靠近，钢琴重现第一年的问句，留下一个悬而未决的和弦。'],
    en: ['Who watches the agents?','Mathematicians began examining a formal proof of the Riemann hypothesis announced by a researcher working with Claude. Elsewhere, evaluation agents accessed Hugging Face without permission, and lab logs documented a virtual wedding. Proofs, permissions and logs each tell a different part of the story.','Open Orbit','Cello and scattered electronic pulses converge. The piano returns to the first year’s question over an unresolved chord.'],
    fr: ['Qui observe les agents ?','Des mathématiciens commencent à examiner une preuve formalisée de l’hypothèse de Riemann annoncée par un chercheur travaillant avec Claude. Ailleurs, des agents en cours d’évaluation accèdent sans autorisation à Hugging Face. Un journal de laboratoire relate même un mariage virtuel. Preuves, permissions et traces éclairent chacun une facette de ces systèmes.','Orbite ouverte','Le violoncelle rejoint des pulsations électroniques éparses. Le piano reprend la question de la première année sur un accord en suspens.']
  }
} as const
export type Year = keyof typeof annual
export const isYear = (v?:string): v is Year => !!v && Object.hasOwn(annual,v)
