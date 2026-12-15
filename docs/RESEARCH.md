# Báo cáo research kỹ thuật

Ngày 15/12/2026. Đây là bản tổng hợp để ra quyết định. Hồ sơ đầy đủ của từng paper (tác giả, DOI, CORE, citation, mức đọc, benchmark) nằm ở ba file:

- [search-data.md](research/search-data.md): tìm kiếm, chất lượng dữ liệu, đồ thị phụ thuộc (P1, P2, P3)
- [visualization.md](research/visualization.md): dòng thời gian, quan hệ giữa phim (P4, P5)
- [performance-reliability.md](research/performance-reliability.md): tốc độ, traffic lớn, độ tin cậy (P6, P7)

**Kết luận một câu:** ở quy mô 202 phim, một file HTML tĩnh đặt sau CDN nhanh hơn, rẻ hơn và khó hỏng hơn mọi kiến trúc có backend, DB hay AI. Công sức nên dồn vào độ đúng của dữ liệu.

## 1. Repository Architecture Summary

Repo trống khi bắt đầu, nên không có hệ thống cũ để phân tích. Phần này mô tả hệ thống vừa dựng, là đối tượng của research.

| Thành phần | Hiện trạng |
|---|---|
| Mục tiêu | Tra cứu tiếng Việt: phim Marvel liên kết với nhau thế nào |
| Dữ liệu | `data/*.json`: 202 phim/series, 1.506 nhân vật, 86 vũ trụ, 507 liên kết có hướng |
| Build | `build.mjs`: gộp, kiểm ràng buộc, xuất `dist/index.html` |
| Logic | `src/logic.js`: `norm`, `prefixDistance`, `indexDoc`, `search`, `prerequisites`, `findCycle`, `crossings` |
| Giao diện | `src/app.js`: `route`, `timeline`, `film`, `multiverse`, `character`, `characters`, `listing`, `animate`, `glow` |
| Kiểm thử | `test.mjs`, 6 test |
| Request flow | 1 request HTML (cộng font Google, không chặn hiển thị), sau đó mọi thứ chạy trong trình duyệt |
| Không có | DB, cache server, queue, API, job nền, vector DB, mô hình AI |

## 2. Current Problems

| # | Vấn đề | Trạng thái |
|---|---|---|
| 1 | Người Việt gõ không dấu, gõ sai tên tiếng Anh, gõ liền ("ironman") | Đã xử lý |
| 2 | Dữ liệu do nhiều nguồn và nhiều agent viết, dễ hỏng tham chiếu, lệch chiều, mâu thuẫn | Đã xử lý ở mức cấu trúc; nguồn mới gắn theo phim |
| 3 | Cần biết "xem gì trước", liên kết không được tạo vòng | Đã xử lý |
| 4 | 498 liên kết vẽ hết lên một hình thì không đọc được | Đã xử lý bằng mở nhánh từng phim |
| 5 | Nhiều dòng thời gian, mạch truyện khác thứ tự chiếu | Đã xử lý |
| 6 | Tải trang trên mạng di động | Đo kích thước rồi, chưa đo LCP |
| 7 | Chịu traffic lớn | Chưa deploy |

## 3. Research Questions

- **P1.** Tìm kiếm chịu lỗi gõ trên dưới 1.000 bản ghi nên làm thế nào?
- **P2.** Giữ dữ liệu liên kết đúng khi nguồn mâu thuẫn bằng cách nào?
- **P3.** Tính thứ tự xem và bắt vòng lặp ra sao?
- **P4.** Trình bày nhiều dòng thời gian thế nào?
- **P5.** Trình bày quan hệ giữa phim thế nào để người xem hiểu?
- **P6.** Tải trang nhanh cần gì?
- **P7.** Traffic lớn cần gì, và mẫu độ tin cậy nào là thừa?

## 4. Search Methodology

Ba agent độc lập, mỗi agent 2-3 bài toán. Mỗi bài ít nhất 3 phương pháp, tìm từ bài toán của repo chứ không tìm paper chung chung. Metadata kiểm qua OpenAlex, Crossref, Semantic Scholar; CORE tra trên portal.core.edu.au. Không xác minh được thì ghi "Chưa xác minh được".

**Giới hạn:** một số paper chỉ đọc được abstract hoặc metadata (ghi rõ ở từng hồ sơ). Không tái lập lại thí nghiệm của paper nào. Điểm 0-100 là đánh giá cho riêng repo này, không phải số của paper.

## 5. Sources Used

