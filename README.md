# Marvel Sacred Timeline

An interactive timeline of Marvel films and series, in Vietnamese and English. It covers 202 titles, 1,506 characters and 86 universes. Branches split off the main line the way the Ancient One showed Hulk the timelines in *Avengers: Endgame*, and you can turn each branch on or off. MCU titles are grouped by Phase, and every link between titles says why it matters.

Built with Next.js 16 (App Router, static export) and TypeScript. There is no backend: `npm run build` writes plain HTML to `out/`, one page per title and character in each language.

## Quick start

Requires Node 24 or later (scripts run as TypeScript directly).

```bash
npm install
npm run dev                 # http://localhost:3000/vi/ or /en/
npm test                    # logic tests
npm run typecheck           # TypeScript, no emit
npm run check:translations  # anything not yet translated to English
npm run build               # checks the data, then exports the site to out/
```

Serve `out/` with any static server; opening the files directly does not work.

## Project layout

| Path | What it is |
|---|---|
| `data/*.json` | The content, in Vietnamese: titles, characters, universes, events. Field rules: [docs/data-brief.md](docs/data-brief.md) |
| `locales/en/*.json` | English translations of the content, as sparse overlays with the same shape as `data/` |
| `assets/images.json`, `assets/img/` | Image addresses and credits, and the downloaded images |
| `app/[lang]/` | Pages: timeline, `film/[id]`, `character/[id]`, `characters`, `multiverse`, `list` |
| `components/` | Interactive parts: timeline, film branches with the canvas glow, search, filters |
| `lib/` | Types, data loading and validation, search logic, UI strings |
| `scripts/` | `prepare.ts` (runs before every build), image lookup and download, translation tooling |

## Background music

A small player in the bottom-left corner plays each title's main theme on its page, and the Avengers theme elsewhere. You can turn it off, and the site remembers the choice. The audio is Apple's official 30-second iTunes preview, streamed from Apple and linked to Apple Music. Only the links are stored, in `assets/music.json`. Refresh it with `npm run music`. A title with no matching soundtrack album stays silent.

## Deployment

- **Vercel** picks up Next.js automatically (`vercel.json` pins `framework: nextjs`).
- **GitHub Pages**: run the *Deploy to GitHub Pages* workflow by hand. It builds with `BASE_PATH=/<repo name>`. Turn on Settings > Pages > Source: GitHub Actions first.
- **CI** runs the tests, the translation check and the build on every push to `main` and on every pull request.

Anything on Vercel or Pages is public. Check the poster rights note below first.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), the [Code of Conduct](CODE_OF_CONDUCT.md) and the [security policy](SECURITY.md). Project notes for maintainers are in [HANDOFF.md](HANDOFF.md), [GOAL.md](GOAL.md) and [lessons.md](lessons.md).

## Images and rights

Posters and film stills belong to their owners and are taken from Wikipedia. Actor photos come from Wikimedia Commons under the licence shown on each page. The code is [MIT](LICENSE); the images are not covered by that licence. This is a fan project, not affiliated with Marvel or Disney.
