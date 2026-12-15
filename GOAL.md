# GOAL

## Mục tiêu
Trang web tiếng Việt giúp người xem hiểu các phim và series Marvel liên kết với nhau thế nào: dòng thời gian, vũ trụ song song, năm chiếu, nội dung, nhân vật và vai trò của họ trong từng phim.

## Việc phải xong
- [x] Dữ liệu: MCU (Infinity Saga, Multiverse Saga) và các vũ trụ Fox, Sony, Netflix/ABC; mỗi mục có nguồn
- [x] Dòng thời gian: theo thời gian trong truyện và theo ngày chiếu, lọc theo vũ trụ
- [x] Trang phim: năm chiếu, mô tả, nhân vật + vai trò, phim cần xem trước, phim nối tiếp, lý do liên kết
- [x] Trang nhân vật: tiểu sử, các lần xuất hiện, biến thể ở vũ trụ khác
- [x] Trang đa vũ trụ: từng vũ trụ, số hiệu chính thức hay quy ước, ai đi từ đâu sang đâu
- [x] Tìm kiếm không dấu, chịu được gõ sai
- [x] Spoiler: diễn biến, kết phim và cảnh after-credit luôn gập lại, có ghi "lộ nội dung"
- [x] Câu liên kết dễ hiểu: gọi thẳng tên phim, nói chuyện gì ở phim trước dẫn tới chuyện gì ở phim sau
- [x] Dữ liệu dày hơn: diễn biến, after-credit, chi tiết thú vị, đồ vật và tổ chức, phim cũ, hoạt hình, One-Shot
- [x] Ảnh: poster phim, ảnh nhân vật hoặc diễn viên, có ghi nguồn
- [x] Báo cáo research kỹ thuật theo 17 mục yêu cầu: `docs/RESEARCH.md`
- [x] GOAL.md, lessons.md, HANDOFF.md luôn được cập nhật

## Yêu cầu giao diện (người dùng chốt 15/12/2026)
Theo hình mẫu dòng thời gian trong series Loki: nền không gian nhiều sao, một dải sáng trắng xanh chạy ngang, phim nằm trên dải đó. Bấm vào một phim thì mở ra các nhánh sang những phim liên quan; bấm tiếp vào nhánh thì đi tiếp. Yêu cầu tiếp theo cùng ngày: đơn giản hơn, có hình. Vì vậy poster thay cho chữ trên dải sáng, bỏ ba nhân vật nền và nút ẩn spoiler.
Lần ba: dòng thời gian tách nhánh như cảnh Ancient One chỉ cho Hulk trong Endgame. Có một dòng chính, các vũ trụ khác tách ra thành đường riêng, mỗi nhánh có nút bật/tắt. Ảnh phải hiện được cả trên trang đăng, và cuộn phải mượt.
- [x] Dòng thời gian tách nhánh, bật/tắt từng nhánh, nhớ lựa chọn
- [x] Ảnh đi kèm trang (`dist/img/`), không cần web ngoài
- [x] Chia phim MCU theo Phase trên dòng thời gian
- [x] Hồ sơ nhân vật: nguồn gốc, vì sao có sức mạnh, gia đình và quá khứ, bản truyện tranh
- [x] Kèm đủ 1.223 ảnh (bản Next.js trên Vercel; claude.ai artifact không còn dùng)
- [x] Trang nhân vật dùng ảnh trong phim (hoặc poster phim đầu tiên), không dùng ảnh đời thường của diễn viên
- [x] Làm sáng Phase đang diễn ra, phim mới nhất và mốc Hôm nay
- [x] Tìm kiếm và lọc ở tab Đa vũ trụ

## Nguyên tắc
- Không bịa: chỗ chưa chắc ghi ở trường `note` và hiện ra trên trang.
- Phim sắp chiếu chỉ dùng thông tin chính thức, không đưa tin rò rỉ.
- Đơn giản và đo được trước; không thêm backend, DB, AI khi quy mô chưa cần.
- [x] Chuyển sang Next.js, giữ dải sáng và hiệu ứng
- [x] Tiếng Anh: chữ giao diện và toàn bộ nội dung, nút đổi ngôn ngữ