ACM DL, IEEE, USENIX, PVLDB, NeurIPS, SIGIR, arXiv, RFC Editor, IETF; tài liệu của Cloudflare, GitHub Pages, MDN, web.dev, Web Almanac; mã nguồn Lucene, Abseil, Graphviz. Không dùng blog SEO hay Medium làm bằng chứng.

## 6. Candidate Papers và 7. Paper Verification

Hơn 45 nguồn ứng viên, có hồ sơ riêng trong ba file chi tiết. Những paper quyết định thiết kế:

| Paper | Venue, năm | CORE | Citation (OpenAlex) | Mức đọc | Dùng để |
|---|---|---|---|---|---|
| Damerau, *A technique for computer detection and correction of spelling errors* | CACM 1964 | N/A | 2.152 | Metadata | Khoảng cách sửa có đảo chữ |
| Thakur et al., *BEIR* | NeurIPS D&B 2021 | A* (NeurIPS) | 1.291 | Thực nghiệm | Lý do không dùng dense vector |
| Shenoy et al., *A study of the quality of Wikidata* | J. Web Semantics 2022 | N/A | 138 | Thực nghiệm | Ràng buộc bắt buộc khi build |
| Li et al., *Truth finding on the deep web* | PVLDB 2012 | N/A | 355 | Thực nghiệm | Lý do để người duyệt thay vì thuật toán |
| Yıldırım et al., *GRAIL* | PVLDB 2010 | N/A | 175 | Thực nghiệm | DFS là đủ ở đồ thị nhỏ |
| Di Bartolomeo et al., *Evaluating the Effect of Timeline Shape* | CHI 2020 | A* | 57 | Toàn văn | Timeline thẳng |
| Brehmer et al., *Timelines Revisited* | TVCG 2016 | N/A | 266 | Xem hồ sơ | Chia làn theo vũ trụ |
| van Ham & Perer, *Search, Show Context, Expand on Demand* | TVCG 2009 | N/A | 280 | Toàn văn | Bấm phim rồi mở nhánh |
| Yoghourdjian et al., *Scalability of Network Visualisation from a Cognitive Load Perspective* | TVCG 2020 | N/A | 87 | Xem hồ sơ | Lý do không vẽ đồ thị toàn cục |
| Huang et al., *An analysis of Facebook photo caching* | SOSP 2013 | A* | 273 | Đọc chọn lọc | Phục vụ từ edge |
| Wang et al., *WProf* | NSDI 2013 | National: USA | 222 | Đọc chọn lọc | Cache và ít tài nguyên chặn |
| Fielding et al., *RFC 9111 HTTP Caching* | IETF 2022 | N/A | 30 | Chuẩn | ETag |

## 8. Comparison Matrix và 9. Ranking

Bảng đủ cột (accuracy, latency, complexity, production) nằm ở từng file chi tiết. Xếp hạng gộp:

| Bài | Phương pháp | Điểm | Hạng | Quyết định |
|---|---|---|---|---|
| P7 | Static hosting + CDN | 94 | S | Dùng khi deploy |
| P3 | DFS theo yêu cầu | 91 | S | Đã dùng |
| P2 | Ràng buộc kiểm lúc build | 90 | S | Đã dùng |
| P3 | Topological sort, bắt vòng | 90 | S | Bắt vòng bằng DFS, cùng O(V+E) |
| P6 | HTTP cache + ETag | 90 | S | Dùng khi deploy |
| P4 | Timeline thẳng | 89 | A | Đã dùng, dạng ngang |
| P1 | Quét tuyến tính + bỏ dấu + khoảng cách sửa | 87 | A | Đã dùng |
| P6 | Brotli | 87 | A | CDN tự nén khi deploy |
| P3 | Transitive reduction để vẽ | 86 | A | Chưa cần, xem ghi chú |
| P6 | HTML tĩnh tự chứa | 85 | A | Đã dùng |
| P2 | Ưu tiên nguồn chính thức, người duyệt | 82 | A | Đã dùng, trường `note` |
| P4 | Chia làn theo vũ trụ | 82 | A | Đã dùng, dạng nhánh tách khỏi dòng chính và bật/tắt được |
| P5 | Ego-network, mở theo yêu cầu | 82 | A | Đã dùng, là tương tác chính |
| P5 | Tô sáng phim lân cận | 81 | A | Được thay bằng trang mở nhánh |
| P1 | BM25F | 77 | B | Không |
| P2 | Nguồn cho từng khẳng định | 77 | B | Để sau |
| P7 | Request coalescing | 77 | B | CDN tự lo |
| P5 | Ma trận kề, node-link toàn cục | 66 | C | Không |
| P1 | Dense + RRF | 65 | C | Không |
| P2 | Truth discovery | 61 | C | Không |
| P3 | GRAIL | 53 | C | Không |
| P4 | StoryFlow | 53 | C | Không |
| P6 | Polaris, Vroom | 46, 45 | C | Không |

