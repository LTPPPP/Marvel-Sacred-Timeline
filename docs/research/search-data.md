# Tìm kiếm, chất lượng dữ liệu và thứ tự phụ thuộc cho web tra cứu Marvel

Ngày khảo sát: 15/12/2026. Quy mô giả định: ~90 phim, ~300 nhân vật, ~500 link có hướng, JSON build bằng Node, chạy trong trình duyệt.

## Kết luận nhanh

| Bài toán | Dùng | Không dùng ở quy mô này |
|---|---|---|
| P1 Tìm kiếm | Quét tuyến tính + bỏ dấu (xử lý riêng `đ`) + tiền tố + edit distance; không có kết quả thì dùng trigram | BM25 làm bộ chấm chính, trie mờ, dense vector, RRF |
| P2 Dữ liệu | Script kiểm ràng buộc lúc build (lỗi/cảnh báo/gợi ý), nguồn cho từng khẳng định rủi ro, giữ mâu thuẫn để người duyệt | Bộ máy SHACL/RDF, nanopublication đầy đủ, truth discovery |
| P3 Đồ thị | Kahn để sắp thứ tự và bắt vòng, DFS khi cần, transitive reduction chỉ để vẽ | Chỉ mục reachability, sắp xếp topo động, lưu closure |

Lý do chung: các paper nổi tiếng nhất ở đây giải quyết chi phí khi có hàng triệu bản ghi. Dự án này nhỏ hơn 3-5 bậc, nên phần đáng đầu tư là chuẩn hoá chữ, bí danh và quy tắc dữ liệu.

## Cách đọc tài liệu này

