# Search, data quality and dependency order for a Marvel lookup website

Survey date: 15/12/2026. Assumed scale: ~90 films, ~300 characters, ~500 directed links, JSON built with Node, running in the browser.

## Quick conclusions

| Problem | Use | Do not use at this scale |
|---|---|---|
| P1 Search | Linear scan + accent folding (handle `đ` separately) + prefix + edit distance; use trigram when there are no results | BM25 as the main scorer, fuzzy trie, dense vector, RRF |
| P2 Data | A constraint-checking script at build time (error/warning/hint), a source for each risky claim, keep contradictions for the reviewer | SHACL/RDF machinery, full nanopublication, truth discovery |
| P3 Graph | Kahn for ordering and cycle detection, DFS when needed, transitive reduction for drawing only | Reachability index, dynamic topological sort, storing the closure |

Common reason: the best-known papers here solve the cost of having millions of records. This project is 3-5 orders of magnitude smaller, so the worthwhile investment is text normalization, aliases and data rules.

## How to read this document

- **Citations**: OA = OpenAlex, CR = Crossref, taken via API on 15/12/2026. The two sources count differently, so always record both.
- **CORE**: looked up at [portal.core.edu.au](https://portal.core.edu.au/conf-ranks/), edition ICORE2026. SIGIR, WWW, SIGMOD, KDD, VLDB, NeurIPS = A*; CIKM, ISWC = A. This is the current rank, not the rank in the year the paper appeared. PVLDB and journals: N/A.
- **Reading level**: "Experiments" = read the experiments section in the PDF. "Abstract" = read only the abstract. "Metadata" = verified only the bibliographic information, with no reliance on the content.
- **Measured locally**: numbers the author measured, not from the paper. Mac arm64, Node v26.6.0. Not yet measured on a phone or in a browser.
- **Scores 0-100** are a subjective assessment for this project only. "Improvement" is scored by the benefit at ~90 films, not the benefit in the paper.
- Numbers across papers come from different datasets and hardware, so do not compare them directly.

---

## P1. Search on a small corpus

### Verified papers

**1. A technique for computer detection and correction of spelling errors**
- Authors: Fred J. Damerau. Year 1964. Venue: Communications of the ACM 7(3), 171-176. CORE: N/A.
- Citations: OA 2152, CR 1015. DOI/URL: [10.1145/363958.363994](https://doi.org/10.1145/363958.363994). GitHub: no official version found (1964 paper). Benchmark: Not verified.
- Reading level: Metadata.
- Contribution (standard knowledge, full text not read): the basis of the Damerau distance, which also counts the error of swapping two adjacent letters.
- Production: [Lucene's `FuzzyQuery`](https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/search/FuzzyQuery.java) states that it uses Damerau-Levenshtein (optimal string alignment, OSA), by default up to the library's maximum edit limit.

**2. The Probabilistic Relevance Framework: BM25 and Beyond**
- Authors: Stephen Robertson, Hugo Zaragoza. Year 2009. Venue: Foundations and Trends in Information Retrieval 4(1-2), 1-174. CORE: N/A.
- Citations: OA 8680, CR 3009. DOI/URL: [10.1561/1500000019](https://doi.org/10.1561/1500000019). GitHub: Not verified. Benchmark: Not verified.
- Reading level: Metadata (the PDF downloaded from the author's page is corrupted).
- Contribution: summarizes the probabilistic framework that leads to BM25.
- Production: Lucene uses [`BM25Similarity` as the default](https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/search/IndexSearcher.java) with k1 = 1,2 and b = 0,75.

**3. Simple BM25 extension to multiple weighted fields**
- Authors: Stephen Robertson, Hugo Zaragoza, Michael Taylor. Year 2004. Venue: CIKM 2004, 42-49. CORE: A.
- Citations: OA 873, CR 438. DOI/URL: [10.1145/1031171.1031181](https://doi.org/10.1145/1031171.1031181). GitHub: Not verified.
- Reading level: Abstract. Benchmark (per the abstract): Reuters Vol1, TREC dotGov. Improvement figures: Not verified.
- Contribution: multiplies each field's weight into the term frequency **before** saturation, instead of adding up the BM25 scores of each field.
- Production: [Lucene's `CombinedFieldQuery`](https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/search/CombinedFieldQuery.java) states that it is based on BM25F.

**4. Efficient interactive fuzzy keyword search**
- Authors: Shengyue Ji, Guoliang Li, Chen Li, Jianhua Feng. Year 2009. Venue: WWW 2009, 371-380. CORE: A*.
- Citations: OA 209, CR 117. DOI: [10.1145/1526709.1526760](https://doi.org/10.1145/1526709.1526760). [PDF](https://dmice.ohsu.edu/bedricks/courses/cs655/pdf/readings/2009_Ji.pdf). GitHub: Not verified.
- Reading level: Experiments. Benchmark: DBLP (~1 million records), MEDLINE (~4 million).
- Contribution: incremental trie traversal on each keystroke, tolerating errors right in the prefix.
- Results: 4 million records, exact queries finish in 20 ms, queries with errors in 55 ms. Six sample queries save 40-60% of keystrokes. A sample of six queries is very small.
- Production: the paper describes DBLP and PubMed prototypes run by the authors. Commercial use: Not verified.

**5. Efficient and Effective Query Auto-Completion**
- Authors: Simon Gog, Giulio Ermanno Pibiri, Rossano Venturini. Year 2020. Venue: SIGIR 2020, 2271-2280. CORE: A*.
- Citations: OA 24, CR 8. DOI: [10.1145/3397271.3401432](https://doi.org/10.1145/3397271.3401432). [arXiv 2005.06213](https://arxiv.org/abs/2005.06213). Official GitHub: [jermp/autocomplete](https://github.com/jermp/autocomplete) (MIT, last push 09/2023).
- Reading level: Experiments. Benchmark: AOL, MSN, EBAY.
- Contribution: searches by every word in the query (conjunctive), not only by the prefix of the whole sentence, so it returns results when the prefix search gives an empty list.
- Results: the eBay system handles about 135,000 queries per second at 50% CPU on an 80-core machine, with an average latency of about 190 µs.
- Production: yes, in eBay's Cassini framework (stated in the paper, which has eBay authors).

**6. Reciprocal rank fusion outperforms condorcet and individual rank learning methods**
- Authors: Gordon V. Cormack, Charles L. A. Clarke, Stefan Buettcher. Year 2009. Venue: SIGIR 2009, 758-759. CORE: A*.
- Citations: OA 2278, CR 841. DOI: [10.1145/1571941.1572114](https://doi.org/10.1145/1571941.1572114). [PDF](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf). GitHub: Not verified.
- Reading level: Experiments (a 2-page paper). Benchmark: TREC 3, 5, 9, Robust 2004, LETOR 3.
- Contribution: merges several rankings by the sum of 1/(60 + rank).
- Results: beats Condorcet, CombMNZ and the best single system by 4-5% MAP on average. It does not win everywhere: on LETOR 3, CombMNZ is slightly ahead (0,6107 versus 0,6051, p ≈ 0,2).
- Production: [Elasticsearch has RRF](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion).

**7. An Analysis of Fusion Functions for Hybrid Retrieval**
- Authors: Sebastian Bruch, Siyu Gai, Amir Ingber. Year 2023. Venue: ACM TOIS 42(1), 1-35. CORE: N/A.
- Citations: OA 243, CR 82. DOI: [10.1145/3596512](https://doi.org/10.1145/3596512). [arXiv 2210.11934](https://arxiv.org/abs/2210.11934). Official GitHub: Not verified.
- Reading level: Experiments. Benchmark: MS MARCO and the sets in BEIR.
- Contribution: a normalized linear combination of scores (TM2C2) is often better than RRF; RRF is sensitive to its parameter, contrary to popular belief.
- NDCG@1000 results: MS MARCO lexical 0,309, RRF 0,425, TM2C2 0,454; NQ 0,382, 0,514, 0,542 respectively.
- Production: Not verified.

**8. BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models**
- Authors: Nandan Thakur, Nils Reimers, Andreas Rücklé, Abhishek Srivastava, Iryna Gurevych. Year 2021. Venue: [NeurIPS 2021 Datasets and Benchmarks](https://datasets-benchmarks-proceedings.neurips.cc/paper/2021/hash/65b9eea6e1cc6bb9f0cd2a47751a186f-Abstract-round2.html). CORE: A* for NeurIPS; the separate rank of this track is not verified.
- Citations: OA 1291; CR has no record. DOI: [10.48550/arXiv.2104.08663](https://doi.org/10.48550/arXiv.2104.08663) (DataCite). Official GitHub: [beir-cellar/beir](https://github.com/beir-cellar/beir).
- Reading level: Experiments. Benchmark: itself, 18 English datasets.
- Results: compared with BM25, the average nDCG@10 of DPR is -47,7%, ANCE -7,4%, TAS-B -2,8%, ColBERT +2,5%, BM25 + cross-encoder +11%. On 1 million documents on CPU: BM25 20 ms, TAS-B 125 ms.
- Meaning: dense vectors are not automatically better outside their training domain. BEIR does not measure Vietnamese, typing errors or film titles.

**9. Character N-Gram Tokenization for European Language Text Retrieval**
- Authors: Paul McNamee, James Mayfield. Year 2004. Venue: Information Retrieval 7(1-2), 73-97. CORE: N/A.
- Citations: OA 423, CR 197. DOI: [10.1023/B:INRT.0000009441.78971.be](https://doi.org/10.1023/B:INRT.0000009441.78971.be). GitHub, benchmark, results, production: Not verified.
- Reading level: Metadata.

### Local measurement on real film titles

107 film ids in `docs/data-brief.md`, with hyphens turned into spaces to make titles. Each title generates 20 queries with one random error (delete, insert, substitute, swap letters, never touching the first letter of a word) in one word of 4 characters or more. The prefix is the first 60% of the title.

| Method | Typed correctly, hit@1 | 60% prefix, hit@1 / hit@5 | One error, hit@1 / no result | Prefix + one error, hit@1 / hit@5 | p95 with errors |
|---|---|---|---|---|---|
| Substring search | 100% | 86,0% / 100% | 4,2% / 95,7% | 9,4% / 9,7% | 0,003 ms |
| BM25 by word | 100% | 49,5% / 86,0% | 71,4% / 13,0% | 21,8% / 42,1% | 0,071 ms |
| Trigram (Dice) | 100% | 73,8% / 100% | 99,4% / 0,2% | 72,7% / 97,9% | 0,039 ms |
| Scan + prefix + OSA | 100% | 86,0% / 100% | 93,8% / 6,1% | 79,8% / 92,4% | 0,130 ms |
| **OSA, trigram when empty** | 100% | 86,0% / 100% | **99,9% / 0%** | **85,1% / 99,8%** | 0,128 ms |

Latency of linear scan + OSA on synthetic multi-field records (film title of 2-4 words, character of 8 words, cast of 8 words), two-word queries, one word with an error. Films with a longer cast will be slower, roughly in proportion to the number of words:

| Number of records | p50 | p95 | p99 |
|---|---|---|---|
| 90 | 0,62 ms | 0,70 ms | 0,72 ms |
| 390 | 2,6 ms | 2,9 ms | 2,9 ms |
| 5.000 | 33 ms | 38 ms | 68 ms |
| 20.000 | 131 ms | 148 ms | 152 ms |

Limits: errors are generated randomly, not real user errors; film titles and people names were not tried together; Vietnamese names were not tried; the rule was chosen and measured on the same set. The 86% ceiling of hit@1 with prefixes comes from titles sharing their beginning (`thor`, `spider-man-...`), not from an algorithm error.

### Comparison

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Scan + normalize + OSA + trigram | Damerau | CACM | 1964 | N/A | 2152 | Measured locally: hit@1 with one error 4,2% → 99,9% | p95 2,9 ms at 390 records (measured locally, OSA part only) | Scan n words, each O(length²) | Yes (OSA in Lucene) |
| BM25F | Robertson et al. | CIKM | 2004 | A | 873 | Not verified | BM25: 20 ms / 1 million documents (BEIR) | Inverted index | Yes (Lucene) |
| n-gram | McNamee, Mayfield | Inf. Retrieval | 2004 | N/A | 423 | From the paper: Not verified | 0,039 ms p95 (measured locally, 107 titles) | Trigram set intersection | Not verified |
| Incremental fuzzy trie | Ji et al. | WWW | 2009 | A* | 209 | Saves 40-60% of keystrokes on 6 queries | ≤55 ms / 4 million records | Trie + active node set | Prototype |
| Compressed autocomplete | Gog et al. | SIGIR | 2020 | A* | 24 | Returns results when the whole-sentence prefix is empty | ~190 µs average at eBay | Compressed dictionary, inverted index, RMQ | Yes (eBay) |
| Hybrid + RRF | Cormack et al.; Bruch et al. | SIGIR; TOIS | 2009; 2023 | A*; N/A | 2278; 243 | +4-5% MAP; NDCG MS MARCO 0,309 → 0,425 | Adds a query embedding step; dense 125-275 ms CPU / 1 million (BEIR) | Model + vectors + fusion | Yes (Elasticsearch) |

| Method | Science /20 | Experiments /20 | Production /15 | Improvement /15 | Compatibility /15 | Ease /10 | Maintenance /5 | Total | Rank |
|---|---|---|---|---|---|---|---|---|---|
| Linear scan + normalize + OSA, trigram when empty | 17 | 14 | 13 | 14 | 15 | 9 | 5 | **87** | A |
| BM25F | 20 | 14 | 15 | 5 | 11 | 8 | 4 | **77** | B |
| n-gram on its own | 16 | 8 | 9 | 12 | 15 | 9 | 5 | **74** | B |
| Incremental fuzzy trie (Ji 2009) | 18 | 17 | 9 | 7 | 8 | 4 | 2 | **65** | C |
| eBay-style compressed autocomplete | 18 | 18 | 14 | 4 | 5 | 3 | 2 | **64** | C |
| Hybrid dense + RRF | 19 | 19 | 14 | 5 | 3 | 3 | 2 | **65** | C |

### Trade-offs and conclusion

**APPLY** linear scan. The details matter more than the algorithm:

1. Normalize both the data and the query: `NFD`, strip `\p{M}`, map `đ → d`, lowercase, punctuation to whitespace. `đ` (U+0111) has no decomposition in [UnicodeData](https://www.unicode.org/Public/UCD/latest/ucd/UnicodeData.txt), so `NFD` alone is not enough. Checked with an assert: "Người Nhện: Đường về" → "nguoi nhen duong ve".
2. Every word in the query must match at least one field. Exact match > prefix > with errors. Film title > character > actor. On ties, the shorter name comes first.
3. Allow 0 errors for words of 1-3 characters, 1 error for 4-7, 2 errors for 8 and above. OSA counts letter swaps (`iorn` → `iron`) and is compared against the prefix of the word.
4. Use trigram only when there is no result, shown under the label "Did you mean".
5. Add an `aliases` field written by hand ("Người Nhện", "Người Sắt", "DP3", "FF4", "vol 2"). No fuzzy algorithm above can connect "Người Sắt" with "Iron Man".

**DO NOT** use BM25 as the main scorer: film titles are 1-6 words, so term frequency and length carry almost no information, and word-based BM25 does not handle prefixes or typing errors. **DO NOT** use a fuzzy trie or a compressed index: they save milliseconds nobody will notice. **DO NOT** use dense + RRF: it requires loading a model or adding a backend, while the queries are mostly proper names.

**Upgrade thresholds** (engineering thresholds set by the author, not from papers):

| Sign | Move to |
|---|---|
| p95 for one keystroke > 16 ms on the target phone; on this Mac roughly 2.000 records (interpolated) | Debounce first, then [MiniSearch](https://github.com/lucaong/minisearch) (prefix, fuzzy, field weights, no dependencies) |
| Searching in summaries, long comments | BM25F / MiniSearch |
| Over 20% of real queries are descriptions ("films with time travel") | Try hybrid, measure with at least 50 labeled queries; keep it only if hit@5 clearly increases |

First measurement: hand-write 50 real queries with answers (no accents, Vietnamese nicknames, misspellings, actor names), put them into the build test, and require hit@5 ≥ 95%.

---

## P2. Knowledge graph data quality

### Verified papers

**1. A study of the quality of Wikidata**
- Authors: Kartik Shenoy, Filip Ilievski, Daniel Garijo, Daniel Schwabe, Pedro Szekely. Year 2022 (online 2021). Venue: Journal of Web Semantics 72, 100679. CORE: N/A.
- Citations: OA 138, CR 65. DOI: [10.1016/j.websem.2021.100679](https://doi.org/10.1016/j.websem.2021.100679). [arXiv 2107.00156](https://arxiv.org/abs/2107.00156). Official GitHub: [usc-isi-i2/wd-quality](https://github.com/usc-isi-i2/wd-quality).
- Reading level: Experiments. Benchmark: all of Wikidata.
- Contribution: measures quality by deleted statements, statements marked deprecated and constraint violations.
- Results: type constraint violations are 0,08% at the mandatory level, 0,76% at the normal level, 20,29% at the suggestion level. This is a correlation. It does not prove that the "mandatory" level causes cleaner data.
- Production: property constraints are running on [Wikidata](https://www.wikidata.org/wiki/Help:Property_constraints_portal). That page says constraints are suggestions and may have exceptions.

**2. Formalizing and validating Wikidata's property constraints using SHACL and SPARQL**
- Authors: Nicolas Ferranti, Jairo Francisco de Souza, Shqiponja Ahmetaj, Axel Polleres. Year 2024. Venue: Semantic Web 15(6), 2333-2380. CORE: N/A.
- Citations: OA 22, CR 7. DOI: [10.3233/SW-243611](https://doi.org/10.3233/SW-243611). [PDF](https://repositum.tuwien.at/bitstream/20.500.12708/224960/1/Ferranti-2024-Semantic%20Web-vor.pdf). Official GitHub: [nicolasferranti/wikidata-constraints-formalization](https://github.com/nicolasferranti/wikidata-constraints-formalization).
- Reading level: Experiments. Benchmark: 5 constraint types × the 5 properties with the most violations, compared with Wikidata's reports.
- Results: SHACL-Core can express 26/32 constraint types; SPARQL can express all 32. Example one-of constraint: 0,31-35,72 seconds per query. Properties over the 60 second limit were dropped from the sample, so these timings are optimistic.
- Production: whether Wikidata uses this tool directly: Not verified.

**3. Extraction of Validating Shapes from Very Large Knowledge Graphs**
- Authors: Kashif Rabbani, Matteo Lissandrini, Katja Hose. Year 2023. Venue: PVLDB 16(5), 1023-1032. CORE: N/A (journal; the VLDB conference: A*).
- Citations: OA 79, CR 35. DOI: [10.14778/3579075.3579078](https://doi.org/10.14778/3579075.3579078). [PDF](https://www.vldb.org/pvldb/vol16/p1023-rabbani.pdf). Official GitHub: [dkw-aau/qse](https://github.com/dkw-aau/qse).
- Reading level: Experiments. Benchmark: DBpedia, LUBM, YAGO-4, Wikidata 2015 and 2021 (1,926 billion triples).
- Contribution: automatically infers SHACL shapes and filters out junk shapes by support and confidence.
- Results: the approximate version processes Wikidata 2021 in 90 minutes on a 32 GB machine, 100% precision, 95% recall against the exact version. This number measures rediscovering shapes. It does not measure the correctness of the data.
- Production: Not verified.

**4. The rationale of PROV**
- Authors: Luc Moreau, Paul Groth, James Cheney, Timothy Lebo, Simon Miles. Year 2015. Venue: Journal of Web Semantics 35, 235-257. CORE: N/A.
- Citations: OA 159, CR 105. DOI: [10.1016/j.websem.2015.04.001](https://doi.org/10.1016/j.websem.2015.04.001). GitHub: Not verified. Benchmark: not stated in the abstract.
- Reading level: Abstract. Contribution: explains the requirements and design choices of the W3C PROV family of documents (resources, activities, agents, events). Production: Not verified.

**5. Publishing without Publishers: a Decentralized Approach to Dissemination, Retrieval, and Archiving of Data**
- Authors: Tobias Kuhn, Christine Chichester, Michael Krauthammer, Michel Dumontier. Year 2015. Venue: ISWC 2015 (LNCS), 656-672. CORE: A.
- Citations: OA 36, CR 10. DOI: [10.1007/978-3-319-25007-6_38](https://doi.org/10.1007/978-3-319-25007-6_38). [arXiv 1411.2749](https://arxiv.org/abs/1411.2749). Official GitHub: [tkuhn/nanopub-server](https://github.com/tkuhn/nanopub-server), [nanopub-java](https://github.com/Nanopublication/nanopub-java).
- Reading level: Experiments (arXiv version). Benchmark: 5,3 million nanopublications, 194 million triples, 3 servers.
- Contribution: each claim is an immutable package with its provenance, replicated across several servers.
- Results: about 400,000 nanopubs per hour; average response 0,12 seconds versus 13 seconds for a SPARQL endpoint. The authors admit this comparison is unfair.
- Production: a public network of 5 servers at the time of writing the paper. Status in 2026: Not verified.
- Related paper, metadata verified only: *The anatomy of a nanopublication* (Groth, Gibson, Velterop, 2010, [10.3233/ISU-2010-0613](https://doi.org/10.3233/ISU-2010-0613), OA 465, CR 179).

**6. Assessing the Quality of Sources in Wikidata Across Languages: A Hybrid Approach**
- Authors: Gabriel Amaral, Alessandro Piscopo, Lucie-Aimée Kaffee, Odinaldo Rodrigues, Elena Simperl. Year 2021. Venue: ACM JDIQ 13(4), 1-35. CORE: N/A.
- Citations: OA 26, CR 17. DOI: [10.1145/3484828](https://doi.org/10.1145/3484828). [arXiv 2109.09405](https://arxiv.org/abs/2109.09405). Official GitHub: [gabrielmaia7/wikidata-reference-analysis](https://github.com/gabrielmaia7/wikidata-reference-analysis).
- Reading level: Experiments. Benchmark: 2.310 references, 6 languages, labeled by crowdsourcing.
- Contribution: separates "is the source relevant" from "is the source authoritative".
- Results: the best model reaches macro-F1 0,791 (relevance) and 0,982 (authority). This means a good URL does not necessarily prove the claim is right; this part needs a human reader.
- Production: Not verified.

**7. Truth Discovery with Multiple Conflicting Information Providers on the Web**
- Authors: Xiaoxin Yin, Jiawei Han, Philip S. Yu. Year 2008. Venue: IEEE TKDE 20(6), 796-808. CORE: N/A.
- Citations: OA 662, CR 430. DOI: [10.1109/TKDE.2007.190745](https://doi.org/10.1109/TKDE.2007.190745). [PDF](http://hanj.cs.illinois.edu/pdf/tkde08_xyin.pdf). GitHub: Not verified.
- Reading level: Experiments. Benchmark: 1.265 books from 894 bookstores; running time of 603 films from 1.727 websites.
- Contribution: TruthFinder, iterating between source trust and claim trust.
- Results: about 95% on 100 hand-checked books, higher than voting (the voting figure appears only in a figure, not recorded here). Cost 8,73 + 4,43 seconds versus 1,22 seconds.
- Production: Not verified.

**8. Truth finding on the deep web: is the problem solved?**
- Authors: Xian Li, Xin Luna Dong, Kenneth Lyons, Weiyi Meng, Divesh Srivastava. Year 2012. Venue: PVLDB 6(2), 97-108. CORE: N/A.
- Citations: OA 355, CR 184. DOI: [10.14778/2535568.2448943](https://doi.org/10.14778/2535568.2448943). [arXiv 1503.00303](https://arxiv.org/abs/1503.00303). GitHub: Not verified.
- Reading level: Experiments. Benchmark: Stock and Flight.
- Results, precision when source trust is not given in advance:

| | Voting | TruthFinder | PopAccu | AccuCopy |
|---|---|---|---|---|
| Stock | 0,908 | 0,911 | 0,892 | 0,892 |
| Flight | 0,864 | 0,793 | 0,925 | 0,943 |

- No method wins consistently. Most fail when many sources copy each other, and many complex algorithms sometimes lose to voting. This is the strongest evidence for not using truth discovery here.
- Production: Not verified.

**9. From data fusion to knowledge fusion**
- Authors: Xin Luna Dong, Evgeniy Gabrilovich, Geremy Heitz, Wilko Horn, Kevin Murphy, Shaohua Sun, Wei Zhang. Year 2014. Venue: PVLDB 7(10), 881-892. CORE: N/A.
- Citations: OA 285, CR 159. DOI: [10.14778/2732951.2732962](https://doi.org/10.14778/2732951.2732962). [arXiv 1503.00302](https://arxiv.org/abs/1503.00302). GitHub: Not verified.
- Reading level: Experiments. Benchmark: 1,6 billion triples, 12 extractors, over 1 billion web pages.
- Results: weighted calibration deviation (lower is better): VOTE 0,061, ACCU 0,042, POPACCU 0,037. AUC-PR: 0,489, 0,524, 0,499. Setting the initial source trust from the whole gold standard raises AUC-PR from 0,499 to 0,589. Knowing in advance which sources are trustworthy helps more than changing the algorithm.
- Production: research on Google data; deployment in a product: Not verified.

**10. Knowledge Vault: a web-scale approach to probabilistic knowledge fusion**
- Authors: Xin Luna Dong and 8 co-authors (Evgeniy Gabrilovich, Geremy Heitz, Wilko Horn, Ni Lao, Kevin Murphy, Thomas Strohmann, Shaohua Sun, Wei Zhang). Year 2014. Venue: KDD 2014, 601-610. CORE: A*.
- Citations: OA 2109, CR 1086. DOI: [10.1145/2623330.2623623](https://doi.org/10.1145/2623330.2623623). [PDF](https://www.cs.ubc.ca/~murphyk/Papers/kv-kdd14.pdf). GitHub: Not verified.
- Reading level: Experiments. Benchmark: Freebase as the standard.
- Results: merging four groups of extractors (text, DOM, tables, annotations) into 1,6 billion triples, AUC 0,927, slightly lower than the DOM extractor alone (0,928), but with about 7% more high-confidence triples.
- Production: Not verified.

### Comparison

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Graded constraints | Shenoy et al. | J. Web Semantics | 2022 | N/A | 138 | Violations 0,08% (mandatory) versus 20,29% (suggestion); correlation | Node version: not measured | O(number of records + number of links) | Yes (Wikidata) |
| Full SHACL | Ferranti et al.; Rabbani et al. | Semantic Web; PVLDB | 2024; 2023 | N/A | 22; 79 | Expresses 26/32 constraint types | 0,31-35,72 s per SPARQL query (one-of) | Must convert to RDF | Research tool |
| Reduced PROV | Moreau et al. | J. Web Semantics | 2015 | N/A | 159 | No figure | Not applicable | A few JSON fields | Not verified |
| Nanopublication | Kuhn et al. | ISWC | 2015 | A | 36 | No figure on correctness | 0,12 s average | RDF + immutable URI + servers | Academic network |
| Source priority + reviewer | Derived from Li et al.; Amaral et al. | PVLDB; JDIQ | 2012; 2021 | N/A | 355; 26 | Stock: from 0,892 to 0,958 for AccuCopy when source trust is known in advance | Reviewer time | Source ranking table | A process, not software |
| Truth discovery | Yin et al.; Li et al. | TKDE; PVLDB | 2008; 2012 | N/A | 662; 355 | Flight: -7,1 to +7,9 points versus voting (TruthFinder, AccuCopy) | From under 10 seconds to 855 seconds | Iterative, needs many sources per claim | Not verified |

| Method | Science /20 | Experiments /20 | Production /15 | Improvement /15 | Compatibility /15 | Ease /10 | Maintenance /5 | Total | Rank |
|---|---|---|---|---|---|---|---|---|---|
| Graded constraints, checked at build time | 18 | 16 | 15 | 12 | 15 | 9 | 5 | **90** | S |
| Source per claim (reduced PROV) | 18 | 11 | 11 | 11 | 14 | 8 | 4 | **77** | B |
| Source priority + keep contradictions + reviewer | 16 | 14 | 12 | 11 | 15 | 9 | 5 | **82** | A |
| Full SHACL/ShEx machinery | 19 | 18 | 11 | 8 | 5 | 4 | 3 | **68** | C |
| Full nanopublication | 18 | 16 | 9 | 5 | 4 | 3 | 2 | **57** | C |
| Truth discovery / knowledge fusion | 20 | 19 | 9 | 4 | 3 | 4 | 2 | **61** | C |

### Trade-offs and conclusion

**APPLY** the constraint idea with a Node script in the build step. Wikidata needs exceptions, so split into three levels:

| Level | Rules for this data |
|---|---|
| Error, stop the build | Missing required field; duplicate id; `links.to`, `cast.c`, `universe`, `variantOf`, `events.titles` point to a nonexistent id; value outside the enum; wrong date; self-pointing link; duplicate link `(from, to, type)`; graph has a cycle (print the cycle path too); URL is not http(s); film has no source |
| Warning, for the viewer | A link points to a film released **after** the current film; `released` but the date is in the future; `released` but no `ending`; unreleased film but has `ending`; only fandom as the source; two parts of the data say different things about the same id |
| Hint | A film has no link; a character appears in no film; `why` is too short; a `must` link has no source of its own |

Story order (`order`) is not used as an error: a valid prequel film may still need a film that came out earlier. A correct structure also does not mean the facts are true: the script does not know whether a "must" link makes sense.

**APPLY in reduced form** provenance. `sources` is currently at the film level, so we do not know which URL proves which statement. Do not record a source for every field; do it only for things that are easy to get wrong: `must` links, `ending`, universe numbers, dates of upcoming films. Enough to use are `source`, `checkedAt`, `by` (human or AI). The URL must be opened and read, because a link does not necessarily say what it is claimed to say.

**APPLY** a contradiction rule: official sources (the film, marvel.com, Disney+) > interviews with writers/directors > Wikipedia > fandom for cross-checking. Do not choose by majority. If two official sources differ, keep both in `note` and show it as "disputed". An AI writing from the same source counts as only one source.

**DO NOT** use truth discovery: each claim has only a few sources, which often copy each other, not enough to estimate trust. **DO NOT** use RDF/SHACL or full nanopublication: they require changing the data model just to check a few rules that a few dozen lines of JS can do.

**Upgrade thresholds** (self-set):

| Sign | Move to |
|---|---|
| Over 3 groups editing files or over 30 structural rules | JSON Schema for the structure part, keep the script for graph rules |
| Publishing or importing RDF/Wikidata data | SHACL and PROV-O |
| Over 10.000 claims, each from 5 independent sources, with at least 200 gold samples | Try truth discovery, always compared with voting and source priority |

First measurement: take 50 random links, and have two people grade independently "right direction / right level / source can prove it". That is a real measure of correctness, which validation does not give.

---

## P3. Order and dependencies on a DAG

### Verified papers

**1. Topological sorting of large networks**
- Authors: A. B. Kahn. Year 1962. Venue: Communications of the ACM 5(11), 558-562. CORE: N/A.
- Citations: OA 1151, CR 678. DOI/URL: [10.1145/368996.369025](https://doi.org/10.1145/368996.369025). GitHub: no official version found (1962 paper). Benchmark: Not verified.
- Reading level: Metadata. The algorithm of the same name is standard knowledge: repeatedly take nodes that have no dependencies left; any leftover nodes show there is a cycle.
- Production: DAG ordering is used in build tools, for example [Gradle](https://docs.gradle.org/current/userguide/build_lifecycle.html). Whether Gradle uses exactly Kahn's algorithm: Not verified.

**2. Depth-First Search and Linear Graph Algorithms**
- Authors: Robert Tarjan. Year 1972. Venue: SIAM Journal on Computing 1(2), 146-160. CORE: N/A.
- Citations: OA 7963, CR 4802. DOI/URL: [10.1137/0201010](https://doi.org/10.1137/0201010). GitHub, benchmark: Not verified.
- Reading level: Metadata. Contribution: the basis for finding strongly connected components, that is, finding the clusters that form cycles.
- Production: Not verified.

**3. The Transitive Reduction of a Directed Graph**
- Authors: A. V. Aho, M. R. Garey, J. D. Ullman. Year 1972. Venue: SIAM Journal on Computing 1(2), 131-137. CORE: N/A.
- Citations: OA 864, CR 517. DOI/URL: [10.1137/0201008](https://doi.org/10.1137/0201008). GitHub: no official version found. Benchmark: not stated in the abstract.
- Reading level: Abstract. Contribution: defines the graph with the fewest edges that keeps the same "reachable" relation; proves the cost is equivalent to computing the transitive closure.
- Production: this operation exists in [Graphviz's `tred`](https://graphviz.org/docs/cli/tred/) and [JGraphT](https://github.com/jgrapht/jgrapht/blob/master/jgrapht-core/src/main/java/org/jgrapht/alg/TransitiveReduction.java) (the JGraphT version states it follows the algorithm of Hsu 1975).

**4. Transitive reduction of citation networks**
- Authors: J. R. Clough, J. Gollings, T. V. Loach, T. S. Evans. Year 2015 (online 2014). Venue: Journal of Complex Networks 3(2), 189-203. CORE: N/A.
- Citations: OA 92, CR 59. DOI: [10.1093/comnet/cnu039](https://doi.org/10.1093/comnet/cnu039). [arXiv 1310.8224](https://arxiv.org/abs/1310.8224). GitHub: Not verified (the paper states the data is on figshare).
- Reading level: Experiments. Benchmark: arXiv hep-th, US patents, US Supreme Court case law.
- Results: removes about 80% of edges in arXiv, 73% in case law, 15% in patents. A network of nearly 4 million nodes and 14 million edges took a few hours on a desktop machine.
- Limit: the paper does not measure whether readers understand the drawing faster.
- Production: Not verified.

**5. GRAIL: Scalable Reachability Index for Large Graphs**
- Authors: Hilmi Yıldırım, Vineet Chaoji, Mohammed J. Zaki. Year 2010. Venue: PVLDB 3(1-2), 276-284. CORE: N/A (VLDB conference: A*).
- Citations: OA 175, CR 91. DOI: [10.14778/1920841.1920879](https://doi.org/10.14778/1920841.1920879). [PDF](https://www.vldb.org/pvldb/vol3/R24.pdf). Official GitHub: [zakimjz/grail](https://github.com/zakimjz/grail) (last push 05/2015).
- Reading level: Experiments. Benchmark: real and synthetic graphs, 100.000 queries per run.
- Contribution: assigns random interval labels to quickly rule out pairs that cannot reach each other.
- Results: agrocyc graph (12.684 nodes, 13.657 edges): 100.000 queries took 44 ms with plain DFS and 57 ms with GRAIL. The authors themselves conclude that for small graphs, DFS is usually enough. GRAIL clearly pays off only on large graphs or when many queries have a path.
- Production: Not verified.

**6. Indexing Techniques for Graph Reachability Queries**
- Authors: Chao Zhang, Angela Bonifati, M. Tamer Özsu. Year 2025. Venue: ACM Computing Surveys 58(6), 1-35. CORE: N/A.
- Citations: OA 10, CR 2. DOI: [10.1145/3776737](https://doi.org/10.1145/3776737). [arXiv 2311.03542](https://arxiv.org/abs/2311.03542). GitHub: Not verified. Benchmark: none (a survey; the background part was read, not all of it).
- Contribution: classifies reachability indexes. States that DFS/BFS need no preparation, while a full closure answers very fast but is not feasible on large graphs.
- Production: Not verified.

**7. A dynamic topological sort algorithm for directed acyclic graphs**
- Authors: David J. Pearce, Paul H. J. Kelly. Year 2007. Venue: ACM Journal of Experimental Algorithmics 11, article 1.7. CORE: N/A.
- Citations: OA 117, CR 44. DOI: [10.1145/1187436.1210590](https://doi.org/10.1145/1187436.1210590). [PDF](https://www.doc.ic.ac.uk/~phjk/Publications/DynamicTopoSortAlg-JEA-07.pdf). Official GitHub: [DavePearce/DynamicTopologicalSort](https://github.com/DavePearce/DynamicTopologicalSort).
- Reading level: Experiments. Benchmark: random DAGs, 100 graphs per measurement point.
- Contribution: when an edge is added, it reorders only the affected region. Best on sparse graphs, slower by a constant factor on dense graphs.
- Production: yes. [Abseil](https://github.com/abseil/abseil-cpp/blob/master/absl/synchronization/internal/graphcycles.cc) cites the paper in its source code. [The author's page](https://whileydave.com/publications/pk07_jea/) also mentions TensorFlow and JGraphT; these two were not checked in the code.

### Local measurement

Random DAG, plain JavaScript:

| Nodes / edges | Topological sort | DFS to find every film needed before one film | Closure + reduction of the whole graph |
|---|---|---|---|
| 90 / 500 | 0,008 ms | 0,007 ms | 0,50 ms |
| 1.000 / 5.500 | 0,10 ms | 0,07 ms | 44 ms |
| 10.000 / 55.000 | 1,1 ms | 0,57 ms | Not measured |

A bitset closure for 90 nodes takes only 1.080 bytes, but recomputing it is cheaper than storing it and keeping it in sync. In a random 90/500 DAG, the reduction leaves 162 edges; this is **not** a forecast for the Marvel data.

### Comparison

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Topological sort | Kahn | CACM | 1962 | N/A | 1151 | Exact; catches cycles | 0,008 ms (measured locally) | O(V+E) | Yes (general technique) |
| On-demand DFS | Baseline in GRAIL; Tarjan | PVLDB; SICOMP | 2010; 1972 | N/A | 175; 7963 | Exact | 0,007 ms (measured locally); 44 ms / 100.000 queries (GRAIL, agrocyc) | O(V+E) per query | Yes (general technique) |
| Precomputed closure | Zhang et al. | CSUR | 2025 | N/A | 10 | Exact, no better than DFS | O(1) lookup | O(VE) to build, O(V²) memory | Simple but not needed |
| Transitive reduction | Aho et al.; Clough et al. | SICOMP; J. Complex Networks | 1972; 2015 | N/A | 864; 92 | Removes 15-80% of edges depending on the network | 0,50 ms (measured locally) | Equivalent to closure | Yes (Graphviz) |
| Pearce-Kelly | Pearce, Kelly | ACM JEA | 2007 | N/A | 117 | Exact, faster only on updates | Not needed here | Depends on the affected region | Yes (Abseil) |
| GRAIL | Yıldırım et al. | PVLDB | 2010 | N/A | 175 | Exact, no better than DFS | 57 ms / 100.000 queries (agrocyc) | O(d(V+E)) to build | Research code |

| Method | Science /20 | Experiments /20 | Production /15 | Improvement /15 | Compatibility /15 | Ease /10 | Maintenance /5 | Total | Rank |
|---|---|---|---|---|---|---|---|---|---|
| Topological sort (Kahn) + cycle report | 20 | 11 | 15 | 14 | 15 | 10 | 5 | **90** | S |
| On-demand DFS | 19 | 18 | 11 | 13 | 15 | 10 | 5 | **91** | S |
| Transitive reduction at build time, for display only | 19 | 15 | 14 | 12 | 13 | 8 | 5 | **86** | A |
| Precomputed transitive closure | 18 | 12 | 9 | 8 | 13 | 9 | 4 | **73** | B |
| Pearce-Kelly (dynamic ordering) | 18 | 17 | 14 | 2 | 7 | 6 | 3 | **67** | C |
| GRAIL / reachability index | 18 | 19 | 5 | 2 | 3 | 4 | 2 | **53** | C |

### Trade-offs and conclusion

**APPLY** Kahn at build time:

- A link is written `current film → film needed first`, so the viewing order must reverse the edges.
- When several films are ready at once, choose by release date then id. A topological sort has many correct answers; without fixing this rule, the list changes after every build.
- Leftover unprocessed nodes mean there is a cycle: stop the build and print the cycle path, for example `A → B → C → A`. Do not remove edges automatically to break the cycle.

**APPLY** DFS for the two questions "what must I watch first" and "where does this film lead". Run it separately for `must` and for `must` + `nice`. If merged, the "must watch" list will be mixed with films that are only optional.

**APPLY conditionally** transitive reduction, for drawing only:

- Do not delete edges in the JSON. The edge A → C still carries its own `why`, `type`, `strength` even though A → B → C exists.
- Hide an edge only if the alternative path is all `must`, or if the edge itself is `nice`. Hiding a `must` edge because a path through `nice` exists is wrong in meaning.
- Draw the reduced version by default, with a "Show all links" button, and the detail page always lists everything.
- Reduction lowers the number of lines but does not prove it is easier to understand. It needs to be measured with users.

**DO NOT** use GRAIL or any other index: even at 12.684 nodes, DFS was already faster than GRAIL on agrocyc. **DO NOT** use Pearce-Kelly: the data is static, and reordering from scratch takes under 0,01 ms. **DO NOT** store the closure in the JSON.

**Upgrade thresholds** (self-set):

| Sign | Move to |
|---|---|
| An operation needs reachability for every pair and exceeds 16 ms | A bitset closure computed when the page opens |
| Over 100.000 nodes and DFS p95 > 50 ms | Try GRAIL or a newer index, compared against DFS |
| Live editing, thousands of edges per second, need instant cycle detection | Pearce-Kelly |

First measurement: count the edges before/after reduction on the real data, then have 5 people answer "which film do I need to watch before X?" on both drawings, recording time and the number of wrong answers.

---

## Order of work

1. Data-checking script + cycle detection + ordering. Cheapest and blocks the worst errors.
2. Linear scan search, `aliases`, 50-query test.
3. DFS for the "must watch first" list.
4. Separate sources for `must` links, `ending`, universe numbers.
5. Transitive reduction, only when the drawing is really tangled.

## Not verified

- Full text: BM25 and Beyond, BM25F, Damerau, McNamee-Mayfield, Kahn, Tarjan, Aho-Garey-Ullman, PROV. These entries state their reading level clearly and no numbers from them are used.
- The W3C pages for SHACL and PROV returned a 403 error, so the status or date of the standards could not be checked at the source.
- Semantic Scholar returned a 429 error and DBLP blocks automated access; citations were taken only from OpenAlex and Crossref.
- Production deployments of fuzzy trie, TruthFinder, Knowledge Vault, GRAIL and QSE.
- Latency on a real phone, and search quality with real Vietnamese queries.
- No paper here measures exactly the project's problem: English film titles, Vietnamese users, under 1.000 records.
