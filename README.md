# ChronoAI · AI Time Capsule

**English** · [简体中文](README.zh-CN.md) · [Français](README.fr.md)

[Read in English](https://leoli-dev.github.io/ai-time-capsule/?lang=en) · [中文网站](https://leoli-dev.github.io/ai-time-capsule/?lang=zh) · [Site en français](https://leoli-dev.github.io/ai-time-capsule/?lang=fr)

What changed between the launch of ChatGPT and the end of 2026? ChronoAI is an interactive, source-linked history of AI from **November 30, 2022 to December 28, 2026**. Explore 713 events, 78 milestones, 42 essays and 75 questions. Five original instrumental pieces accompany the annual reviews.

[![ChronoAI timeline, annual review and music controls](assets/preview-en.png)](https://leoli-dev.github.io/ai-time-capsule/?lang=en#timeline?year=2026)

[Offline HTML](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI.html) · [Trilingual research pack](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI-research.zip) · [Soundtrack in WAV and MP3](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI-soundtrack.zip)

## Start with a question

- [How did prompts turn into delegated work?](https://leoli-dev.github.io/ai-time-capsule/?lang=en#topics/delegation) Follow function calling, MCP, coding agents and Skills.
- [What has AI proved?](https://leoli-dev.github.io/ai-time-capsule/?lang=en#topics/proof) Compare manuscripts, independent checks, formal verification and statements by mathematical institutions.
- [What happened at Hugging Face and at a virtual wedding?](https://leoli-dev.github.io/ai-time-capsule/?lang=en#reports) Read dated accounts, log evidence and later investigations alongside 124 case entries.
- [Which Christmas claims can we verify?](https://leoli-dev.github.io/ai-time-capsule/?lang=en#reports/christmas) Follow four posts across time zones and compare 18 claims with public evidence.
- [When did each model become available?](https://leoli-dev.github.io/ai-time-capsule/?lang=en#atlas) Compare 133 dated markers in 11 product families, 50 monthly columns and a year-by-category matrix.

Use `/` or `Ctrl/⌘ K` to search, the arrow keys to move between open records and `Esc` to close a dialog. The language selector keeps the active year, filters and reading position. Bookmarks, volume, view and language preferences stay in your browser. The default language is Simplified Chinese. A link with `?lang=en` or `?lang=fr` opens that language directly.

## Five years, five pieces

Choose a year on the timeline to see its review, open three supporting records and start its music. The first page load is quiet. Changing years crossfades between pieces. A manual pause persists across years and reloads. Select **All years** to stop the score.

| Year | Editorial theme | Original score |
| --- | --- | --- |
| [2022](https://leoli-dev.github.io/ai-time-capsule/?lang=en#timeline?year=2022) | The first follow-up | First Echo |
| [2023](https://leoli-dev.github.io/ai-time-capsule/?lang=en#timeline?year=2023) | From chat to tools | Patch Cables |
| [2024](https://leoli-dev.github.io/ai-time-capsule/?lang=en#timeline?year=2024) | Voices, images and molecules | Refraction |
| [2025](https://leoli-dev.github.io/ai-time-capsule/?lang=en#timeline?year=2025) | Delegating a whole task | The Workshop |
| [2026](https://leoli-dev.github.io/ai-time-capsule/?lang=en#timeline?year=2026) | Who watches the agents? | Open Orbit |

The reviews and musical briefs live in [src/years.ts](src/years.ts). OpenAI Sound generated the five instrumentals from those briefs. The recordings were edited for looping and balanced for background listening. The hosted site loads one MP3 at a time on demand. The portable HTML embeds all five pieces, the illustrations, fonts, data and application. It works from a local file with JavaScript enabled. External sources require a connection.

## Editorial method

This is a dated selection of events documented primarily in Chinese and English. Coverage depends on what was published and accessible. Counts measure the selection. A disclosure, investigation and subsequent decision can each have an entry. Each event has one primary category and can appear in multiple essays and questions.

We distinguish the dated event from its interpretation. Source links prioritize papers, repositories, public records and statements by participants. We distinguish product previews from public launches, downloadable weights from permission to reuse them, and verified publication of a claim from evidence that it is true. The site cites 1,002 distinct URLs. The [link log](research/link-status.json) records HTTP responses at the time of checking. Some publications require a subscription.

The original edition is in Chinese. English and French translations were prepared with machine assistance using Tencent Hy-MT3-7B (NetProjects MLX build), with editorial revisions to titles, labels and selected passages. Use the linked originals for precise wording, attribution and figures. The **About** page exports records and references in the selected language. JSON keeps stable IDs and the original category codes.

## Run locally

Use Node.js 22.18 or later in the 22.x series and npm. No API keys, model downloads or backend services are required.

```sh
git clone https://github.com/leoli-dev/ai-time-capsule.git
cd ai-time-capsule
npm ci
npm run dev -- --port 4317
```

Open [localhost](http://127.0.0.1:4317/?lang=en). The project uses React, TypeScript, Vite and the Web Audio API.

| Command | Result |
| --- | --- |
| `npm run check` | Check types, citations, dates, cross-references, localized text and annual tracks |
| `npm test` | Run the component, navigation, accessibility, localization and playback tests |
| `npm run icons` | Regenerate raster favicons, touch icons and ICO from [the SVG](public/favicon.svg) |
| `npm run pages` | Build and check [docs/](docs/) for GitHub Pages with relative media URLs |
| `npm run build` | Build the portable `dist/index.html` |
| `npm run verify` | Run tests, build and mount the offline edition with network requests disabled |
| `npm run release` | Verify, draw posters, export three languages and validate research and source ZIPs |

The release command additionally needs Python 3 and a Simplified Chinese font such as Noto Sans CJK SC. The high-resolution audio masters are distributed separately from the web build. An optional `npm run sources` uses the ego-browser CLI to recheck public links without modifying the archived response log.

## Publish on GitHub Pages

Pages serves [docs/index.html](docs/index.html) directly from `main`, with `/docs` selected as the publishing folder. Run `npm run pages` and commit the updated `docs/` with each site change. The empty `.nojekyll` file, favicon set, web manifest and five hashed audio assets are part of the output. Hash routes work on project subpaths without server rewrites.

When publishing a fork, update the site URLs in `package.json` and `index.html`, the repository link in `src/Read.tsx` and the README links. Build again, then select **Settings → Pages → Deploy from a branch → main → /docs**.

## Contribute a correction

Open an issue with the event ID, a reliable source, the relevant date and your proposed wording. For a patch, keep the existing ID so bookmarks and shared URLs still work.

1. Edit the ten pipe-delimited fields in `src/data/YYYY.txt`. The schema is `YYYYMMDD|id|category|organization|art|title|summary|interpretation|status|tags`. Separate tags with commas.
2. Add sources as `[title, httpsURL]` pairs in `src/data/refs-YYYY.json` and verify the corresponding entries in the link log. Include each event in an essay and a question.
3. Update search aliases and chart markers as needed. See [schema](src/schema.ts), [topics](src/topics.ts), [issues](src/issues.ts), [reports](src/reports.ts), [tracks](src/tracks.ts) and [Christmas evidence](src/dossier.ts).
4. In [src/locales](src/locales/), each Chinese string maps to `[English, French]`. Keep UI copy in `ui.json` and archive copy in `archive/`. Run `npm run verify` and `npm run pages`.

## Credits and license

[MIT](LICENSE) applies to original project materials to the extent the contributors hold rights. See [third-party notices](THIRD-PARTY-NOTICES.txt) for React, icons and fonts. Trademarks and linked publications remain with their owners. The [illustrations](research/artwork.md) are AI-generated visual aids. They serve no evidentiary role.