- **Trích dẫn**: OA = OpenAlex, CR = Crossref, lấy qua API ngày 15/12/2026. Hai nguồn đếm khác nhau nên luôn ghi cả hai.
- **CORE**: tra [portal.core.edu.au](https://portal.core.edu.au/conf-ranks/), bản ICORE2026. SIGIR, WWW, SIGMOD, KDD, VLDB, NeurIPS = A*; CIKM, ISWC = A. Đây là hạng hiện tại, không phải hạng vào năm paper ra đời. PVLDB và các tạp chí: N/A.
- **Mức đọc**: "Thực nghiệm" = đã đọc phần thực nghiệm trong PDF. "Abstract" = chỉ đọc abstract. "Metadata" = chỉ xác minh thông tin thư mục, không dựa vào nội dung.
- **Đo tại chỗ**: số do người viết tự đo, không phải của paper. Máy Mac arm64, Node v26.6.0. Chưa đo trên điện thoại hay trình duyệt.
- **Điểm 0-100** là đánh giá chủ quan cho riêng dự án này. "Cải thiện" chấm theo lợi ích ở ~90 phim, không phải lợi ích trong paper.
- Con số giữa các paper khác tập dữ liệu và phần cứng, không so trực tiếp với nhau.

---

## P1. Tìm kiếm trên corpus nhỏ

### Paper đã xác minh

**1. A technique for computer detection and correction of spelling errors**
- Authors: Fred J. Damerau. Năm 1964. Venue: Communications of the ACM 7(3), 171-176. CORE: N/A.
- Citations: OA 2152, CR 1015. DOI/URL: [10.1145/363958.363994](https://doi.org/10.1145/363958.363994). GitHub: không tìm thấy bản chính thức (paper 1964). Benchmark: Chưa xác minh được.
- Mức đọc: Metadata.
- Đóng góp (kiến thức chuẩn, chưa đọc toàn văn): nền của khoảng cách Damerau, tính cả lỗi đảo hai chữ cạnh nhau.
- Production: [`FuzzyQuery` của Lucene](https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/search/FuzzyQuery.java) ghi rõ dùng Damerau-Levenshtein (optimal string alignment, OSA), mặc định đến giới hạn sửa tối đa của thư viện.

**2. The Probabilistic Relevance Framework: BM25 and Beyond**
- Authors: Stephen Robertson, Hugo Zaragoza. Năm 2009. Venue: Foundations and Trends in Information Retrieval 4(1-2), 1-174. CORE: N/A.
- Citations: OA 8680, CR 3009. DOI/URL: [10.1561/1500000019](https://doi.org/10.1561/1500000019). GitHub: Chưa xác minh được. Benchmark: Chưa xác minh được.
- Mức đọc: Metadata (PDF trên trang tác giả tải về bị hỏng).
- Đóng góp: tổng kết khung xác suất dẫn tới BM25.
- Production: Lucene dùng [`BM25Similarity` làm mặc định](https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/search/IndexSearcher.java) với k1 = 1,2 và b = 0,75.

**3. Simple BM25 extension to multiple weighted fields**
- Authors: Stephen Robertson, Hugo Zaragoza, Michael Taylor. Năm 2004. Venue: CIKM 2004, 42-49. CORE: A.
- Citations: OA 873, CR 438. DOI/URL: [10.1145/1031171.1031181](https://doi.org/10.1145/1031171.1031181). GitHub: Chưa xác minh được.
- Mức đọc: Abstract. Benchmark (theo abstract): Reuters Vol1, TREC dotGov. Con số cải thiện: Chưa xác minh được.
- Đóng góp: nhân trọng số từng trường vào tần suất từ **trước** khi bão hoà, thay vì cộng điểm BM25 của từng trường.
- Production: [`CombinedFieldQuery` của Lucene](https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/search/CombinedFieldQuery.java) ghi dựa trên BM25F.

**4. Efficient interactive fuzzy keyword search**
- Authors: Shengyue Ji, Guoliang Li, Chen Li, Jianhua Feng. Năm 2009. Venue: WWW 2009, 371-380. CORE: A*.
- Citations: OA 209, CR 117. DOI: [10.1145/1526709.1526760](https://doi.org/10.1145/1526709.1526760). [PDF](https://dmice.ohsu.edu/bedricks/courses/cs655/pdf/readings/2009_Ji.pdf). GitHub: Chưa xác minh được.
- Mức đọc: Thực nghiệm. Benchmark: DBLP (~1 triệu bản ghi), MEDLINE (~4 triệu).
- Đóng góp: duyệt trie tăng dần theo từng phím, chấp nhận lỗi ngay trên tiền tố.
- Kết quả: 4 triệu bản ghi, truy vấn đúng xong trong 20 ms, có lỗi trong 55 ms. Sáu truy vấn mẫu tiết kiệm 40-60% số phím gõ. Mẫu sáu truy vấn là rất nhỏ.
- Production: paper nêu nguyên mẫu DBLP và PubMed do tác giả chạy. Việc dùng thương mại: Chưa xác minh được.

**5. Efficient and Effective Query Auto-Completion**
- Authors: Simon Gog, Giulio Ermanno Pibiri, Rossano Venturini. Năm 2020. Venue: SIGIR 2020, 2271-2280. CORE: A*.
- Citations: OA 24, CR 8. DOI: [10.1145/3397271.3401432](https://doi.org/10.1145/3397271.3401432). [arXiv 2005.06213](https://arxiv.org/abs/2005.06213). GitHub chính thức: [jermp/autocomplete](https://github.com/jermp/autocomplete) (MIT, push gần nhất 09/2023).
- Mức đọc: Thực nghiệm. Benchmark: AOL, MSN, EBAY.
- Đóng góp: tìm theo mọi từ trong truy vấn (conjunctive), không chỉ theo tiền tố cả câu, nên trả được kết quả khi tìm theo tiền tố cho danh sách rỗng.
- Kết quả: hệ thống eBay khoảng 135.000 truy vấn/giây ở 50% CPU trên máy 80 nhân, trễ trung bình khoảng 190 µs.
- Production: có, trong framework Cassini của eBay (nêu trong paper, có tác giả thuộc eBay).

**6. Reciprocal rank fusion outperforms condorcet and individual rank learning methods**
- Authors: Gordon V. Cormack, Charles L. A. Clarke, Stefan Buettcher. Năm 2009. Venue: SIGIR 2009, 758-759. CORE: A*.
- Citations: OA 2278, CR 841. DOI: [10.1145/1571941.1572114](https://doi.org/10.1145/1571941.1572114). [PDF](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf). GitHub: Chưa xác minh được.
- Mức đọc: Thực nghiệm (bài 2 trang). Benchmark: TREC 3, 5, 9, Robust 2004, LETOR 3.
- Đóng góp: gộp nhiều bảng xếp hạng bằng tổng 1/(60 + hạng).
- Kết quả: hơn Condorcet, CombMNZ và hệ đơn tốt nhất trung bình 4-5% MAP. Không thắng mọi nơi: trên LETOR 3, CombMNZ nhỉnh hơn (0,6107 so với 0,6051, p ≈ 0,2).
- Production: [Elasticsearch có RRF](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion).

**7. An Analysis of Fusion Functions for Hybrid Retrieval**
- Authors: Sebastian Bruch, Siyu Gai, Amir Ingber. Năm 2023. Venue: ACM TOIS 42(1), 1-35. CORE: N/A.
- Citations: OA 243, CR 82. DOI: [10.1145/3596512](https://doi.org/10.1145/3596512). [arXiv 2210.11934](https://arxiv.org/abs/2210.11934). GitHub chính thức: Chưa xác minh được.
- Mức đọc: Thực nghiệm. Benchmark: MS MARCO và các tập trong BEIR.
- Đóng góp: kết hợp tuyến tính đã chuẩn hoá điểm (TM2C2) thường hơn RRF; RRF nhạy với tham số, trái với niềm tin phổ biến.
- Kết quả NDCG@1000: MS MARCO lexical 0,309, RRF 0,425, TM2C2 0,454; NQ lần lượt 0,382, 0,514, 0,542.
- Production: Chưa xác minh được.

**8. BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models**
- Authors: Nandan Thakur, Nils Reimers, Andreas Rücklé, Abhishek Srivastava, Iryna Gurevych. Năm 2021. Venue: [NeurIPS 2021 Datasets and Benchmarks](https://datasets-benchmarks-proceedings.neurips.cc/paper/2021/hash/65b9eea6e1cc6bb9f0cd2a47751a186f-Abstract-round2.html). CORE: A* cho NeurIPS; hạng riêng của track này chưa xác minh được.
- Citations: OA 1291; CR không có bản ghi. DOI: [10.48550/arXiv.2104.08663](https://doi.org/10.48550/arXiv.2104.08663) (DataCite). GitHub chính thức: [beir-cellar/beir](https://github.com/beir-cellar/beir).
- Mức đọc: Thực nghiệm. Benchmark: chính nó, 18 tập tiếng Anh.
- Kết quả: so với BM25, nDCG@10 trung bình của DPR -47,7%, ANCE -7,4%, TAS-B -2,8%, ColBERT +2,5%, BM25 + cross-encoder +11%. Trên 1 triệu tài liệu bằng CPU: BM25 20 ms, TAS-B 125 ms.
- Ý nghĩa: dense vector không tự động tốt hơn khi ra khỏi miền huấn luyện. BEIR không đo tiếng Việt, lỗi gõ hay tên phim.

**9. Character N-Gram Tokenization for European Language Text Retrieval**
- Authors: Paul McNamee, James Mayfield. Năm 2004. Venue: Information Retrieval 7(1-2), 73-97. CORE: N/A.
- Citations: OA 423, CR 197. DOI: [10.1023/B:INRT.0000009441.78971.be](https://doi.org/10.1023/B:INRT.0000009441.78971.be). GitHub, benchmark, kết quả, production: Chưa xác minh được.
- Mức đọc: Metadata.

### Đo tại chỗ trên tên phim thật

107 id phim trong `docs/data-brief.md`, bỏ dấu gạch nối thành tên. Mỗi tên sinh 20 truy vấn có một lỗi ngẫu nhiên (xoá, chèn, thay, đảo chữ, không đụng chữ đầu của từ) trong một từ từ 4 ký tự. Tiền tố là 60% đầu tên.

| Cách làm | Gõ đúng, hit@1 | Tiền tố 60%, hit@1 / hit@5 | Một lỗi, hit@1 / không ra gì | Tiền tố + một lỗi, hit@1 / hit@5 | p95 khi có lỗi |
|---|---|---|---|---|---|
| Tìm chuỗi con | 100% | 86,0% / 100% | 4,2% / 95,7% | 9,4% / 9,7% | 0,003 ms |
| BM25 theo từ | 100% | 49,5% / 86,0% | 71,4% / 13,0% | 21,8% / 42,1% | 0,071 ms |
| Trigram (Dice) | 100% | 73,8% / 100% | 99,4% / 0,2% | 72,7% / 97,9% | 0,039 ms |
| Quét + tiền tố + OSA | 100% | 86,0% / 100% | 93,8% / 6,1% | 79,8% / 92,4% | 0,130 ms |
| **OSA, rỗng thì trigram** | 100% | 86,0% / 100% | **99,9% / 0%** | **85,1% / 99,8%** | 0,128 ms |

Độ trễ quét tuyến tính + OSA trên bản ghi tổng hợp nhiều trường (tên phim 2-4 từ, nhân vật 8 từ, diễn viên 8 từ), truy vấn hai từ, một từ có lỗi. Phim có dàn diễn viên dài hơn sẽ chậm hơn gần theo tỉ lệ số từ:

| Số bản ghi | p50 | p95 | p99 |
|---|---|---|---|
| 90 | 0,62 ms | 0,70 ms | 0,72 ms |
| 390 | 2,6 ms | 2,9 ms | 2,9 ms |
| 5.000 | 33 ms | 38 ms | 68 ms |
| 20.000 | 131 ms | 148 ms | 152 ms |

Giới hạn: lỗi sinh ngẫu nhiên, không phải lỗi của người dùng thật; chưa thử cùng lúc tên phim và tên người; chưa thử tên tiếng Việt; quy tắc được chọn và đo trên cùng một tập. Trần 86% của hit@1 với tiền tố là do phần đầu tên trùng nhau (`thor`, `spider-man-...`), không phải lỗi thuật toán.

### So sánh

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Quét + chuẩn hoá + OSA + trigram | Damerau | CACM | 1964 | N/A | 2152 | Đo tại chỗ: hit@1 khi có một lỗi 4,2% → 99,9% | p95 2,9 ms ở 390 bản ghi (đo tại chỗ, chỉ phần OSA) | Quét n từ, mỗi từ O(độ dài²) | Có (OSA trong Lucene) |
| BM25F | Robertson và cs. | CIKM | 2004 | A | 873 | Chưa xác minh được | BM25: 20 ms / 1 triệu tài liệu (BEIR) | Chỉ mục đảo | Có (Lucene) |
| n-gram | McNamee, Mayfield | Inf. Retrieval | 2004 | N/A | 423 | Của paper: Chưa xác minh được | 0,039 ms p95 (đo tại chỗ, 107 tên) | Giao tập trigram | Chưa xác minh được |
| Trie mờ gia tăng | Ji và cs. | WWW | 2009 | A* | 209 | Tiết kiệm 40-60% phím gõ trên 6 truy vấn | ≤55 ms / 4 triệu bản ghi | Trie + tập nút hoạt động | Nguyên mẫu |
| Autocomplete nén | Gog và cs. | SIGIR | 2020 | A* | 24 | Trả kết quả khi tiền tố cả câu rỗng | ~190 µs trung bình ở eBay | Từ điển nén, chỉ mục đảo, RMQ | Có (eBay) |
| Hybrid + RRF | Cormack và cs.; Bruch và cs. | SIGIR; TOIS | 2009; 2023 | A*; N/A | 2278; 243 | +4-5% MAP; NDCG MS MARCO 0,309 → 0,425 | Thêm bước nhúng truy vấn; dense 125-275 ms CPU / 1 triệu (BEIR) | Mô hình + vector + fusion | Có (Elasticsearch) |

| Phương pháp | Khoa học /20 | Thực nghiệm /20 | Production /15 | Cải thiện /15 | Tương thích /15 | Dễ làm /10 | Bảo trì /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| Quét tuyến tính + chuẩn hoá + OSA, rỗng thì trigram | 17 | 14 | 13 | 14 | 15 | 9 | 5 | **87** | A |
| BM25F | 20 | 14 | 15 | 5 | 11 | 8 | 4 | **77** | B |
| n-gram đứng riêng | 16 | 8 | 9 | 12 | 15 | 9 | 5 | **74** | B |
| Trie mờ gia tăng (Ji 2009) | 18 | 17 | 9 | 7 | 8 | 4 | 2 | **65** | C |
| Autocomplete nén kiểu eBay | 18 | 18 | 14 | 4 | 5 | 3 | 2 | **64** | C |
| Hybrid dense + RRF | 19 | 19 | 14 | 5 | 3 | 3 | 2 | **65** | C |

### Đánh đổi và kết luận

**ÁP DỤNG** quét tuyến tính. Chi tiết quan trọng hơn thuật toán:

1. Chuẩn hoá cả dữ liệu và truy vấn: `NFD`, bỏ `\p{M}`, đổi `đ → d`, chữ thường, dấu câu thành khoảng trắng. `đ` (U+0111) không có phân rã trong [UnicodeData](https://www.unicode.org/Public/UCD/latest/ucd/UnicodeData.txt), nên chỉ `NFD` là thiếu. Đã kiểm bằng assert: "Người Nhện: Đường về" → "nguoi nhen duong ve".
2. Mọi từ trong truy vấn phải khớp ít nhất một trường. Khớp đúng > tiền tố > có lỗi. Tên phim > nhân vật > diễn viên. Đồng hạng thì tên ngắn trước.
3. Cho phép 0 lỗi với từ 1-3 ký tự, 1 lỗi với 4-7, 2 lỗi từ 8 trở lên. OSA tính cả đảo chữ (`iorn` → `iron`) và so với tiền tố của từ.
4. Không có kết quả thì mới dùng trigram, hiện dưới nhãn "Có phải bạn tìm".
5. Thêm trường `aliases` do người viết ("Người Nhện", "Người Sắt", "DP3", "FF4", "vol 2"). Không thuật toán mờ nào ở trên nối được "Người Sắt" với "Iron Man".

**KHÔNG** dùng BM25 làm bộ chấm chính: tên phim 1-6 từ nên tần suất từ và độ dài gần như không mang thông tin, và BM25 theo từ không xử lý tiền tố hay lỗi gõ. **KHÔNG** dùng trie mờ hoặc chỉ mục nén: tiết kiệm mili giây không ai thấy. **KHÔNG** dùng dense + RRF: phải tải mô hình hoặc thêm backend, trong khi truy vấn chủ yếu là tên riêng.

**Ngưỡng nâng cấp** (ngưỡng kỹ thuật tự đặt, không phải từ paper):

| Dấu hiệu | Chuyển sang |
|---|---|
| p95 một lần gõ > 16 ms trên điện thoại mục tiêu; trên Mac này ước chừng 2.000 bản ghi (nội suy) | Debounce trước, sau đó [MiniSearch](https://github.com/lucaong/minisearch) (tiền tố, mờ, trọng số trường, không phụ thuộc) |
| Tìm trong tóm tắt, bình luận dài | BM25F / MiniSearch |
| Trên 20% truy vấn thật là mô tả ("phim có du hành thời gian") | Thử hybrid, đo với ít nhất 50 truy vấn có nhãn; giữ chỉ khi hit@5 tăng rõ |

Việc đo đầu tiên: viết tay 50 truy vấn thật kèm đáp án (không dấu, biệt danh Việt, sai chữ, tên diễn viên), đưa vào test build, yêu cầu hit@5 ≥ 95%.

---

## P2. Chất lượng dữ liệu đồ thị tri thức

### Paper đã xác minh

**1. A study of the quality of Wikidata**
- Authors: Kartik Shenoy, Filip Ilievski, Daniel Garijo, Daniel Schwabe, Pedro Szekely. Năm 2022 (online 2021). Venue: Journal of Web Semantics 72, 100679. CORE: N/A.
- Citations: OA 138, CR 65. DOI: [10.1016/j.websem.2021.100679](https://doi.org/10.1016/j.websem.2021.100679). [arXiv 2107.00156](https://arxiv.org/abs/2107.00156). GitHub chính thức: [usc-isi-i2/wd-quality](https://github.com/usc-isi-i2/wd-quality).
- Mức đọc: Thực nghiệm. Benchmark: toàn bộ Wikidata.
- Đóng góp: đo chất lượng bằng khẳng định bị xoá, bị đánh dấu deprecated và vi phạm ràng buộc.
- Kết quả: vi phạm ràng buộc kiểu là 0,08% ở mức bắt buộc, 0,76% ở mức thường, 20,29% ở mức gợi ý. Đây là tương quan, không chứng minh mức "bắt buộc" gây ra dữ liệu sạch hơn.
- Production: ràng buộc thuộc tính đang chạy trên [Wikidata](https://www.wikidata.org/wiki/Help:Property_constraints_portal). Trang này nói ràng buộc là gợi ý và có thể có ngoại lệ.

**2. Formalizing and validating Wikidata's property constraints using SHACL and SPARQL**
- Authors: Nicolas Ferranti, Jairo Francisco de Souza, Shqiponja Ahmetaj, Axel Polleres. Năm 2024. Venue: Semantic Web 15(6), 2333-2380. CORE: N/A.
- Citations: OA 22, CR 7. DOI: [10.3233/SW-243611](https://doi.org/10.3233/SW-243611). [PDF](https://repositum.tuwien.at/bitstream/20.500.12708/224960/1/Ferranti-2024-Semantic%20Web-vor.pdf). GitHub chính thức: [nicolasferranti/wikidata-constraints-formalization](https://github.com/nicolasferranti/wikidata-constraints-formalization).
- Mức đọc: Thực nghiệm. Benchmark: 5 loại ràng buộc × 5 thuộc tính nhiều vi phạm nhất, so với báo cáo của Wikidata.
- Kết quả: SHACL-Core viết được 26/32 loại ràng buộc; SPARQL viết được cả 32. Ví dụ ràng buộc one-of: 0,31-35,72 giây mỗi truy vấn. Thuộc tính quá giới hạn 60 giây bị loại khỏi mẫu, nên số thời gian này lạc quan.
- Production: việc Wikidata dùng trực tiếp công cụ này: Chưa xác minh được.

**3. Extraction of Validating Shapes from Very Large Knowledge Graphs**
- Authors: Kashif Rabbani, Matteo Lissandrini, Katja Hose. Năm 2023. Venue: PVLDB 16(5), 1023-1032. CORE: N/A (tạp chí; hội nghị VLDB: A*).
- Citations: OA 79, CR 35. DOI: [10.14778/3579075.3579078](https://doi.org/10.14778/3579075.3579078). [PDF](https://www.vldb.org/pvldb/vol16/p1023-rabbani.pdf). GitHub chính thức: [dkw-aau/qse](https://github.com/dkw-aau/qse).
- Mức đọc: Thực nghiệm. Benchmark: DBpedia, LUBM, YAGO-4, Wikidata 2015 và 2021 (1,926 tỷ bộ ba).
- Đóng góp: tự suy ra shape SHACL và lọc shape rác theo support và confidence.
- Kết quả: bản xấp xỉ xử lý Wikidata 2021 trong 90 phút trên máy 32 GB, precision 100%, recall 95% so với bản chính xác. Con số này đo việc tìm lại shape, không đo độ đúng của dữ liệu.
- Production: Chưa xác minh được.

**4. The rationale of PROV**
- Authors: Luc Moreau, Paul Groth, James Cheney, Timothy Lebo, Simon Miles. Năm 2015. Venue: Journal of Web Semantics 35, 235-257. CORE: N/A.
- Citations: OA 159, CR 105. DOI: [10.1016/j.websem.2015.04.001](https://doi.org/10.1016/j.websem.2015.04.001). GitHub: Chưa xác minh được. Benchmark: không thấy nêu trong abstract.
- Mức đọc: Abstract. Đóng góp: giải thích yêu cầu và lựa chọn thiết kế của họ tài liệu PROV của W3C (tài nguyên, hoạt động, tác nhân, sự kiện). Production: Chưa xác minh được.

**5. Publishing without Publishers: a Decentralized Approach to Dissemination, Retrieval, and Archiving of Data**
- Authors: Tobias Kuhn, Christine Chichester, Michael Krauthammer, Michel Dumontier. Năm 2015. Venue: ISWC 2015 (LNCS), 656-672. CORE: A.
- Citations: OA 36, CR 10. DOI: [10.1007/978-3-319-25007-6_38](https://doi.org/10.1007/978-3-319-25007-6_38). [arXiv 1411.2749](https://arxiv.org/abs/1411.2749). GitHub chính thức: [tkuhn/nanopub-server](https://github.com/tkuhn/nanopub-server), [nanopub-java](https://github.com/Nanopublication/nanopub-java).
- Mức đọc: Thực nghiệm (bản arXiv). Benchmark: 5,3 triệu nanopublication, 194 triệu bộ ba, 3 máy chủ.
- Đóng góp: mỗi khẳng định là một gói bất biến kèm nguồn gốc, nhân bản qua nhiều máy chủ.
- Kết quả: khoảng 400.000 nanopub/giờ; trả lời trung bình 0,12 giây so với 13 giây của endpoint SPARQL. Tác giả tự nhận so sánh này không công bằng.
- Production: mạng 5 máy chủ công khai vào thời điểm viết paper. Hiện trạng 2026: Chưa xác minh được.
- Bài liên quan, chỉ xác minh metadata: *The anatomy of a nanopublication* (Groth, Gibson, Velterop, 2010, [10.3233/ISU-2010-0613](https://doi.org/10.3233/ISU-2010-0613), OA 465, CR 179).

**6. Assessing the Quality of Sources in Wikidata Across Languages: A Hybrid Approach**
- Authors: Gabriel Amaral, Alessandro Piscopo, Lucie-Aimée Kaffee, Odinaldo Rodrigues, Elena Simperl. Năm 2021. Venue: ACM JDIQ 13(4), 1-35. CORE: N/A.
- Citations: OA 26, CR 17. DOI: [10.1145/3484828](https://doi.org/10.1145/3484828). [arXiv 2109.09405](https://arxiv.org/abs/2109.09405). GitHub chính thức: [gabrielmaia7/wikidata-reference-analysis](https://github.com/gabrielmaia7/wikidata-reference-analysis).
- Mức đọc: Thực nghiệm. Benchmark: 2.310 tham chiếu, 6 ngôn ngữ, gán nhãn bằng crowdsourcing.
- Đóng góp: tách "nguồn có liên quan không" khỏi "nguồn có thẩm quyền không".
- Kết quả: mô hình tốt nhất đạt macro-F1 0,791 (liên quan) và 0,982 (thẩm quyền). Nghĩa là URL tốt chưa chắc chứng minh đúng khẳng định; phần này cần người đọc.
- Production: Chưa xác minh được.

**7. Truth Discovery with Multiple Conflicting Information Providers on the Web**
- Authors: Xiaoxin Yin, Jiawei Han, Philip S. Yu. Năm 2008. Venue: IEEE TKDE 20(6), 796-808. CORE: N/A.
- Citations: OA 662, CR 430. DOI: [10.1109/TKDE.2007.190745](https://doi.org/10.1109/TKDE.2007.190745). [PDF](http://hanj.cs.illinois.edu/pdf/tkde08_xyin.pdf). GitHub: Chưa xác minh được.
- Mức đọc: Thực nghiệm. Benchmark: 1.265 sách từ 894 nhà sách; thời lượng 603 phim từ 1.727 website.
- Đóng góp: TruthFinder, lặp giữa độ tin của nguồn và độ tin của khẳng định.
- Kết quả: khoảng 95% trên 100 sách kiểm tay, cao hơn bỏ phiếu (con số bỏ phiếu chỉ nằm trong hình, không ghi lại ở đây). Chi phí 8,73 + 4,43 giây so với 1,22 giây.
- Production: Chưa xác minh được.

**8. Truth finding on the deep web: is the problem solved?**
- Authors: Xian Li, Xin Luna Dong, Kenneth Lyons, Weiyi Meng, Divesh Srivastava. Năm 2012. Venue: PVLDB 6(2), 97-108. CORE: N/A.
- Citations: OA 355, CR 184. DOI: [10.14778/2535568.2448943](https://doi.org/10.14778/2535568.2448943). [arXiv 1503.00303](https://arxiv.org/abs/1503.00303). GitHub: Chưa xác minh được.
- Mức đọc: Thực nghiệm. Benchmark: Stock và Flight.
- Kết quả, precision khi không cho trước độ tin của nguồn:

| | Bỏ phiếu | TruthFinder | PopAccu | AccuCopy |
|---|---|---|---|---|
| Stock | 0,908 | 0,911 | 0,892 | 0,892 |
| Flight | 0,864 | 0,793 | 0,925 | 0,943 |

- Không phương pháp nào thắng ổn định. Đa số sai khi nhiều nguồn chép nhau, và nhiều thuật toán phức tạp có lúc thua bỏ phiếu. Đây là bằng chứng mạnh nhất để không dùng truth discovery ở đây.
- Production: Chưa xác minh được.

**9. From data fusion to knowledge fusion**
- Authors: Xin Luna Dong, Evgeniy Gabrilovich, Geremy Heitz, Wilko Horn, Kevin Murphy, Shaohua Sun, Wei Zhang. Năm 2014. Venue: PVLDB 7(10), 881-892. CORE: N/A.
- Citations: OA 285, CR 159. DOI: [10.14778/2732951.2732962](https://doi.org/10.14778/2732951.2732962). [arXiv 1503.00302](https://arxiv.org/abs/1503.00302). GitHub: Chưa xác minh được.
- Mức đọc: Thực nghiệm. Benchmark: 1,6 tỷ bộ ba, 12 bộ trích xuất, hơn 1 tỷ trang web.
- Kết quả: độ lệch hiệu chỉnh có trọng số (thấp tốt hơn): VOTE 0,061, ACCU 0,042, POPACCU 0,037. AUC-PR: 0,489, 0,524, 0,499. Đặt độ tin ban đầu của nguồn theo toàn bộ dữ liệu chuẩn nâng AUC-PR từ 0,499 lên 0,589. Biết trước nguồn nào đáng tin có ích hơn đổi thuật toán.
- Production: nghiên cứu trên dữ liệu Google; triển khai trong sản phẩm: Chưa xác minh được.

**10. Knowledge Vault: a web-scale approach to probabilistic knowledge fusion**
- Authors: Xin Luna Dong và 8 đồng tác giả (Evgeniy Gabrilovich, Geremy Heitz, Wilko Horn, Ni Lao, Kevin Murphy, Thomas Strohmann, Shaohua Sun, Wei Zhang). Năm 2014. Venue: KDD 2014, 601-610. CORE: A*.
- Citations: OA 2109, CR 1086. DOI: [10.1145/2623330.2623623](https://doi.org/10.1145/2623330.2623623). [PDF](https://www.cs.ubc.ca/~murphyk/Papers/kv-kdd14.pdf). GitHub: Chưa xác minh được.
- Mức đọc: Thực nghiệm. Benchmark: Freebase làm chuẩn.
- Kết quả: gộp bốn nhóm trích xuất (văn bản, DOM, bảng, chú thích) thành 1,6 tỷ bộ ba, AUC 0,927, thấp hơn một chút so với bộ DOM đơn lẻ (0,928), nhưng có thêm khoảng 7% bộ ba tin cậy cao.
- Production: Chưa xác minh được.

### So sánh

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Ràng buộc có mức độ | Shenoy và cs. | J. Web Semantics | 2022 | N/A | 138 | Vi phạm 0,08% (bắt buộc) so với 20,29% (gợi ý); tương quan | Bản Node: chưa đo | O(số bản ghi + số link) | Có (Wikidata) |
| SHACL đầy đủ | Ferranti và cs.; Rabbani và cs. | Semantic Web; PVLDB | 2024; 2023 | N/A | 22; 79 | Biểu diễn 26/32 loại ràng buộc | 0,31-35,72 s mỗi truy vấn SPARQL (one-of) | Phải chuyển sang RDF | Công cụ nghiên cứu |
| PROV rút gọn | Moreau và cs. | J. Web Semantics | 2015 | N/A | 159 | Không có số | Không áp dụng | Vài trường JSON | Chưa xác minh được |
| Nanopublication | Kuhn và cs. | ISWC | 2015 | A | 36 | Không có số về độ đúng | 0,12 s trung bình | RDF + URI bất biến + máy chủ | Mạng học thuật |
| Ưu tiên nguồn + người duyệt | Suy ra từ Li và cs.; Amaral và cs. | PVLDB; JDIQ | 2012; 2021 | N/A | 355; 26 | Stock: từ 0,892 lên 0,958 cho AccuCopy khi biết trước độ tin của nguồn | Thời gian người duyệt | Bảng hạng nguồn | Quy trình, không phải phần mềm |
| Truth discovery | Yin và cs.; Li và cs. | TKDE; PVLDB | 2008; 2012 | N/A | 662; 355 | Flight: -7,1 đến +7,9 điểm so với bỏ phiếu (TruthFinder, AccuCopy) | Từ dưới 10 giây tới 855 giây | Lặp, cần nhiều nguồn mỗi khẳng định | Chưa xác minh được |

| Phương pháp | Khoa học /20 | Thực nghiệm /20 | Production /15 | Cải thiện /15 | Tương thích /15 | Dễ làm /10 | Bảo trì /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| Ràng buộc có mức độ, kiểm lúc build | 18 | 16 | 15 | 12 | 15 | 9 | 5 | **90** | S |
| Nguồn theo từng khẳng định (PROV rút gọn) | 18 | 11 | 11 | 11 | 14 | 8 | 4 | **77** | B |
| Ưu tiên nguồn + giữ mâu thuẫn + người duyệt | 16 | 14 | 12 | 11 | 15 | 9 | 5 | **82** | A |
| Bộ máy SHACL/ShEx đầy đủ | 19 | 18 | 11 | 8 | 5 | 4 | 3 | **68** | C |
| Nanopublication đầy đủ | 18 | 16 | 9 | 5 | 4 | 3 | 2 | **57** | C |
| Truth discovery / knowledge fusion | 20 | 19 | 9 | 4 | 3 | 4 | 2 | **61** | C |

### Đánh đổi và kết luận

**ÁP DỤNG** ý tưởng ràng buộc bằng một script Node trong bước build. Wikidata cần ngoại lệ, nên chia ba mức:

| Mức | Quy tắc cho dữ liệu này |
|---|---|
| Lỗi, dừng build | Thiếu trường bắt buộc; id trùng; `links.to`, `cast.c`, `universe`, `variantOf`, `events.titles` trỏ tới id không có; giá trị ngoài enum; ngày sai; link tự trỏ; link trùng `(từ, tới, type)`; đồ thị có vòng (in cả đường vòng); URL không phải http(s); phim không có nguồn |
| Cảnh báo, người xem | Link trỏ tới phim ra mắt **sau** phim hiện tại; `released` nhưng ngày ở tương lai; `released` nhưng không có `ending`; phim chưa chiếu nhưng có `ending`; chỉ có fandom làm nguồn; hai phần dữ liệu ghi khác nhau về cùng một id |
| Gợi ý | Phim không có link nào; nhân vật không xuất hiện trong phim nào; `why` quá ngắn; link `must` không có nguồn riêng |

Thứ tự trong truyện (`order`) không được dùng làm lỗi: phim tiền truyện hợp lệ vẫn có thể cần phim ra trước đó. Đúng cấu trúc cũng không có nghĩa là đúng sự thật: script không biết một link "must" có hợp lý không.

**ÁP DỤNG rút gọn** nguồn gốc. `sources` hiện ở cấp phim, nên không biết URL nào chứng minh câu nào. Đừng ghi nguồn cho mọi trường; chỉ làm cho thứ dễ sai: link `must`, `ending`, số hiệu vũ trụ, ngày của phim sắp chiếu. Đủ dùng là `source`, `checkedAt`, `by` (người hay AI). URL phải được mở và đọc, vì có link chưa chắc đúng ý.

**ÁP DỤNG** quy tắc mâu thuẫn: nguồn chính thức (phim, marvel.com, Disney+) > phỏng vấn biên kịch/đạo diễn > Wikipedia > fandom để đối chiếu. Không chọn theo số đông. Nếu hai nguồn chính thức khác nhau, giữ cả hai trong `note` và hiện là "còn tranh cãi". AI viết từ cùng một nguồn chỉ tính là một nguồn.

**KHÔNG** dùng truth discovery: mỗi khẳng định chỉ có vài nguồn, lại hay chép nhau, không đủ để ước lượng độ tin. **KHÔNG** dùng RDF/SHACL hay nanopublication đầy đủ: phải đổi mô hình dữ liệu chỉ để kiểm vài quy tắc mà vài chục dòng JS làm được.

**Ngưỡng nâng cấp** (tự đặt):

| Dấu hiệu | Chuyển sang |
|---|---|
| Trên 3 nhóm sửa file hoặc trên 30 quy tắc cấu trúc | JSON Schema cho phần cấu trúc, giữ script cho quy tắc đồ thị |
| Xuất bản hoặc nhập dữ liệu RDF/Wikidata | SHACL và PROV-O |
| Trên 10.000 khẳng định, mỗi cái từ 5 nguồn độc lập, có ít nhất 200 mẫu chuẩn | Thử truth discovery, luôn so với bỏ phiếu và ưu tiên nguồn |

Việc đo đầu tiên: lấy ngẫu nhiên 50 link, hai người chấm độc lập "đúng chiều / đúng mức / nguồn chứng minh được". Đó là số đo độ đúng thật, thứ validation không cho.

---

## P3. Thứ tự và phụ thuộc trên DAG

### Paper đã xác minh

**1. Topological sorting of large networks**
- Authors: A. B. Kahn. Năm 1962. Venue: Communications of the ACM 5(11), 558-562. CORE: N/A.
- Citations: OA 1151, CR 678. DOI/URL: [10.1145/368996.369025](https://doi.org/10.1145/368996.369025). GitHub: không tìm thấy bản chính thức (paper 1962). Benchmark: Chưa xác minh được.
- Mức đọc: Metadata. Thuật toán cùng tên là kiến thức chuẩn: lần lượt lấy nút không còn phụ thuộc, nút còn sót cho thấy có vòng.
- Production: sắp thứ tự theo DAG dùng trong công cụ build, ví dụ [Gradle](https://docs.gradle.org/current/userguide/build_lifecycle.html). Việc Gradle dùng đúng thuật toán của Kahn: Chưa xác minh được.

**2. Depth-First Search and Linear Graph Algorithms**
- Authors: Robert Tarjan. Năm 1972. Venue: SIAM Journal on Computing 1(2), 146-160. CORE: N/A.
- Citations: OA 7963, CR 4802. DOI/URL: [10.1137/0201010](https://doi.org/10.1137/0201010). GitHub, benchmark: Chưa xác minh được.
- Mức đọc: Metadata. Đóng góp: nền cho tìm thành phần liên thông mạnh, tức tìm các cụm tạo vòng.
- Production: Chưa xác minh được.

**3. The Transitive Reduction of a Directed Graph**
- Authors: A. V. Aho, M. R. Garey, J. D. Ullman. Năm 1972. Venue: SIAM Journal on Computing 1(2), 131-137. CORE: N/A.
- Citations: OA 864, CR 517. DOI/URL: [10.1137/0201008](https://doi.org/10.1137/0201008). GitHub: không tìm thấy bản chính thức. Benchmark: không thấy nêu trong abstract.
- Mức đọc: Abstract. Đóng góp: định nghĩa đồ thị ít cung nhất vẫn giữ nguyên quan hệ "đi tới được"; chứng minh chi phí tương đương tính transitive closure.
- Production: phép toán này có trong [`tred` của Graphviz](https://graphviz.org/docs/cli/tred/) và [JGraphT](https://github.com/jgrapht/jgrapht/blob/master/jgrapht-core/src/main/java/org/jgrapht/alg/TransitiveReduction.java) (bản JGraphT ghi theo thuật toán của Hsu 1975).

**4. Transitive reduction of citation networks**
- Authors: J. R. Clough, J. Gollings, T. V. Loach, T. S. Evans. Năm 2015 (online 2014). Venue: Journal of Complex Networks 3(2), 189-203. CORE: N/A.
- Citations: OA 92, CR 59. DOI: [10.1093/comnet/cnu039](https://doi.org/10.1093/comnet/cnu039). [arXiv 1310.8224](https://arxiv.org/abs/1310.8224). GitHub: Chưa xác minh được (paper nêu dữ liệu trên figshare).
- Mức đọc: Thực nghiệm. Benchmark: arXiv hep-th, bằng sáng chế Mỹ, án lệ Toà Tối cao Mỹ.
- Kết quả: bỏ khoảng 80% cung ở arXiv, 73% ở án lệ, 15% ở bằng sáng chế. Mạng gần 4 triệu nút và 14 triệu cung mất vài giờ trên máy bàn.
- Giới hạn: paper không đo người đọc có hiểu hình nhanh hơn không.
- Production: Chưa xác minh được.

**5. GRAIL: Scalable Reachability Index for Large Graphs**
- Authors: Hilmi Yıldırım, Vineet Chaoji, Mohammed J. Zaki. Năm 2010. Venue: PVLDB 3(1-2), 276-284. CORE: N/A (hội nghị VLDB: A*).
- Citations: OA 175, CR 91. DOI: [10.14778/1920841.1920879](https://doi.org/10.14778/1920841.1920879). [PDF](https://www.vldb.org/pvldb/vol3/R24.pdf). GitHub chính thức: [zakimjz/grail](https://github.com/zakimjz/grail) (push gần nhất 05/2015).
- Mức đọc: Thực nghiệm. Benchmark: đồ thị thật và tổng hợp, 100.000 truy vấn mỗi lượt.
- Đóng góp: gán nhãn khoảng ngẫu nhiên để loại nhanh cặp không đi tới nhau.
- Kết quả: đồ thị agrocyc (12.684 nút, 13.657 cung): 100.000 truy vấn mất 44 ms bằng DFS thuần và 57 ms bằng GRAIL. Chính tác giả kết luận với đồ thị nhỏ, DFS thường là đủ. GRAIL chỉ có lợi rõ ở đồ thị lớn hoặc khi nhiều truy vấn có đường đi.
- Production: Chưa xác minh được.

**6. Indexing Techniques for Graph Reachability Queries**
- Authors: Chao Zhang, Angela Bonifati, M. Tamer Özsu. Năm 2025. Venue: ACM Computing Surveys 58(6), 1-35. CORE: N/A.
- Citations: OA 10, CR 2. DOI: [10.1145/3776737](https://doi.org/10.1145/3776737). [arXiv 2311.03542](https://arxiv.org/abs/2311.03542). GitHub: Chưa xác minh được. Benchmark: không có (khảo sát; đã đọc phần nền, không đọc hết).
- Đóng góp: phân loại chỉ mục reachability. Nêu rằng DFS/BFS không tốn chuẩn bị, còn closure đầy đủ trả lời rất nhanh nhưng không khả thi trên đồ thị lớn.
- Production: Chưa xác minh được.

**7. A dynamic topological sort algorithm for directed acyclic graphs**
- Authors: David J. Pearce, Paul H. J. Kelly. Năm 2007. Venue: ACM Journal of Experimental Algorithmics 11, bài 1.7. CORE: N/A.
- Citations: OA 117, CR 44. DOI: [10.1145/1187436.1210590](https://doi.org/10.1145/1187436.1210590). [PDF](https://www.doc.ic.ac.uk/~phjk/Publications/DynamicTopoSortAlg-JEA-07.pdf). GitHub chính thức: [DavePearce/DynamicTopologicalSort](https://github.com/DavePearce/DynamicTopologicalSort).
- Mức đọc: Thực nghiệm. Benchmark: DAG ngẫu nhiên, 100 đồ thị mỗi điểm đo.
- Đóng góp: khi thêm cung chỉ sắp lại vùng bị ảnh hưởng. Tốt nhất trên đồ thị thưa, chậm hơn một hệ số hằng trên đồ thị dày.
- Production: có. [Abseil](https://github.com/abseil/abseil-cpp/blob/master/absl/synchronization/internal/graphcycles.cc) ghi tên paper trong mã nguồn. [Trang tác giả](https://whileydave.com/publications/pk07_jea/) nêu thêm TensorFlow và JGraphT; hai nơi này chưa tự kiểm trong mã.

### Đo tại chỗ

DAG ngẫu nhiên, JavaScript thuần:

| Nút / cung | Topological sort | DFS tìm mọi phim cần trước cho một phim | Closure + reduction toàn đồ thị |
|---|---|---|---|
| 90 / 500 | 0,008 ms | 0,007 ms | 0,50 ms |
| 1.000 / 5.500 | 0,10 ms | 0,07 ms | 44 ms |
| 10.000 / 55.000 | 1,1 ms | 0,57 ms | Chưa đo |

Closure dạng bitset cho 90 nút chỉ chiếm 1.080 byte, nhưng tính lại còn rẻ hơn việc lưu và giữ đồng bộ. Trong một DAG ngẫu nhiên 90/500, reduction còn 162 cung; đây **không** phải dự báo cho dữ liệu Marvel.

### So sánh

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Topological sort | Kahn | CACM | 1962 | N/A | 1151 | Chính xác; bắt được vòng | 0,008 ms (đo tại chỗ) | O(V+E) | Có (kỹ thuật chung) |
| DFS theo yêu cầu | Đường cơ sở trong GRAIL; Tarjan | PVLDB; SICOMP | 2010; 1972 | N/A | 175; 7963 | Chính xác | 0,007 ms (đo tại chỗ); 44 ms / 100.000 truy vấn (GRAIL, agrocyc) | O(V+E) mỗi truy vấn | Có (kỹ thuật chung) |
| Closure tính sẵn | Zhang và cs. | CSUR | 2025 | N/A | 10 | Chính xác, không hơn DFS | Tra O(1) | O(VE) dựng, O(V²) nhớ | Đơn giản nhưng không cần |
| Transitive reduction | Aho và cs.; Clough và cs. | SICOMP; J. Complex Networks | 1972; 2015 | N/A | 864; 92 | Bỏ 15-80% cung tuỳ mạng | 0,50 ms (đo tại chỗ) | Tương đương closure | Có (Graphviz) |
| Pearce-Kelly | Pearce, Kelly | ACM JEA | 2007 | N/A | 117 | Chính xác, chỉ nhanh hơn khi cập nhật | Không cần ở đây | Phụ thuộc vùng bị ảnh hưởng | Có (Abseil) |
| GRAIL | Yıldırım và cs. | PVLDB | 2010 | N/A | 175 | Chính xác, không hơn DFS | 57 ms / 100.000 truy vấn (agrocyc) | O(d(V+E)) dựng | Mã nghiên cứu |

| Phương pháp | Khoa học /20 | Thực nghiệm /20 | Production /15 | Cải thiện /15 | Tương thích /15 | Dễ làm /10 | Bảo trì /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| Topological sort (Kahn) + báo vòng | 20 | 11 | 15 | 14 | 15 | 10 | 5 | **90** | S |
| DFS theo yêu cầu | 19 | 18 | 11 | 13 | 15 | 10 | 5 | **91** | S |
| Transitive reduction lúc build, chỉ để hiển thị | 19 | 15 | 14 | 12 | 13 | 8 | 5 | **86** | A |
| Transitive closure tính sẵn | 18 | 12 | 9 | 8 | 13 | 9 | 4 | **73** | B |
| Pearce-Kelly (sắp xếp động) | 18 | 17 | 14 | 2 | 7 | 6 | 3 | **67** | C |
| GRAIL / chỉ mục reachability | 18 | 19 | 5 | 2 | 3 | 4 | 2 | **53** | C |

### Đánh đổi và kết luận

**ÁP DỤNG** Kahn lúc build:

- Link ghi `phim hiện tại → phim cần trước`, nên thứ tự xem phải đảo chiều cung.
- Khi nhiều phim cùng sẵn sàng, chọn theo ngày ra mắt rồi id. Topological sort có nhiều đáp án đúng; không cố định luật này thì danh sách đổi sau mỗi lần build.
- Còn nút chưa xử lý nghĩa là có vòng: dừng build và in đường vòng, ví dụ `A → B → C → A`. Không tự xoá cung để phá vòng.

**ÁP DỤNG** DFS cho hai câu hỏi "cần xem gì trước" và "phim này dẫn tới đâu". Chạy riêng cho `must` và cho `must` + `nice`. Nếu gộp, danh sách "cần xem" sẽ lẫn cả phim chỉ nên xem.

**ÁP DỤNG có điều kiện** transitive reduction, chỉ để vẽ:

- Không xoá cung trong JSON. Cung A → C vẫn mang `why`, `type`, `strength` riêng dù đã có A → B → C.
- Chỉ ẩn cung nếu đường vòng toàn là `must`, hoặc nếu chính cung đó là `nice`. Ẩn một cung `must` vì có đường qua `nice` là sai nghĩa.
- Mặc định vẽ bản rút gọn, có nút "Hiện tất cả liên kết", và trang chi tiết luôn liệt kê đủ.
- Reduction giảm số đường kẻ nhưng không chứng minh là dễ hiểu hơn. Cần đo với người dùng.

**KHÔNG** dùng GRAIL hay chỉ mục nào khác: ngay ở 12.684 nút, DFS đã nhanh hơn GRAIL trên agrocyc. **KHÔNG** dùng Pearce-Kelly: dữ liệu tĩnh, sắp lại từ đầu mất dưới 0,01 ms. **KHÔNG** lưu closure vào JSON.

**Ngưỡng nâng cấp** (tự đặt):

| Dấu hiệu | Chuyển sang |
|---|---|
| Một thao tác cần reachability cho mọi cặp và vượt 16 ms | Closure bitset tính lúc mở trang |
| Trên 100.000 nút và DFS p95 > 50 ms | Thử GRAIL hoặc chỉ mục mới hơn, so với DFS |
| Biên tập trực tiếp, hàng nghìn cung mỗi giây, cần bắt vòng tức thì | Pearce-Kelly |

Việc đo đầu tiên: đếm số cung trước/sau reduction trên dữ liệu thật, rồi cho 5 người trả lời "cần xem phim nào trước X?" ở cả hai bản vẽ, ghi thời gian và số câu sai.

---

## Thứ tự làm

1. Script kiểm dữ liệu + bắt vòng + sắp thứ tự. Rẻ nhất và chặn được lỗi nặng nhất.
2. Tìm kiếm quét tuyến tính, `aliases`, test 50 truy vấn.
3. DFS cho danh sách "cần xem trước".
4. Nguồn riêng cho link `must`, `ending`, số hiệu vũ trụ.
5. Transitive reduction, chỉ khi hình thật sự rối.

## Chưa xác minh được

- Toàn văn: BM25 and Beyond, BM25F, Damerau, McNamee-Mayfield, Kahn, Tarjan, Aho-Garey-Ullman, PROV. Các mục này ghi rõ mức đọc và không dùng con số từ chúng.
- Trang W3C của SHACL và PROV trả lỗi 403, nên chưa kiểm được trạng thái hay ngày của chuẩn từ nguồn gốc.
- Semantic Scholar trả lỗi 429 và DBLP chặn truy cập tự động; trích dẫn chỉ lấy từ OpenAlex và Crossref.
- Triển khai production của trie mờ, TruthFinder, Knowledge Vault, GRAIL và QSE.
- Độ trễ trên điện thoại thật, và chất lượng tìm kiếm với truy vấn tiếng Việt thật.
- Không có paper nào ở đây đo đúng bài toán của dự án: tên phim tiếng Anh, người dùng Việt, dưới 1.000 bản ghi.
