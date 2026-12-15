# Marvel Sacred Timeline

Trang tĩnh (Next.js, xuất tĩnh) về dòng thời gian Marvel, có tiếng Việt và tiếng Anh: 202 phim/series, nhánh đa vũ trụ bật/tắt được, chia theo Phase, hồ sơ nhân vật và lý do các phim nối với nhau.

```bash
npm install
npm test               # kiểm tra logic
npm run dev            # xem thử ở http://localhost:3000/vi/
npm run build          # kiểm dữ liệu, xuất trang tĩnh ra out/ (vi và en)
node i18n.mjs check en # bản dịch tiếng Anh còn thiếu chỗ nào
```

`out/` chạy được trên mọi host tĩnh; mở qua một server, không mở thẳng file. Cách sửa dữ liệu, tải ảnh và các việc còn dở: xem [HANDOFF.md](HANDOFF.md). Mục tiêu: [GOAL.md](GOAL.md). Bài học: [lessons.md](lessons.md).

## CI/CD

- **CI** (`.github/workflows/ci.yml`): mỗi lần push lên `main` hoặc mở pull request, chạy test và build, lưu bản build 7 ngày.
- **Vercel**: nhận Next.js tự động (`vercel.json` ghi rõ `framework: nextjs`), kèm đủ ảnh.
- **Deploy** (`.github/workflows/deploy.yml`): chạy tay để đưa lên GitHub Pages (build với `BASE_PATH=/<tên repo>`). Cần bật Settings > Pages > Source: GitHub Actions. Trang Pages ai cũng xem được.

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md), [Quy tắc ứng xử](CODE_OF_CONDUCT.md) và [chính sách bảo mật](SECURITY.md). Mã nguồn theo giấy phép [MIT](LICENSE); ảnh và poster không thuộc giấy phép này.

## Ảnh

Ảnh lấy từ Wikipedia/Wikimedia Commons, tác giả và giấy phép ghi trong `assets/images.json`. Poster phim là ảnh có bản quyền: repo này để riêng tư, đừng công khai khi chưa xem lại quyền dùng.
