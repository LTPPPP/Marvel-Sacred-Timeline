# P6 + P7: Delivery performance, reliability, scaling

Research date: **15/12/2026**. Scope: `npm run build` outputs one self-contained `out/index.html` file. There is no backend, DB, queue or AI.

## Short conclusions

1. **Apply:** self-contained static HTML, compressed with Brotli or gzip, HTTP cache with ETag, on static hosting with a CDN. This is enough.
2. **Do not apply:** Polaris, Vroom, Muzeel, `immutable`, Maglev, TinyLFU, hedged requests. They solve problems this site does not have.
3. **Not needed:** circuit breaker, queue, retry, rate limit at the application layer. There is no dependent call to protect.
4. **Later:** RUM, `stale-while-revalidate`, splitting pages by URL. The condition to turn each one on is written in its entry.

## How this was checked

- **Full-text PDFs opened, with selective reading of the method and result sections** (not every page was read; every figure quoted comes from the body or the abstract of the PDF)**:** Polaris, WProf, Vroom, Muzeel (arXiv version), Facebook photo caching, The Tail at Scale, Maglev, TinyLFU (arXiv version), Lacuna. Akamai was read the same way; no controlled experiment was found. No result was reproduced here.
- **Abstract only:** *Brotli: A General-Purpose Data Compressor* (the full text was not opened).
- **Citations:** OA = OpenAlex, S2 = Semantic Scholar, CR = Crossref, all fetched through their APIs on 15/12/2026. The sources count differently, so do not add them up.
- **CORE:** looked up at [portal.core.edu.au](https://portal.core.edu.au/conf-ranks/), edition ICORE2026. CORE stopped ranking journals in 02/2022, so journals and RFCs are marked N/A.
- **Easy to get wrong:** the portal lists **NSDI as "National: USA"**, not A*, in both ICORE2026 and CORE2023. NSDI is still a strong conference, but this document records the portal's label as it is.
- **Official GitHub:** "Not verified." means no source code link was found when scanning the paper. It does not claim the source code does not exist.

## Measurements on the project's data

At the time of measuring, only `data/infinity.json` existed (23 films, 116 characters), and the site was not complete. Node 26.6, Apple M4 Pro.

| Variant (minified JSON, 113,534 B) | Size | Versus gzip 6 | Compression time (median of 15 runs) |
|---|---|---|---|
| gzip 6 | 31,170 B | baseline | 1.94 ms |
| gzip 9 | 31,037 B | -0.4% | 2.48 ms |
| Brotli 5 | 29,662 B | -4.8% | 1.27 ms |
| Brotli 11 | 26,627 B | **-14.6%** | 78.85 ms |

- `JSON.parse` of all the data above: P50 0.127 / P95 0.184 / P99 0.230 ms. It will be slower on a phone; this was not measured.
- **Estimate** for 90 films and 300 characters (scaling films and characters linearly and separately): about 450 KB raw, **about 95 KB Brotli 11**, not counting JS/CSS. It must be measured again when the data is complete.
- Compressing each film on its own: median about 1.5 KB.

Load of 20,000 requests, 50 connections, loopback, client and server in the same Node process (the 2nd of 2 runs, the results were close):

| Served as | Body | req/s | P50 | P95 | P99 |
|---|---|---|---|---|---|
| Uncompressed | 113,588 B | 18,865 | 2.37 ms | 3.77 ms | 4.48 ms |
| gzip 6 precompressed | 31,221 B | 32,923 | 1.42 ms | 2.30 ms | 2.82 ms |
| Brotli 11 precompressed | 26,659 B | 34,022 | 1.38 ms | 2.19 ms | 2.57 ms |
| **Brotli 5 recompressed on every request** | 29,692 B | **833** | 59.48 ms | 64.44 ms | 67.77 ms |
| 304 (ETag match) | 0 B | 44,524 | 1.10 ms | 1.34 ms | 1.54 ms |

Precompression gives about 41 times the throughput of recompressing on every request (synchronous compression blocks the event loop, so this is a bad case). These numbers are only for comparing variants: loopback has no network, TLS or CDN, so they **must not be used to promise production capacity**.

---

# P6. Delivery performance and page load

## Source profiles

### 6.1 WProf
| Field | Value |
|---|---|
| Title | Demystifying Page Load Performance with WProf |
| Authors | Xiao Sophia Wang, Aruna Balasubramanian, Arvind Krishnamurthy, David Wetherall |
| Venue, Year | USENIX NSDI, 2013 |
| CORE | National: USA |
| Citations | OA 222, S2 221 |
| DOI / URL | No DOI found / [USENIX](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/wang_xiao) |
| GitHub | Not verified. |
| Benchmark | 350 web pages, instrumented WebKit, critical path analysis |
| Result | Computation takes 35% of the critical path; synchronous JS blocks HTML parsing. Caching cuts page load time by more than 40% on 50% of pages; it cuts object loads by 65% but only 20% of the loads on the critical path |
| Contribution | Shows what really blocks page load, instead of just counting bytes |
| Production | Not verified. This is a research tool |
| Limits | Browsers of 2013; the 35% ratio should not be applied directly to today |

### 6.2 Polaris
| Field | Value |
|---|---|
| Title | Polaris: Faster Page Loads Using Fine-grained Dependency Tracking |
| Authors | Ravi Netravali, Ameesh Goyal, James Mickens, Hari Balakrishnan |
| Venue, Year | USENIX NSDI, 2016 |
| CORE | National: USA |
| Citations | S2 144; OpenAlex did not return the right record |
| DOI / URL | No DOI found / [USENIX](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/netravali) |
| GitHub | Not verified. |
| Benchmark | 200 pages from the Alexa Top 500, replayed with Mahimahi, Firefox 40, RTT 25-500 ms, 1-25 Mbit/s |
| Result | Page load time down 34% (median) and 59% (P95) versus a normal load. Pages with a flat dependency graph such as apple.com were **1-2% slower** |
| Contribution | Schedules resource loading by fine-grained dependencies in JS and the DOM |
| Production | Not verified. |
| Limits | The scheduler adds 36.5 KB at the median; pages that use `eval()`/`with` were left out of the measured set |

### 6.3 Vroom
| Field | Value |
|---|---|
| Title | Vroom: Accelerating the Mobile Web with Server-Aided Dependency Resolution |
| Authors | Vaspol Ruamviboonsuk, Ravi Netravali, Muhammed Uluyol, Harsha V. Madhyastha |
| Venue, Year | ACM SIGCOMM, 2017 |
| CORE | A* |
| Citations | OA 67, S2 62, CR 44 |
| DOI / URL | [10.1145/3098822.3098851](https://doi.org/10.1145/3098822.3098851) / [author PDF](https://www.cs.princeton.edu/~ravian/publications/vroom.pdf) |
| GitHub | Not verified. |
| Benchmark | 50 News pages + 50 Sports pages, Nexus 6, LTE, Mahimahi replay |
| Result | Median 10.5 s down to 5.1 s; against an HTTP/2 baseline it is 7.3 s down to 5.1 s |
| Contribution | The server hints at and pushes dependent resources; the client still loads directly from each domain |
| Production | Not verified. HTTP/2 Push, part of the design, [has been turned off by Chrome since version 106](https://developer.chrome.com/blog/removing-push) |

### 6.4 Muzeel (JavaScript cost on mobile)
| Field | Value |
|---|---|
| Title | Muzeel: assessing the impact of JavaScript dead code elimination on mobile web performance |
| Authors | Jesutofunmi Kupoluyi, Moumena Chaqfeh, Matteo Varvello, Russell Coke, Waleed Hashmi, Lakshmi Subramanian, Yasir Zaki |
| Venue, Year | ACM IMC, 2022 |
| CORE | A |
| Citations | OA 32, S2 27, CR 24 |
| DOI / URL | [10.1145/3517745.3561427](https://doi.org/10.1145/3517745.3561427) / [arXiv version 2021, different title](https://arxiv.org/abs/2106.08948) |
| GitHub | [comnetsAD/Muzeel](https://github.com/comnetsAD/Muzeel) exists; its status as the official repo is not verified from the paper |
| Benchmark | 40,000 pages (potential), 200 pages (performance), real Android phones, 3G/LTE/LTE+ |
| Result | 70% of JS functions on the median page are unused; loading is about 30% faster on weak devices and 25% on strong devices over 3G. **Numbers are taken from the arXiv version and not checked against the IMC version** |
| Production | Not verified. |

**Counter-evidence:** Malavolta et al., *JavaScript Dead Code Identification, Elimination, and Empirical Assessment*, IEEE TSE 2023 (CORE N/A; OA 38, S2 20, CR 22; [10.1109/TSE.2023.3267848](https://doi.org/10.1109/TSE.2023.3267848)), measured 30 web apps: page load dropped with statistical significance but the **effect size was small**, and First Contentful Paint **did not clearly improve**. Cutting JS is right, but do not promise 30%.

### 6.5 Brotli
| Field | Paper | Standard |
|---|---|---|
| Title | Brotli: A General-Purpose Data Compressor | RFC 7932: Brotli Compressed Data Format |
| Authors | Jyrki Alakuijala, Andrea Farruggia, Paolo Ferragina, Eugene Kliuchnikov, Robert Obryk, Zoltan Szabadka, Lode Vandevenne | J. Alakuijala, Z. Szabadka |
| Venue, Year | ACM TOIS 37(1), 12/2018 | IETF, 07/2016 |
| CORE | N/A | N/A |
| Citations | OA 169, CR 101, S2 92 | OA 103, CR 60 |
| DOI | [10.1145/3231935](https://doi.org/10.1145/3231935) | [10.17487/RFC7932](https://www.rfc-editor.org/rfc/rfc7932) |
| Benchmark | Not verified. Benchmark numbers not checked; only the [abstract](https://research.google/pubs/brotli-a-general-purpose-data-compressor/) was read | The RFC has no performance benchmark |
| Contribution | Describes and analyzes the format and the encoder | Defines the format |

Official GitHub: [google/brotli](https://github.com/google/brotli). Production: [Web Almanac 2025, CDN chapter](https://almanac.httparchive.org/en/2025/cdn) records that origins use Brotli for 39% and gzip for 61% of compressed requests. The Almanac states that Brotli compresses 20-26% better than gzip; **this project's data measured only 14.6%**.

### 6.6 HTTP Caching and immutable
| Field | RFC 9111 | RFC 8246 |
|---|---|---|
| Title | HTTP Caching | HTTP Immutable Responses |
| Authors | R. Fielding, M. Nottingham, J. Reschke | P. McManus |
| Year | 06/2022 | 09/2017 |
| Venue, CORE | IETF, N/A | IETF, N/A |
| Citations | OA 30, CR 8 | OA 1, CR 0 |
| DOI | [10.17487/RFC9111](https://www.rfc-editor.org/rfc/rfc9111) | [10.17487/RFC8246](https://www.rfc-editor.org/rfc/rfc8246) |
| Benchmark | None; empirical evidence comes from WProf and SOSP'13 | None |
| Contribution | Freshness, validation with ETag, request collapsing | Removes revalidation on reload while the response is still fresh |
| Production | Browsers and CDNs, for example [Cloudflare](https://developers.cloudflare.com/cache/concepts/cache-control/) | Firefox 49+, Safari 11+; [MDN BCD](https://github.com/mdn/browser-compat-data/blob/main/http/headers/Cache-Control.json) records that **Chrome does not support it** |

GitHub: not applicable to RFCs.

### 6.7 Technical sources: Core Web Vitals, static and SPA
- [web.dev](https://web.dev/articles/vitals): LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1, measured at **P75**, with mobile and desktop separate.
- [web.dev, Rendering on the Web](https://web.dev/articles/rendering-on-the-web): static rendering gives fast FCP, stable TTFB, and low TBT/INP **if client-side JS is limited**. The drawback is that one file must be generated for each URL.
- These are Google technical documents, not peer-reviewed papers. No high-ranked paper was found that directly compares static and SPA at this scale; the papers that were found are not strong enough to cite.

## P6 comparison table

The studies measure different sets and baselines, so **do not rank across rows by the Latency column**. Accuracy gain is N/A for every row because this is not a prediction problem.

| Method | Paper/source | Venue | Year | CORE | Citations | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| HTTP cache + ETag | RFC 9111; WProf | IETF; NSDI | 2022; 2013 | N/A; National: USA | OA 30; 222 | N/A | WProf: down more than 40% on 50% of pages; 304 has a 0 B body | Very low | Yes |
| Brotli | Alakuijala et al.; RFC 7932 | TOIS; IETF | 2018; 2016 | N/A | OA 169; 103 | N/A | Measured here: bytes down 14.6% versus gzip 6 | Very low | Yes |
| Self-contained static HTML, little JS | WProf; web.dev | NSDI; documentation | 2013 | National: USA; N/A | OA 222; N/A | N/A | Not measured on a real page | Low | Yes |
| Automatic dead code removal | Muzeel | IMC | 2022 | A | OA 32 | N/A | 25-30% faster on 3G (arXiv) | High | Not verified. |
| `immutable` | RFC 8246 | IETF | 2017 | N/A | OA 1 | N/A | Removes one revalidation on reload | Low | Partial (no Chrome) |
| Polaris | Netravali et al. | NSDI | 2016 | National: USA | S2 144 | N/A | Down 34% median, 59% P95 | Very high | No evidence |
| Vroom | Ruamviboonsuk et al. | SIGCOMM | 2017 | A* | OA 67 | N/A | 7.3 s down to 5.1 s versus HTTP/2 | Very high | No evidence |

## P6 scoring

The scores are **the author's judgment for this site only**, not the absolute quality of the papers. In the complexity column, the easier it is, the higher the score.

| Method | Science /20 | Empirical /20 | Production /15 | Improvement /15 | Compatibility /15 | Ease /10 | Maintenance /5 | Total | Rank |
|---|---|---|---|---|---|---|---|---|---|
| HTTP cache + ETag | 18 | 14 | 15 | 13 | 15 | 10 | 5 | **90** | S |
| Brotli | 18 | 15 | 15 | 10 | 15 | 9 | 5 | **87** | A |
| Self-contained static HTML, little JS | 16 | 14 | 14 | 12 | 15 | 9 | 5 | **85** | A |
| Muzeel | 17 | 17 | 3 | 4 | 7 | 5 | 3 | **56** | C |
| `immutable` | 14 | 4 | 9 | 2 | 6 | 8 | 4 | **47** | C |
| Polaris | 17 | 18 | 2 | 4 | 2 | 2 | 1 | **46** | C |
| Vroom | 19 | 18 | 2 | 3 | 1 | 1 | 1 | **45** | C |

## P6 trade-offs and decisions

| Option | Decision | Reason and cost |
|---|---|---|
| Self-contained HTML | **APPLY** | One request, no dependency chain. Cost: fix one word and returning visitors download the whole 100 KB again |
| Brotli | **APPLY** | Static hosting usually compresses by itself, so nothing more is written. When self-hosting, compress at level 11 at build time, keep gzip as a fallback, and do not compress on every request |
| ETag + revalidate | **APPLY** | Content is always fresh, and the next visit costs only one round trip. Cost: that round trip must still be waited for |
| `immutable` | **NO** | Only fits URLs with a hash. `index.html` keeps the same URL, so setting it would leave users stuck on an old version. Reconsider if hashed assets are split out |
| Polaris, Vroom | **NO** | A one-request page has no resource graph to schedule. Polaris's scheduler alone is 36.5 KB |
| Muzeel | **NO** | There is no third-party library to trim. Take the lesson (less JS), not the tool |
| SPA framework + API | **NO** | Adds JS and round trips, with no benefit in return at this scale |
| Generate separate HTML for each film | **NOT YET** | Do it when SEO, link-share previews, or the budget requires it. Cost: hundreds of files and page changes that hit the network |

What to keep in `src/index.html`: put the page frame and title before the data block; keep the data in `<script type="application/json">`; put the script at the end of `body`. WProf shows that synchronous JS blocks HTML parsing.

---

# P7. Reliability, scaling, observability

## Source profiles

### 7.1 An analysis of Facebook photo caching
| Field | Value |
|---|---|
| Authors | Qi Huang, Ken Birman, Robbert van Renesse, Wyatt Lloyd, Sanjeev Kumar, Harry C. Li |
| Venue, Year | ACM SOSP, 2013 |
| CORE | A* |
| Citations | OA 273, S2 295, CR 160 |
| DOI / URL | [10.1145/2517349.2522722](https://doi.org/10.1145/2517349.2522722) / [PDF](https://www.sigops.org/s/conferences/sosp/2013/papers/p167-huang.pdf) |
| GitHub | Not verified. |
| Benchmark | Production trace of 77.2 million requests, over 1 million photos, in one month |
| Result | Browser cache served 65.5%, Edge 20.0%, Origin cache 4.6%, backend 9.9%. Simulation at the San Jose Edge: S4LRU raised the hit ratio by 8.5 percentage points over FIFO and cut downstream requests by 20.8% |
| Contribution | Quantifies each cache layer on real traffic |
| Production | Yes: the measured system is Facebook's own production system. The later rollout of S4LRU is not verified |

### 7.2 The Akamai network
| Field | Value |
|---|---|
| Title | The Akamai network: a platform for high-performance internet applications |
| Authors | Erik Nygren, Ramesh K. Sitaraman, Jennifer Sun |
| Venue, Year | ACM SIGOPS Operating Systems Review 44(3), 2010 |
| CORE | N/A |
| Citations | OA 916, S2 851, CR 596 |
| DOI / URL | [10.1145/1842733.1842736](https://doi.org/10.1145/1842733.1842736) / [PDF](https://www.cs.bu.edu/~jappavoo/Resources/451/papers/akamai.pdf) |
| GitHub | Not verified. (commercial system) |
| Benchmark | No controlled experiment; the improvement figures are Akamai's own customer reports |
| Contribution | CDN architecture, tiered distribution, bringing content closer to users |
| Production | Yes: over 61,000 servers, nearly 1,000 networks, 70 countries (2010 figures) |

### 7.3 The Tail at Scale
| Field | Value |
|---|---|
| Authors | Jeffrey Dean, Luiz André Barroso |
| Venue, Year | Communications of the ACM 56(2), 2013 |
| CORE | N/A |
| Citations | OA 2682, S2 2282, CR 1671 |
| DOI / URL | [10.1145/2408776.2408794](https://doi.org/10.1145/2408776.2408794) / [PDF](https://www.barroso.org/publications/TheTailAtScale.pdf) |
| GitHub | Not verified. |
| Benchmark | Reading 1,000 BigTable keys across 100 servers |
| Result | Hedged request after 10 ms: P99.9 from 1,800 ms down to 74 ms, with 2% more requests. Fan-out of 100 servers, each slow 1% of the time: 63% of requests are slow |
| Contribution | Explains and reduces tail latency in fan-out systems |
| Production | Yes, figures come from Google systems; the article is more a summary of experience than a controlled experiment |

### 7.4 Maglev
| Field | Value |
|---|---|
| Title | Maglev: A Fast and Reliable Software Network Load Balancer |
| Authors | Danielle E. Eisenbud, Cheng Yi, Carlo Contavalli, Cody Smith, Roman Kononov, Eric Mann-Hielscher, Ardas Cilingiroglu, Bin Cheyney, Wentao Shang, Jinnah Dylan Hosein |
| Venue, Year | USENIX NSDI, 2016 |
| CORE | National: USA |
| Citations | S2 375; OpenAlex did not return the right record |
| DOI / URL | No DOI found / [USENIX](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/eisenbud) |
| GitHub | Not verified. |
| Benchmark | Production cluster of 458 endpoints, plus microbenchmarks |
| Result | One machine fills a 10 Gbps link with small packets; the load coefficient of variation is mostly 6-7% |
| Contribution | Software load balancer with consistent hashing and connection tracking |
| Production | Yes: the paper states it has served Google since 2008 |

### 7.5 TinyLFU
| Field | Value |
|---|---|
| Title | TinyLFU: A Highly Efficient Cache Admission Policy |
| Authors | Gil Einziger, Roy Friedman, Ben Manes |
| Venue, Year | ACM Transactions on Storage 13(4), 2017 (earlier version: PDP 2014) |
| CORE | N/A (journal); PDP: C |
| Citations | OA 227, CR 156 for the TOS version; S2 312 but S2 merges it with the 2014 version |
| DOI / URL | [10.1145/3149371](https://doi.org/10.1145/3149371) / [arXiv](https://arxiv.org/abs/1512.00727) |
| GitHub | [ben-manes/caffeine](https://github.com/ben-manes/caffeine), cited directly by the paper |
| Benchmark | YouTube, Wikipedia, OLTP, search traces and others; compared with LRU, ARC, LIRS |
| Result | W-TinyLFU matches or beats the competitors on the traces tried, but the OLTP trace needs a 20% window instead of the default 1% |
| Contribution | Filters objects before admitting them to the cache using approximate frequency, with low memory cost |
| Production | Yes: the Caffeine README lists Cassandra, Kafka, HBase, Solr |

### 7.6 RFC 5861
| Field | Value |
|---|---|
| Title | HTTP Cache-Control Extensions for Stale Content |
| Authors | M. Nottingham |
| Venue, Year | IETF (Informational), 05/2010 |
| CORE | N/A |
| Citations | OA 15, CR 7 |
| DOI | [10.17487/RFC5861](https://www.rfc-editor.org/rfc/rfc5861) |
| GitHub, Benchmark | Not applicable; the RFC has no measurements |
| Contribution | `stale-while-revalidate` returns the stale copy while refreshing in the background; `stale-if-error` uses the stale copy when the origin fails with 500/502/503/504 |
| Production | [Cloudflare](https://developers.cloudflare.com/cache/concepts/revalidation/) revalidates asynchronously; MDN BCD records SWR in Chrome 75+, Firefox 68+, Safari 14+ |

**Configuration trap:** Cloudflare states clearly that `s-maxage` makes `stale-while-revalidate` **have no effect**. Do not combine these two directives.

### 7.7 Request coalescing and RUM
- **Coalescing** is already in RFC 9111 section 4 ("collapse requests"). [CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html) merges concurrent requests with the same cache key; nginx has [`proxy_cache_lock`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_cache_lock), off by default. Do not write code for this.
- **RUM:** [GoogleChrome/web-vitals](https://github.com/GoogleChrome/web-vitals), about 3 KB Brotli, measures LCP/INP/CLS on real users. No strong original paper was found for this library; the source is technical documentation.

## P7 comparison table

| Method | Paper/source | Venue | Year | CORE | Citations | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Static hosting + CDN | Huang et al.; Nygren et al. | SOSP; OSR | 2013; 2010 | A*; N/A | OA 273; 916 | N/A | 85.5% of requests stop at the browser + edge (Facebook photos) | Very low | Yes |
| Request coalescing | RFC 9111; CloudFront, nginx documentation | IETF | 2022 | N/A | OA 30 | N/A | Reduces origin load; no measurement yet | No code to write | Yes |
| SWR / stale-if-error | RFC 5861 | IETF | 2010 | N/A | OA 15 | N/A | Hides revalidation wait time; no measurement yet | Low | Yes |
| RUM web-vitals | Google documentation | N/A | N/A | N/A | N/A | N/A | Does not speed anything up, only measures | Medium (needs a place to receive data) | Yes |
| TinyLFU | Einziger et al. | TOS | 2017 | N/A | OA 227 | Hit ratio equal to or better than LRU/ARC/LIRS on the paper's traces | Not applicable | High | Yes (Caffeine) |
| Maglev | Eisenbud et al. | NSDI | 2016 | National: USA | S2 375 | N/A | 10 Gbps line rate | Very high | Yes (Google) |
| Hedged request | Dean, Barroso | CACM | 2013 | N/A | OA 2682 | N/A | P99.9 from 1,800 down to 74 ms in BigTable | High | Yes (Google) |

## P7 scoring

| Method | Science /20 | Empirical /20 | Production /15 | Improvement /15 | Compatibility /15 | Ease /10 | Maintenance /5 | Total | Rank |
|---|---|---|---|---|---|---|---|---|---|
| Static hosting + CDN | 18 | 18 | 15 | 14 | 15 | 9 | 5 | **94** | S |
| Request coalescing | 17 | 8 | 15 | 8 | 14 | 10 | 5 | **77** | B |
| SWR / stale-if-error | 16 | 6 | 13 | 7 | 13 | 9 | 5 | **69** | C |
| RUM web-vitals | 15 | 12 | 14 | 4 | 12 | 7 | 4 | **68** | C |
| TinyLFU | 17 | 17 | 14 | 1 | 2 | 3 | 3 | **57** | C |
| Maglev | 17 | 18 | 15 | 1 | 1 | 1 | 1 | **54** | C |
| Hedged request | 18 | 15 | 13 | 1 | 2 | 2 | 1 | **52** | C |

## P7 trade-offs and decisions

| Option | Decision | Reason and cost |
|---|---|---|
| Static hosting + CDN | **APPLY** | The provider handles scale, TLS and failover. Cost: dependence on one provider; reduce the risk by keeping `out/` deployable elsewhere |
| Coalescing | **APPLY, no code** | Only meaningful if there is an origin behind the CDN |
| SWR / `stale-if-error` | **NO for now** | Cloudflare Pages keeps assets on the CDN until the next deploy and advises against setting your own cache. Turn it on if you run your own origin behind a CDN; the cost is that users may see an old version |
| RUM | **NOT YET** | Needs an endpoint to receive the data, which means adding a backend and a privacy duty. Measure in the lab first; turn it on when there is real traffic and someone reads the numbers |
| TinyLFU | **NO** | Each edge caches only one file, so there is nothing to choose to keep or drop |
| Maglev | **NO** | The CDN provider's job |
| Hedged request | **NO** | There is no fan-out; sending requests twice only costs bandwidth |

## Are the familiar reliability patterns needed?

| Pattern | Needed? | Why | When it is needed |
|---|---|---|---|
| Circuit breaker | No | No call to any service that could fail in a chain | The page calls an external API at run time |
| Queue | No | No writes or background work | There is a form, an import, or a long task |
| Retry in the application | No | After the HTML arrives, the page makes no more requests. If the HTML fails, the JS has not run yet to retry | Data split into files loaded later: retry once with jitter and a retry button |
| Rate limit in the application | No | There is no server-side code to put it in | There is an API; leave abuse protection for static files to the CDN |
| Autoscaling, load balancer | Not built here | The CDN handles it | Running your own origin |
| Health check | Yes, minimal | Check that the URL returns 200 and has content after each deploy | As soon as there is a domain |
| Rollback | Yes | Content or build errors are the most real risk, not overload | From the first deploy; keep the previous `out/` |

## What heavy traffic means here

Assume 110 KB per fresh load:
- 1 million loads a day is an average of about 11.6 req/s. If the peak is 10 times that, it is about 116 req/s.
- 1 million fresh loads cost about 110 GB. **The bottleneck is bandwidth and plan quota, not CPU.**
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) has a soft limit of 100 GB/month, so about 0.9 million fresh loads a month reaches it.
- [Cloudflare Pages](https://developers.cloudflare.com/pages/functions/pricing/) states that requests to static assets are free and unlimited. By default it returns `Cache-Control: public, max-age=0, must-revalidate`, which matches the ETag option above.
- If Cloudflare CDN is used in front of a separate origin: by default it [does not cache HTML](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/), and it must be turned on with a Cache Rule.

**Recommendation:** Cloudflare Pages or an equivalent static host, keeping the default cache configuration. This is a technical choice based on documentation; it was not trial-deployed and the terms of use were not checked.

---

# Performance budget

The Core Web Vitals thresholds are Google's. The other thresholds are set by this document, based on an estimate of about 95 KB of compressed data, and need adjusting after the first measurement with complete data.

| Metric | Target | Stop if exceeded | Condition |
|---|---|---|---|
| `index.html`, Brotli 11 | 130 KB | 150 KB | After build |
| `index.html`, gzip 6 (fallback) | 150 KB | 175 KB | After build |
| Own JS + CSS, Brotli | 20 KB | 30 KB | After build |
| Requests to make the page usable | 1 | 2 | Not counting favicon |
| Third-party scripts and fonts | 0 | 0 | |
| LCP | P75 at most 2.0 s | 2.5 s | Lighthouse mobile default |
| TBT (lab) | P75 at most 100 ms | 200 ms | CPU slowed 4x |
| INP (real users) | P75 at most 200 ms | 200 ms | Only when RUM exists |
| CLS | P75 at most 0.05 | 0.1 | |
| TTFB, cache hit | P75 at most 200 ms | 500 ms | From Vietnam |
| Filter and search | P95 at most 50 ms | 100 ms | CPU slowed 4x |

Sanity check: 130 KB at 1,638 Kbps (Lighthouse's Slow 4G) takes about 0.65 s to transfer, plus a few round trips of 150 ms. The LCP target of 2.0 s is feasible on paper, **not measured**. For comparison, the median HTML on mobile according to [Web Almanac 2025](https://almanac.httparchive.org/en/2025/page-weight) is 33 KB, and the whole median mobile home page is about 2.6 MB: the HTML here is heavy, but the total page is light.

**If it goes over 150 KB:** split the long parts (biographies, outcomes) into a hashed file, loaded when opened. Only then do `immutable` and a single retry have a reason to exist.

# Benchmark plan

## Variants

Change one factor at a time, with the same data.

| Code | Variant | Question answered |
|---|---|---|
| B0 | Self-contained HTML, no compression, no cache | Baseline |
| V1 | B0 + gzip 6 | How much does basic compression gain? |
| V2 | B0 + Brotli 11 | Is Brotli worth more than gzip? |
| V3 | V2 + ETag, second load | What do returning visitors get? |
| V4 | V2 + pre-rendered list HTML | Does pre-rendering improve LCP enough to offset the size increase? |
| V5 | V2 + data in a separate file | Does splitting the file help, or does it only add a round trip? |

**Decision rule:** keep V4 or V5 only if P75 LCP drops by at least 100 ms and no metric exceeds the budget. If the difference is smaller than the variation between two runs of the same variant, treat them as the same and choose the simple version.

## 1. Size

```bash
npm run build
wc -c < out/index.html
gzip -6 -c out/index.html | wc -c
brotli -q 11 -c out/index.html | wc -c
```

## 2. Page load P50/P75/P95/P99

Needs Chrome and Node 22 or later. Run sequentially, because Lighthouse advises against running in parallel on the same machine. Interleave the order of the variants to reduce error from the machine heating up.

```bash
URL=https://<ban-preview>/ ; OUT=lh/V2 ; mkdir -p $OUT
for i in $(seq 1 100); do
  npx lighthouse "$URL" --quiet --only-categories=performance \
    --output=json --output-path="$OUT/$i.json" --chrome-flags="--headless"
done

node -e '
const fs = require("node:fs"), dir = process.argv[1];
const runs = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(`${dir}/${f}`)).audits);
for (const k of ["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift"]) {
  const v = runs.map((r) => r[k].numericValue).sort((a, b) => a - b);
  console.log(k, v.length, "lần", [.5, .75, .95, .99].map((p) => `P${p * 100}=${v[Math.ceil(v.length * p) - 1].toFixed(2)}`).join(" "));
}' $OUT
```

With 20 runs, P99 is just the maximum value. At least 100 runs are needed, and even then P99 is still noisy. P95/P99 in the lab is variation of the measuring machine, **not the tail of real users**.

Lighthouse clears the cache before each run, so V3 cannot be measured with the command above; use section 3 and the DevTools Network tab.

## 3. TTFB, compression and cache on the CDN

```bash
curl -sI -H 'Accept-Encoding: br, gzip' "$URL" | grep -iE 'cache-control|etag|content-encoding|age|cf-cache-status'

for i in $(seq 1 200); do
  curl -so /dev/null -H 'Accept-Encoding: br' -w '%{time_starttransfer}\n' "$URL"; sleep 0.2
done | sort -n | awk '{a[NR]=$1} function p(q, i){i=int(NR*q); if(i<NR*q)i++; return a[i]*1000}
  END{printf "TTFB P50=%.0f P95=%.0f P99=%.0f ms\n", p(.5), p(.95), p(.99)}'

ETAG=$(curl -sI -H 'Accept-Encoding: br' "$URL" | awk 'tolower($1)=="etag:"{sub(/\r$/,""); print $2}')
curl -so /dev/null -H 'Accept-Encoding: br' -H "If-None-Match: $ETAG" -w '%{http_code} %{size_download} B\n' "$URL"
```

The last line must print `304 0 B`. Each `curl` opens a new connection, so TTFB includes DNS and TLS.

## 4. Comparing serving methods under load

The script produced the measurement table above, and needs nothing installed. Save it as `load.mjs` and run `node load.mjs out/index.html`.

```js
// node load.mjs out/index.html : compares 5 ways of serving the same file, prints P50/P95/P99
import http from 'node:http'; import z from 'node:zlib'; import { readFileSync } from 'node:fs';
const raw = readFileSync(process.argv[2]), br = (q) => z.brotliCompressSync(raw, { params: { [z.constants.BROTLI_PARAM_QUALITY]: q } });
const body = { raw, gz6: z.gzipSync(raw, { level: 6 }), br11: br(11) };
const srv = http.createServer((q, s) => {
  if (q.headers['if-none-match'] === '"v1"') return s.writeHead(304, { etag: '"v1"' }).end();
  const b = q.url === '/br5-moi-request' ? br(5) : body[q.url.slice(1)];
  s.writeHead(200, { etag: '"v1"', 'content-length': b.length }).end(b);
}).listen(0, '127.0.0.1', async () => {
  const agent = new http.Agent({ keepAlive: true, maxSockets: 50 }), { port } = srv.address();
  const get = (path, headers) => new Promise((ok, no) => {
    const t = performance.now();
    http.get({ host: '127.0.0.1', port, path, headers, agent }, (r) => r.resume().on('end', () => ok(performance.now() - t))).on('error', no);
  });
  for (const [name, h] of [['raw'], ['gz6'], ['br11'], ['br5-moi-request'], ['br11', { 'if-none-match': '"v1"' }]]) {
    const ms = []; let n = 20000; const t = performance.now();
    await Promise.all(Array.from({ length: 50 }, async () => { while (n-- > 0) ms.push(await get('/' + name, h)); }));
    const rps = ms.length / (performance.now() - t) * 1000, p = (x) => ms[Math.ceil(ms.length * x) - 1].toFixed(2);
    ms.sort((a, b) => a - b);
    console.log(h ? '304' : name, h ? 0 : body[name]?.length ?? br(5).length, 'B', rps.toFixed(0), 'req/s', 'P50/P95/P99 ms', p(.5), p(.95), p(.99));
  }
  process.exit();
});
```

**Do not fire load at a shared CDN** unless the provider has allowed it. Take the CDN's capacity from its documentation and logs.

## 5. Observability once it runs for real

Start with the numbers the host already has: request count, bandwidth, 4xx/5xx rate. Check after deploy: `curl -fsS "$URL" | grep -q '<title>'`. Add `web-vitals` only when the lab passes but users still report slowness; then report P75 by the standard, along with P95/P99, and separate mobile from desktop.

# Not verified.

- The full text and benchmark numbers of the Brotli paper (only the abstract was read).
- Muzeel's numbers in the IMC 2022 version; the numbers quoted here come from the 2021 arXiv version.
- The printed version of TinyLFU in ACM TOS; the experiments were read from the arXiv version.
- The official GitHub and production adoption of WProf, Polaris, Vroom; the GitHub of Maglev and The Tail at Scale; the official status of the Muzeel repo.
- OpenAlex citations for Polaris and Maglev. DBLP could not be looked up directly because the site blocks bots; the DBLP keys of the NSDI papers were only confirmed indirectly through Semantic Scholar.
- The Brotli level that Cloudflare Pages uses, and the real ETag header, because nothing was deployed.
- A high-ranked paper that directly compares static pre-rendering with SPA, and an academic benchmark specific to RFC 5861/8246.
- LCP, TBT, INP, CLS of this site itself: at the time of writing, the UI was not finished and the data had only 23 films.
- The Lighthouse and `curl` commands against a CDN were not run because there is no site yet. What was test-run: `load.mjs`, the compression, and the percentile snippet (with a dummy file).