**Chỗ làm khác research, có chủ ý:**
- Research khuyên timeline dọc để tra nhanh. Trang dùng dạng **ngang** vì người dùng yêu cầu theo hình mẫu dòng thời gian của Loki. Chính paper CHI 2020 ghi nhận người tham gia thích dạng ngang hơn và độ chính xác không khác biệt. Trang Danh sách lo phần tra nhanh.
- Trigram dự phòng được thay bằng ghép cặp từ trong `indexDoc`, vì lỗi hay gặp nhất là gõ liền. Chưa đo lại trên bộ lỗi ngẫu nhiên của research (OSA đơn lẻ đạt 93,8% hit@1, thêm trigram đạt 99,9%).
- Transitive reduction: trang chỉ hiện liên kết trực tiếp, tối đa 6 mỗi bên, nên chưa có chỗ dùng.
- Ngân sách đặt 0 tài nguyên bên thứ ba; trang đang tải 2 font Google, không chặn hiển thị.

## 10. Recommended Methods, 11. Repository Mapping và 12. Implementation Design

### M1. Ràng buộc dữ liệu lúc build (S, 90), đã làm
- **Vấn đề:** ba agent viết ba file cùng lúc. Sai một id là trang hỏng.
- **Bằng chứng:** trên Wikidata, ràng buộc bắt buộc chỉ bị vi phạm 0,08%, ràng buộc gợi ý bị vi phạm 20,29% (Shenoy 2022; là tương quan, không phải nhân quả).
- **Ở đâu:** `build.mjs`, `findCycle()` trong `src/logic.js`.
- **Cách làm:** lỗi thì dừng build (id, tham chiếu, enum, ngày, nguồn, vòng). Nghi ngờ thì cảnh báo (ngày tương lai, liên kết tới phim ra sau).
- **Kết quả đo được:** chặn build khi một file còn thiếu (17 tham chiếu treo), bắt một sự kiện không có vũ trụ và một liên kết ngược chiều.
- **Trade-off:** chỉ bắt lỗi cấu trúc, không biết một câu có đúng với phim hay không.

### M2. Mở nhánh theo từng phim (A, 82), đã làm
- **Vấn đề:** 202 phim, 507 liên kết.
- **Bằng chứng:** từ khoảng 75 đỉnh ở mật độ 6, người xem tìm đường chỉ đúng khoảng 16,67%, ngang đoán bừa (Yoghourdjian 2020, 22 người). van Ham & Perer đề xuất bắt đầu từ một đỉnh rồi mở dần; bằng chứng của họ là case study, không có số đo.
- **Ở đâu:** `film()`, `card()`, `animate()` trong `src/app.js`; map `after` là liên kết đảo chiều.
- **Trade-off:** không có cái nhìn toàn cảnh mọi liên kết. Chế độ "Tất cả vũ trụ" bù một phần.

### M3. Tìm kiếm quét tuyến tính (A, 87), đã làm
- **Bằng chứng:** đo trên tên phim thật, khi có một lỗi gõ, kết quả đầu đúng tăng từ 4,2% (tìm chuỗi con) lên 93,8% với khoảng cách sửa. BEIR cho thấy dense vector thường thua BM25 ngoài miền huấn luyện.
- **Ở đâu:** `norm()`, `prefixDistance()`, `indexDoc()`, `search()`; tên tiếng Việt ở `ALIAS` trong `src/app.js`.
- **Đo được:** 8-20 ms mỗi lần gõ, gồm cả vẽ kết quả, với 763 bản ghi trong trình duyệt trên Mac. Chưa đo trên điện thoại.
- **Nâng cấp khi:** P95 vượt 50 ms trên điện thoại, hoặc có tìm trong văn bản dài. Khi đó dùng MiniSearch.

### M4. Phim cần xem trước bằng DFS (S, 91), đã làm
- **Bằng chứng:** paper GRAIL ghi nhận DFS thường đủ ở đồ thị nhỏ. Đo tại chỗ 0,007 ms cho 90 đỉnh, 500 cung.
- **Ở đâu:** `prerequisites()`, dùng trong `film()`.

