# Đóng góp

Cảm ơn bạn muốn giúp. Dự án cần nhất là **dữ liệu đúng**: phim, nhân vật, vũ trụ và lý do các phim nối với nhau.

## Chuẩn bị

Cần Node 20.9 trở lên. Chạy `npm install` một lần.

```bash
npm test               # kiểm tra logic
npm run dev            # xem ở http://localhost:3000/vi/
npm run build          # kiểm dữ liệu, xuất out/
node i18n.mjs check en # sửa nội dung tiếng Việt thì phải sửa cả bản dịch ở i18n/en/
```

## Sửa hoặc thêm dữ liệu

Dữ liệu nằm trong `data/*.json`. Cấu trúc từng trường được mô tả trong [docs/data-brief.md](docs/data-brief.md).

Quy tắc bắt buộc:

1. **Có nguồn.** Mỗi phim có `sources`. Thông tin không tra được thì bỏ trống hoặc ghi "Chưa xác minh được", không đoán.
2. **Câu liên kết (`why`) gọi thẳng tên cả hai phim.** Câu này hiện trên trang của cả hai phim, nên "phim này", "ở đây" sẽ khó hiểu. Build sẽ cảnh báo những câu mơ hồ.
3. **Liên kết chỉ trỏ về phim ra trước** (`links[].to` là phim cần xem trước). Build báo lỗi nếu tạo thành vòng.
4. **Không chép nguyên văn** mô tả từ Wikipedia hay trang khác; tóm tắt bằng lời của bạn.
5. Viết tiếng Việt có dấu, câu ngắn, dễ hiểu.

Thêm diễn viên hoặc phim mới thì chạy lại phần ảnh (chậm, Wikimedia giới hạn tốc độ):

```bash
node images.mjs
NODE_USE_ENV_PROXY=1 node photos.mjs
```

## Gửi thay đổi

1. Fork repo, tạo nhánh mới từ `main`.
2. Sửa, chạy `npm test`, `npm run build` và `node i18n.mjs check en` cho tới khi không còn lỗi.
3. Mở pull request và điền mẫu có sẵn. CI sẽ tự chạy lại hai lệnh trên.
4. Một commit nên làm một việc; lời commit nói đã đổi gì.

## Báo lỗi

- Dữ liệu sai: dùng mẫu issue **Sửa dữ liệu**, kèm nguồn.
- Lỗi giao diện: dùng mẫu **Báo lỗi**, ghi trình duyệt và ảnh chụp màn hình.
- Lỗ hổng bảo mật: **đừng** mở issue công khai, xem [SECURITY.md](SECURITY.md).

Khi tham gia, bạn đồng ý với [Quy tắc ứng xử](CODE_OF_CONDUCT.md).
