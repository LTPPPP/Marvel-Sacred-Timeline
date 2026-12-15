# Research: trình bày dòng thời gian (P4) và quan hệ (P5)

Ngày tra cứu: 15/12/2026. Phạm vi: web tĩnh tiếng Việt, khoảng 90 phim, 300 nhân vật, 500 liên kết có hướng, 12 vũ trụ.

## Kết luận nhanh

- **P4:** danh sách dọc, mỗi phim một hàng. Trên desktop có thêm 12 đường ray vũ trụ ở bên trái. Nút đổi giữa thứ tự chiếu và thứ tự trong truyện. Không làm storyline tự động.
- **P5:** mỗi phim một sơ đồ nhỏ ba cột "xem trước → phim này → tiếp theo", kèm danh sách chữ. Không vẽ đồ thị toàn cục 90 phim × 500 liên kết.
- Cả hai làm được bằng HTML, CSS và một ít SVG, không cần thư viện.
- **Giới hạn bằng chứng:** không tìm thấy nghiên cứu người dùng nào thử đúng tổ hợp này với vũ trụ điện ảnh. Phần thiết kế cụ thể là suy luận từ các paper bên dưới và được đánh dấu *(suy luận)*.

## Cách đọc tài liệu

- **Mức đọc:** `Toàn văn` = đã mở PDF và đọc phần đánh giá. `Abstract` = chỉ đọc được tóm tắt.
- **Citations:** OpenAlex (OA) và Crossref (CR), lấy qua API ngày 15/12/2026. Hai nguồn đếm khác nhau. "CR: chưa xác minh được" nghĩa là API không trả lời sau nhiều lần thử.
- **CORE:** tra trên portal.core.edu.au. Tạp chí ghi N/A. Hạng hiện hành là ICORE2026: CHI A*, IEEE VIS A, Graph Drawing A, PacificVis B, VL/HCC B. InfoVis có mục riêng lần cuối ở CORE2020 (A*). Đây là hạng tra hôm nay, không phải hạng vào năm paper ra đời.
- **Năm:** paper TVCG thường lên mạng trước số in một năm. Khi lệch, tài liệu ghi cả hai.
- **Điểm 0-100** là đánh giá của người viết cho riêng web này, không phải số liệu từ paper.

---

# P4. Dòng thời gian nhiều nhánh

## Hồ sơ paper

### P4.1 Timelines Revisited: A Design Space and Considerations for Expressive Storytelling

| Trường | Giá trị |
|---|---|
| Authors | Matthew Brehmer, Bongshin Lee, Benjamin Bach, Nathalie Henry Riche, Tamara Munzner |
| Year / Venue | 2016 (online), số in 2017; IEEE TVCG 23(9) |
| CORE | N/A (journal) |
| Citations | OA 266; CR: chưa xác minh được |
| DOI / URL | 10.1109/TVCG.2016.2614803; https://timelinesrevisited.github.io |
| GitHub | https://github.com/microsoft/timelinestoryteller (công cụ kế thừa, 394 sao, **đã archive**) |
| Mức đọc | Toàn văn |

- **Đánh giá:** không có user study. Tác giả khảo sát 263 timeline, rút ra 3 chiều (representation, scale, layout), 14 lựa chọn và 20 tổ hợp khả dụng. Họ làm 7 câu chuyện mẫu để kiểm tra không gian thiết kế. 192/263 timeline dùng dạng thẳng.
- **Đóng góp:** gọi tên đúng các lựa chọn ta cần. *Faceted* là chia nhiều làn để so sánh các nhóm. Thang *sequential* chỉ giữ thứ tự, không giữ khoảng cách thời gian.
- **Adoption:** README của Timeline Storyteller dẫn về nghiên cứu này, và có bản cho Microsoft Power BI. Repo đã archive nên không nên phụ thuộc vào nó.

### P4.2 Evaluating the Effect of Timeline Shape on Visualization Task Performance

