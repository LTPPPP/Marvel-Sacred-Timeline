# Research: presenting the timeline (P4) and relationships (P5)

Research date: 15/12/2026. Scope: a static Vietnamese website with about 90 films, 300 characters, 500 directed links and 12 universes.

## Quick conclusions

- **P4:** a vertical list, one row per film. On desktop, add 12 universe rails on the left. A toggle switches between release order and story order. No automatic storyline.
- **P5:** for each film, a small three-column diagram "watch before → this film → next", plus a text list. Do not draw a global graph of 90 films × 500 links.
- Both can be built with HTML, CSS and a little SVG, with no library.
- **Limit of the evidence:** no user study was found that tests exactly this combination with a cinematic universe. The specific design is inferred from the papers below and is marked *(inference)*.

## How to read this document

- **Reading level:** `Full text` = the PDF was opened and the evaluation section was read. `Abstract` = only the abstract could be read.
- **Citations:** OpenAlex (OA) and Crossref (CR), fetched through the API on 15/12/2026. The two sources count differently. "CR: Not verified." means the API did not respond after several tries.
- **CORE:** looked up on portal.core.edu.au. Journals are marked N/A. The current ranking is ICORE2026: CHI A*, IEEE VIS A, Graph Drawing A, PacificVis B, VL/HCC B. InfoVis has its own entry, last listed in CORE2020 (A*). These are the rankings found today, not the rankings in the year each paper was published.
- **Year:** TVCG papers usually appear online a year before the print issue. When they differ, this document gives both.
- **Scores 0-100** are the writer's own assessment for this site, not figures from the papers.

---

# P4. Multi-branch timeline

## Paper profiles

### P4.1 Timelines Revisited: A Design Space and Considerations for Expressive Storytelling

| Field | Value |
|---|---|
| Authors | Matthew Brehmer, Bongshin Lee, Benjamin Bach, Nathalie Henry Riche, Tamara Munzner |
| Year / Venue | 2016 (online), print issue 2017; IEEE TVCG 23(9) |
| CORE | N/A (journal) |
| Citations | OA 266; CR: Not verified. |
| DOI / URL | 10.1109/TVCG.2016.2614803; https://timelinesrevisited.github.io |
| GitHub | https://github.com/microsoft/timelinestoryteller (legacy tool, 394 stars, **archived**) |
| Reading level | Full text |

- **Evaluation:** no user study. The authors surveyed 263 timelines and derived 3 dimensions (representation, scale, layout), 14 choices and 20 viable combinations. They built 7 sample stories to test the design space. 192/263 timelines use the linear form.
- **Contribution:** it names the choices we need. *Faceted* means splitting into several lanes to compare groups. A *sequential* scale keeps only the order, not the time distance.
- **Adoption:** the README of Timeline Storyteller points back to this research, and there is a version for Microsoft Power BI. The repo is archived, so we should not depend on it.

### P4.2 Evaluating the Effect of Timeline Shape on Visualization Task Performance

