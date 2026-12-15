# P6 + P7: Hiệu năng phân phối, độ tin cậy, mở rộng

Ngày tra cứu: **15/12/2026**. Phạm vi: `build.mjs` xuất một file `dist/index.html` tự chứa, không backend, DB, queue hay AI.

## Kết luận ngắn

1. **Áp dụng:** HTML tĩnh tự chứa, nén Brotli hoặc gzip, HTTP cache với ETag, đặt trên static hosting có CDN. Chừng này là đủ.
2. **Không áp dụng:** Polaris, Vroom, Muzeel, `immutable`, Maglev, TinyLFU, hedged request. Chúng giải các bài toán trang này không có.
3. **Không cần:** circuit breaker, queue, retry, rate limit ở tầng ứng dụng. Không có lời gọi phụ thuộc nào để bảo vệ.
4. **Để sau:** RUM, `stale-while-revalidate`, tách trang theo URL. Điều kiện bật lại ghi ở từng mục.

## Cách kiểm chứng

- **Đã mở PDF toàn văn, đọc chọn lọc các đoạn phương pháp và kết quả** (không đọc trọn từng trang; số dẫn ra đều lấy từ thân bài hoặc abstract của PDF)**:** Polaris, WProf, Vroom, Muzeel (bản arXiv), Facebook photo caching, The Tail at Scale, Maglev, TinyLFU (bản arXiv), Lacuna. Akamai cũng đọc theo cách này; không thấy thí nghiệm có đối chứng. Không kết quả nào được tái lập ở đây.
- **Chỉ đọc abstract:** *Brotli: A General-Purpose Data Compressor* (bản toàn văn không mở).
- **Citations:** OA = OpenAlex, S2 = Semantic Scholar, CR = Crossref, đều lấy qua API ngày 15/12/2026. Các nguồn đếm khác nhau nên không cộng lại.
- **CORE:** tra tại [portal.core.edu.au](https://portal.core.edu.au/conf-ranks/), bản ICORE2026. CORE đã dừng xếp hạng journal từ 02/2022, nên journal và RFC ghi N/A.
- **Điểm dễ ghi sai:** portal ghi **NSDI là "National: USA"**, không phải A*, ở cả ICORE2026 lẫn CORE2023. NSDI vẫn là hội nghị mạnh, nhưng tài liệu này ghi đúng nhãn của portal.
- **GitHub chính thức:** "Chưa xác minh được" nghĩa là không thấy liên kết mã nguồn khi rà paper, không khẳng định mã nguồn không tồn tại.

## Số đo trên dữ liệu của dự án

Lúc đo chỉ có `data/infinity.json` (23 phim, 116 nhân vật), trang chưa hoàn chỉnh. Node 26.6, Apple M4 Pro.

| Biến thể (JSON đã minify, 113.534 B) | Kích thước | So với gzip 6 | Thời gian nén (trung vị 15 lần) |
|---|---|---|---|
| gzip 6 | 31.170 B | mốc | 1,94 ms |
| gzip 9 | 31.037 B | -0,4% | 2,48 ms |
| Brotli 5 | 29.662 B | -4,8% | 1,27 ms |
| Brotli 11 | 26.627 B | **-14,6%** | 78,85 ms |

- `JSON.parse` toàn bộ phần trên: P50 0,127 / P95 0,184 / P99 0,230 ms. Trên điện thoại sẽ chậm hơn, chưa đo.
- **Ước lượng** cho 90 phim, 300 nhân vật (nhân tuyến tính riêng phim và nhân vật): khoảng 450 KB thô, **khoảng 95 KB Brotli 11**, chưa kể JS/CSS. Phải đo lại khi đủ dữ liệu.
- Nén riêng từng phim: trung vị khoảng 1,5 KB.

Tải 20.000 request, 50 kết nối, loopback, client và server chung một tiến trình Node (lần chạy thứ 2 trong 2 lần, kết quả gần nhau):

| Phục vụ | Body | req/s | P50 | P95 | P99 |
|---|---|---|---|---|---|
| Không nén | 113.588 B | 18.865 | 2,37 ms | 3,77 ms | 4,48 ms |
| gzip 6 nén sẵn | 31.221 B | 32.923 | 1,42 ms | 2,30 ms | 2,82 ms |
| Brotli 11 nén sẵn | 26.659 B | 34.022 | 1,38 ms | 2,19 ms | 2,57 ms |
| **Brotli 5 nén lại mỗi request** | 29.692 B | **833** | 59,48 ms | 64,44 ms | 67,77 ms |
| 304 (ETag khớp) | 0 B | 44.524 | 1,10 ms | 1,34 ms | 1,54 ms |

Nén sẵn cho thông lượng gấp khoảng 41 lần so với nén lại mỗi request (nén đồng bộ chặn event loop, nên đây là trường hợp xấu). Số này chỉ để so sánh biến thể: loopback không có mạng, TLS hay CDN, **không được dùng để hứa năng lực production**.

---

# P6. Hiệu năng phân phối và tải trang

## Hồ sơ nguồn

### 6.1 WProf
| Trường | Giá trị |
|---|---|
| Title | Demystifying Page Load Performance with WProf |
| Authors | Xiao Sophia Wang, Aruna Balasubramanian, Arvind Krishnamurthy, David Wetherall |
| Venue, Year | USENIX NSDI, 2013 |
| CORE | National: USA |
| Citations | OA 222, S2 221 |
| DOI / URL | Không thấy DOI / [USENIX](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/wang_xiao) |
| GitHub | Chưa xác minh được |
| Benchmark | 350 trang web, WebKit có gắn đo, phân tích đường găng |
| Kết quả | Tính toán chiếm 35% đường găng; JS đồng bộ chặn parse HTML. Cache giảm hơn 40% thời gian tải ở 50% số trang; giảm 65% lượt tải object nhưng chỉ 20% lượt tải trên đường găng |
| Đóng góp | Chỉ ra cái gì thực sự chặn tải trang, thay vì chỉ đếm byte |
| Production | Chưa xác minh được. Đây là công cụ nghiên cứu |
| Giới hạn | Trình duyệt năm 2013; tỉ lệ 35% không nên áp thẳng cho hôm nay |

### 6.2 Polaris
| Trường | Giá trị |
|---|---|
| Title | Polaris: Faster Page Loads Using Fine-grained Dependency Tracking |
| Authors | Ravi Netravali, Ameesh Goyal, James Mickens, Hari Balakrishnan |
| Venue, Year | USENIX NSDI, 2016 |
| CORE | National: USA |
| Citations | S2 144; OpenAlex không trả về đúng bản ghi |
| DOI / URL | Không thấy DOI / [USENIX](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/netravali) |
| GitHub | Chưa xác minh được |
| Benchmark | 200 trang trong Alexa Top 500, phát lại bằng Mahimahi, Firefox 40, RTT 25-500 ms, 1-25 Mbit/s |
| Kết quả | Thời gian tải giảm 34% (trung vị), 59% (P95) so với tải thường. Trang có đồ thị phụ thuộc phẳng như apple.com lại **chậm hơn 1-2%** |
| Đóng góp | Lập lịch tải tài nguyên theo phụ thuộc mịn trong JS và DOM |
| Production | Chưa xác minh được |
| Giới hạn | Scheduler thêm 36,5 KB ở trung vị; loại trang dùng `eval()`/`with` khỏi tập đo |

### 6.3 Vroom
| Trường | Giá trị |
|---|---|
| Title | Vroom: Accelerating the Mobile Web with Server-Aided Dependency Resolution |
| Authors | Vaspol Ruamviboonsuk, Ravi Netravali, Muhammed Uluyol, Harsha V. Madhyastha |
| Venue, Year | ACM SIGCOMM, 2017 |
| CORE | A* |
| Citations | OA 67, S2 62, CR 44 |
| DOI / URL | [10.1145/3098822.3098851](https://doi.org/10.1145/3098822.3098851) / [PDF tác giả](https://www.cs.princeton.edu/~ravian/publications/vroom.pdf) |
| GitHub | Chưa xác minh được |
| Benchmark | 50 trang News + 50 trang Sports, Nexus 6, LTE, phát lại Mahimahi |
| Kết quả | Trung vị 10,5 s xuống 5,1 s; so với baseline HTTP/2 là 7,3 s xuống 5,1 s |
| Đóng góp | Server gợi ý và push tài nguyên phụ thuộc, client vẫn tải trực tiếp từ từng domain |
| Production | Chưa xác minh được. HTTP/2 Push, một phần của thiết kế, [đã bị Chrome tắt từ bản 106](https://developer.chrome.com/blog/removing-push) |

### 6.4 Muzeel (chi phí JavaScript trên mobile)
| Trường | Giá trị |
|---|---|
| Title | Muzeel: assessing the impact of JavaScript dead code elimination on mobile web performance |
| Authors | Jesutofunmi Kupoluyi, Moumena Chaqfeh, Matteo Varvello, Russell Coke, Waleed Hashmi, Lakshmi Subramanian, Yasir Zaki |
| Venue, Year | ACM IMC, 2022 |
| CORE | A |
| Citations | OA 32, S2 27, CR 24 |
| DOI / URL | [10.1145/3517745.3561427](https://doi.org/10.1145/3517745.3561427) / [bản arXiv 2021, tên khác](https://arxiv.org/abs/2106.08948) |
| GitHub | [comnetsAD/Muzeel](https://github.com/comnetsAD/Muzeel) tồn tại; tư cách repo chính thức chưa xác minh từ paper |
| Benchmark | 40.000 trang (tiềm năng), 200 trang (hiệu năng), điện thoại Android thật, 3G/LTE/LTE+ |
| Kết quả | 70% hàm JS ở trang trung vị không dùng; tải nhanh hơn khoảng 30% trên máy yếu và 25% trên máy mạnh qua 3G. **Số lấy từ bản arXiv, chưa đối chiếu bản IMC** |
| Production | Chưa xác minh được |

**Bằng chứng ngược:** Malavolta và cộng sự, *JavaScript Dead Code Identification, Elimination, and Empirical Assessment*, IEEE TSE 2023 (CORE N/A; OA 38, S2 20, CR 22; [10.1109/TSE.2023.3267848](https://doi.org/10.1109/TSE.2023.3267848)), đo 30 web app: page load giảm có ý nghĩa thống kê nhưng **effect size nhỏ**, còn First Contentful Paint **không cải thiện rõ**. Bớt JS là đúng, nhưng không nên hứa 30%.

### 6.5 Brotli
| Trường | Paper | Chuẩn |
|---|---|---|
| Title | Brotli: A General-Purpose Data Compressor | RFC 7932: Brotli Compressed Data Format |
| Authors | Jyrki Alakuijala, Andrea Farruggia, Paolo Ferragina, Eugene Kliuchnikov, Robert Obryk, Zoltan Szabadka, Lode Vandevenne | J. Alakuijala, Z. Szabadka |
| Venue, Year | ACM TOIS 37(1), 12/2018 | IETF, 07/2016 |
| CORE | N/A | N/A |
| Citations | OA 169, CR 101, S2 92 | OA 103, CR 60 |
| DOI | [10.1145/3231935](https://doi.org/10.1145/3231935) | [10.17487/RFC7932](https://www.rfc-editor.org/rfc/rfc7932) |
| Benchmark | Chưa xác minh được số liệu, chỉ đọc [abstract](https://research.google/pubs/brotli-a-general-purpose-data-compressor/) | RFC không có benchmark hiệu năng |
| Đóng góp | Mô tả và phân tích định dạng cùng encoder | Định nghĩa định dạng |

GitHub chính thức: [google/brotli](https://github.com/google/brotli). Production: [Web Almanac 2025, chương CDN](https://almanac.httparchive.org/en/2025/cdn) ghi origin dùng Brotli cho 39% và gzip cho 61% request được nén. Almanac nêu Brotli nén tốt hơn gzip 20-26%; **dữ liệu của dự án này chỉ đo được 14,6%**.

### 6.6 HTTP Caching và immutable
| Trường | RFC 9111 | RFC 8246 |
|---|---|---|
| Title | HTTP Caching | HTTP Immutable Responses |
| Authors | R. Fielding, M. Nottingham, J. Reschke | P. McManus |
| Year | 06/2022 | 09/2017 |
| Venue, CORE | IETF, N/A | IETF, N/A |
| Citations | OA 30, CR 8 | OA 1, CR 0 |
| DOI | [10.17487/RFC9111](https://www.rfc-editor.org/rfc/rfc9111) | [10.17487/RFC8246](https://www.rfc-editor.org/rfc/rfc8246) |
| Benchmark | Không có; bằng chứng thực nghiệm lấy từ WProf và SOSP'13 | Không có |
| Đóng góp | Freshness, validation bằng ETag, gộp request | Bỏ revalidate khi reload trong lúc response còn fresh |
| Production | Trình duyệt và CDN, ví dụ [Cloudflare](https://developers.cloudflare.com/cache/concepts/cache-control/) | Firefox 49+, Safari 11+; [MDN BCD](https://github.com/mdn/browser-compat-data/blob/main/http/headers/Cache-Control.json) ghi **Chrome chưa hỗ trợ** |

GitHub: không áp dụng cho RFC.

### 6.7 Nguồn kỹ thuật: Core Web Vitals, static và SPA
- [web.dev](https://web.dev/articles/vitals): LCP tối đa 2,5 s, INP tối đa 200 ms, CLS tối đa 0,1, tính ở **P75**, tách mobile và desktop.
- [web.dev, Rendering on the Web](https://web.dev/articles/rendering-on-the-web): static rendering cho FCP nhanh, TTFB ổn định, TBT/INP thấp **nếu giới hạn JS phía client**. Nhược điểm là phải sinh một file cho mỗi URL.
- Đây là tài liệu kỹ thuật của Google, không phải paper phản biện. Không tìm được paper hạng cao so sánh trực tiếp static và SPA ở quy mô này; các paper tìm thấy chưa đủ mạnh để dẫn.

## Bảng so sánh P6

Các bài đo trên tập và mốc khác nhau, **không xếp hạng chéo bằng cột Latency**. Accuracy gain là N/A cho mọi dòng vì đây không phải bài toán dự đoán.

| Method | Paper/nguồn | Venue | Year | CORE | Citations | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| HTTP cache + ETag | RFC 9111; WProf | IETF; NSDI | 2022; 2013 | N/A; National: USA | OA 30; 222 | N/A | WProf: giảm hơn 40% ở 50% trang; 304 có body 0 B | Rất thấp | Có |
| Brotli | Alakuijala và cộng sự; RFC 7932 | TOIS; IETF | 2018; 2016 | N/A | OA 169; 103 | N/A | Đo ở đây: byte giảm 14,6% so với gzip 6 | Rất thấp | Có |
| HTML tĩnh tự chứa, ít JS | WProf; web.dev | NSDI; tài liệu | 2013 | National: USA; N/A | OA 222; N/A | N/A | Chưa đo trên trang thật | Thấp | Có |
| Loại dead code tự động | Muzeel | IMC | 2022 | A | OA 32 | N/A | Nhanh hơn 25-30% trên 3G (arXiv) | Cao | Chưa xác minh được |
| `immutable` | RFC 8246 | IETF | 2017 | N/A | OA 1 | N/A | Bỏ một lần revalidate khi reload | Thấp | Một phần (không có Chrome) |
| Polaris | Netravali và cộng sự | NSDI | 2016 | National: USA | S2 144 | N/A | Giảm 34% trung vị, 59% P95 | Rất cao | Không có bằng chứng |
| Vroom | Ruamviboonsuk và cộng sự | SIGCOMM | 2017 | A* | OA 67 | N/A | 7,3 s xuống 5,1 s so với HTTP/2 | Rất cao | Không có bằng chứng |

## Chấm điểm P6

Điểm là **đánh giá của người viết cho riêng trang này**, không phải chất lượng tuyệt đối của paper. Cột phức tạp: càng dễ càng cao điểm.

| Method | Khoa học /20 | Thực nghiệm /20 | Production /15 | Cải thiện /15 | Tương thích /15 | Dễ làm /10 | Bảo trì /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| HTTP cache + ETag | 18 | 14 | 15 | 13 | 15 | 10 | 5 | **90** | S |
| Brotli | 18 | 15 | 15 | 10 | 15 | 9 | 5 | **87** | A |
| HTML tĩnh tự chứa, ít JS | 16 | 14 | 14 | 12 | 15 | 9 | 5 | **85** | A |
| Muzeel | 17 | 17 | 3 | 4 | 7 | 5 | 3 | **56** | C |
| `immutable` | 14 | 4 | 9 | 2 | 6 | 8 | 4 | **47** | C |
| Polaris | 17 | 18 | 2 | 4 | 2 | 2 | 1 | **46** | C |
| Vroom | 19 | 18 | 2 | 3 | 1 | 1 | 1 | **45** | C |

## Trade-off và quyết định P6

| Phương án | Quyết định | Lý do và cái giá |
|---|---|---|
| HTML tự chứa | **ÁP DỤNG** | Một request, không có chuỗi phụ thuộc. Giá: sửa một chữ là người quay lại tải lại toàn bộ khoảng 100 KB |
| Brotli | **ÁP DỤNG** | Static hosting thường tự nén, khi đó không viết gì thêm. Tự host thì nén mức 11 lúc build, giữ gzip dự phòng, không nén mỗi request |
| ETag + revalidate | **ÁP DỤNG** | Nội dung luôn mới, lần sau chỉ tốn một round trip. Giá: vẫn phải chờ round trip đó |
| `immutable` | **KHÔNG** | Chỉ hợp với URL có hash. `index.html` giữ nguyên URL, đặt vào là người dùng kẹt bản cũ. Xét lại nếu tách asset có hash |
| Polaris, Vroom | **KHÔNG** | Trang một request không có đồ thị tài nguyên để lập lịch. Riêng scheduler của Polaris đã 36,5 KB |
| Muzeel | **KHÔNG** | Không có thư viện bên thứ ba để cắt. Lấy bài học (ít JS), không lấy công cụ |
| SPA framework + API | **KHÔNG** | Thêm JS và round trip, không đổi lại lợi ích nào ở quy mô này |
| Sinh HTML riêng cho từng phim | **CHƯA** | Làm khi cần SEO, preview khi chia sẻ link, hoặc vượt ngân sách. Giá: hàng trăm file và chuyển trang có tải mạng |

Việc nên giữ trong `src/index.html`: đặt khung trang và tiêu đề trước khối dữ liệu; dữ liệu trong `<script type="application/json">`; script ở cuối `body`. WProf cho thấy JS đồng bộ chặn parse HTML.

---

# P7. Độ tin cậy, mở rộng, quan sát

## Hồ sơ nguồn

### 7.1 An analysis of Facebook photo caching
| Trường | Giá trị |
|---|---|
| Authors | Qi Huang, Ken Birman, Robbert van Renesse, Wyatt Lloyd, Sanjeev Kumar, Harry C. Li |
| Venue, Year | ACM SOSP, 2013 |
| CORE | A* |
| Citations | OA 273, S2 295, CR 160 |
| DOI / URL | [10.1145/2517349.2522722](https://doi.org/10.1145/2517349.2522722) / [PDF](https://www.sigops.org/s/conferences/sosp/2013/papers/p167-huang.pdf) |
| GitHub | Chưa xác minh được |
| Benchmark | Trace production 77,2 triệu request, hơn 1 triệu ảnh, trong một tháng |
| Kết quả | Browser cache phục vụ 65,5%, Edge 20,0%, Origin cache 4,6%, backend 9,9%. Mô phỏng ở Edge San Jose: S4LRU tăng hit ratio 8,5 điểm % so với FIFO, giảm 20,8% request xuống dưới |
| Đóng góp | Định lượng từng tầng cache trên traffic thật |
| Production | Có: chính hệ thống được đo là production của Facebook. Việc triển khai S4LRU sau đó chưa xác minh |

### 7.2 The Akamai network
| Trường | Giá trị |
|---|---|
| Title | The Akamai network: a platform for high-performance internet applications |
| Authors | Erik Nygren, Ramesh K. Sitaraman, Jennifer Sun |
| Venue, Year | ACM SIGOPS Operating Systems Review 44(3), 2010 |
| CORE | N/A |
| Citations | OA 916, S2 851, CR 596 |
| DOI / URL | [10.1145/1842733.1842736](https://doi.org/10.1145/1842733.1842736) / [PDF](https://www.cs.bu.edu/~jappavoo/Resources/451/papers/akamai.pdf) |
| GitHub | Chưa xác minh được (hệ thống thương mại) |
| Benchmark | Không có thí nghiệm đối chứng; số cải thiện là báo cáo khách hàng của chính Akamai |
| Đóng góp | Kiến trúc CDN, tiered distribution, đưa nội dung lại gần người dùng |
| Production | Có: hơn 61.000 server, gần 1.000 mạng, 70 quốc gia (số năm 2010) |

### 7.3 The Tail at Scale
| Trường | Giá trị |
|---|---|
| Authors | Jeffrey Dean, Luiz André Barroso |
| Venue, Year | Communications of the ACM 56(2), 2013 |
| CORE | N/A |
| Citations | OA 2682, S2 2282, CR 1671 |
| DOI / URL | [10.1145/2408776.2408794](https://doi.org/10.1145/2408776.2408794) / [PDF](https://www.barroso.org/publications/TheTailAtScale.pdf) |
| GitHub | Chưa xác minh được |
| Benchmark | Đọc 1.000 key BigTable trên 100 server |
| Kết quả | Hedged request sau 10 ms: P99,9 từ 1.800 ms xuống 74 ms, thêm 2% request. Fan-out 100 server, mỗi server chậm 1%: 63% request bị chậm |
| Đóng góp | Giải thích và giảm độ trễ đuôi trong hệ fan-out |
| Production | Có, số liệu từ hệ thống Google; bài thiên về tổng kết kinh nghiệm hơn là thí nghiệm kiểm soát |

### 7.4 Maglev
| Trường | Giá trị |
|---|---|
| Title | Maglev: A Fast and Reliable Software Network Load Balancer |
| Authors | Danielle E. Eisenbud, Cheng Yi, Carlo Contavalli, Cody Smith, Roman Kononov, Eric Mann-Hielscher, Ardas Cilingiroglu, Bin Cheyney, Wentao Shang, Jinnah Dylan Hosein |
| Venue, Year | USENIX NSDI, 2016 |
| CORE | National: USA |
| Citations | S2 375; OpenAlex không trả về đúng bản ghi |
| DOI / URL | Không thấy DOI / [USENIX](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/eisenbud) |
| GitHub | Chưa xác minh được |
| Benchmark | Cụm production 458 endpoint, cùng microbenchmark |
| Kết quả | Một máy làm đầy link 10 Gbps với gói nhỏ; hệ số biến thiên tải phần lớn 6-7% |
| Đóng góp | Load balancer phần mềm với consistent hashing và connection tracking |
| Production | Có: paper ghi phục vụ Google từ 2008 |

### 7.5 TinyLFU
| Trường | Giá trị |
|---|---|
| Title | TinyLFU: A Highly Efficient Cache Admission Policy |
| Authors | Gil Einziger, Roy Friedman, Ben Manes |
| Venue, Year | ACM Transactions on Storage 13(4), 2017 (bản trước: PDP 2014) |
| CORE | N/A (journal); PDP: C |
| Citations | OA 227, CR 156 cho bản TOS; S2 312 nhưng S2 gộp với bản 2014 |
| DOI / URL | [10.1145/3149371](https://doi.org/10.1145/3149371) / [arXiv](https://arxiv.org/abs/1512.00727) |
| GitHub | [ben-manes/caffeine](https://github.com/ben-manes/caffeine), paper dẫn trực tiếp |
| Benchmark | Trace YouTube, Wikipedia, OLTP, search, v.v.; so với LRU, ARC, LIRS |
| Kết quả | W-TinyLFU bằng hoặc hơn đối thủ trên các trace đã thử, nhưng trace OLTP cần cửa sổ 20% thay vì mặc định 1% |
| Đóng góp | Lọc object trước khi cho vào cache bằng tần suất xấp xỉ, tốn ít bộ nhớ |
| Production | Có: README của Caffeine liệt kê Cassandra, Kafka, HBase, Solr |

### 7.6 RFC 5861
| Trường | Giá trị |
|---|---|
| Title | HTTP Cache-Control Extensions for Stale Content |
| Authors | M. Nottingham |
| Venue, Year | IETF (Informational), 05/2010 |
| CORE | N/A |
| Citations | OA 15, CR 7 |
| DOI | [10.17487/RFC5861](https://www.rfc-editor.org/rfc/rfc5861) |
| GitHub, Benchmark | Không áp dụng; RFC không có số đo |
| Đóng góp | `stale-while-revalidate` trả bản cũ trong lúc làm mới nền; `stale-if-error` dùng bản cũ khi origin lỗi 500/502/503/504 |
| Production | [Cloudflare](https://developers.cloudflare.com/cache/concepts/revalidation/) revalidate bất đồng bộ; MDN BCD ghi SWR có ở Chrome 75+, Firefox 68+, Safari 14+ |

**Bẫy cấu hình:** Cloudflare ghi rõ `s-maxage` làm `stale-while-revalidate` **mất tác dụng**. Không ghép hai chỉ thị này.

### 7.7 Request coalescing và RUM
- **Coalescing** đã nằm trong RFC 9111 mục 4 ("collapse requests"). [CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html) gộp request đồng thời cùng cache key; nginx có [`proxy_cache_lock`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_cache_lock), mặc định tắt. Không viết code cho việc này.
- **RUM:** [GoogleChrome/web-vitals](https://github.com/GoogleChrome/web-vitals), khoảng 3 KB Brotli, đo LCP/INP/CLS trên người dùng thật. Không tìm được paper gốc đủ mạnh cho thư viện này; nguồn là tài liệu kỹ thuật.

## Bảng so sánh P7

| Method | Paper/nguồn | Venue | Year | CORE | Citations | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Static hosting + CDN | Huang và cộng sự; Nygren và cộng sự | SOSP; OSR | 2013; 2010 | A*; N/A | OA 273; 916 | N/A | 85,5% request dừng ở browser + edge (ảnh Facebook) | Rất thấp | Có |
| Request coalescing | RFC 9111; tài liệu CloudFront, nginx | IETF | 2022 | N/A | OA 30 | N/A | Giảm tải origin; chưa có số đo | Không viết code | Có |
| SWR / stale-if-error | RFC 5861 | IETF | 2010 | N/A | OA 15 | N/A | Ẩn thời gian chờ revalidate; chưa có số đo | Thấp | Có |
| RUM web-vitals | Tài liệu Google | N/A | N/A | N/A | N/A | N/A | Không tăng tốc, chỉ đo | Trung bình (cần nơi nhận) | Có |
| TinyLFU | Einziger và cộng sự | TOS | 2017 | N/A | OA 227 | Hit ratio bằng hoặc hơn LRU/ARC/LIRS trên trace của paper | Không áp dụng | Cao | Có (Caffeine) |
| Maglev | Eisenbud và cộng sự | NSDI | 2016 | National: USA | S2 375 | N/A | Line rate 10 Gbps | Rất cao | Có (Google) |
| Hedged request | Dean, Barroso | CACM | 2013 | N/A | OA 2682 | N/A | P99,9 từ 1.800 xuống 74 ms trong BigTable | Cao | Có (Google) |

## Chấm điểm P7

| Method | Khoa học /20 | Thực nghiệm /20 | Production /15 | Cải thiện /15 | Tương thích /15 | Dễ làm /10 | Bảo trì /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| Static hosting + CDN | 18 | 18 | 15 | 14 | 15 | 9 | 5 | **94** | S |
| Request coalescing | 17 | 8 | 15 | 8 | 14 | 10 | 5 | **77** | B |
| SWR / stale-if-error | 16 | 6 | 13 | 7 | 13 | 9 | 5 | **69** | C |
| RUM web-vitals | 15 | 12 | 14 | 4 | 12 | 7 | 4 | **68** | C |
| TinyLFU | 17 | 17 | 14 | 1 | 2 | 3 | 3 | **57** | C |
| Maglev | 17 | 18 | 15 | 1 | 1 | 1 | 1 | **54** | C |
| Hedged request | 18 | 15 | 13 | 1 | 2 | 2 | 1 | **52** | C |

## Trade-off và quyết định P7

| Phương án | Quyết định | Lý do và cái giá |
|---|---|---|
| Static hosting + CDN | **ÁP DỤNG** | Nhà cung cấp lo scale, TLS và failover. Giá: phụ thuộc một nhà cung cấp; giảm rủi ro bằng cách giữ `dist/` triển khai được ở nơi khác |
| Coalescing | **ÁP DỤNG, không viết code** | Chỉ có ý nghĩa nếu có origin phía sau CDN |
| SWR / `stale-if-error` | **KHÔNG lúc này** | Cloudflare Pages giữ asset trên CDN tới lần deploy sau và khuyên đừng tự đặt cache. Bật nếu tự chạy origin sau CDN; giá là người dùng có thể thấy bản cũ |
| RUM | **CHƯA** | Cần endpoint nhận dữ liệu, tức là thêm backend và trách nhiệm riêng tư. Đo lab trước; bật khi có traffic thật và có người đọc số |
| TinyLFU | **KHÔNG** | Mỗi edge chỉ cache một file, không có gì để chọn giữ hay bỏ |
| Maglev | **KHÔNG** | Việc của nhà cung cấp CDN |
| Hedged request | **KHÔNG** | Không có fan-out; gửi đôi request chỉ tốn băng thông |

## Các mẫu độ tin cậy quen thuộc có cần không?

| Mẫu | Cần? | Vì sao | Khi nào cần |
|---|---|---|---|
| Circuit breaker | Không | Không gọi dịch vụ nào có thể hỏng dây chuyền | Trang gọi API bên ngoài lúc chạy |
| Queue | Không | Không có công việc ghi hay xử lý nền | Có form, import hoặc tác vụ dài |
| Retry trong ứng dụng | Không | Sau khi HTML về, trang không còn request nào. HTML lỗi thì JS cũng chưa chạy để retry | Tách dữ liệu thành file tải sau: retry 1 lần có jitter và nút thử lại |
| Rate limit trong ứng dụng | Không | Không có code phía server để đặt vào | Có API; chống lạm dụng file tĩnh để CDN lo |
| Autoscaling, load balancer | Không tự làm | CDN đảm nhiệm | Tự chạy origin |
| Health check | Có, tối thiểu | Kiểm tra URL trả 200 và có nội dung sau mỗi deploy | Ngay khi có domain |
| Rollback | Có | Lỗi nội dung hoặc build là rủi ro thực tế nhất, không phải quá tải | Ngay lần deploy đầu; giữ bản `dist/` trước |

## Traffic lớn nghĩa là gì ở đây

Giả định 110 KB mỗi lượt tải mới:
- 1 triệu lượt/ngày là trung bình khoảng 11,6 req/s. Nếu đỉnh gấp 10 lần thì khoảng 116 req/s.
- 1 triệu lượt tải mới tốn khoảng 110 GB. **Nút thắt là băng thông và hạn mức gói, không phải CPU.**
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) có giới hạn mềm 100 GB/tháng, nên khoảng 0,9 triệu lượt tải mới/tháng là chạm.
- [Cloudflare Pages](https://developers.cloudflare.com/pages/functions/pricing/) ghi request tới asset tĩnh miễn phí và không giới hạn. Mặc định trả `Cache-Control: public, max-age=0, must-revalidate`, khớp với phương án ETag ở trên.
- Nếu dùng CDN Cloudflare trước origin riêng: mặc định [không cache HTML](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/), phải bật bằng Cache Rule.

**Đề xuất:** Cloudflare Pages hoặc host tĩnh tương đương, giữ cấu hình cache mặc định. Đây là lựa chọn kỹ thuật theo tài liệu; chưa deploy thử, chưa kiểm tra điều khoản sử dụng.

---

# Ngân sách hiệu năng

Mốc Core Web Vitals là của Google. Các ngưỡng còn lại do tài liệu này đặt, dựa trên ước lượng khoảng 95 KB dữ liệu nén, và cần chỉnh lại sau lần đo đầu với đủ dữ liệu.

| Chỉ số | Mục tiêu | Vượt thì dừng | Điều kiện |
|---|---|---|---|
| `index.html`, Brotli 11 | 130 KB | 150 KB | Sau build |
| `index.html`, gzip 6 (dự phòng) | 150 KB | 175 KB | Sau build |
| JS + CSS tự viết, Brotli | 20 KB | 30 KB | Sau build |
| Request để dùng được trang | 1 | 2 | Không tính favicon |
| Script và font bên thứ ba | 0 | 0 | |
| LCP | P75 tối đa 2,0 s | 2,5 s | Lighthouse mobile mặc định |
| TBT (lab) | P75 tối đa 100 ms | 200 ms | CPU chậm 4x |
| INP (người dùng thật) | P75 tối đa 200 ms | 200 ms | Chỉ khi có RUM |
| CLS | P75 tối đa 0,05 | 0,1 | |
| TTFB, cache hit | P75 tối đa 200 ms | 500 ms | Từ Việt Nam |
| Lọc và tìm kiếm | P95 tối đa 50 ms | 100 ms | CPU chậm 4x |

Kiểm tra tính hợp lý: 130 KB ở 1.638 Kbps (Slow 4G của Lighthouse) mất khoảng 0,65 s truyền, cộng vài round trip 150 ms. Mục tiêu LCP 2,0 s khả thi trên giấy, **chưa đo**. Để so sánh, HTML trung vị trên mobile theo [Web Almanac 2025](https://almanac.httparchive.org/en/2025/page-weight) là 33 KB, còn cả trang chủ mobile trung vị khoảng 2,6 MB: HTML ở đây nặng, tổng trang lại nhẹ.

**Nếu vượt 150 KB:** tách phần dài (tiểu sử, kết cục) ra một file có hash, tải khi mở. Chỉ lúc đó `immutable` và một lần retry mới có lý do tồn tại.

# Benchmark plan

## Biến thể

Đổi một yếu tố mỗi lần, cùng dữ liệu.

| Mã | Biến thể | Trả lời câu hỏi |
|---|---|---|
| B0 | HTML tự chứa, không nén, không cache | Mốc |
| V1 | B0 + gzip 6 | Nén cơ bản lợi bao nhiêu? |
| V2 | B0 + Brotli 11 | Brotli có đáng hơn gzip? |
| V3 | V2 + ETag, tải lần hai | Người quay lại được gì? |
| V4 | V2 + HTML danh sách render sẵn | Render sẵn có cải thiện LCP đủ bù phần tăng kích thước? |
| V5 | V2 + dữ liệu ở file riêng | Tách file có lợi, hay chỉ thêm round trip? |

**Quy tắc quyết định:** giữ V4 hoặc V5 chỉ khi P75 LCP giảm ít nhất 100 ms và không chỉ số nào vượt ngân sách. Nếu chênh lệch nhỏ hơn dao động giữa hai lượt đo cùng biến thể, coi như không khác và chọn bản đơn giản.

## 1. Kích thước

```bash
node build.mjs
wc -c < dist/index.html
gzip -6 -c dist/index.html | wc -c
brotli -q 11 -c dist/index.html | wc -c
```

## 2. Tải trang P50/P75/P95/P99

Cần Chrome và Node 22 trở lên. Chạy tuần tự, vì Lighthouse khuyên không chạy song song trên cùng máy. Xen kẽ thứ tự biến thể để giảm sai lệch do máy nóng.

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

Với 20 lần, P99 chỉ là giá trị lớn nhất. Cần ít nhất 100 lần, và ngay cả vậy P99 vẫn nhiễu. P95/P99 trong lab là dao động của máy đo, **không phải đuôi của người dùng thật**.

Lighthouse xóa cache trước mỗi lượt nên V3 không đo được bằng lệnh trên; dùng mục 3 và tab Network của DevTools.

## 3. TTFB, nén và cache trên CDN

```bash
curl -sI -H 'Accept-Encoding: br, gzip' "$URL" | grep -iE 'cache-control|etag|content-encoding|age|cf-cache-status'

for i in $(seq 1 200); do
  curl -so /dev/null -H 'Accept-Encoding: br' -w '%{time_starttransfer}\n' "$URL"; sleep 0.2
done | sort -n | awk '{a[NR]=$1} function p(q, i){i=int(NR*q); if(i<NR*q)i++; return a[i]*1000}
  END{printf "TTFB P50=%.0f P95=%.0f P99=%.0f ms\n", p(.5), p(.95), p(.99)}'

ETAG=$(curl -sI -H 'Accept-Encoding: br' "$URL" | awk 'tolower($1)=="etag:"{sub(/\r$/,""); print $2}')
curl -so /dev/null -H 'Accept-Encoding: br' -H "If-None-Match: $ETAG" -w '%{http_code} %{size_download} B\n' "$URL"
```

Dòng cuối phải in `304 0 B`. Mỗi lần `curl` mở kết nối mới nên TTFB gồm cả DNS và TLS.

## 4. So sánh cách phục vụ dưới tải

Script đã tạo bảng số đo ở trên, không cần cài gì. Lưu thành `load.mjs`, chạy `node load.mjs dist/index.html`.

```js
// node load.mjs dist/index.html : so sánh 5 biến thể phục vụ cùng một file, in P50/P95/P99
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

**Không bắn tải vào CDN dùng chung** nếu chưa được nhà cung cấp cho phép. Năng lực của CDN lấy từ tài liệu và log của họ.

## 5. Quan sát khi đã chạy thật

Bắt đầu bằng số có sẵn từ host: số request, băng thông, tỉ lệ 4xx/5xx. Kiểm tra sau deploy: `curl -fsS "$URL" | grep -q '<title>'`. Chỉ thêm `web-vitals` khi lab đạt mà người dùng vẫn báo chậm; khi đó báo cáo P75 theo chuẩn, kèm P95/P99 và tách mobile với desktop.

# Chưa xác minh được

- Toàn văn và số liệu benchmark của paper Brotli (chỉ đọc abstract).
- Số của Muzeel trong bản IMC 2022; số dẫn ở đây từ bản arXiv 2021.
- Bản in của TinyLFU trên ACM TOS; phần thực nghiệm đọc từ bản arXiv.
- GitHub chính thức và production adoption của WProf, Polaris, Vroom; GitHub của Maglev và The Tail at Scale; tư cách chính thức của repo Muzeel.
- Citations OpenAlex của Polaris và Maglev. DBLP không tra trực tiếp được vì trang chặn bot; mã DBLP của các paper NSDI chỉ xác nhận gián tiếp qua Semantic Scholar.
- Mức Brotli mà Cloudflare Pages dùng, và header ETag thực tế, vì chưa deploy.
- Paper hạng cao so sánh trực tiếp static pre-render với SPA, và benchmark học thuật riêng cho RFC 5861/8246.
- LCP, TBT, INP, CLS của chính trang này: lúc viết, giao diện chưa xong và dữ liệu mới có 23 phim.
- Các lệnh Lighthouse và `curl` tới CDN chưa chạy vì chưa có trang. Đã chạy thử: `load.mjs`, phép nén, và đoạn tính percentile (với file giả).
