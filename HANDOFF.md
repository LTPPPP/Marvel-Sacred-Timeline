# HANDOFF

Cập nhật: 15/12/2026

## Đang có gì
Trang chạy được, dữ liệu từ 1967 tới các phim công bố cho 2028: 202 phim/series, 1.506 nhân vật, 86 vũ trụ, 507 liên kết. Phim MCU chia theo Phase (dải Phase hiện khi xếp theo ngày chiếu). 341 nhân vật có mặt từ 2 phim trở lên có thêm `origin`, `powers`, `family`, `comics` (nguồn gốc, sức mạnh và vì sao có, gia đình và quá khứ, bản truyện tranh).

Trang viết bằng Next.js 16 (App Router, `output: 'export'`): mỗi phim, nhân vật là một trang tĩnh riêng ở `/vi/...` và `/en/...` (3.426 trang, `out/` khoảng 190 MB, trong đó 45 MB ảnh).

```bash
npm run build           # scripts/prepare.mjs (kiểm dữ liệu, chép ảnh, chỉ mục tìm kiếm) rồi next build → out/
npm run dev             # xem thử
npm test                # test logic
node i18n.mjs check en  # chỗ chưa dịch; node i18n.mjs missing <tệp> tách riêng chỗ thiếu để dịch
node images.mjs         # tra lại địa chỉ ảnh sau khi thêm phim hoặc diễn viên
NODE_USE_ENV_PROXY=1 node photos.mjs   # tải ảnh còn thiếu về assets/img/ (chậm, Wikimedia giới hạn tốc độ), rồi build lại
```
Gốc `/` là `public/index.html` do prepare sinh ra: chuyển sang `/vi/` (hoặc `/en/` nếu trình duyệt dùng tiếng Anh) và đổi link cũ dạng `#phim-x` sang trang mới.

| File | Việc |
|---|---|
| `data/infinity.json`, `multiverse-saga.json`, `other-universes.json`, `extra.json` (One-Shot, phim cũ, hoạt hình) | Nội dung. Quy ước ở `docs/data-brief.md` và `docs/enrich-brief.md` |
| `images.mjs`, `assets/images.json` | Địa chỉ ảnh trên Wikipedia/Commons kèm tác giả, giấy phép |
| `photos.mjs`, `assets/img/` | Ảnh đã tải về. Build chỉ dùng ảnh có trong thư mục này, chép đủ 1.223 ảnh sang `public/img/` |
| `lib/db.mjs` | Gộp dữ liệu, kiểm ràng buộc, phủ bản dịch |
| `lib/logic.js` | Tìm kiếm, phim cần xem trước, bắt vòng |
| `lib/i18n.js` | Chữ giao diện vi/en |
| `i18n.mjs`, `i18n/en/*.json` | Bản dịch nội dung: lớp phủ thưa cùng hình dạng với `data/`, chỗ thiếu thì hiện tiếng Việt |
| `app/[lang]/...`, `components/`, `app/globals.css` | Các trang và hiệu ứng (dải sáng SVG, canvas trang phim) |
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
3. Bản tiếng Anh do agent dịch, mới kiểm hình dạng và không còn chữ Việt; chưa đọc soát nghĩa từng câu.

## CI/CD

- `.github/workflows/ci.yml` chạy test và build cho mọi push lên `main` và mọi pull request.
- `.github/workflows/deploy.yml` chỉ chạy tay, đưa lên GitHub Pages (build với `BASE_PATH=/<tên repo>`). Pages là công khai: xem lại quyền dùng poster trước khi chạy.
- Vercel: `vercel.json` đặt `framework: nextjs`; Vercel tự chạy `npm run build` và phục vụ `out/`.
- Không đăng lên claude.ai artifact được nữa: hơn 3.000 trang vượt giới hạn 512 tệp mỗi bản.

## Ảnh nhân vật trong phim và mốc hiện tại
- `faces.mjs` (chạy sau `images.mjs`, trước `photos.mjs`): tìm trang Wikipedia của bản điện ảnh của nhân vật (tên kết thúc bằng "(film character)", "(Marvel Cinematic Universe)"...). Chỉ nhận trang khi phần mở đầu nhắc tới diễn viên đóng nhân vật nhiều nhất, và ảnh nằm trên en.wikipedia (ảnh tĩnh từ phim). Trang đã thuộc nhân vật khác thì bỏ qua (biến thể hoạt hình không lấy ảnh người đóng).
- Trang nhân vật không còn dùng ảnh đời thường của diễn viên. Thứ tự là ảnh trong phim, rồi tới poster phim đầu tiên đã chiếu có nhân vật đó.
- Dòng thời gian (xếp theo ngày chiếu) có mốc "Hôm nay". Phase đang diễn ra (Phase của phim MCU đã chiếu gần nhất) và phim mới nhất được làm sáng. Tất cả tính theo ngày trên máy người xem.
- Tab Đa vũ trụ có ô tìm kiếm (tên, số hiệu, mô tả, phim, nhân vật, không cần gõ dấu), lọc theo nhóm phim và theo loại vũ trụ.