| Field | Value |
|---|---|
| Authors | Sara Di Bartolomeo, Aditeya Pandey, Aristotelis Leventidis, David Saffo, Uzma Haque Syeda, Elin Carstensdottir, Magy Seif El-Nasr, Michelle A. Borkin |
| Year / Venue | 2020, CHI |
| CORE | A* |
| Citations | OA 57; CR: Not verified. |
| DOI / URL | 10.1145/3313831.3376237; https://par.nsf.gov/servlets/purl/10157010 |
| GitHub | Not verified. (data: https://osf.io/qr5yu/) |
| Reading level | Full text |

- **User study:** 192 people on MTurk, 4 shapes (horizontal, vertical, circular, spiral) × 3 data types, 4 question types.
- **Result:** in 6/12 conditions, at least one linear form was faster than circular or spiral. Spiral was the slowest, or level with the slowest, in 7/12. The average difference was 1-7 seconds, about ±20 L%. No significant difference in accuracy.
- **Authors' recommendation:** use the **vertical** linear form for quick lookup, and avoid spirals. Participants preferred the horizontal form.
- **Limit:** static timelines, little data, a single lane. The authors state clearly that they did not test several stacked lines.
- **Adoption:** this paper has no product of its own. The linear form is very common (192/263 in P4.1). TimelineJS3 has 3.248 stars and its latest commit is 11/2026: https://github.com/NUKnightLab/TimelineJS3.

### P4.3 Visualizing Nonlinear Narratives with Story Curves

| Field | Value |
|---|---|
| Authors | Nam Wook Kim, Benjamin Bach, Hyejin Im, Sasha Schriber, Markus Gross, Hanspeter Pfister |
| Year / Venue | 2017 (per OpenAlex; issue and volume: Not verified.), IEEE TVCG |
| CORE | N/A (journal) |
| Citations | OA 125; CR: Not verified. |
| DOI / URL | 10.1109/TVCG.2017.2744118; https://storycurve.namwkim.org |
| GitHub | Not verified. |
| Reading level | Full text |

- **User study:** 13 people, 20 questions. On average 80% correct, 22,48 seconds per question. About 17 minutes of learning came first. For some questions only 46% answered correctly. **There was no control group**, so we cannot conclude it is better than other approaches.
- **Feedback:** some people confused flashback and flashforward, and some had to remind themselves which axis was the telling order. There were also interviews with 3 screenwriters and 1 literature scholar.
- **Contribution:** it puts telling order and story order on two axes.
- **Limit relevant to us:** the authors state clearly that parallel and branching timelines need additional design.
- **Adoption:** only a research demo was found. A real product: Not verified.

### P4.4 StoryFlow: Tracking the Evolution of Stories

| Field | Value |
|---|---|
| Authors | Shixia Liu, Yingcai Wu, Enxun Wei, Mengchen Liu, Yang Liu |
| Year / Venue | 2013, IEEE TVCG 19(12), 2436-2445 |
| CORE | N/A (journal) |
| Citations | OA 260; CR 175 |
| DOI / URL | 10.1109/TVCG.2013.196; https://shixialiu.com/publications/storyflow/ |
| GitHub | Not verified. |
| Reading level | Full text |

- **Benchmark** against the genetic algorithm of Tanahashi & Ma (TM):

| Data | Characters × frames | Time (StoryFlow / TM) | Crossings | Wiggle |
|---|---|---|---|---|
| Star Wars | 14 × 50 | 0,16 s / 129,79 s | 48 / 93 | 82 / 133 |
| Inception | 8 × 71 | 0,16 s / 149,67 s | 23 / 99 | 88 / 162 |
| The Matrix | 14 × 42 | 0,16 s / 172,47 s | 14 / 43 | 54 / 94 |
| MID | 79 × 523 | 0,60 s / 105 s | 1267 / 1871 | 831 / 874 |

- The TM numbers for MID were provided by the TM authors and ran on a different machine.
- **No readers were measured.** With 79 entities there are still 1.267 crossings. We have 300 characters.
- **Adoption:** Not verified.

### P4.5 Design Considerations for Optimizing Storyline Visualizations

| Field | Value |
|---|---|
| Authors | Yuzuru Tanahashi, Kwan-Liu Ma |
| Year / Venue | 2012, IEEE TVCG 18(12), 2679-2688 |
| CORE | N/A (journal) |
| Citations | OA 241; CR 152 |
| DOI / URL | 10.1109/TVCG.2012.212; https://doi.org/10.1109/TVCG.2012.212 |
| GitHub | Not verified. (StoryFlow says it used the authors' open source code) |
| Reading level | Abstract; the running time figures come from the StoryFlow table |

- **Contribution:** it sets criteria for presenting storylines and optimizes several goals with evolutionary computation.
- **User study:** the P4.6 survey places this paper among the case studies, which discuss readability only informally.
- **Adoption:** Not verified.

### P4.6 The Story(line) So Far: A Survey on Storyline Visualization

| Field | Value |
|---|---|
| Authors | Sara Di Bartolomeo, Alexander Dobler, Velitchko Filipov, Martin Nöllenburg, Henry Ehlers |
| Year / Venue | 2026, Computer Graphics Forum |
| CORE | N/A (journal) |
| Citations | OA 0; CR 0 (just published) |
| DOI / URL | 10.1111/cgf.70499; https://velitchko.github.io/storyline-survey/ |
| GitHub | Not verified. |
| Reading level | Full text of the evaluation, discussion and conclusion sections |

This is the most important evidence for **not** choosing a storyline:
- The assumption that "fewer crossings and fewer bends are easier to understand" in storylines has **not been tested empirically**.
- How to draw several timelines and time travel is still an open question (Figure 20 and the "temporal oddities" section).

### P4.7 Evidence on mobile: Visualizing Ranges over Time on Mobile Phones

| Field | Value |
|---|---|
| Authors | Matthew Brehmer, Bongshin Lee, Petra Isenberg, Eun Kyoung Choe |
| Year / Venue | 2018 (online), print issue 2019; IEEE TVCG 25(1), 619-629 |
| CORE | N/A (journal) |
| Citations | OA 68; CR 46 |
| DOI / URL | 10.1109/TVCG.2018.2865234; https://doi.org/10.1109/TVCG.2018.2865234 |
| GitHub | https://github.com/microsoft/RangesOnMobile (27 stars, archived) |
| Reading level | Abstract (HAL blocks automated access) |

- **User study:** 87 people, working on their own phones. The linear form was faster than the circular form, and error rates differed little.
- **Limit:** the data are ranges of values (temperature, sleep), not films. Use only as indirect evidence.

## P4 comparison table

"Accuracy gain" and "Latency" only list numbers that appear in the paper.

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Linear timeline, vertical | Di Bartolomeo et al. | CHI | 2020 | A* | 57 | No significant difference; faster in 6/12 conditions | Users: 1-7 s difference | O(n log n) to sort | Yes |
| Multiple lanes (faceted) | Brehmer et al. | TVCG | 2016 | N/A | 266 | Not measured | Not measured | O(n log n) to sort | Yes |
| Story Curves | Kim et al. | TVCG | 2017 | N/A | 125 | 80% correct, no control | 22,48 s/question | O(n log n) to sort | Demo only |
| StoryFlow | Liu et al. | TVCG | 2013 | N/A | 260 | No people measured; fewer crossings than TM | Layout 0,16-0,60 s | O(nₑ²T + T³) per the paper | Not verified. |
| Evolutionary storyline | Tanahashi & Ma | TVCG | 2012 | N/A | 241 | No figures | Layout 105-172 s | Many generations × many genomes | Not verified. |

## P4 scoring

| Method | Credibility /20 | Evidence /20 | Adoption /15 | Performance /15 | Compat /15 | Impl /10 | Maint /5 | Total | Grade |
|---|---|---|---|---|---|---|---|---|---|
| Linear timeline, vertical | 19 | 17 | 14 | 10 | 14 | 10 | 5 | **89** | A |
| Multiple lanes (faceted) | 19 | 11 | 13 | 10 | 15 | 9 | 5 | **82** | A |
| Story Curves | 18 | 12 | 4 | 8 | 9 | 8 | 4 | **63** | C |
| StoryFlow | 18 | 11 | 4 | 12 | 4 | 2 | 2 | **53** | C |
| Evolutionary storyline | 17 | 8 | 3 | 3 | 4 | 2 | 2 | **39** | C |

## P4 trade-offs

- **Vertical, one column:** easy to scroll on a phone. In return, it is hard to see universes running in parallel.
- **Multiple lanes:** you see at once which film belongs to which universe. But 12 lanes wide enough to hold film titles would be too wide. So use only a narrow rail and keep the film title in its own column *(inference)*.
- **Story Curves:** answers well the question "where does release order differ from story order", but it needs learning. Leave it for later, and build it only if real users ask.
- **Storyline:** attractive with a few characters, but 300 characters would be a tangle, and the benefit to readers has not been shown.

## What to use for this site (P4)

**Choice: a vertical timeline plus a narrow universe rail.** The details below are *(inference)* from P4.1, P4.2, P4.6 and WCAG.

**Desktop layout (from about 900 px)**
- One `<ol>`, with one `<li>` per film, all the same height. CSS grid: `[rail 288px] [marker 6rem] [film card 1fr]`.
- The rail has 12 columns × 24 px. Earth-616 is at the far left. Universes with many jumps are placed close to 616 so the horizontal lines are short.
- Each row has a dot on the rail of that film. A faint rail line runs from the first film to the last film of that universe.
- A row with a character who jumps universes: draw a horizontal line with an arrow from the source rail to the target rail, with the text "Wolverine: 10005 → 616". This line sits right at the film row where the jump happens.
- Rail headings use short codes and stick to the top when scrolling (`position: sticky`).

**Time scale**
- Use a *sequential* scale: evenly spaced rows, with the year written as text. Do not stretch by year, because films cluster in a few periods and some films are set decades earlier.

**Release order and story order**
- Two radio buttons: "By release date" (default) and "By story time". Changing the button re-sorts the rows.
- Each card always shows both: "Released 2019 · Story 1995". The viewer does not have to remember which mode they are in.
- A film with `order: null` goes to the section "Story time unknown". Do not guess a position.
- Note in story mode: the order is only reliable within a single universe. Two adjacent rows in two universes do not mean one happens before or after the other.

**Color and shape**
- Do not use 12 colors as the only signal. Color by large group (MCU, Fox, Sony, Netflix/ABC, other). A specific universe is recognized by its rail position and its text code.
- Solid dot = released, hollow dot = upcoming. Square = series, circle = film.
- Important dots and rail lines need contrast of at least 3:1 (WCAG 1.4.11).

**Interaction**
- Filter by universe with real checkboxes. Clicking a card opens the film page.
- No action that works only by hover or drag.

**Mobile (below about 900 px)**
- Drop the rail: 288 px is nearly the whole 320 px screen. Replace it with a universe label on the card and a colored bar on the left.
- A jump appears as a line of text in the card: "↪ Loki: 616 → TVA".
- No horizontal scrolling at a 320 px screen (WCAG 1.4.10).

---

# P5. Relationships between films and characters

## Paper profiles

### P5.1 Node-link and adjacency matrix: Ghoniem, Fekete, Castagliola

| Field | Value |
|---|---|
| Title | A Comparison of the Readability of Graphs Using Node-Link and Matrix-Based Representations |
| Authors | Mohammad Ghoniem, Jean-Daniel Fekete, Philippe Castagliola |
| Year / Venue | 2004, IEEE InfoVis, 17-24. Journal version: Information Visualization 4(2), 2005, 114-135 |
| CORE | A* (InfoVis, CORE2020) |
| Citations | OA 427, CR 238; journal version OA 413, CR 257 |
| DOI / URL | 10.1109/INFVIS.2004.1; journal 10.1057/palgrave.ivs.9500092 |
| GitHub | Not verified. |
| Reading level | Abstracts of both versions + Fekete's slides at Graph Drawing 2014 (HAL blocks automated access) |

- **User study:** 7 question types, 3 sizes × 3 densities. **Number of participants: Not verified.**
- **Result:** above 20 vertices, the matrix was better on most questions. For **finding a path** only, node-link was always better.
- **Adoption:** Not verified.

### P5.2 Re-checking with real data and many people

**Okoe, Jianu, Kobourov**

| Field | Value |
|---|---|
| Title | Node-Link or Adjacency Matrices: Old Question, New Insights (conference version: Revisited Experimental Comparison of Node-Link and Matrix Representations) |
| Year / Venue | 2018 (online), IEEE TVCG. Conference version: Graph Drawing 2017, LNCS, 287-302 |
| CORE | Journal N/A; Graph Drawing A |
| Citations | Journal OA 92, CR Not verified.; conference OA 23, CR 11 |
| DOI / URL | 10.1109/TVCG.2018.2865940; 10.1007/978-3-319-73915-1_23; https://arxiv.org/abs/1709.00293 |
| GitHub | Not verified. |
| Reading level | Full text of the conference version; abstract of the journal version |

- **User study (conference version):** 557 people, 14 question types, a network of 258 vertices and 1.090 edges, with interaction.
- **Result:** node-link was better for questions about connectivity and structure, and equal for questions about groups.
- **Note:** the results section and the discussion section of the conference version contradict each other on question T4 (common neighbors). Do not use T4 alone as a basis.

**Ren et al.**

| Field | Value |
|---|---|
| Title | Understanding node-link and matrix visualizations of networks: A large-scale online experiment |
| Authors | Donghao Ren, Laura R. Marusich, John O'Donovan, Jonathan Z. Bakdash, James A. Schaffer, Daniel N. Cassenti, Sue E. Kase, Heather E. Roy, Wan-yi (Sabrina) Lin, Tobias Höllerer |
| Year / Venue | 2019, Network Science 7(2), 242-264 |
| CORE | N/A (journal) |
| Citations | OA 22; CR 17 |
| DOI / URL | 10.1017/nws.2019.6; https://par.nsf.gov/servlets/purl/10146467 |
| GitHub | Not verified. |
| Reading level | Full text |

- **User study:** 600 people, networks of 20 and 50 vertices.
- **Result:** node-link was faster than the two matrix types by 23% and 19%, and more accurate. The advantage **shrinks as the graph grows**.

### P5.3 Scalability of Network Visualisation from a Cognitive Load Perspective

| Field | Value |
|---|---|
| Authors | Vahan Yoghourdjian, Yalong Yang, Tim Dwyer, Lee Lawrence, Michael Wybrow, Kim Marriott |
| Year / Venue | 2020 (online), print issue 2021; IEEE TVCG 27(2), 1677-1687 |
| CORE | N/A (journal) |
| Citations | OA 87; CR 54 |
| DOI / URL | 10.1109/TVCG.2020.3030459; https://arxiv.org/abs/2008.07944 |
| GitHub | Not verified. |
| Reading level | Full text of the results section |

- **User study:** 22 people, 42 graphs from 25 to 175 vertices, a shortest path question, with EEG measured.
- **Result:** viewers were wrong or unsure in more than 50% of trials at these levels: from 100 vertices (density 2), from 75 vertices (density 4), from 50 vertices (density 6). At density 6 and from 75 vertices, accuracy was about 16,67%, the same as random guessing.
- **Applied to us:** 90 films and 500 links give a density of about 5,6. A global graph lands right in that failure zone.
- **Limit:** artificial graphs, static, only one question type.

### P5.4 "Search, Show Context, Expand on Demand": Supporting Large Graph Exploration with Degree-of-Interest

| Field | Value |
|---|---|
| Authors | Frank van Ham, Adam Perer |
| Year / Venue | 2009, IEEE TVCG 15(6), 953-960 |
| CORE | N/A (journal) |
| Citations | OA 280; CR 182 |
| DOI / URL | 10.1109/TVCG.2009.108; http://perer.org/papers/adamPerer-DOIGraphs-InfoVis2009.pdf |
| GitHub | Not verified. |
| Reading level | Full text |

- **Evaluation:** a case study on a case law citation network. The authors themselves call this anecdotal evidence that needs more rigorous study. There is no number of people and no accuracy figure.
- **Contribution:** start from one vertex, show a small context (for example 25 vertices), and expand by the N most interesting vertices with each click. Show the neighbor count on the vertex. It also suits users on weak machines or mobile.
- **Adoption:** Obsidian has a local graph that shows the notes around the open note and has a depth slider: https://obsidian.md/help/plugins/graph. This is the same kind of interaction, but there is **no** evidence they took it from this paper.

**Origin of the idea:** G. W. Furnas, *Generalized fisheye views*, CHI 1986, 16-23. CORE A*. OA 1.351, CR 797. DOI 10.1145/22627.22342. Main idea: degree of interest = a priori importance minus the distance to the point being viewed. GitHub: Not verified. The full text could not be opened, so Furnas's experimental results: Not verified.

### P5.5 Supporting Visual Queries on Medium-Sized Node-Link Diagrams

| Field | Value |
|---|---|
| Authors | Colin Ware, Robert Bobrow |
| Year / Venue | 2005, Information Visualization 4(1), 49-58 |
| CORE | N/A (journal) |
| Citations | OA 74; CR 48 |
| DOI / URL | 10.1057/palgrave.ivs.9500090; https://doi.org/10.1057/palgrave.ivs.9500090 |
| GitHub | Not verified. |
| Reading level | Abstract; number of participants: Not verified. |

- **User study:** networks of 32, 100, 320, 1.000 and 3.200 vertices, four highlighting styles.
- **Result:** highlighting the vertices near the selected vertex helped people answer quickly, even in the largest network. **Without highlighting, errors were high even in the smallest network.** Static highlighting and highlighting by motion were equally effective, so no animation is needed.
- **Adoption:** Not verified.

### P5.6 Methods for Visual Understanding of Hierarchical System Structures (Sugiyama)

| Field | Value |
|---|---|
| Authors | Kozo Sugiyama, Shojiro Tagawa, Mitsuhiko Toda |
| Year / Venue | 1981, IEEE Trans. Systems, Man, and Cybernetics 11(2), 109-125 |
| CORE | N/A (journal) |
| Citations | OA 1.580; CR 952 |
| DOI / URL | 10.1109/TSMC.1981.4308636; https://doi.org/10.1109/TSMC.1981.4308636 |
| GitHub | No official version could be verified |
| Reading level | Abstract |

- **Evaluation:** the abstract says algorithm performance was measured. User study: Not verified.
- **Contribution:** place vertices in layers, reduce crossings, then adjust positions.
- **Adoption of the layered drawing style:** Graphviz `dot` (https://graphviz.org/docs/layouts/dot/) and dagre (5.887 stars, still updated 12/2026). The dagre wiki cites Gansner et al. and lists TensorBoard and Cytoscape.js as places that use it. These two pages do not mention Sugiyama directly.

### P5.7 Hierarchical Edge Bundles: Visualization of Adjacency Relations in Hierarchical Data

| Field | Value |
|---|---|
| Authors | Danny Holten |
| Year / Venue | 2006, IEEE TVCG 12(5), 741-748 |
| CORE | N/A (journal) |
| Citations | OA 1.211; CR 748 |
| DOI / URL | 10.1109/TVCG.2006.147; https://doi.org/10.1109/TVCG.2006.147 |
| GitHub | No version by the author could be verified; D3 has `curveBundle` |
| Reading level | Full text |

- **Evaluation:** an informal user study, with no number of people. Most found it useful for grasping the overall picture quickly and found it attractive. Performance was from 10 frames per second on a Pentium 4.
- **Further evidence:** Telea et al. 2009 (DOI 10.4230/DagSemProc.09211.4, OA 10, full text) had **5 users**. They worked 3-5 times faster than with node-link, but the authors say clearly that it was not measured rigorously, and that **following one specific path is easier with node-link**.
- **Adoption:** the D3 documentation lists `curveBundle` as proposed by Holten: https://github.com/d3/d3/blob/main/docs/d3-shape/curve.md.

### P5.8 Arc Diagrams: Visualizing Structure in Strings

| Field | Value |
|---|---|
| Authors | Martin Wattenberg |
| Year / Venue | 2002, IEEE InfoVis, 110-116 |
| CORE | A* (InfoVis, CORE2020) |
| Citations | OA 312; CR 125 |
| DOI / URL | 10.1109/INFVIS.2002.1173155; http://hint.fm/papers/arc-diagrams.pdf |
| GitHub | Not verified. |
| Reading level | Full text |

- **Evaluation:** no user study was found in the paper. The paper uses arcs to show repeated segments in a sequence such as music, not a directed graph. Moving this to film relationships is an extrapolation.
- **Adoption:** Not verified.

### P5.9 The Eyes Have It: A Task by Data Type Taxonomy for Information Visualizations

| Field | Value |
|---|---|
| Authors | Ben Shneiderman |
| Year / Venue | 1996, IEEE Symposium on Visual Languages (now VL/HCC) |
| CORE | B (VL/HCC, ICORE2026) |
| Citations | OA 4.357; CR: Not verified. |
| DOI / URL | 10.1109/VL.1996.545307; https://doi.org/10.1109/VL.1996.545307 |
| GitHub | Not applicable |
| Reading level | Full text |

- **Contribution:** "overview first, zoom and filter, then details on demand", plus four more tasks including *relate* (see relationships).
- **Evaluation:** a principle from experience, with no user study. Van Ham & Perer argue that a global overview is not always suitable.

### P5.10 Edge direction and accessibility

| Paper | Venue, year, CORE | Citations | DOI | Evidence (full text) |
|---|---|---|---|---|
| Holten, Isenberg, van Wijk, Fekete: An extended evaluation of the readability of tapered, animated, and textured directed-edge representations in node-link graphs | PacificVis 2011, B | OA 113, CR 68 | 10.1109/PACIFICVIS.2011.5742390 | 25 people. Tapered edges were fast, and 13/25 people liked them most. Animated edges were slightly more accurate than tapered ones. |
| Zhao, Nacenta, Sukhai, Somanath: TADA: Making Node-link Diagrams Accessible to Blind and Low-Vision People | CHI 2024, A* | OA 49, CR 33 | 10.1145/3613904.3642222 | 25 blind or low-vision people. 22/25 answered everything correctly. They need an overview, finding vertices, moving through adjacent vertices and filtering. It runs on audio on a tablet. |
| Zong et al.: Rich Screen Reader Experiences for Accessible Data Visualization | Computer Graphics Forum 2022, N/A | OA 155, CR Not verified. | 10.1111/cgf.14519 | 13 blind or low-vision people. Everyone said tables are the main way to read data. A multi-pane navigation style was harder to use than tables (p < 0,01). |

**Mobile for graphs:** no controlled study was found on small node-link diagrams on phones that fits this problem. *Visual Exploratory Search of Relationship Graphs on Smartphones* (PLoS ONE 2013, 10.1371/journal.pone.0079379) only surveyed the opinions of 10 people, so it is not used as a basis.

**WCAG 2.2 standard** (source: https://github.com/w3c/wcag, folder `guidelines/sc`):
- 1.4.1 (A): color must not be the only signal.
- 1.4.10 (AA): no two-dimensional scrolling at a width of 320 px. Diagrams are exempt, but text lists are not.
- 1.4.11 (AA): graphics needed to understand the content need contrast of at least 3:1.
- 1.4.13 (AA): content shown on hover must be dismissible, hoverable and persistent.
- 2.5.7 (AA): drag actions must have an alternative.
- 2.5.8 (AA): click targets at least 24 × 24 px, with exceptions.

## P5 comparison table

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Ego-network / DOI | van Ham & Perer | TVCG | 2009 | N/A | 280 | Not measured (case study) | No figures | 1 step: O(degree of the vertex) | Yes (interaction style) |
| Highlight neighboring vertices | Ware & Bobrow | Inf. Vis. | 2005 | N/A | 74 | High errors without highlighting; exact figures Not verified. | "Fast" per the abstract | BFS O(V+E) | Easy to build; adoption Not verified. |
| Layered | Sugiyama et al. | IEEE SMC | 1981 | N/A | 1.580 | Not verified. | Not verified. | Reducing crossings needs heuristics | Yes (Graphviz, dagre) |
| Global node-link | Okoe et al.; Ren et al. | GD / Network Science | 2017 / 2019 | A / N/A | 23 / 22 | Better than matrix on connectivity questions | Users 19-23% faster (20-50 vertices) | Depends on layout | Yes, but not suited to this size |
| Adjacency matrix | Ghoniem et al. | InfoVis | 2004 | A* | 427 | Better than node-link on most questions when > 20 vertices, except path finding | Not verified. | O(V²) cells: 90² = 8.100 | Not verified. |
| Edge bundling | Holten | TVCG | 2006 | N/A | 1.211 | Not measured | ≥ 10 fps (2006 machine) | Needs a hierarchy tree | Yes (D3) |
| Arc diagram | Wattenberg | InfoVis | 2002 | A* | 312 | Not measured | Not measured | O(E) once the order is known | Not verified. |
| Overview then details | Shneiderman | IEEE VL | 1996 | B | 4.357 | Not measured | Not applicable | Principle | Principle |

## P5 scoring

| Method | Credibility /20 | Evidence /20 | Adoption /15 | Performance /15 | Compat /15 | Impl /10 | Maint /5 | Total | Grade |
|---|---|---|---|---|---|---|---|---|---|
| Ego-network / DOI | 18 | 11 | 12 | 12 | 15 | 9 | 5 | **82** | A |
| Highlight neighboring vertices | 17 | 14 | 8 | 13 | 15 | 9 | 5 | **81** | A |
| Full layered | 18 | 9 | 15 | 9 | 10 | 4 | 4 | **69** | C |
| Overview then details (principle) | 17 | 4 | 12 | 6 | 15 | 9 | 5 | **68** | C |
| Global node-link | 18 | 18 | 14 | 3 | 5 | 5 | 3 | **66** | C |
| Adjacency matrix | 19 | 17 | 7 | 7 | 4 | 7 | 5 | **66** | C |
| Edge bundling | 18 | 8 | 13 | 6 | 5 | 5 | 4 | **59** | C |
| Arc diagram | 17 | 4 | 6 | 4 | 7 | 8 | 4 | **50** | C |

Global node-link has a high evidence score because it has been studied closely. Those same studies show it does not suit 90 vertices at a density of 5,6, so its effectiveness score is low.

## P5 trade-offs

- **Ego-network:** always compact and answers exactly the question "what to watch before this film". In return, you do not see the whole picture. The timeline in P4 plays the role of the whole picture.
- **Matrix:** no crossings, but 90 × 90 cells do not fit a phone, and our main question is following a chain of films, exactly where the matrix is weak.
- **Edge bundling:** attractive, but merging edges makes it hard to follow each link. We need to give the reason for **each** link.
- **Layered:** take only the idea "arrows all point the same way". With three fixed columns, no algorithm or dagre is needed.

## What to use for this site (P5)

**Choice: a three-column ego-network + a text list + highlighting.** The details below are *(inference)* from P5.2 to P5.5, P5.10 and WCAG.

**Film page, desktop**
- Three HTML columns: **Watch before** → **This film** → **Leads to**. The `links` data of the current film sits in the left column. The right column holds other films whose `to` points back to this film.
- Arrows always run from left to right, that is, from the film to watch first to the film to watch after. This direction is **opposite** to the direction of `to` in the data, so a small test is needed.
- Each film is a real `<a>` card, with name, year, link type in text and the `why` sentence. SVG draws only the connecting lines and is set to `aria-hidden="true"`.
- Each side shows at most 6 films, `must` first and then `nice`. The rest go in a `<details>` "Show 9 more films". The number 6 is an initial choice, not yet tested.

**Encoding**
- `must`: solid, thick line, label "Required". `nice`: dashed, thin line, label "Recommended".
- The five link types (`sequel`, `plot`, `character`, `postcredit`, `multiverse`) are written in text, not split into five colors.
- For `multiverse` only, add the universe code, for example "10005 → 616".

**Watch chain**
- A button "All required films before this one". The machine follows the `must` links itself, then prints a numbered list by release date. It does not make the viewer trace paths on the picture, because P5.3 shows that is error prone.

**Character page**
- A list of films in order, with a role on each line. Variants are grouped by `variantOf`.
- Do not draw a network of 300 characters.

**Multiverse page**
- A table "Who · From · To · In film". This is the main version. The rail in P4 is the picture version of the same data.

**Interaction**
- On the timeline, selecting a film highlights the film right before and right after, and fades the other films. Static highlighting is enough (P5.5).
- Click or keyboard focus must give the same result as hover. The Esc key clears the selection.
- Links can reveal content: `why` and `postcredit` must follow the spoiler cover button. When covered, the hidden text must also not be in the label for screen readers.

**Mobile**
- The three columns stack into three vertical blocks, drop the SVG, and the arrow becomes "↓". No pinch-zoom, no drag.
- Click targets at least 44 px tall (chosen above the WCAG minimum of 24 px).

---

# What could not be verified

1. No user study was found for a timeline with 12 narrow rails combined with a list, or for a three-column ego-network on a phone. Test with 5 real users before treating this as done.
2. Only the abstract was read: Tanahashi & Ma, Ghoniem et al. (plus slides), Okoe journal version, Ware & Bobrow, Sugiyama et al., Brehmer et al. 2018. For Furnas, only the bibliographic information and the main idea could be verified.
3. The number of participants of Ghoniem et al. and Ware & Bobrow is unknown.
4. The Crossref numbers of Timelines Revisited, Story Curves, Di Bartolomeo 2020, Okoe (journal), Shneiderman and Zong et al.
5. The official GitHub of most papers, and the real adoption of Story Curves, StoryFlow, Tanahashi & Ma and arc diagrams.
6. The figures of 6 films per side, a 24 px rail and the 900 px breakpoint are starting values, not taken from papers.

# Questions to test with 5 users

1. "What do I need to watch before *Deadpool & Wolverine*?" Measure right or wrong, and time.
2. "Which film was released later but happens before *Iron Man*?"
3. "Which character comes from another universe to Earth-616, and in which film?"
4. Repeat question 1 on a phone, then with a keyboard and a screen reader.
