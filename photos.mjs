// node photos.mjs : tải ảnh trong assets/images.json về assets/img/ (bản thumbnail 250px của Wikimedia).
// Trang đăng trên claude.ai chặn ảnh từ web ngoài, nên ảnh phải đi kèm trang.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { photoName } from './lib/logic.js';

const { titles, characters, people } = JSON.parse(readFileSync('assets/images.json', 'utf8'));
const urls = [...new Set([titles, characters, people].flatMap((m) => Object.values(m).map((v) => v.src)))];
mkdirSync('assets/img', { recursive: true });
let got = 0, failed = [];
for (const url of urls) {
  const file = `assets/img/${photoName(url)}`;
  if (existsSync(file)) continue;
  let res;
  for (let tries = 0; tries < 5; tries++) { // máy chủ ảnh Wikimedia cũng giới hạn tốc độ
    await new Promise((r) => setTimeout(r, tries ? 1000 * Math.max(Number(res?.headers.get('retry-after')) || 0, 10 * tries) : 300));
    res = await fetch(url.replace('/330px-', '/250px-'), { signal: AbortSignal.timeout(60000), headers: { 'user-agent': 'marvel-timeline-build/1.0' } }).catch(() => null);
    if (res && res.status !== 429) break;
  }
  if (!res?.ok) { failed.push(`${res?.status ?? 'lỗi'} ${url}`); continue; }
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  if (++got % 100 === 0) console.log('đã tải', got);
}
console.log(`tải mới ${got}, tổng ${urls.length}, lỗi ${failed.length}`, failed.slice(0, 10).join('\n'));
