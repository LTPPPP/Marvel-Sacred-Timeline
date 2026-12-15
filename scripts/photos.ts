// Downloads every image in assets/images.json to assets/img/ (Wikimedia's 250px thumbnails), so the site does not hotlink.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { photoName } from '../lib/logic.ts';
import { fetchPolite } from './wiki.ts';
import { imageMaps, type Images } from '../lib/types.ts';

const images = JSON.parse(readFileSync('assets/images.json', 'utf8')) as Images;
const urls = [...new Set(imageMaps(images).flatMap((m) => Object.values(m).map((v) => v.src)))];
mkdirSync('assets/img', { recursive: true });
let got = 0;
const failed: string[] = [];
for (const url of urls) {
  const file = `assets/img/${photoName(url)}`;
  if (existsSync(file)) continue;
  const res = await fetchPolite(url.replace('/330px-', '/250px-'), {}, 300); // the image servers rate-limit too
  if (!res?.ok) { failed.push(`${res?.status ?? 'error'} ${url}`); continue; }
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  if (++got % 100 === 0) console.log('downloaded', got);
}
console.log(`new ${got}, total ${urls.length}, failed ${failed.length}`, failed.slice(0, 10).join('\n'));
