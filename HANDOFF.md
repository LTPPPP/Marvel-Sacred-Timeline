# HANDOFF

Cập nhật: 15/12/2026

## Đang có gì
Trang chạy được, dữ liệu từ 1967 tới các phim công bố cho 2028: 202 phim/series, 1.506 nhân vật, 86 vũ trụ, 507 liên kết. Phim MCU chia theo Phase (dải Phase hiện khi xếp theo ngày chiếu). 341 nhân vật có mặt từ 2 phim trở lên có thêm `origin`, `powers`, `family`, `comics` (nguồn gốc, sức mạnh và vì sao có, gia đình và quá khứ, bản truyện tranh).

```bash
node build.mjs          # kiểm dữ liệu, xuất dist/index.html
node --test test.mjs    # test logic
node images.mjs         # tra lại địa chỉ ảnh sau khi thêm phim hoặc diễn viên
NODE_USE_ENV_PROXY=1 node photos.mjs   # tải ảnh còn thiếu về assets/img/ (chậm, Wikimedia giới hạn tốc độ), rồi build lại
```
Mở thẳng `dist/index.html` là xem được, không cần server. Ảnh nằm ở `dist/img/`, phải đi cùng file HTML.

| File | Việc |
|---|---|
| `data/infinity.json`, `multiverse-saga.json`, `other-universes.json`, `extra.json` (One-Shot, phim cũ, hoạt hình) | Nội dung. Quy ước ở `docs/data-brief.md` và `docs/enrich-brief.md` |
| `images.mjs`, `assets/images.json` | Địa chỉ ảnh trên Wikipedia/Commons kèm tác giả, giấy phép |
| `photos.mjs`, `assets/img/` | Ảnh đã tải về. Build chỉ dùng ảnh có trong thư mục này và chép sang `dist/img/`. Đã tải 1.223 ảnh nhưng build chỉ kèm 499: một bản artifact giữ tối đa 512 tệp (thực tế server đếm thêm vài tệp ẩn), nên kèm đủ poster và ảnh nhân vật, còn ảnh diễn viên chỉ lấy người đóng nhiều phim nhất (`MAX_IMG` trong `build.mjs`) |
| `build.mjs` | Gộp, kiểm ràng buộc, xuất trang |
| `src/logic.js` | Tìm kiếm, phim cần xem trước, bắt vòng |
| `src/app.js`, `src/style.css`, `src/index.html` | Giao diện |
| `docs/RESEARCH.md`, `docs/research/` | Báo cáo kỹ thuật và hồ sơ paper |

## Đã kiểm
Build sạch, 7/7 test. Xem trên trình duyệt ở 1280px và 390px: không lỗi console, không tràn ngang. Đã đọc mẫu khoảng 40 câu liên kết mới (chưa đọc hết 498); tra chéo VisionQuest, Brand New Day bản mở rộng và Endgame Encore.

## Chưa kiểm hoặc còn yếu
- Phần lớn nội dung chỉ đối chiếu Wikipedia. Một số chi tiết phụ trong `plot` và `facts` viết theo hiểu biết về phim, chưa có nguồn riêng.
- Poster là ảnh có bản quyền, đang đi kèm trang riêng tư của bạn. Đừng chia sẻ công khai khi chưa xem lại quyền dùng.
- `order` (số để xếp mạch truyện) là ước lượng; yếu nhất ở Multiverse of Madness, Love and Thunder, Wakanda Forever, Secret Invasion.
- Chưa đo tốc độ trên điện thoại thật, chưa deploy công khai, chưa có CI. Thư mục chưa phải git repo.

## Việc tiếp theo
1. **Sau 18/12/2026:** cập nhật `avengers-doomsday` (đổi `status` sang `released`, thêm `ending`, sửa `cast`, `links`). Build sẽ tự cảnh báo khi ngày đã qua.
2. Thêm `source` cho các link `must`.
3. Chọn host tĩnh và deploy `dist/`.

## CI/CD

- `.github/workflows/ci.yml` chạy test và build cho mọi push lên `main` và mọi pull request.
- `.github/workflows/deploy.yml` chỉ chạy tay, đưa lên GitHub Pages kèm đủ ảnh (`MAX_IMG=Infinity`). Pages là công khai: xem lại quyền dùng poster trước khi chạy.
- Vercel: `vercel.json` chỉ lệnh build (`node build.mjs`) và thư mục xuất (`dist`). Muốn kèm đủ ảnh thì thêm biến môi trường `MAX_IMG=Infinity` trong Vercel.
