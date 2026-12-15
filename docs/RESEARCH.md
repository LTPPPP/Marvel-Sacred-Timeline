# Technical research report

Dated 15/12/2026. This is a summary for making decisions. The full record of each paper (authors, DOI, CORE, citations, reading level, benchmark) is in three files:

- [search-data.md](research/search-data.md): search, data quality, dependency graphs (P1, P2, P3)
- [visualization.md](research/visualization.md): timelines, relations between films (P4, P5)
- [performance-reliability.md](research/performance-reliability.md): speed, heavy traffic, reliability (P6, P7)

**Conclusion in one sentence:** at the scale of 202 films, a static HTML file behind a CDN is faster, cheaper and harder to break than any architecture with a backend, a DB or AI. Effort should go into the correctness of the data.

## 1. Repository Architecture Summary

The repo was empty at the start, so there is no old system to analyze. This section describes the system that was just built, which is the subject of the research.

| Component | Current state |
|---|---|
| Goal | Vietnamese lookup: how Marvel films connect to each other |
| Data | `data/*.json`: 202 films/series, 1.506 characters, 86 universes, 507 directed links |
| Build | `npm run build`: merges, checks constraints, outputs `out/index.html` |
| Logic | `lib/logic.ts`: `norm`, `prefixDistance`, `indexDoc`, `search`, `prerequisites`, `findCycle`, `crossings` |
| UI | `components/` and `app/`: `route`, `timeline`, `film`, `multiverse`, `character`, `characters`, `listing`, `animate`, `glow` |
| Tests | `npm test`, 6 tests |
| Request flow | 1 HTML request (plus Google fonts, which do not block rendering), then everything runs in the browser |
| Not present | DB, server cache, queue, API, background jobs, vector DB, AI model |

## 2. Current Problems

| # | Problem | Status |
|---|---|---|
| 1 | Vietnamese users type without diacritics, misspell English names, or run words together ("ironman") | Handled |
| 2 | Data is written by many sources and many agents, so references break easily, direction slips and entries contradict each other | Handled at the structural level; new sources are attached per film |
| 3 | Users need to know "what to watch first", and links must not form cycles | Handled |
| 4 | 498 links drawn on a single picture are unreadable | Handled by expanding branches per film |
| 5 | Several timelines, and story order differs from release order | Handled |
| 6 | Page load on mobile networks | Size measured, LCP not measured |
| 7 | Heavy traffic | Not deployed yet |

## 3. Research Questions

- **P1.** How should typo-tolerant search over fewer than 1.000 records be done?
- **P2.** How can link data stay correct when sources contradict each other?
- **P3.** How to compute watch order and detect cycles?
- **P4.** How to present several timelines?
- **P5.** How to present relations between films so viewers understand them?
- **P6.** What does a fast page load need?
- **P7.** What does heavy traffic need, and which reliability patterns are unnecessary?

## 4. Search Methodology

Three independent agents, each with 2-3 problems. Each problem has at least 3 methods, searched from the repo's own problem rather than for generic papers. Metadata was checked through OpenAlex, Crossref and Semantic Scholar; CORE was looked up on portal.core.edu.au. Anything that could not be verified is written as "Not verified."

**Limits:** some papers were read only as an abstract or metadata (stated in each record). No paper's experiment was reproduced. The 0-100 score is an assessment for this repo only, not a number from the paper.

## 5. Sources Used

ACM DL, IEEE, USENIX, PVLDB, NeurIPS, SIGIR, arXiv, RFC Editor, IETF; documentation from Cloudflare, GitHub Pages, MDN, web.dev, Web Almanac; source code of Lucene, Abseil, Graphviz. SEO blogs and Medium were not used as evidence.

## 6. Candidate Papers and 7. Paper Verification

More than 45 candidate sources, each with its own record in the three detail files. The papers that decided the design:

