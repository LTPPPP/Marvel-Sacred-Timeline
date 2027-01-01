# GOAL

## Goal
A Vietnamese (and English) website that shows how Marvel films and series connect: the timeline, parallel universes, release years, plots, characters and their role in each title.

## Must be done
- [x] Data: MCU (Infinity Saga, Multiverse Saga) and the Fox, Sony and Netflix/ABC universes; every entry has sources
- [x] Timeline: by story order and by release date, filtered by universe
- [x] Title page: release year, synopsis, characters and roles, what to watch first, what follows, why they link
- [x] Character page: biography, appearances, variants in other universes
- [x] Multiverse page: each universe, official or conventional designation, who travelled where
- [x] Search without Vietnamese marks, tolerant of typos
- [x] Spoilers: plot, ending and post-credit scenes are always folded and marked
- [x] Clear link sentences: name both titles and say what in the earlier one leads to what in the later one
- [x] Richer data: plots, post-credit scenes, trivia, objects and organisations, older films, animation, One-Shots
- [x] Credit scenes: how many, mid or post, and a folded summary for each title; "not verified" shown where no source was found
- [x] Images: posters and character or actor images, with credits
- [x] Technical research report covering the 17 required sections: `docs/RESEARCH.md`
- [x] GOAL.md, lessons.md and HANDOFF.md kept up to date

## UI requirements (set by the user on 2026-12-15)
Modelled on the timeline in the Loki series: a starry space background, one glowing white-blue line running across, titles sitting on it. Clicking a title opens branches to related titles; clicking a branch moves on. A later request the same day: simpler, with pictures. So posters replace text on the line, and the three background characters and the spoiler toggle were dropped.
Third round: a branching timeline like the Ancient One showing Hulk the timelines in Endgame. One main line, other universes split off on their own lines, each branch with an on/off toggle. Images must show on the published page, and scrolling must be smooth.
- [x] Branching timeline, toggle each branch, remember the choice
- [x] Images shipped with the site, no outside web needed
- [x] MCU titles grouped by Phase on the timeline
- [x] Character profiles: origin, why they have powers, family and past, comics version
- [x] All 1,223 images shipped (the Next.js build on Vercel; the claude.ai artifact is no longer used)
- [x] Character pages use in-film images (or the first title's poster), never off-screen actor photos
- [x] Highlight the current Phase, the newest title and a "Today" marker
- [x] Search and filters on the Multiverse tab
- [x] Moved to Next.js, keeping the glowing line and effects
- [x] English: UI strings and all content, with a language switch
- [x] Latest Next.js, TypeScript, old code removed, English file names and English GitHub docs

## Principles
- Make nothing up: anything uncertain goes in the `note` field and shows on the page.
- Upcoming titles use official information only, no leaks.
- Simple and measured first; no backend, database or AI until the scale needs it.
