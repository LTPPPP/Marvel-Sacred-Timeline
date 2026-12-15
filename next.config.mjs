// Xuất tĩnh: mỗi phim, nhân vật là một trang HTML riêng trong out/, host nào cũng chạy được.
// BASE_PATH cho host đặt trang trong thư mục con (GitHub Pages: /Marvel-Sacred-Timeline)
const base = process.env.BASE_PATH ?? '';
export default {
  output: 'export',
  trailingSlash: true,
  basePath: base,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: base },
};