| Paper | Venue, year | CORE | Citations (OpenAlex) | Reading level | Used for |
|---|---|---|---|---|---|
| Damerau, *A technique for computer detection and correction of spelling errors* | CACM 1964 | N/A | 2.152 | Metadata | Edit distance with transposition |
| Thakur et al., *BEIR* | NeurIPS D&B 2021 | A* (NeurIPS) | 1.291 | Experiments | Reason not to use dense vectors |
| Shenoy et al., *A study of the quality of Wikidata* | J. Web Semantics 2022 | N/A | 138 | Experiments | Required constraints at build time |
| Li et al., *Truth finding on the deep web* | PVLDB 2012 | N/A | 355 | Experiments | Reason to use a human reviewer instead of an algorithm |
| Yıldırım et al., *GRAIL* | PVLDB 2010 | N/A | 175 | Experiments | DFS is enough on small graphs |
| Di Bartolomeo et al., *Evaluating the Effect of Timeline Shape* | CHI 2020 | A* | 57 | Full text | Straight timeline |
| Brehmer et al., *Timelines Revisited* | TVCG 2016 | N/A | 266 | Read the record | Lanes by universe |
| van Ham & Perer, *Search, Show Context, Expand on Demand* | TVCG 2009 | N/A | 280 | Full text | Click a film, then expand branches |
| Yoghourdjian et al., *Scalability of Network Visualisation from a Cognitive Load Perspective* | TVCG 2020 | N/A | 87 | Read the record | Reason not to draw a global graph |
| Huang et al., *An analysis of Facebook photo caching* | SOSP 2013 | A* | 273 | Selective reading | Serving from the edge |
| Wang et al., *WProf* | NSDI 2013 | National: USA | 222 | Selective reading | Cache and few blocking resources |
| Fielding et al., *RFC 9111 HTTP Caching* | IETF 2022 | N/A | 30 | Standard | ETag |

## 8. Comparison Matrix and 9. Ranking

The full tables (accuracy, latency, complexity, production) are in each detail file. Combined ranking:

| Problem | Method | Score | Rank | Decision |
|---|---|---|---|---|
| P7 | Static hosting + CDN | 94 | S | Use at deploy |
| P3 | On-demand DFS | 91 | S | Already used |
| P2 | Constraints checked at build time | 90 | S | Already used |
| P3 | Topological sort, cycle detection | 90 | S | Cycles detected by DFS, same O(V+E) |
| P6 | HTTP cache + ETag | 90 | S | Use at deploy |
| P4 | Straight timeline | 89 | A | Already used, horizontal form |
| P1 | Linear scan + diacritic removal + edit distance | 87 | A | Already used |
| P6 | Brotli | 87 | A | CDN compresses automatically at deploy |
| P3 | Transitive reduction for drawing | 86 | A | Not needed yet, see note |
| P6 | Self-contained static HTML | 85 | A | Already used |
| P2 | Prefer official sources, human reviewer | 82 | A | Already used, `note` field |
| P4 | Lanes by universe | 82 | A | Already used, as branches split off the main line that can be toggled |
| P5 | Ego-network, expanded on demand | 82 | A | Already used, the main interaction |
| P5 | Highlight neighboring films | 81 | A | Replaced by the branch-expansion page |
| P1 | BM25F | 77 | B | No |
| P2 | Source for each claim | 77 | B | Later |
| P7 | Request coalescing | 77 | B | CDN handles it |
| P5 | Adjacency matrix, global node-link | 66 | C | No |
| P1 | Dense + RRF | 65 | C | No |
| P2 | Truth discovery | 61 | C | No |
| P3 | GRAIL | 53 | C | No |
| P4 | StoryFlow | 53 | C | No |
| P6 | Polaris, Vroom | 46, 45 | C | No |

**Deliberate departures from the research:**
- The research recommends a vertical timeline for quick lookup. The page uses a **horizontal** form because the user asked for the Loki timeline as the model. The CHI 2020 paper itself notes that participants preferred the horizontal form and accuracy did not differ. The Listing page covers quick lookup.
- The fallback trigram was replaced by word-pair joining in `indexDoc`, because the most common error is running words together. It has not been re-measured on the research's random-error set (plain OSA reaches 93,8% hit@1, adding trigram reaches 99,9%).
- Transitive reduction: the page shows only direct links, at most 6 per side, so there is no place to use it yet.
- The budget sets 0 third-party resources; the page currently loads 2 Google fonts, which do not block rendering.

## 10. Recommended Methods, 11. Repository Mapping and 12. Implementation Design

### M1. Data constraints at build time (S, 90), done
- **Problem:** three agents write three files at the same time. One wrong id breaks the page.
- **Evidence:** on Wikidata, required constraints are violated only 0,08% of the time, while suggested constraints are violated 20,29% of the time (Shenoy 2022; this is a correlation, not causation).
- **Where:** `npm run build`, `findCycle()` in `lib/logic.ts`.
- **How:** an error stops the build (id, reference, enum, date, source, cycle). A doubt gives a warning (future date, link to a film released later).
- **Measured result:** the build is blocked when a file is missing (17 dangling references), and it catches an event with no universe and a link in the wrong direction.
- **Trade-off:** it catches only structural errors. It cannot tell whether a sentence is true to the film.

