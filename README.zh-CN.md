# ChronoAI · AI 时间胶囊

[English](README.md) · **简体中文** · [Français](README.fr.md)

[中文网站](https://leoli-dev.github.io/ai-time-capsule/?lang=zh) · [Read in English](https://leoli-dev.github.io/ai-time-capsule/?lang=en) · [Site en français](https://leoli-dev.github.io/ai-time-capsule/?lang=fr)

一座可以离线打开的中、英、法三语 AI 编年档案。封存区间为 2022 年 11 月 30 日至 2026 年 12 月 28 日。收录 713 条事件，包含 78 个回放里程碑、42 篇研究专题、75 个跨年份问题与 9 个主要类别。

[![时间轴、2025 年度回顾和配乐](assets/preview-zh.png)](https://leoli-dev.github.io/ai-time-capsule/?lang=zh#timeline?year=2025)

[单文件离线版](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI.html) · [三语研究资料包](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI-research.zip) · [五首年度配乐 WAV 和 MP3](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI-soundtrack.zip)

## 五年回顾与配乐

打开网页时保持安静。点击年份，阅读年度回顾、打开三条关键史料，同时播放当年的配乐。切换年份时，两首配乐会短暂交叠，平滑过渡。手动暂停的选择会保留，点击播放键可以恢复。回到「全部年份」时音乐停止。

| 年份 | 年度回顾 | 原创配乐 |
| --- | --- | --- |
| [2022](https://leoli-dev.github.io/ai-time-capsule/?lang=zh#timeline?year=2022) | 第一句追问 | 初次回声 |
| [2023](https://leoli-dev.github.io/ai-time-capsule/?lang=zh#timeline?year=2023) | 从对话框走向工具 | 接线之间 |
| [2024](https://leoli-dev.github.io/ai-time-capsule/?lang=zh#timeline?year=2024) | 声音、影像与分子 | 光的折射 |
| [2025](https://leoli-dev.github.io/ai-time-capsule/?lang=zh#timeline?year=2025) | 把一段工作交给智能体 | 循环工坊 |
| [2026](https://leoli-dev.github.io/ai-time-capsule/?lang=zh#timeline?year=2026) | 谁在观察智能体？ | 未完的轨道 |

年度回顾与音乐构思见 [src/years.ts](src/years.ts)。五首无歌词配乐由 OpenAI Sound 根据年度回顾生成，再经剪辑、响度调整和循环处理。线上版按需加载网页音质的 MP3，离线版内嵌全部五首。原始音质的 WAV 和高码率 MP3 在发布页另行提供。

## 阅读

可以直接在浏览器打开 `ChronoAI.html`，也可以解压资料包后打开 `AI-时间胶囊.html`。单文件内置正文、搜索索引、图像、图表和交互，无需服务端。外链原文需要联网。收藏和显示偏好保存在浏览器本地，移动文件或更换浏览器前可导出收藏。

- 时间轴支持年份、分类、排序和里程碑筛选。按 `/` 或 `⌘ K` / `Ctrl K` 搜索。用左右方向键在事件间移动，按 `Esc` 收起弹窗。若对事件的口语描述没有直接命中，搜索框会为部分常见题材标明相关关键词，便于继续检索。
- 事件追踪收录 124 条报道与进展，可按现实事故、智能体活动、行为实验、人为滥用与误传、人机关系和业界声音筛选并导出表格。由 `#reports` 进入，或直达 `#reports/incident`、`#reports/agency`、`#reports/test`、`#reports/misuse`、`#reports/bond`、`#reports/voices`。
- 圣诞帖核查 `#reports/christmas` 对照 4 条 X 帖子的发布时间，列出 3 篇较早的署名帖和同期司法材料。可以在北京、UTC 与美国西岸之间切换，按证据状态浏览 18 条说法，导出 CSV 表和附有资料链接的 Markdown。
- 问题索引 `#issues` 从 8 个方向组织 75 个问题。每一个问题的记录按时间排列，可按年浏览和导出，地址保留年份与升降序。例子包括 `#issues/lab-voices` 和 `#issues/escape?year=2026`。本版 1,132 项问题与事件之间的关联覆盖时间轴全表。同一事件可以回答多个问题。
- 专题与问题使用相同的 8 个研究方向。选择方向后，可在同一组内连续阅读，或从各节的证据返回事件。每篇都能导出为 Markdown。例如 `#topics?field=trust` 和 `#topics/search-market?field=trust`。
- 数据图谱提供 11 组模型与产品的 133 个日期标记。全期视图选取关键版本，切换分年视图可展开其余版本。另有 50 个月的事件分布、年度分类矩阵与长图。
- 关于页可下载 CSV 事件索引、逐条出处表、JSON 全集、Markdown 编年索引、事件追踪全文、问题索引与圣诞帖核查材料。网址片段可直接定位内容，例如 `#topics/delegation`、`#topics/proof`、`#atlas` 和 `#timeline?event=riemann`。

## 语言与资料

默认简体中文。使用右上角地球按钮切换语言，或在页面地址的 `#` 前加入 `?lang=zh`、`?lang=en`、`?lang=fr`。离线文件也支持 `#timeline?lang=fr&year=2025`。语言、音量、收藏和视图偏好保存在本机。界面、研究内容、图表、摘要、事件和站内导出会随语言改变，外链保留原始地址。

中文为编写底本。英文和法文由腾讯 Hy-MT3-7B（NetProjects 的 MLX 版本）辅助翻译，标题、术语和部分段落经过校订。引用、数字和法律或科研结论请对照原始资料。研究资料包根目录包含中文版，`en/` 和 `fr/` 分别包含英文版和法文版，三种语言共享事件标识。

## 编选与查证

按能够改变能力边界、使用方式、获取条件、科学认识或公共治理的事件选编，偏重有中英文公开资料可查的记录。图中数量只代表本站收录。每项只统计一个主要类别，可以被多个专题引用。

日期取自条目对应的公告、首次提交、期刊发表、规则适用或当事人回顾。正文区分事件与解读，保留演示、预览、开源许可、权重开放与正式服务的差异。科学专题分别说明研究手稿、形式化检查、独立审读和机构声明。搜索别名只帮助检索，不作为史料。

Hugging Face 入侵与 EIM‑1 婚礼各有四个时间节点。两幅点阵图分别显示 METR 估算的智能体数量与 OpenAI 确认的婚戒配对数下限。点位按数量排列，不对应具体身份。点击图旁的日期可查阅调查原文，点击详情左上角的分类可进入同组记录。两组记录都涉及内部模型和特定运行环境，不能推及普通 ChatGPT 对话。阅读实验和轶闻时，留意情境是否虚构、谁给了权限、事后调查修正了哪些说法。同一事件的披露、调查与后续处置可以分列多条。

1,064 条引用对应 1,002 个不同网址。封存时的自动检查记录在 [research/link-status.json](research/link-status.json)。873 个网址返回 HTTP 200，其他 129 个在条目中提示访问可能受限。每条事件至少有一个返回 200 的资料入口。状态码仅反映当次请求，读者仍需核对内容、版本和使用条件。出处索引每行包含一条事件与来源的对应关系，附专题章节、访问日期和状态码。

## 构建与验证

本版使用 Node.js 22.23.1、npm、React、TypeScript 和 Vite。建议使用 Node.js 22.18 以上的 22.x 版本。进入源码目录后运行以下命令。

```sh
npm ci
npm run dev -- --port 4317
```

开发版默认仅监听本机地址。正式版通过 `npm run build` 生成 `dist/index.html`，可直接打开，或放到静态站点根目录。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 组件、搜索、历史、键盘、收藏、回放、图表、导出与可访问性结构测试 |
| `npm run check` | 类型、日期、引用、检索、各年模型标记与统计一致性检查 |
| `npm run icons` | 从 SVG 生成网页小图标、触屏图标和 ICO |
| `npm run pages` | 生成并检查 GitHub Pages 用的 `docs/`，含按需加载的音乐与 favicon |
| `npm run verify` | 运行测试、检查、构建，并在禁止网络请求的环境中挂载实际单文件产物 |
| `npm run release` | 完成以上检查，绘制长图、导出数据、核对逐条内容并打包至 `release/` |
| `npm run sources` | 可选的联网复查。使用 ego-browser 的 Node 环境访问资料网址，保存到 `qa/reachability.json`，复用先前成功的请求 |

打包另需 Python 3 和系统中文字体，例如冬青黑体简体中文、苹方或 Noto Sans CJK SC。网页阅读无需这些开发组件。浏览器验收使用 ego lite 与 `ego-browser`。开始浏览器工作前先阅读本机 ego-browser 技能并运行 `ego-browser skill`。自动复查不会改写已封存的来源状态。

## GitHub Pages

网站直接托管 [docs/index.html](docs/index.html)，发布源为 `main` 分支的 `/docs`。修改后运行 `npm run pages`，把生成的 HTML、图标、音乐文件和 `.nojekyll` 一并提交。路由使用链接片段，网页资源使用相对路径，可部署在子目录。

复用项目时，更新 `package.json` 和 `index.html` 的网站地址、`src/Read.tsx` 中的仓库地址与说明文档中的链接。构建后在 GitHub 的 Settings → Pages → Deploy from a branch 选择 `main` 和 `/docs`。

## 修订内容

可以在 Issue 中提供事件标识、日期、来源网址与建议改法。提交代码时请保留旧记录的标识，避免破坏书签和已分享的链接。

1. 在 `src/data/YYYY.txt` 中按日期增加一行。10 个字段依次为 `YYYYMMDD|事件标识|类别|机构|封面键|标题|摘要|解读|公开状态|英文逗号分隔的关键词`。标识使用唯一的小写字母、数字及短横线，各字段内不要放竖线。
2. 在同年 `src/data/refs-YYYY.json` 中用相同标识给出非空的 `[[资料标题, HTTPS 网址], …]`。优先引用论文、原始公告、官方仓库或核验材料。封存前运行 `npm run sources`，检查网址与页面内容，按已有结构在 `research/link-status.json` 记录本次核对日期和各网址的响应码。每条至少留一个可直接访问的来源。
3. 分类、年份、搜索别名与里程碑在 `src/schema.ts`。事件追踪的分组与重点事件时间线在 `src/reports.ts`，专题章节使用 `src/topics.ts`，分年模型对照使用 `src/tracks.ts`，问题及其关联事件在 `src/issues.ts`，圣诞帖的核查资料在 `src/dossier.ts`。每条事件至少关联一个按时间排列的问题和一篇专题。专题的 `field` 对应 `src/issues.ts` 中的方向。保留旧标识可以让历史链接与收藏继续有效。
4. [src/locales/](src/locales/) 中的词条格式为 `"中文": ["English", "Français"]`。界面文字放入 `ui.json`，档案文字放入 `archive/` 的相应文件。运行 `npm run verify` 检查覆盖率与交互。
5. 如需制作另一封存版本，复核首末日期、图表时间范围、出处检查日期、专题文字与测试断言，再运行 `npm run release`。发布脚本从同一组数据生成网页和研究资料。

## 图像与许可

封面为示意图。主视觉与事件追踪等封面原稿保存在 `assets/`，提示词与生成记录见 [主视觉说明](research/artwork.md)，站内使用 `src/art/` 中的 WebP 与程序绘制纹理。编年长图与站内预览共用 `src/poster.ts`。

原创项目材料在贡献者有权授权的范围内使用 [MIT 许可](LICENSE)。品牌图形、图标、字体与代码的许可信息见 [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) 和站内关于页。外部原文及商标权利归各自权利人所有。
