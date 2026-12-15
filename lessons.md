# Lessons

## Dữ liệu
- **Chốt schema và id trước khi chia agent.** Ba agent viết ba file cùng lúc, gộp lại không trùng id nào nhờ `docs/data-brief.md`.
- **Chiều của link rất dễ ngược.** Quy ước: phim hiện tại trỏ về phim nên biết trước. `build.mjs` cảnh báo khi link trỏ tới phim ra sau; nhờ đó phát hiện X-Men '97 trỏ ngược tới What If mùa 3. Ba cảnh báo của Agents of S.H.I.E.L.D. là đúng thực tế (series nhiều mùa).
- **Bối cảnh chính của phim không phải nơi nhân vật có mặt.** Trang từng ghi Blade "tới Earth-10005" trong khi họ ở The Void. Chỉ viết ra điều dữ liệu thật sự biết.
- **Phim 2026 phải tra web,** không viết theo trí nhớ. Tin trước ngày chiếu không chứng minh được nội dung phim.
- Số hiệu vũ trụ: Raimi (96283) và Webb (120703) không được nói trong phim. MCU là Earth-616 trên màn ảnh, 199999 là số từ sách.

- **Một câu liên kết hiện ở hai trang** (phim trước và phim sau) nên không được viết "phim này", "ở đây". `build.mjs` cảnh báo các cụm đó; lần đầu có 115 câu mắc.
- **Agent tự khai chỗ nào viết theo trí nhớ thì phải tra lại trước khi gộp.** Kiểm 5 tên diễn viên: 4 đúng, 1 không có nguồn nên để trống.
- **Trùng tên người:** "Graham Greene" trên Wikipedia là nhà văn, diễn viên nằm ở "Graham Greene (actor)". `images.mjs` ưu tiên trang có mô tả là diễn viên.
- Trang nhân vật MCU trên Wikipedia có thể chuyển hướng sang người khác hoặc truyện tranh; phải so tên trang trước khi lấy ảnh.

## Kỹ thuật
- `fetch` của Node không tự dùng proxy: chạy với `NODE_USE_ENV_PROXY=1`. Wikipedia trả 429 khi gọi dồn: nghỉ giữa các lượt, chờ theo `Retry-After`, và luôn đặt giới hạn thời gian cho mỗi lần gọi.
- Trang đăng trên claude.ai chặn ảnh từ web ngoài. Lần trước tôi chỉ ghi chú điều đó, nhưng người dùng xem trên claude.ai nên thấy "không có hình". Phải đưa ảnh vào chung trang đăng: `photos.mjs` tải về, `build.mjs` chép sang `dist/img`. Đừng giao bản mà người dùng mở ra lại không thấy thứ họ yêu cầu.
- Canvas vẽ lại 30 khung/giây trong khi các phim cuộn theo trình duyệt thì dải sáng chạy trễ sau phim, nhìn giật. Vẽ đường bằng SVG đặt trong vùng cuộn thì cả hai đi cùng nhau, mượt.
- Nhánh có ít phim nhưng rải khắp mạch truyện (What If) chiếm cả một tầng. Chia nhánh thành từng đoạn khi hai phim cách nhau quá 5 vị trí.
- `sips` bị sandbox chặn vì ghi vào thư mục tạm của hệ thống. Xin Wikimedia cỡ thumbnail chuẩn (250px) thay vì tự thu nhỏ.
- Artifact trên claude.ai: mỗi bản tối đa 512 tệp, mỗi lần đăng tối đa 256 đường dẫn (thêm và xoá cộng lại), và server đếm thêm vài tệp không hiện trong danh sách. Tính giới hạn trước khi tải ảnh hàng loạt.
- Đừng lấy dòng `debut =` bằng regex trên trang danh sách: nó bắt nhầm infobox của nhân vật khác (Christine Everhart). Chỉ đọc infobox trên trang riêng của nhân vật.
- Unicode NFD không tách `đ`, phải đổi riêng `đ → d`.
- Người dùng hay gõ liền ("ironman"): `indexDoc` ghép cặp từ cạnh nhau.
- Vầng sáng vẽ bằng nhiều nét mờ chồng nhau; 3 lớp thì thấy sọc, 9 lớp thì mượt, không cần blur.
- `<` trong JSON nhúng phải đổi thành `<` để không đóng sớm thẻ script.
- Sandbox chặn ghi `.claude/` bằng shell và chặn mở cổng cục bộ; tạo `.claude/launch.json` bằng công cụ ghi file rồi chạy preview.

## Cách làm việc
- Yêu cầu của người dùng thắng khuyến nghị research: research nghiêng về timeline dọc, người dùng chọn ngang. Ghi rõ chỗ khác trong báo cáo.
- CORE xếp NSDI là "National: USA", không phải A*. Tra portal, đừng nhớ.
- Tìm ảnh nhân vật trên Wikipedia theo tên dễ lấy nhầm người. Ví dụ "Spider-Man (film character)" có thể là bản của Raimi hoặc của Holland. Cách lọc là bắt phần mở đầu của trang phải nhắc tên diễn viên. Ngoài ra, biến thể hoạt hình trong What If...? trùng trang với bản người đóng, nên mỗi trang chỉ được gán cho một nhân vật.
- Nhận diện chữ tiếng Việt bằng các chữ chỉ tiếng Việt có (ă, ơ, ư, ạ...) thì sót những câu chỉ dùng dấu sắc, huyền ("Nhánh 2012", "93 phút"). Phải tính thêm các dấu chung với tiếng Tây Ban Nha và tiếng Pháp, rồi để bản dịch giữ nguyên tên riêng.
- Thành phần client của Next.js chỉ nhận được props tuần tự hóa được. Truyền bảng chữ có hàm như `s.moreBranches(n)` sẽ lỗi, nên cho thành phần tự gọi `t(lang)`.