### M2. Branch expansion per film (A, 82), done
- **Problem:** 202 films, 507 links.
- **Evidence:** from about 75 nodes at density 6, viewers finding a path are right only about 16,67% of the time, the same as random guessing (Yoghourdjian 2020, 22 people). van Ham & Perer propose starting from one node and expanding step by step; their evidence is a case study with no measurements.
- **Where:** `film()`, `card()`, `animate()` in `components/` and `app/`; the `after` map holds the reversed links.
- **Trade-off:** no overview of all links. The "All universes" mode makes up for it in part.

### M3. Linear scan search (A, 87), done
- **Evidence:** measured on real film titles, with one typo, the first result is correct 4,2% of the time (substring search) and 93,8% with edit distance. BEIR shows dense vectors often lose to BM25 outside the training domain.
- **Where:** `norm()`, `prefixDistance()`, `indexDoc()`, `search()`; Vietnamese names are in `ALIAS` in `components/` and `app/`.
- **Measured:** 8-20 ms per keystroke, including drawing results, with 763 records in the browser on a Mac. Not measured on a phone.
- **Upgrade when:** P95 exceeds 50 ms on a phone, or search over long text is needed. Then use MiniSearch.

### M4. Films to watch first by DFS (S, 91), done
- **Evidence:** the GRAIL paper notes that DFS is usually enough on small graphs. Measured locally at 0,007 ms for 90 nodes and 500 edges.
- **Where:** `prerequisites()`, used in `film()`.

### M5. Static HTML, compression, ETag, CDN (S, 94/90; A, 87/85), do at deploy
- **Evidence:** for Facebook photos, 85,5% of requests stop at the browser cache and the edge (Huang 2013). WProf: cache cuts load time by more than 40% on half of the pages tested.
- **Where:** `out/index.html`, no code change.
- **Steps:** build, push `out/` to a static host, keep the default cache settings, call the URL after deploy, keep the previous `out/` for rollback.
- **Measured:** 1.460 KB raw, **about 347 KB with Brotli 11** after the user asked for more data. This is above the 130 KB budget and the 150 KB threshold set at the start. The data has not been split out because splitting means the file can no longer be opened directly; split it when moving to a host. Self-written JS and CSS are 11 KB.

## 13. Migration Plan

There is no old system to migrate. At deploy: choose a host, push `out/`, check for a 200 response and the text "Dòng thời gian Marvel", and only then point the domain. Roll back by pushing the previous build again.

## 14. Benchmark Plan

| Code | Variant | Question |
|---|---|---|
| B0 | No compression, no cache | Baseline |
| V1 | gzip 6 | How much does basic compression help? |
| V2 | Brotli 11 | Is it worth more than gzip? |
| V3 | V2 + ETag, second load | What do returning users gain? |
| V4 | V2 + pre-rendered list | Does LCP drop by at least 100 ms? |
| V5 | V2 + data in a separate file | Is it a gain or just an extra round trip? |