| Trường | Giá trị |
|---|---|
| Authors | Sara Di Bartolomeo, Aditeya Pandey, Aristotelis Leventidis, David Saffo, Uzma Haque Syeda, Elin Carstensdottir, Magy Seif El-Nasr, Michelle A. Borkin |
| Year / Venue | 2020, CHI |
| CORE | A* |
| Citations | OA 57; CR: chưa xác minh được |
| DOI / URL | 10.1145/3313831.3376237; https://par.nsf.gov/servlets/purl/10157010 |
| GitHub | Chưa xác minh được (dữ liệu: https://osf.io/qr5yu/) |
| Mức đọc | Toàn văn |

- **User study:** 192 người trên MTurk, 4 hình dạng (ngang, dọc, tròn, xoắn ốc) × 3 loại dữ liệu, 4 loại câu hỏi.
- **Kết quả:** ở 6/12 điều kiện, ít nhất một dạng thẳng nhanh hơn tròn hoặc xoắn ốc. Xoắn ốc chậm nhất hoặc ngang mức chậm nhất ở 7/12. Chênh lệch trung bình 1-7 giây, khoảng ±20 L%. Không thấy khác biệt có ý nghĩa về độ chính xác.
- **Khuyến nghị của tác giả:** dùng dạng thẳng **dọc** khi cần tra nhanh, tránh xoắn ốc. Người tham gia lại thích dạng ngang hơn.
- **Giới hạn:** timeline tĩnh, ít dữ liệu, một làn. Tác giả ghi rõ chưa thử nhiều dòng xếp chồng.
- **Adoption:** paper này không có sản phẩm riêng. Dạng thẳng thì rất phổ biến (192/263 ở P4.1). TimelineJS3 có 3.248 sao và commit gần nhất 11/2026: https://github.com/NUKnightLab/TimelineJS3.

### P4.3 Visualizing Nonlinear Narratives with Story Curves

| Trường | Giá trị |
|---|---|
| Authors | Nam Wook Kim, Benjamin Bach, Hyejin Im, Sasha Schriber, Markus Gross, Hanspeter Pfister |
| Year / Venue | 2017 (theo OpenAlex; số và tập: chưa xác minh được), IEEE TVCG |
| CORE | N/A (journal) |
| Citations | OA 125; CR: chưa xác minh được |
| DOI / URL | 10.1109/TVCG.2017.2744118; https://storycurve.namwkim.org |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn |

- **User study:** 13 người, 20 câu hỏi. Trung bình đúng 80%, 22,48 giây mỗi câu. Phải học khoảng 17 phút trước. Một số câu chỉ 46% trả lời đúng. **Không có nhóm đối chứng**, nên không kết luận được là tốt hơn cách khác.
- **Phản hồi:** có người lẫn giữa flashback và flashforward, có người phải tự nhắc trục nào là thứ tự kể. Thêm phỏng vấn 3 nhà biên kịch và 1 học giả văn học.
- **Đóng góp:** đặt thứ tự kể và thứ tự trong truyện lên hai trục.
- **Giới hạn hợp với ta:** tác giả ghi rõ timeline song song và phân nhánh cần thiết kế thêm.
- **Adoption:** chỉ thấy demo nghiên cứu, chưa xác minh được sản phẩm thật.

### P4.4 StoryFlow: Tracking the Evolution of Stories

| Trường | Giá trị |
|---|---|
| Authors | Shixia Liu, Yingcai Wu, Enxun Wei, Mengchen Liu, Yang Liu |
| Year / Venue | 2013, IEEE TVCG 19(12), 2436-2445 |
| CORE | N/A (journal) |
| Citations | OA 260; CR 175 |
| DOI / URL | 10.1109/TVCG.2013.196; https://shixialiu.com/publications/storyflow/ |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn |

- **Benchmark** so với thuật toán di truyền của Tanahashi & Ma (TM):

| Dữ liệu | Nhân vật × khung | Thời gian (StoryFlow / TM) | Đường cắt | Wiggle |
|---|---|---|---|---|
| Star Wars | 14 × 50 | 0,16 s / 129,79 s | 48 / 93 | 82 / 133 |
| Inception | 8 × 71 | 0,16 s / 149,67 s | 23 / 99 | 88 / 162 |
| The Matrix | 14 × 42 | 0,16 s / 172,47 s | 14 / 43 | 54 / 94 |
| MID | 79 × 523 | 0,60 s / 105 s | 1267 / 1871 | 831 / 874 |

- Số TM của MID là do tác giả TM cung cấp, chạy trên máy khác.
- **Không đo người đọc.** Với 79 thực thể vẫn còn 1.267 chỗ cắt. Ta có 300 nhân vật.
- **Adoption:** chưa xác minh được.

### P4.5 Design Considerations for Optimizing Storyline Visualizations

| Trường | Giá trị |
|---|---|
| Authors | Yuzuru Tanahashi, Kwan-Liu Ma |
| Year / Venue | 2012, IEEE TVCG 18(12), 2679-2688 |
| CORE | N/A (journal) |
| Citations | OA 241; CR 152 |
| DOI / URL | 10.1109/TVCG.2012.212; https://doi.org/10.1109/TVCG.2012.212 |
| GitHub | Chưa xác minh được (StoryFlow nói có dùng mã nguồn mở của tác giả) |
| Mức đọc | Abstract; số thời gian chạy lấy từ bảng của StoryFlow |

- **Đóng góp:** đặt tiêu chí trình bày storyline và tối ưu nhiều mục tiêu bằng tính toán tiến hoá.
- **User study:** survey P4.6 xếp paper này vào nhóm case study, bàn về độ dễ đọc một cách không chính thức.
- **Adoption:** chưa xác minh được.

### P4.6 The Story(line) So Far: A Survey on Storyline Visualization

| Trường | Giá trị |
|---|---|
| Authors | Sara Di Bartolomeo, Alexander Dobler, Velitchko Filipov, Martin Nöllenburg, Henry Ehlers |
| Year / Venue | 2026, Computer Graphics Forum |
| CORE | N/A (journal) |
| Citations | OA 0; CR 0 (mới ra) |
| DOI / URL | 10.1111/cgf.70499; https://velitchko.github.io/storyline-survey/ |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn phần đánh giá, thảo luận và kết luận |

Đây là bằng chứng quan trọng nhất để **không** chọn storyline:
- Giả định "ít cắt, ít uốn thì dễ hiểu hơn" trong storyline **chưa được kiểm chứng thực nghiệm**.
- Cách vẽ nhiều dòng thời gian và du hành thời gian vẫn là câu hỏi mở (Figure 20 và mục "temporal oddities").

### P4.7 Bằng chứng trên di động: Visualizing Ranges over Time on Mobile Phones

| Trường | Giá trị |
|---|---|
| Authors | Matthew Brehmer, Bongshin Lee, Petra Isenberg, Eun Kyoung Choe |
| Year / Venue | 2018 (online), số in 2019; IEEE TVCG 25(1), 619-629 |
| CORE | N/A (journal) |
| Citations | OA 68; CR 46 |
| DOI / URL | 10.1109/TVCG.2018.2865234; https://doi.org/10.1109/TVCG.2018.2865234 |
| GitHub | https://github.com/microsoft/RangesOnMobile (27 sao, đã archive) |
| Mức đọc | Abstract (HAL chặn truy cập tự động) |

- **User study:** 87 người, làm trên chính điện thoại của họ. Dạng thẳng nhanh hơn dạng tròn, tỷ lệ lỗi ít khác biệt.
- **Giới hạn:** dữ liệu là khoảng giá trị (nhiệt độ, giấc ngủ), không phải phim. Chỉ dùng làm bằng chứng gián tiếp.

## Bảng so sánh P4

"Accuracy gain" và "Latency" chỉ ghi số có trong paper.

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Timeline thẳng, dọc | Di Bartolomeo et al. | CHI | 2020 | A* | 57 | Không khác biệt có ý nghĩa; nhanh hơn ở 6/12 điều kiện | Người dùng: lệch 1-7 s | O(n log n) để sắp xếp | Có |
| Nhiều làn (faceted) | Brehmer et al. | TVCG | 2016 | N/A | 266 | Không đo | Không đo | O(n log n) để sắp xếp | Có |
| Story Curves | Kim et al. | TVCG | 2017 | N/A | 125 | Đúng 80%, không có đối chứng | 22,48 s/câu hỏi | O(n log n) để sắp xếp | Chỉ thấy demo |
| StoryFlow | Liu et al. | TVCG | 2013 | N/A | 260 | Không đo người; ít chỗ cắt hơn TM | Layout 0,16-0,60 s | O(nₑ²T + T³) theo paper | Chưa xác minh được |
| Storyline tiến hoá | Tanahashi & Ma | TVCG | 2012 | N/A | 241 | Không có số | Layout 105-172 s | Nhiều thế hệ × nhiều genome | Chưa xác minh được |

## Chấm điểm P4

| Method | Credibility /20 | Evidence /20 | Adoption /15 | Performance /15 | Compat /15 | Impl /10 | Maint /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| Timeline thẳng, dọc | 19 | 17 | 14 | 10 | 14 | 10 | 5 | **89** | A |
| Nhiều làn (faceted) | 19 | 11 | 13 | 10 | 15 | 9 | 5 | **82** | A |
| Story Curves | 18 | 12 | 4 | 8 | 9 | 8 | 4 | **63** | C |
| StoryFlow | 18 | 11 | 4 | 12 | 4 | 2 | 2 | **53** | C |
| Storyline tiến hoá | 17 | 8 | 3 | 3 | 4 | 2 | 2 | **39** | C |

## Trade-off P4

- **Dọc, một cột:** dễ cuộn trên điện thoại. Đổi lại, khó thấy các vũ trụ chạy song song.
- **Nhiều làn:** thấy ngay phim nào thuộc vũ trụ nào. Nhưng 12 làn chứa được cả tên phim thì quá rộng. Vì vậy chỉ dùng ray hẹp, còn tên phim để ở cột riêng *(suy luận)*.
- **Story Curves:** trả lời tốt câu "thứ tự chiếu lệch thứ tự truyện chỗ nào", nhưng cần học. Để sau, chỉ làm khi người dùng thật sự hỏi.
- **Storyline:** hấp dẫn với vài nhân vật, nhưng 300 nhân vật sẽ rối, và lợi ích cho người đọc chưa được chứng minh.

## Dùng gì cho web này (P4)

**Chọn: timeline dọc + ray vũ trụ hẹp.** Các chi tiết dưới đây là *(suy luận)* từ P4.1, P4.2, P4.6 và WCAG.

**Bố cục desktop (từ khoảng 900 px)**
- Một `<ol>`, mỗi phim một `<li>` cùng chiều cao. CSS grid: `[ray 288px] [mốc 6rem] [thẻ phim 1fr]`.
- Ray gồm 12 cột × 24 px. Earth-616 ở ngoài cùng bên trái. Các vũ trụ có nhiều lần nhảy với 616 đặt gần nó để đường ngang ngắn.
- Mỗi hàng có một chấm ở ray của phim. Đường ray mờ chạy từ phim đầu đến phim cuối của vũ trụ đó.
- Hàng có nhân vật nhảy vũ trụ: vẽ một đường ngang có mũi tên từ ray nguồn sang ray đích, kèm chữ "Wolverine: 10005 → 616". Đường này nằm ngay tại hàng phim diễn ra cú nhảy.
- Tiêu đề ray dùng mã ngắn và dính ở đầu khi cuộn (`position: sticky`).

**Thang thời gian**
- Dùng thang *sequential*: hàng cách đều, năm ghi bằng chữ. Không kéo giãn theo năm vì phim dồn vào vài giai đoạn và có phim lấy bối cảnh hàng chục năm trước.

**Thứ tự chiếu và thứ tự truyện**
- Hai nút radio: "Theo ngày chiếu" (mặc định) và "Theo thời gian trong truyện". Đổi nút thì sắp xếp lại hàng.
- Mỗi thẻ luôn hiện cả hai: "Chiếu 2019 · Truyện 1995". Người xem không phải nhớ mình đang ở chế độ nào.
- Phim có `order: null` đưa xuống mục "Chưa rõ thời điểm trong truyện". Không đoán vị trí.
- Ghi chú ở chế độ truyện: thứ tự chỉ chắc trong cùng một vũ trụ. Hai hàng cạnh nhau ở hai vũ trụ không có nghĩa là xảy ra trước hay sau.

**Màu và hình**
- Không dùng 12 màu làm tín hiệu duy nhất. Màu theo nhóm lớn (MCU, Fox, Sony, Netflix/ABC, khác). Vũ trụ cụ thể nhận ra bằng vị trí ray và mã chữ.
- Chấm đặc = đã chiếu, chấm rỗng = sắp chiếu. Hình vuông = series, hình tròn = phim.
- Chấm và đường ray quan trọng cần tương phản ít nhất 3:1 (WCAG 1.4.11).

**Tương tác**
- Lọc theo vũ trụ bằng checkbox thật. Bấm thẻ thì mở trang phim.
- Không có thao tác chỉ dùng được bằng hover hoặc kéo.

**Di động (dưới khoảng 900 px)**
- Bỏ ray: 288 px gần bằng cả màn 320 px. Thay bằng nhãn vũ trụ trên thẻ và một vạch màu bên trái.
- Cú nhảy hiện thành dòng chữ trong thẻ: "↪ Loki: 616 → TVA".
- Không có cuộn ngang ở màn 320 px (WCAG 1.4.10).

---

# P5. Quan hệ giữa phim và nhân vật

## Hồ sơ paper

### P5.1 Node-link và ma trận kề: Ghoniem, Fekete, Castagliola

| Trường | Giá trị |
|---|---|
| Title | A Comparison of the Readability of Graphs Using Node-Link and Matrix-Based Representations |
| Authors | Mohammad Ghoniem, Jean-Daniel Fekete, Philippe Castagliola |
| Year / Venue | 2004, IEEE InfoVis, 17-24. Bản journal: Information Visualization 4(2), 2005, 114-135 |
| CORE | A* (InfoVis, CORE2020) |
| Citations | OA 427, CR 238; bản journal OA 413, CR 257 |
| DOI / URL | 10.1109/INFVIS.2004.1; journal 10.1057/palgrave.ivs.9500092 |
| GitHub | Chưa xác minh được |
| Mức đọc | Abstract cả hai bản + slide của Fekete tại Graph Drawing 2014 (HAL chặn truy cập tự động) |

- **User study:** 7 loại câu hỏi, 3 kích cỡ × 3 mật độ. **Số người tham gia: chưa xác minh được.**
- **Kết quả:** trên 20 đỉnh, ma trận tốt hơn ở phần lớn câu hỏi. Riêng **tìm đường đi** thì node-link luôn tốt hơn.
- **Adoption:** chưa xác minh được.

### P5.2 Kiểm tra lại với dữ liệu thật và đông người

**Okoe, Jianu, Kobourov**

| Trường | Giá trị |
|---|---|
| Title | Node-Link or Adjacency Matrices: Old Question, New Insights (bản hội nghị: Revisited Experimental Comparison of Node-Link and Matrix Representations) |
| Year / Venue | 2018 (online), IEEE TVCG. Bản hội nghị: Graph Drawing 2017, LNCS, 287-302 |
| CORE | Journal N/A; Graph Drawing A |
| Citations | Journal OA 92, CR chưa xác minh được; hội nghị OA 23, CR 11 |
| DOI / URL | 10.1109/TVCG.2018.2865940; 10.1007/978-3-319-73915-1_23; https://arxiv.org/abs/1709.00293 |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn bản hội nghị; abstract bản journal |

- **User study (bản hội nghị):** 557 người, 14 loại câu hỏi, mạng 258 đỉnh và 1.090 cạnh, có tương tác.
- **Kết quả:** node-link tốt hơn cho câu hỏi về kết nối và cấu trúc, tương đương cho câu hỏi về nhóm.
- **Lưu ý:** phần kết quả và phần thảo luận của bản hội nghị mâu thuẫn nhau về câu hỏi T4 (hàng xóm chung). Không dùng riêng T4 làm căn cứ.

**Ren et al.**

| Trường | Giá trị |
|---|---|
| Title | Understanding node-link and matrix visualizations of networks: A large-scale online experiment |
| Authors | Donghao Ren, Laura R. Marusich, John O'Donovan, Jonathan Z. Bakdash, James A. Schaffer, Daniel N. Cassenti, Sue E. Kase, Heather E. Roy, Wan-yi (Sabrina) Lin, Tobias Höllerer |
| Year / Venue | 2019, Network Science 7(2), 242-264 |
| CORE | N/A (journal) |
| Citations | OA 22; CR 17 |
| DOI / URL | 10.1017/nws.2019.6; https://par.nsf.gov/servlets/purl/10146467 |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn |

- **User study:** 600 người, mạng 20 và 50 đỉnh.
- **Kết quả:** node-link nhanh hơn hai kiểu ma trận 23% và 19%, và chính xác hơn. Lợi thế **giảm khi đồ thị lớn lên**.

### P5.3 Scalability of Network Visualisation from a Cognitive Load Perspective

| Trường | Giá trị |
|---|---|
| Authors | Vahan Yoghourdjian, Yalong Yang, Tim Dwyer, Lee Lawrence, Michael Wybrow, Kim Marriott |
| Year / Venue | 2020 (online), số in 2021; IEEE TVCG 27(2), 1677-1687 |
| CORE | N/A (journal) |
| Citations | OA 87; CR 54 |
| DOI / URL | 10.1109/TVCG.2020.3030459; https://arxiv.org/abs/2008.07944 |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn phần kết quả |

- **User study:** 22 người, 42 đồ thị từ 25 đến 175 đỉnh, câu hỏi tìm đường ngắn nhất, có đo EEG.
- **Kết quả:** người xem sai hoặc không chắc trong hơn 50% lượt ở mức: từ 100 đỉnh (mật độ 2), từ 75 đỉnh (mật độ 4), từ 50 đỉnh (mật độ 6). Với mật độ 6 và từ 75 đỉnh, độ chính xác khoảng 16,67%, bằng đoán bừa.
- **Áp vào ta:** 90 phim và 500 liên kết cho mật độ khoảng 5,6. Đồ thị toàn cục rơi đúng vùng thất bại đó.
- **Giới hạn:** đồ thị nhân tạo, tĩnh, chỉ một loại câu hỏi.

### P5.4 "Search, Show Context, Expand on Demand": Supporting Large Graph Exploration with Degree-of-Interest

| Trường | Giá trị |
|---|---|
| Authors | Frank van Ham, Adam Perer |
| Year / Venue | 2009, IEEE TVCG 15(6), 953-960 |
| CORE | N/A (journal) |
| Citations | OA 280; CR 182 |
| DOI / URL | 10.1109/TVCG.2009.108; http://perer.org/papers/adamPerer-DOIGraphs-InfoVis2009.pdf |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn |

- **Đánh giá:** case study trên mạng trích dẫn án lệ. Tác giả tự gọi đây là bằng chứng giai thoại và cần nghiên cứu chặt hơn. Không có số người hay số chính xác.
- **Đóng góp:** bắt đầu từ một đỉnh, hiện ngữ cảnh nhỏ (ví dụ 25 đỉnh), mở thêm N đỉnh đáng quan tâm nhất mỗi lần bấm. Ghi số hàng xóm lên đỉnh. Hợp cả với người dùng máy yếu hoặc di động.
- **Adoption:** Obsidian có local graph, hiện các ghi chú quanh ghi chú đang mở và có thanh chỉnh độ sâu: https://obsidian.md/help/plugins/graph. Đây là cùng kiểu tương tác, **không** có bằng chứng là họ lấy từ paper này.

**Gốc của ý tưởng:** G. W. Furnas, *Generalized fisheye views*, CHI 1986, 16-23. CORE A*. OA 1.351, CR 797. DOI 10.1145/22627.22342. Ý chính: độ quan tâm = độ quan trọng sẵn có trừ khoảng cách tới điểm đang xem. GitHub: chưa xác minh được. Không mở được toàn văn, nên kết quả thực nghiệm của Furnas: chưa xác minh được.

### P5.5 Supporting Visual Queries on Medium-Sized Node-Link Diagrams

| Trường | Giá trị |
|---|---|
| Authors | Colin Ware, Robert Bobrow |
| Year / Venue | 2005, Information Visualization 4(1), 49-58 |
| CORE | N/A (journal) |
| Citations | OA 74; CR 48 |
| DOI / URL | 10.1057/palgrave.ivs.9500090; https://doi.org/10.1057/palgrave.ivs.9500090 |
| GitHub | Chưa xác minh được |
| Mức đọc | Abstract; số người tham gia: chưa xác minh được |

- **User study:** mạng 32, 100, 320, 1.000 và 3.200 đỉnh, bốn kiểu tô sáng.
- **Kết quả:** tô sáng các đỉnh gần đỉnh được chọn giúp trả lời nhanh, kể cả ở mạng lớn nhất. **Không tô sáng thì lỗi cao ngay cả ở mạng nhỏ nhất.** Tô sáng tĩnh và tô sáng bằng chuyển động hiệu quả như nhau, nên không cần animation.
- **Adoption:** chưa xác minh được.

### P5.6 Methods for Visual Understanding of Hierarchical System Structures (Sugiyama)

| Trường | Giá trị |
|---|---|
| Authors | Kozo Sugiyama, Shojiro Tagawa, Mitsuhiko Toda |
| Year / Venue | 1981, IEEE Trans. Systems, Man, and Cybernetics 11(2), 109-125 |
| CORE | N/A (journal) |
| Citations | OA 1.580; CR 952 |
| DOI / URL | 10.1109/TSMC.1981.4308636; https://doi.org/10.1109/TSMC.1981.4308636 |
| GitHub | Không có bản chính thức nào xác minh được |
| Mức đọc | Abstract |

- **Đánh giá:** abstract nói có đo hiệu năng thuật toán. User study: chưa xác minh được.
- **Đóng góp:** xếp đỉnh theo tầng, giảm chỗ cắt, rồi chỉnh vị trí.
- **Adoption của kiểu vẽ phân tầng:** Graphviz `dot` (https://graphviz.org/docs/layouts/dot/) và dagre (5.887 sao, còn cập nhật 12/2026). Wiki dagre dẫn Gansner et al. và liệt kê TensorBoard, Cytoscape.js là nơi dùng. Hai trang này không nhắc Sugiyama trực tiếp.

### P5.7 Hierarchical Edge Bundles: Visualization of Adjacency Relations in Hierarchical Data

| Trường | Giá trị |
|---|---|
| Authors | Danny Holten |
| Year / Venue | 2006, IEEE TVCG 12(5), 741-748 |
| CORE | N/A (journal) |
| Citations | OA 1.211; CR 748 |
| DOI / URL | 10.1109/TVCG.2006.147; https://doi.org/10.1109/TVCG.2006.147 |
| GitHub | Không có bản của tác giả xác minh được; D3 có `curveBundle` |
| Mức đọc | Toàn văn |

- **Đánh giá:** user study không chính thức, không ghi số người. Đa số thấy hữu ích để nắm nhanh tổng thể và thấy đẹp. Hiệu năng từ 10 khung hình/giây trên Pentium 4.
- **Bằng chứng thêm:** Telea et al. 2009 (DOI 10.4230/DagSemProc.09211.4, OA 10, toàn văn) có **5 người dùng**. Họ làm nhanh hơn 3-5 lần so với node-link, nhưng tác giả nói rõ là không đo chặt, và **lần theo một đường cụ thể thì node-link dễ hơn**.
- **Adoption:** tài liệu D3 ghi `curveBundle` theo đề xuất của Holten: https://github.com/d3/d3/blob/main/docs/d3-shape/curve.md.

### P5.8 Arc Diagrams: Visualizing Structure in Strings

| Trường | Giá trị |
|---|---|
| Authors | Martin Wattenberg |
| Year / Venue | 2002, IEEE InfoVis, 110-116 |
| CORE | A* (InfoVis, CORE2020) |
| Citations | OA 312; CR 125 |
| DOI / URL | 10.1109/INFVIS.2002.1173155; http://hint.fm/papers/arc-diagrams.pdf |
| GitHub | Chưa xác minh được |
| Mức đọc | Toàn văn |

- **Đánh giá:** không thấy user study trong bài. Paper dùng cung để hiện đoạn lặp trong chuỗi như nhạc, không phải đồ thị có hướng. Chuyển sang quan hệ phim là suy rộng.
- **Adoption:** chưa xác minh được.

### P5.9 The Eyes Have It: A Task by Data Type Taxonomy for Information Visualizations

| Trường | Giá trị |
|---|---|
| Authors | Ben Shneiderman |
| Year / Venue | 1996, IEEE Symposium on Visual Languages (nay là VL/HCC) |
| CORE | B (VL/HCC, ICORE2026) |
| Citations | OA 4.357; CR: chưa xác minh được |
| DOI / URL | 10.1109/VL.1996.545307; https://doi.org/10.1109/VL.1996.545307 |
| GitHub | Không áp dụng |
| Mức đọc | Toàn văn |

- **Đóng góp:** "tổng quan trước, phóng to và lọc, rồi chi tiết khi cần", thêm bốn việc gồm *relate* (xem quan hệ).
- **Đánh giá:** nguyên tắc từ kinh nghiệm, không có user study. Van Ham & Perer lập luận rằng tổng quan toàn cục không phải lúc nào cũng hợp.

### P5.10 Hướng của cạnh và accessibility

| Paper | Venue, năm, CORE | Citations | DOI | Bằng chứng (toàn văn) |
|---|---|---|---|---|
| Holten, Isenberg, van Wijk, Fekete: An extended evaluation of the readability of tapered, animated, and textured directed-edge representations in node-link graphs | PacificVis 2011, B | OA 113, CR 68 | 10.1109/PACIFICVIS.2011.5742390 | 25 người. Cạnh vuốt nhọn (tapered) nhanh, được 13/25 người thích nhất. Cạnh động nén chính xác hơn tapered một chút. |
| Zhao, Nacenta, Sukhai, Somanath: TADA: Making Node-link Diagrams Accessible to Blind and Low-Vision People | CHI 2024, A* | OA 49, CR 33 | 10.1145/3613904.3642222 | 25 người mù hoặc thị lực kém. 22/25 trả lời đúng toàn bộ. Cần tổng quan, tìm đỉnh, đi qua đỉnh kề và lọc. Chạy bằng âm thanh trên máy tính bảng. |
| Zong et al.: Rich Screen Reader Experiences for Accessible Data Visualization | Computer Graphics Forum 2022, N/A | OA 155, CR chưa xác minh được | 10.1111/cgf.14519 | 13 người mù hoặc thị lực kém. Mọi người đều nói bảng là cách chính để đọc dữ liệu. Một kiểu điều hướng nhiều khung khó dùng hơn bảng (p < 0,01). |

**Di động cho đồ thị:** chưa tìm được nghiên cứu có đối chứng nào về node-link nhỏ trên điện thoại hợp với bài toán này. *Visual Exploratory Search of Relationship Graphs on Smartphones* (PLoS ONE 2013, 10.1371/journal.pone.0079379) chỉ khảo sát ý kiến 10 người, nên không dùng làm căn cứ.

**Chuẩn WCAG 2.2** (nguồn: https://github.com/w3c/wcag, thư mục `guidelines/sc`):
- 1.4.1 (A): màu không được là tín hiệu duy nhất.
- 1.4.10 (AA): không bắt cuộn hai chiều ở bề rộng 320 px. Sơ đồ được miễn trừ, nhưng danh sách chữ thì không.
- 1.4.11 (AA): phần đồ hoạ cần để hiểu phải tương phản ít nhất 3:1.
- 1.4.13 (AA): nội dung hiện khi hover phải tắt được, rê vào được và không tự biến mất.
- 2.5.7 (AA): thao tác kéo phải có cách thay thế.
- 2.5.8 (AA): vùng bấm ít nhất 24 × 24 px, có ngoại lệ.

## Bảng so sánh P5

| Method | Paper | Venue | Year | CORE | Citations (OA) | Accuracy gain | Latency | Complexity | Production ready |
|---|---|---|---|---|---|---|---|---|---|
| Ego-network / DOI | van Ham & Perer | TVCG | 2009 | N/A | 280 | Không đo (case study) | Không có số | 1 bước: O(bậc của đỉnh) | Có (kiểu tương tác) |
| Tô sáng đỉnh lân cận | Ware & Bobrow | Inf. Vis. | 2005 | N/A | 74 | Lỗi cao nếu không tô sáng; số cụ thể chưa xác minh được | "Nhanh" theo abstract | BFS O(V+E) | Dễ làm; adoption chưa xác minh |
| Phân tầng | Sugiyama et al. | IEEE SMC | 1981 | N/A | 1.580 | Chưa xác minh được | Chưa xác minh được | Giảm chỗ cắt cần heuristic | Có (Graphviz, dagre) |
| Node-link toàn cục | Okoe et al.; Ren et al. | GD / Network Science | 2017 / 2019 | A / N/A | 23 / 22 | Hơn ma trận ở câu hỏi kết nối | Người dùng nhanh hơn 19-23% (20-50 đỉnh) | Tuỳ layout | Có, nhưng không hợp cỡ này |
| Ma trận kề | Ghoniem et al. | InfoVis | 2004 | A* | 427 | Hơn node-link ở phần lớn câu hỏi khi > 20 đỉnh, trừ tìm đường | Chưa xác minh được | O(V²) ô: 90² = 8.100 | Chưa xác minh được |
| Edge bundling | Holten | TVCG | 2006 | N/A | 1.211 | Không đo | ≥ 10 fps (máy 2006) | Cần cây phân cấp | Có (D3) |
| Arc diagram | Wattenberg | InfoVis | 2002 | A* | 312 | Không đo | Không đo | O(E) khi đã có thứ tự | Chưa xác minh được |
| Tổng quan rồi chi tiết | Shneiderman | IEEE VL | 1996 | B | 4.357 | Không đo | Không áp dụng | Nguyên tắc | Nguyên tắc |

## Chấm điểm P5

| Method | Credibility /20 | Evidence /20 | Adoption /15 | Performance /15 | Compat /15 | Impl /10 | Maint /5 | Tổng | Hạng |
|---|---|---|---|---|---|---|---|---|---|
| Ego-network / DOI | 18 | 11 | 12 | 12 | 15 | 9 | 5 | **82** | A |
| Tô sáng đỉnh lân cận | 17 | 14 | 8 | 13 | 15 | 9 | 5 | **81** | A |
| Phân tầng đầy đủ | 18 | 9 | 15 | 9 | 10 | 4 | 4 | **69** | C |
| Tổng quan rồi chi tiết (nguyên tắc) | 17 | 4 | 12 | 6 | 15 | 9 | 5 | **68** | C |
| Node-link toàn cục | 18 | 18 | 14 | 3 | 5 | 5 | 3 | **66** | C |
| Ma trận kề | 19 | 17 | 7 | 7 | 4 | 7 | 5 | **66** | C |
| Edge bundling | 18 | 8 | 13 | 6 | 5 | 5 | 4 | **59** | C |
| Arc diagram | 17 | 4 | 6 | 4 | 7 | 8 | 4 | **50** | C |

Node-link toàn cục có điểm bằng chứng cao vì được nghiên cứu kỹ. Chính các nghiên cứu đó cho thấy nó không hợp với 90 đỉnh và mật độ 5,6, nên điểm hiệu quả thấp.

## Trade-off P5

- **Ego-network:** luôn gọn và trả lời đúng câu "xem gì trước phim này". Đổi lại, không thấy toàn cảnh. Timeline ở P4 đóng vai trò toàn cảnh.
- **Ma trận:** không có chỗ cắt, nhưng 90 × 90 ô không vừa điện thoại, và câu hỏi chính của ta là lần theo chuỗi phim, đúng chỗ ma trận yếu.
- **Edge bundling:** đẹp, nhưng gộp cạnh làm khó lần từng liên kết. Ta lại cần nêu lý do của **từng** liên kết.
- **Phân tầng:** chỉ lấy ý tưởng "mũi tên cùng một chiều". Với ba cột cố định thì không cần thuật toán hay dagre.

## Dùng gì cho web này (P5)

**Chọn: ego-network ba cột + danh sách chữ + tô sáng.** Các chi tiết dưới đây là *(suy luận)* từ P5.2 đến P5.5, P5.10 và WCAG.

**Trang phim, desktop**
- Ba cột HTML: **Nên xem trước** → **Phim này** → **Dẫn tới**. Dữ liệu `links` của phim hiện tại nằm ở cột trái. Cột phải là phim khác có `to` trỏ về phim này.
- Mũi tên luôn chạy từ trái sang phải, tức từ phim xem trước đến phim xem sau. Chiều này **ngược** với chiều `to` trong dữ liệu, nên cần một test nhỏ.
- Mỗi phim là một thẻ `<a>` thật, có tên, năm, loại liên kết bằng chữ và câu `why`. SVG chỉ vẽ đường nối và đặt `aria-hidden="true"`.
- Mỗi bên hiện tối đa 6 phim, `must` trước rồi đến `nice`. Phần còn lại nằm trong `<details>` "Xem thêm 9 phim". Số 6 là lựa chọn ban đầu, chưa được kiểm chứng.

**Mã hoá**
- `must`: nét liền, dày, nhãn "Bắt buộc". `nice`: nét đứt, mảnh, nhãn "Nên xem".
- Năm loại liên kết (`sequel`, `plot`, `character`, `postcredit`, `multiverse`) ghi bằng chữ, không chia năm màu.
- Riêng `multiverse` thêm mã vũ trụ, ví dụ "10005 → 616".

**Chuỗi cần xem**
- Nút "Tất cả phim bắt buộc trước phim này". Máy tự đi theo các liên kết `must`, rồi in ra danh sách đánh số theo ngày chiếu. Không bắt người xem tự lần đường trên hình, vì P5.3 cho thấy việc đó dễ sai.

**Trang nhân vật**
- Danh sách phim theo thứ tự, mỗi dòng có vai trò. Các biến thể nhóm theo `variantOf`.
- Không vẽ mạng 300 nhân vật.

**Trang đa vũ trụ**
- Bảng "Ai · Từ · Đến · Trong phim". Đây là bản chính. Ray ở P4 là bản hình của cùng dữ liệu.

**Tương tác**
- Trên timeline, chọn một phim thì tô sáng phim liền trước và liền sau, các phim khác mờ đi. Tô sáng tĩnh là đủ (P5.5).
- Bấm hoặc focus bàn phím phải cho cùng kết quả với hover. Phím Esc bỏ chọn.
- Liên kết có thể lộ nội dung: `why` và `postcredit` phải theo nút che spoiler. Khi che, chữ ẩn cũng không được nằm trong nhãn cho trình đọc màn hình.

**Di động**
- Ba cột xếp thành ba khối dọc, bỏ SVG, mũi tên thành "↓". Không pinch-zoom, không kéo.
- Vùng bấm cao ít nhất 44 px (chọn cao hơn mức tối thiểu 24 px của WCAG).

---

# Những gì chưa xác minh được

1. Không có user study nào tìm thấy cho timeline 12 ray hẹp kết hợp danh sách, hoặc cho ego-network ba cột trên điện thoại. Cần thử với 5 người dùng thật trước khi coi là xong.
2. Chỉ đọc abstract: Tanahashi & Ma, Ghoniem et al. (thêm slide), Okoe bản journal, Ware & Bobrow, Sugiyama et al., Brehmer et al. 2018. Furnas chỉ xác minh được thông tin thư mục và ý tưởng chính.
3. Chưa biết số người tham gia của Ghoniem et al. và Ware & Bobrow.
4. Số Crossref của Timelines Revisited, Story Curves, Di Bartolomeo 2020, Okoe (journal), Shneiderman và Zong et al.
5. GitHub chính thức của phần lớn paper, và adoption thật của Story Curves, StoryFlow, Tanahashi & Ma, arc diagram.
6. Các con số 6 phim mỗi bên, ray 24 px và mốc 900 px là giá trị khởi điểm, không lấy từ paper.

# Câu hỏi để thử với 5 người dùng

1. "Cần xem gì trước *Deadpool & Wolverine*?" Đo đúng/sai và thời gian.
2. "Phim nào chiếu sau nhưng xảy ra trước *Iron Man*?"
3. "Nhân vật nào đi từ vũ trụ khác sang Earth-616, trong phim nào?"
4. Làm lại câu 1 trên điện thoại, rồi bằng bàn phím và trình đọc màn hình.
