# Contributing

Thanks for helping. What the project needs most is **accurate data**: titles, characters, universes, and why titles connect.

## Setup

Node 24 or later. Run `npm install` once.

```bash
npm run dev                 # http://localhost:3000/vi/
npm test                    # logic tests
npm run typecheck           # TypeScript
npm run check:translations  # if you change Vietnamese content, update locales/en/ too
npm run build               # checks the data and exports out/
```

## Editing data

The content lives in `data/*.json`, written in Vietnamese. Each field is described in [docs/data-brief.md](docs/data-brief.md). English translations live in `locales/en/*.json` with the same shape; `node scripts/translations.ts missing <file>` writes out only what still needs translating.

Rules:

1. **Cite a source.** Every title has `sources`. If you cannot check something, leave it out or write "Not verified". Do not guess.
2. **A link sentence (`why`) names both titles.** It shows on both titles' pages, so "this film" or "here" reads badly. The build warns about vague sentences.
3. **Links only point back to earlier titles** (`links[].to` is the title to watch first). The build fails if links form a loop.
4. **Do not copy text** from Wikipedia or anywhere else; summarize in your own words.
5. Keep sentences short and plain.

After adding actors or titles, refresh the images (slow, because Wikimedia rate-limits):

```bash
npm run images
```

## Sending a change

1. Fork the repo and branch from `main`.
2. Make your change, then run `npm test`, `npm run typecheck`, `npm run check:translations` and `npm run build` until they pass.
3. Open a pull request and fill in the template. CI runs the same checks.
4. One commit, one change, with a message that says what changed.

## Reporting problems

- Wrong data: use the **Data fix** issue template and include a source.
- Broken pages: use the **Bug report** template with your browser and a screenshot.
- Security issues: **do not** open a public issue; see [SECURITY.md](SECURITY.md).

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