Measure P50/P95/P99 of LCP, TBT, TTFB; throughput and CPU under load tests; hit@1 and hit@5 on 50 queries with known answers. The commands are ready in [performance-reliability.md](research/performance-reliability.md#benchmark-plan).

Already measured: compressed size, search time on a Mac, loopback load test with the data at that time (34.022 req/s when pre-compressed, 833 req/s when compressed again on every request; only to compare variants). **Not measured:** LCP, TBT, INP, a real phone, a real CDN. DB load, GPU, cost/request: N/A.

## 15. Risk Analysis

| Risk | Level | Mitigation |
|---|---|---|
| Content wrong compared to the films | Highest | Sources per film, `note`, reviewers who watched the films; most entries were only cross-checked against Wikipedia |
| Doomsday hits theaters on 18/12/2026 and makes the data stale | Certain to happen | Edit `data/multiverse-saga.json` and rebuild |
| Exceeding the bandwidth limit | Medium | GitHub Pages has a soft limit of 100 GB/month, about 0,9 million visits; choose a host with no limit |
| Copyright, trademarks | Medium | No posters, logos or character images; the footer says the site is not affiliated with Marvel |
| Canvas drains battery and draws late when scrolling | Low | The timeline moved to SVG drawn once; canvas remains only on the film page |

Circuit breaker, queue, retry, rate limit, autoscaling at the application layer: **not needed**, because there are no dependent calls. Review again when there is an API.

## 16. Implementation Priority

- **Phase 1, Quick wins (done):** M1, M2, M3, M4.
- **Phase 2, Architecture:** M5, deploy behind a CDN; self-host fonts.
- **Phase 3, Advanced:** sources for each `must` and `ending` link; a set of 50 queries with known answers; V4 if LCP needs it.
- **Phase 4, Experimental:** Story Curves (63 points) to compare story order with release order; RUM when there is real traffic.

## 17. 80% improvement with 20% effort

| # | Change | Problem | Evidence | Location | Strategy | Expected | Risk | Priority |
|---|---|---|---|---|---|---|---|---|
| 1 | Static host + CDN | Not deployed yet, a single machine would be the bottleneck | Huang, SOSP 2013 | `out/` | Push files, use default cache | Estimated impact: most requests never reach the origin | Depends on the provider | P0 |
| 2 | Pre-compression + ETag | 1.438 KB raw | RFC 9111, RFC 7932, WProf | Host configuration | Enable Brotli, check 304 | Measured: 78% fewer bytes | Low | P0 |
| 3 | Block the build when data is broken | Many people edit JSON | Shenoy 2022 | `npm run build` | Run build and test in CI | Measured: blocks the build when a file is missing, catches 1 reversed link | Does not catch content errors | Done, CI missing |
| 4 | Source for each risky claim | No way to know which URL proves which sentence | Amaral, JDIQ 2021 (B, 77) | `links[]`, `npm run build`, `film()` | Add `source` to `must` links first (151 entries) | Estimated impact: faster review, errors easier to catch | Editorial effort | P1 |
| 5 | Branch expansion instead of a global graph | 498 links are unreadable | Yoghourdjian 2020; van Ham & Perer 2009 | `film()` | At most 3 branches per side | Estimated impact: viewers understand direct links | Loses the overview | Done |

Item 4 is only rank B, so it is not in the group recommended for immediate rollout; I still put it in the top 5 because wrong content is the biggest risk of the page.

### Recommended Target Architecture

```mermaid
flowchart LR
  subgraph edit[Editing]
    J[data/*.json] --> B[npm run build<br>constraint check]
    S[lib/, components/, app/] --> B
    T[npm test] --> CI
    B --> CI[CI]
  end
  CI -->|pass| D[out/index.html]
  CI -->|fail| J
  D --> E[CDN edge<br>Brotli, ETag]
  E -->|1 request| U[Browser]
  subgraph U2[In the browser]
    R[route] --> V1[timeline]
    R --> V2[film]
    R --> V3[multiverse, character, listing]
    Q[search] --> R
  end
  U --> R
```

| Part | Design |
|---|---|
| Storage | JSON in git; the edit history is the audit log |
| Cache | Edge and browser, revalidated with ETag |
| Queue | None |
| Search | In the browser, linear scan |
| AI layer | None. Review again when more than 20% of queries are descriptive sentences |
| Observability | Host analytics and a URL check after deploy; RUM when there is traffic |
| Scaling | Add edges, handled by the CDN. Split the data from the HTML at deploy (currently about 347 KB Brotli, above the 150 KB threshold) |

## References

Full list with authors, DOI, citations, GitHub: [P1-P3](research/search-data.md), [P4-P5](research/visualization.md), [P6-P7](research/performance-reliability.md).

Papers cited in this version: Damerau 1964 [10.1145/363958.363994](https://doi.org/10.1145/363958.363994) · BEIR 2021 [arXiv 2104.08663](https://arxiv.org/abs/2104.08663) · Shenoy 2022 [10.1016/j.websem.2021.100679](https://doi.org/10.1016/j.websem.2021.100679) · Amaral 2021 [10.1145/3484828](https://doi.org/10.1145/3484828) · Li 2012 [10.14778/2535568.2448943](https://doi.org/10.14778/2535568.2448943) · GRAIL 2010 [10.14778/1920841.1920879](https://doi.org/10.14778/1920841.1920879) · Di Bartolomeo 2020 [10.1145/3313831.3376237](https://doi.org/10.1145/3313831.3376237) · van Ham & Perer 2009 [10.1109/TVCG.2009.108](https://doi.org/10.1109/TVCG.2009.108) · Yoghourdjian 2020 [10.1109/TVCG.2020.3030459](https://doi.org/10.1109/TVCG.2020.3030459) · Huang 2013 [10.1145/2517349.2522722](https://doi.org/10.1145/2517349.2522722) · WProf 2013 [USENIX](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/wang_xiao) · [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111) · [RFC 7932](https://www.rfc-editor.org/rfc/rfc7932)
