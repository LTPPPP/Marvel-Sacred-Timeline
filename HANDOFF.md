# HANDOFF

Updated: 2027-01-01

## What exists
The site works. The data runs from 1967 to the titles announced for 2029: 204 films and series, 1,517 characters, 88 universes and 509 links. MCU titles are grouped by Phase (the Phase bands show when sorted by release date). The 341 characters who appear in two or more titles also have `origin`, `powers`, `family` and `comics` (where they come from, their powers and why they have them, family and past, the comics version).

The site is Next.js 16 (App Router, `output: 'export'`) in TypeScript. Each title and character is its own static page under `/vi/...` and `/en/...` (3,426 pages; `out/` is about 190 MB, 45 MB of it images).

```bash
npm run build               # scripts/prepare.ts (data check, image copy, search index), then next build (with tsc) → out/
npm run dev                 # local preview
npm test                    # logic tests
npm run typecheck           # tsc only
npm run check:translations  # anything not translated; node scripts/translations.ts missing <file> writes the gaps to translate
npm run images              # look up image addresses, in-film character stills, then download (slow, Wikimedia rate-limits)
```
The root `/` is `public/index.html`, written by prepare. It redirects to `/vi/` (or `/en/` for English browsers) and maps old links such as `#phim-x` to the new pages.

| File | Purpose |
|---|---|
| `data/infinity.json`, `multiverse-saga.json`, `other-universes.json`, `extra.json` (One-Shots, older films, animation) | Content, in Vietnamese. Rules in `docs/data-brief.md` and `docs/enrich-brief.md` |
| `locales/en/*.json` | English overlays with the same shape as `data/`; missing entries fall back to Vietnamese |
| `scripts/images.ts`, `scripts/faces.ts`, `assets/images.json` | Image addresses on Wikipedia/Commons with author and licence |
| `scripts/photos.ts`, `assets/img/` | Downloaded images. The build only uses images in this folder and copies all 1,223 to `public/img/` |
| `lib/types.ts`, `lib/db.ts`, `lib/overlay.ts` | Data types, merging and validation, translation overlay |
| `lib/logic.ts` | Search, watch-first order, cycle detection |
| `lib/strings.ts` | UI strings in vi/en |
| `lib/site.ts`, `lib/view.ts` | Derived data shared by pages; colours, Phases, sorting, links |
| `app/[lang]/...`, `components/`, `app/globals.css` | Pages and effects (SVG glow lines, film page canvas) |
| `docs/RESEARCH.md`, `docs/research/` | Technical report and paper notes |

## Checked
Clean build with TypeScript, 10/10 tests, translation check complete. 2027-01-01: release dates of 193 titles and runtimes of 97 films match Wikipedia; the timeline's "Now showing" button centres the latest released title of the current view. In the browser: old hash redirect, film page canvas and branch links, the timeline's "now" markers, the language switch, no console errors. Earlier checks at 1280px and 375px: no horizontal overflow.

## Not checked or weak
- Most content is only checked against Wikipedia. Some minor details in `plot` and `facts` come from knowledge of the films, without their own source.
- Posters are copyrighted. Do not make the site public without checking the image rights.
- `order` (story order) is an estimate; weakest for Multiverse of Madness, Love and Thunder, Wakanda Forever, Secret Invasion.
- No measurements on a real phone yet.
- The English content was translated by agents. Its shape is checked and no Vietnamese is left, but the meaning has not been proofread sentence by sentence.
- The Vercel build after the TypeScript move has not been watched yet.

## Next
1. **After 2027-01-13:** update `your-friendly-neighborhood-spider-man-s2`. In March 2027: `daredevil-born-again-s3`. The build warns once a date has passed.
2. Fill in `credits` for released titles that are still `null` (mostly older films and animation).
3. Add `source` to the `must` links.

## Credit scenes
- `credits` is a list of `{when: mid|post|note, text}`. `note` is information that is not a scene and is not counted. `[]` means a source says there are none; `null` means not verified, and the page says so.
- The film page shows the count without spoilers and keeps the summaries in a fold. The list shows the count under each poster.
- The "none" verdicts come from mediastinger.com, aftercredits.com and news articles, added to each title's `sources`. Several rest on the site's label only.

## CI/CD
- `.github/workflows/ci.yml` runs the tests, the translation check and the build on every push to `main` and every pull request.
- `.github/workflows/deploy.yml` is manual only and publishes to GitHub Pages (built with `BASE_PATH=/<repo name>`). Pages is public: check the poster rights first.
- Vercel: `vercel.json` sets `framework: nextjs`; Vercel runs `npm run build` and serves `out/`.
- A claude.ai artifact can no longer host the site: 3,000+ pages are over the 512-file limit per version.
- Dependabot updates GitHub Actions and npm monthly (Next and React grouped).

## Background music
- `scripts/music.ts` searches the iTunes Search API for each released title's soundtrack album. It accepts one only when the name matches the title, the album says it is a soundtrack or score, and it came out within a year of the title. Then it takes the track named after the title, else a main title, theme or suite, else track 1. The result goes in `assets/music.json`, which prepare copies to `public/data/`.
- `components/MusicPlayer.tsx` sits in the layout, so it keeps playing across page changes and fades between themes. Browsers only allow sound after the visitor's first click or key press.
- Matching is by name and year only, so check new entries by hand. Set by hand to `null` (wrong album): `spider-man-2017` (matched the video game), `guardians-of-the-galaxy-series` (matched the 2014 film score). The script keeps `null` entries unless run with `--redo`. Older films, One-Shots and specials usually have no album and stay silent.

## In-film character images and "now"
- `scripts/faces.ts` (after `images.ts`, before `photos.ts`) finds the Wikipedia page for a character's screen version (titles ending in "(film character)", "(Marvel Cinematic Universe)" and similar). It only accepts a page when its opening names the actor who played the character most, and the image is hosted on en.wikipedia (a film still). A page already used by another character is skipped, so animated variants do not get the live-action still.
- Character pages no longer use off-screen actor photos. The order is: the in-film image, then the poster of the first released title with that character.
- The timeline (sorted by release) has a "Today" marker. The current Phase (that of the latest released MCU title) and the newest title are highlighted. All of it uses the visitor's date.
- The Multiverse tab has a search box (name, designation, description, titles, characters; no need to type Vietnamese marks) and filters by franchise and kind of universe.

## Character profiles
All 642 single-title heroes and villains, plus the multi-title variants that lacked one, have `origin`, `powers`, optional `family` and `comics` (Vietnamese in `data/*.json`, English in `locales/en/zz-profiles.json`). Written by agents, then fact-checked in a second pass against each title's Wikipedia plot and cast text and the Marvel Database / Wikipedia for comics debuts; unsupported sentences were cut. 131 profiles say "Chưa xác minh được" / "Not verified" for powers, mostly animated series whose Wikipedia pages only summarise plots. Some "No superpowers" lines for plainly human characters are kept without an explicit source.

## Also this session
Page transition overlay (`app/[lang]/template.tsx`), Avengers-style icon, branch filter dropdown, flag language menu (`components/LangMenu.tsx`), poster-grid list page, release dates on the timeline (in-story year as a tooltip), and a column footer (`components/Footer.tsx`).
