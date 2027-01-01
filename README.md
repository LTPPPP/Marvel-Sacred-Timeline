<div align="center">

# Marvel Sacred Timeline

**An interactive, bilingual guide to how every Marvel film and series connects.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=fff)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=fff)](https://react.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Live site](https://marveltimeline-mcu.vercel.app) · [Report a bug](.github/ISSUE_TEMPLATE/bug_report.yml) · [Fix data](.github/ISSUE_TEMPLATE/data_fix.yml)

</div>

---

## Overview

Marvel Sacred Timeline maps **202 films and series**, **1,506 characters** and **86 universes** across the MCU, Fox's X-Men, Sony's Spider-Man films, the Netflix series and decades of animation. Each title page explains what to watch first, what it leads to, and *why* the two titles connect, with sources.

The site is fully static. It is a Next.js static export with no backend, database or tracking, and it is available in **Vietnamese** and **English**.

## Features

| | |
|---|---|
| **Branching timeline** | The main line plus one branch per universe or franchise. Branches can be toggled, and titles can be sorted by story order or by release date with MCU Phase bands. A *Today* marker highlights the current Phase and the latest release. |
| **Title pages** | Synopsis, cast and roles, required viewing order, and collapsible spoiler sections (plot, ending). The number of mid- and post-credits scenes is shown up front, with a summary of each behind a spoiler fold. An animated canvas links each title to related titles. |
| **Character pages** | Profile (origin, powers, family, comics debut), every appearance, and variants in other universes. |
| **Multiverse explorer** | Every universe with its official or conventional designation and who crossed between universes. Includes search and filters. |
| **Search** | Instant search across titles and characters. It tolerates typos and missing Vietnamese diacritics. |
| **Background music** | Plays each title's theme as Apple's official 30-second preview, with a crossfade between pages. It can be turned off and the choice is remembered. |
| **Accessible by default** | Keyboard navigation, `prefers-reduced-motion` support and a responsive layout down to 360 px. |

## Tech stack

- **Framework:** Next.js 16 (App Router, `output: 'export'`) and React 19
- **Language:** TypeScript 7 in strict mode. Build scripts run directly on Node 24 through type stripping.
- **Styling:** a single hand-written CSS file with no UI framework
- **Data:** versioned JSON in `data/`, validated at build time. English content is stored as sparse overlays in `locales/en/`.
- **CI/CD:** GitHub Actions runs tests, the translation check and the type-checked build. Deployment targets are Vercel and, optionally, GitHub Pages.

## Getting started

**Prerequisites:** Node.js 24 or later and npm.

```bash
git clone https://github.com/LTPPPP/Marvel-Sacred-Timeline.git
cd Marvel-Sacred-Timeline
npm install
npm run dev        # http://localhost:3000
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Validate data, then export the static site to `out/` |
| `npm test` | Run unit tests (Node test runner) |
| `npm run typecheck` | Generate route types and run `tsc --noEmit` |
| `npm run check:translations` | Report content not yet translated to English |
| `npm run images` | Refresh poster, still and photo metadata from Wikipedia / Wikimedia Commons, then download |
| `npm run music` | Refresh theme previews from the iTunes Search API |

`out/` must be served over HTTP, for example with `npx serve out`. Opening the files directly will not work.

## Project structure

```
app/[lang]/          Routes: timeline, list, film/[id], character/[id], characters, multiverse
components/          Client components (timeline, film stage, search, music player, menus)
lib/                 Types, data loading and validation, search, UI strings, shared view logic
scripts/             Build-time tooling: prepare, images, music, translations
data/                Source content (Vietnamese)
locales/en/          English overlays, same shape as data/
assets/              Image and music metadata; downloaded images
docs/                Data model, contribution briefs, research notes
```

## Data model

Content lives in `data/*.json`, and every field is documented in [docs/data-brief.md](docs/data-brief.md). The build enforces these rules:

- every title cites its sources;
- links only point back to earlier releases, and cycles fail the build;
- link explanations (`why`) name both titles explicitly;
- unreleased titles use official information only.

Anything that cannot be verified is marked as such instead of guessed.

## Deployment

- **Vercel:** import the repository. `vercel.json` pins the Next.js framework preset.
- **GitHub Pages:** enable *Settings → Pages → GitHub Actions*, then run the **Deploy to GitHub Pages** workflow manually. It builds with `BASE_PATH=/<repository>`.

## Contributing

Contributions are welcome, especially data corrections with sources. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request. Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License and credits

The source code is released under the [MIT License](LICENSE).

This is an unofficial fan project and is not affiliated with or endorsed by Marvel Studios or The Walt Disney Company. Marvel names, characters and imagery are © Marvel / Disney.

| Content | Source and rights |
|---|---|
| Posters and film stills | Displayed from Wikipedia. They remain the property of their owners. |
| Actor photos | Wikimedia Commons, under the licence shown on each file's page |
| Theme previews | Streamed from Apple and linked to Apple Music |

The MIT License does not cover these materials.