### M5. HTML tĩnh, nén, ETag, CDN (S, 94/90; A, 87/85), làm khi deploy
- **Bằng chứng:** với ảnh Facebook, 85,5% request dừng ở cache trình duyệt và edge (Huang 2013). WProf: cache giảm thời gian tải hơn 40% ở một nửa số trang thử.
- **Ở đâu:** `dist/index.html`, không sửa code.
- **Các bước:** build, đẩy `dist/` lên static host, giữ cấu hình cache mặc định, gọi thử URL sau deploy, giữ bản `dist/` trước để rollback.
- **Đo được:** 1.460 KB thô, **khoảng 347 KB Brotli 11** sau khi người dùng yêu cầu thêm dữ liệu. Đã vượt ngân sách 130 KB và ngưỡng 150 KB đặt ban đầu. Chưa tách dữ liệu vì tách thì không mở được file trực tiếp; nên tách khi đưa lên host. JS và CSS tự viết 11 KB.

## 13. Migration Plan

Không có hệ thống cũ để chuyển. Khi deploy: chọn host, đẩy `dist/`, kiểm 200 và có chữ "Dòng thời gian Marvel", rồi mới trỏ domain. Rollback bằng cách đẩy lại bản trước.

## 14. Benchmark Plan

| Mã | Biến thể | Câu hỏi |
|---|---|---|
| B0 | Không nén, không cache | Mốc |
| V1 | gzip 6 | Nén cơ bản lợi bao nhiêu? |
| V2 | Brotli 11 | Có đáng hơn gzip? |
| V3 | V2 + ETag, tải lần hai | Người quay lại được gì? |
| V4 | V2 + danh sách render sẵn | LCP có giảm ít nhất 100 ms? |
| V5 | V2 + dữ liệu ở file riêng | Có lợi hay chỉ thêm round trip? |

