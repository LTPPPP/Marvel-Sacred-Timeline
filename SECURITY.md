# Chính sách bảo mật

## Phiên bản được hỗ trợ

Chỉ nhánh `main` và bản đang triển khai từ nó.

## Báo lỗ hổng

**Đừng mở issue công khai.** Dùng tính năng báo cáo riêng của GitHub: tab **Security** > **Report a vulnerability**.

Nên ghi:

- Lỗ hổng là gì, nằm ở tệp nào.
- Các bước tái hiện.
- Ảnh hưởng có thể xảy ra.

Bạn sẽ nhận phản hồi trong vòng 7 ngày. Sau khi sửa, bạn sẽ được ghi công nếu muốn.

## Phạm vi

Trang là HTML tĩnh, không có backend, không lưu dữ liệu người dùng (chỉ `localStorage` để nhớ nhánh đang bật). Những điểm đáng báo nhất:

- Dữ liệu trong `data/*.json` chèn được mã vào trang (XSS).
- Workflow trong `.github/workflows/` có thể bị lợi dụng.
- Script `images.mjs`, `photos.mjs` tải nội dung không an toàn.
