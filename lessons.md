# Lessons

## Data
- **Fix the schema and ids before splitting work across agents.** Three agents wrote three files at once and merged with no id clashes thanks to `docs/data-brief.md`.
- **Link direction is easy to flip.** Convention: the current title points back to the title to watch first. The build warns when a link points to a later title; that caught X-Men '97 pointing ahead to What If season 3. The three warnings for Agents of S.H.I.E.L.D. are real (a multi-season series).
- **A title's main setting is not where every character is.** The site once said Blade "went to Earth-10005" when they were in The Void. Only write what the data actually knows.
- **2026 titles must be looked up on the web,** not written from memory. Pre-release news does not prove what a film contains.
- Universe designations: Raimi (96283) and Webb (120703) are never said on screen. The MCU is Earth-616 on screen; 199999 comes from the books.
- **One link sentence shows on two pages** (the earlier and the later title), so it must not say "this film" or "here". The build warns about those phrases; 115 sentences had them the first time.
- **When an agent says it wrote something from memory, check it before merging.** Of 5 actor names checked, 4 were right and 1 had no source, so it was left blank.
- **Same-name people:** "Graham Greene" on Wikipedia is the novelist; the actor is "Graham Greene (actor)". The image lookup prefers pages described as actors.
- MCU character pages on Wikipedia can redirect to someone else or to the comics version; compare the page title before taking an image.

## Technical
- Node's `fetch` ignores the proxy unless run with `NODE_USE_ENV_PROXY=1`. Wikipedia returns 429 on bursts: pause between calls, honour `Retry-After`, and always time-limit each request.
- Pages on claude.ai block images from the outside web. Noting that was not enough: the user viewed it there and saw "no images". Ship images with the site. Do not hand over a version where the user cannot see what they asked for.
- A canvas redrawn at 30 fps while titles scroll natively lags behind the titles and stutters. Drawing the line in SVG inside the scrolling area keeps both together.
- A branch with few titles spread across the whole story (What If) takes a full row. Split branches into segments when two titles are more than 5 places apart.
- `sips` is blocked by the sandbox because it writes to the system temp folder. Ask Wikimedia for a standard thumbnail size (250px) instead of resizing.
- claude.ai artifacts: at most 512 files per version and 256 paths per publish (adds plus removes), and the server counts a few hidden files. Work out the limit before bulk image uploads.
- Do not regex `debut =` on list pages: it catches another character's infobox (Christine Everhart). Only read the infobox on the character's own page.
- Unicode NFD does not split `đ`; map `đ → d` separately.
- People type words together ("ironman"): `indexDoc` also indexes adjacent word pairs.
- The glow is many faint stacked strokes; 3 layers show bands, 9 are smooth, no blur needed.
- `<` in inline JSON must be escaped as `<` so it cannot close the script tag early.
- The sandbox blocks shell writes to `.claude/` and opening local ports; write `.claude/launch.json` with the file tool and use the preview server.
- Git needs the sandbox off (`.git/index.lock` is not writable inside it). Never chain file writes after a git command with `&&`: a failed `git mv` once skipped a write and a file was lost.
- Node 24+ runs `.ts` files directly (type stripping), so scripts need no build step. That requires `.ts` import extensions, `erasableSyntaxOnly` and `verbatimModuleSyntax` (`import type`).
- `Object.values()` on a typed record of maps gives `unknown`; list the maps explicitly (`imageMaps()`).

## Ways of working
- The user's request beats research advice: research leaned towards a vertical timeline, the user chose horizontal. Say where they differ in the report.
- CORE ranks NSDI as "National: USA", not A*. Look it up on the portal; do not rely on memory.
- Searching Wikipedia for a character's image by name picks the wrong person easily. "Spider-Man (film character)" could be Raimi's or Holland's. Require the page opening to name the actor. Animated What If...? variants share the live-action page, so each page is assigned to one character only.
- Detecting Vietnamese text by letters only Vietnamese uses (ă, ơ, ư, ạ...) misses strings with only acute or grave accents ("Nhánh 2012", "93 phút"). Also count the accents shared with Spanish and French, and keep proper names unchanged in translations.
- Next.js client components only accept serializable props. Passing a strings table with functions such as `s.moreBranches(n)` fails, so components call `t(lang)` themselves.
- Several agents hitting Wikipedia at once get HTTP 429 and quietly fall back on memory. Download the source text once (one polite script), then have agents check claims against that local copy.
- A first-pass writer agent invents plausible details (relatives, debut issues, power origins). A second agent whose only job is to cut unsupported claims against fixed sources caught wrong comics debuts (Knull, Namor, Thor) and wrong plot facts.
- Wikipedia title lookups can land on the wrong work (the 2003 Daredevil film resolved to the Netflix series); check which page a passage came from before trusting it.
- Parallel agents sharing `/tmp` overwrite each other's scratch files; give each its own folder.
- An empty list that can mean "none" or "not checked" will be shown as a fact. Use `null` for not checked and require a source for "none".
- `gaps()` and overlay merging go by array index, and a later overlay file with a shorter `cast` array cuts the merged one. When appending to `cast`, move the `zz-fill.json` entry for that title into the main overlay file.