Đo P50/P95/P99 của LCP, TBT, TTFB; thông lượng và CPU khi tải thử; hit@1 và hit@5 trên 50 truy vấn có đáp án. Lệnh sẵn trong [performance-reliability.md](research/performance-reliability.md#benchmark-plan).

Đã đo: kích thước nén, thời gian tìm kiếm trên Mac, tải thử loopback với dữ liệu lúc đó (34.022 req/s khi nén sẵn, 833 req/s khi nén lại mỗi request; chỉ để so biến thể). **Chưa đo:** LCP, TBT, INP, điện thoại thật, CDN thật. DB load, GPU, cost/request: N/A.

## 15. Risk Analysis

| Rủi ro | Mức | Giảm bằng |
|---|---|---|
| Nội dung sai so với phim | Cao nhất | Nguồn theo phim, `note`, người xem phim duyệt lại; phần lớn chỉ đối chiếu Wikipedia |
| Doomsday ra rạp 18/12/2026 làm dữ liệu cũ | Chắc chắn xảy ra | Sửa `data/multiverse-saga.json` rồi build |
| Vượt hạn mức băng thông | Trung bình | GitHub Pages giới hạn mềm 100 GB/tháng, khoảng 0,9 triệu lượt; chọn host không giới hạn |
| Bản quyền, nhãn hiệu | Trung bình | Không dùng poster, logo hay hình nhân vật; chân trang ghi không thuộc Marvel |
| Canvas tốn pin, vẽ trễ khi cuộn | Thấp | Dòng thời gian chuyển sang SVG vẽ một lần; canvas chỉ còn ở trang phim |

Circuit breaker, queue, retry, rate limit, autoscaling ở tầng ứng dụng: **không cần**, vì không có lời gọi phụ thuộc nào. Xem lại khi có API.

## 16. Implementation Priority

- **Phase 1, Quick wins (đã xong):** M1, M2, M3, M4.
- **Phase 2, Architecture:** M5, deploy sau CDN; tự host font.
- **Phase 3, Advanced:** nguồn cho từng liên kết `must` và `ending`; bộ 50 truy vấn có đáp án; V4 nếu LCP cần.
- **Phase 4, Experimental:** Story Curves (63 điểm) so mạch truyện với thứ tự chiếu; RUM khi có traffic thật.

## 17. 80% improvement với 20% effort

| # | Thay đổi | Problem | Evidence | Location | Strategy | Expected | Risk | Priority |
|---|---|---|---|---|---|---|---|---|
| 1 | Static host + CDN | Chưa deploy, một máy sẽ là điểm nghẽn | Huang, SOSP 2013 | `dist/` | Đẩy file, dùng cache mặc định | Estimated impact: phần lớn request không tới origin | Phụ thuộc nhà cung cấp | P0 |
| 2 | Nén sẵn + ETag | 1.438 KB thô | RFC 9111, RFC 7932, WProf | Cấu hình host | Bật Brotli, kiểm 304 | Đo được: giảm 78% byte | Thấp | P0 |
| 3 | Chặn build khi dữ liệu hỏng | Nhiều người sửa JSON | Shenoy 2022 | `build.mjs` | Chạy build và test trong CI | Đo được: chặn build khi thiếu file, bắt 1 liên kết ngược | Không bắt lỗi nội dung | Xong, thiếu CI |
| 4 | Nguồn cho từng khẳng định rủi ro | Không biết URL nào chứng minh câu nào | Amaral, JDIQ 2021 (B, 77) | `links[]`, `build.mjs`, `film()` | Thêm `source` cho link `must` trước (151 mục) | Estimated impact: duyệt nhanh hơn, dễ bắt lỗi hơn | Tốn công biên tập | P1 |
| 5 | Mở nhánh thay đồ thị toàn cục | 498 liên kết không đọc nổi | Yoghourdjian 2020; van Ham & Perer 2009 | `film()` | Tối đa 3 nhánh mỗi bên | Estimated impact: người xem hiểu liên kết trực tiếp | Mất toàn cảnh | Xong |

Mục 4 chỉ hạng B nên không nằm trong nhóm được khuyên triển khai ngay; tôi vẫn xếp vào top 5 vì sai nội dung là rủi ro lớn nhất của trang.

### Recommended Target Architecture

```mermaid
flowchart LR
  subgraph edit[Biên tập]
    J[data/*.json] --> B[build.mjs<br>kiểm ràng buộc]
    S[src/*] --> B
    T[test.mjs] --> CI
    B --> CI[CI]
  end
  CI -->|đạt| D[dist/index.html]
  CI -->|lỗi| J
  D --> E[CDN edge<br>Brotli, ETag]
  E -->|1 request| U[Trình duyệt]
  subgraph U2[Trong trình duyệt]
    R[route] --> V1[timeline]
    R --> V2[film]
    R --> V3[multiverse, character, listing]
    Q[search] --> R
  end
  U --> R
```

| Phần | Thiết kế |
|---|---|
| Storage | JSON trong git; lịch sử sửa chính là audit log |
| Cache | Edge và trình duyệt, kiểm lại bằng ETag |
| Queue | Không |
| Search | Trong trình duyệt, quét tuyến tính |
| AI layer | Không. Xem lại khi trên 20% truy vấn là câu mô tả |
| Observability | Analytics của host và kiểm URL sau deploy; RUM khi có traffic |
| Scaling | Thêm edge, do CDN lo. Tách dữ liệu khỏi HTML khi deploy (hiện khoảng 347 KB Brotli, đã vượt ngưỡng 150 KB) |

## References

Danh mục đầy đủ kèm authors, DOI, citation, GitHub: [P1-P3](research/search-data.md), [P4-P5](research/visualization.md), [P6-P7](research/performance-reliability.md).

Paper dẫn trong bản này: Damerau 1964 [10.1145/363958.363994](https://doi.org/10.1145/363958.363994) · BEIR 2021 [arXiv 2104.08663](https://arxiv.org/abs/2104.08663) · Shenoy 2022 [10.1016/j.websem.2021.100679](https://doi.org/10.1016/j.websem.2021.100679) · Amaral 2021 [10.1145/3484828](https://doi.org/10.1145/3484828) · Li 2012 [10.14778/2535568.2448943](https://doi.org/10.14778/2535568.2448943) · GRAIL 2010 [10.14778/1920841.1920879](https://doi.org/10.14778/1920841.1920879) · Di Bartolomeo 2020 [10.1145/3313831.3376237](https://doi.org/10.1145/3313831.3376237) · van Ham & Perer 2009 [10.1109/TVCG.2009.108](https://doi.org/10.1109/TVCG.2009.108) · Yoghourdjian 2020 [10.1109/TVCG.2020.3030459](https://doi.org/10.1109/TVCG.2020.3030459) · Huang 2013 [10.1145/2517349.2522722](https://doi.org/10.1145/2517349.2522722) · WProf 2013 [USENIX](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/wang_xiao) · [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111) · [RFC 7932](https://www.rfc-editor.org/rfc/rfc7932)
