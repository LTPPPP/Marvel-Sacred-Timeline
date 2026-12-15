# Marvel Sacred Timeline

Trang tĩnh về dòng thời gian Marvel: 202 phim/series, nhánh đa vũ trụ bật/tắt được, chia theo Phase, hồ sơ nhân vật và lý do các phim nối với nhau.

```bash
node --test test.mjs   # kiểm tra logic
node build.mjs         # kiểm dữ liệu, tạo dist/index.html và dist/img/
```

Mở `dist/index.html` là xem được, không cần server. Cách sửa dữ liệu, tải ảnh và các việc còn dở: xem [HANDOFF.md](HANDOFF.md). Mục tiêu: [GOAL.md](GOAL.md). Bài học: [lessons.md](lessons.md).

## CI/CD

- **CI** (`.github/workflows/ci.yml`): mỗi lần push lên `main` hoặc mở pull request, chạy test và build, lưu bản build 7 ngày.
- **Vercel**: đã có `vercel.json` (build `node build.mjs`, xuất `dist`). Kèm đủ ảnh: đặt biến `MAX_IMG=Infinity` trong Vercel.
- **Deploy** (`.github/workflows/deploy.yml`): chạy tay để đưa lên GitHub Pages, kèm đủ ảnh (`MAX_IMG=Infinity`). Cần bật Settings > Pages > Source: GitHub Actions. Trang Pages ai cũng xem được.

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md), [Quy tắc ứng xử](CODE_OF_CONDUCT.md) và [chính sách bảo mật](SECURITY.md). Mã nguồn theo giấy phép [MIT](LICENSE); ảnh và poster không thuộc giấy phép này.

## Ảnh

Ảnh lấy từ Wikipedia/Wikimedia Commons, tác giả và giấy phép ghi trong `assets/images.json`. Poster phim là ảnh có bản quyền: repo này để riêng tư, đừng công khai khi chưa xem lại quyền dùng.
