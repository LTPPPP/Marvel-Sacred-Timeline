// Bản dịch dữ liệu: i18n/<lang>/*.json là "lớp phủ" thưa cùng hình dạng với data/*.json, chỉ chứa các chuỗi tiếng Việt đã dịch.
//   node i18n.mjs extract <thư mục> [cỡ]  : tách chuỗi tiếng Việt thành các phần nhỏ để dịch
//   node i18n.mjs check [lang]            : báo chỗ còn thiếu hoặc lệch hình dạng
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

export const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i; // chữ chỉ tiếng Việt có
// Dấu sắc, huyền, ngã cũng có trong tên Tây Ban Nha, Pháp ("Hernández"): chuỗi có các dấu này vẫn đem dịch, bản dịch giữ nguyên tên là được
const ACCENT = /[àáãèéìíòóõùúý]/i;
const needs = (v) => VI.test(v) || ACCENT.test(v);
const SKIP = new Set(['id', 'c', 'sources', 'source', 'universe', 'variantOf', 'titles', 'to', 'group', 'kind', 'status', 'type', 'saga', 'release', 'strength']);

// Lớp phủ tiếng Việt của một giá trị: giữ chuỗi có dấu tiếng Việt, mảng giữ đủ độ dài (null chỗ không cần dịch)
function pick(v, key) {
  if (SKIP.has(key)) return undefined;
  if (typeof v === 'string') return needs(v) ? v : undefined;
  if (Array.isArray(v)) { const a = v.map((x) => pick(x) ?? null); return a.some((x) => x !== null) ? a : undefined; }
  if (v && typeof v === 'object') { const o = {}; for (const k in v) { const p = pick(v[k], k); if (p !== undefined) o[k] = p; } return Object.keys(o).length ? o : undefined; }
}
export function overlayOf(part) {
  const out = {};
  for (const k in part) { out[k] = {}; for (const x of part[k]) { const p = pick(x); if (p) out[k][x.id] = p; } }
  return out;
}
// Áp lớp phủ: chuỗi thay chuỗi, mảng theo chỉ số, đối tượng theo khóa
export function apply(v, o) {
  if (o === null || o === undefined) return v;
  if (typeof o === 'string') return o;
  if (Array.isArray(o)) return v.map((x, i) => apply(x, o[i]));
  const r = { ...v }; for (const k in o) r[k] = apply(v[k], o[k]); return r;
}
export function load(lang) {
  const o = {};
  if (lang && existsSync(`i18n/${lang}`)) for (const f of readdirSync(`i18n/${lang}`).filter((f) => f.endsWith('.json'))) {
    const p = JSON.parse(readFileSync(`i18n/${lang}/${f}`, 'utf8'));
    for (const k in p) for (const id in p[k]) (o[k] ??= {})[id] = merge(o[k][id], p[k][id]); // nhiều tệp cùng phủ một mục: gộp sâu
  }
  return o;
}
const merge = (a, b) => a === undefined || a === null ? b : b === undefined || b === null ? a
  : Array.isArray(b) ? b.map((x, i) => merge(a[i], x)) : typeof b === 'object' ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, merge(a[k], b[k])])) : b;
// Liệt kê chỗ lớp phủ thiếu, thừa hoặc còn tiếng Việt
function diff(src, tr, path, out) {
  if (typeof src === 'string') { if (typeof tr !== 'string' || !tr.trim()) out.push(`${path}: thiếu`); else if (VI.test(tr)) out.push(`${path}: còn tiếng Việt`); return; }
  if (Array.isArray(src)) { if (!Array.isArray(tr) || tr.length !== src.length) return out.push(`${path}: mảng lệch độ dài`); src.forEach((x, i) => x !== null && diff(x, tr[i], `${path}[${i}]`, out)); return; }
  for (const k in src) diff(src[k], tr?.[k], `${path}.${k}`, out);
}

const parts = () => readdirSync('data').filter((f) => f.endsWith('.json')).sort().map((f) => [f, JSON.parse(readFileSync(`data/${f}`, 'utf8'))]);
const [cmd, arg, size] = process.argv.slice(2);
if (cmd === 'extract') {
  // Chia theo cỡ chữ để mỗi phần dịch vừa sức một lượt
  mkdirSync(arg, { recursive: true });
  const max = Number(size ?? 40000), jobs = [];
  for (const [f, part] of parts()) {
    const ov = overlayOf(part);
    let cur = {}, len = 0, n = 0;
    const flush = () => { if (len) { const name = `${f.replace('.json', '')}-${++n}.json`; writeFileSync(`${arg}/${name}`, JSON.stringify(cur, null, 1)); jobs.push([name, len]); } cur = {}; len = 0; };
    for (const k in ov) for (const [id, x] of Object.entries(ov[k])) {
      const l = JSON.stringify(x).length;
      if (len + l > max) flush();
      (cur[k] ??= {})[id] = x; len += l;
    }
    flush();
  }
  console.log(jobs.map((j) => j.join(' ')).join('\n'));
} else if (cmd === 'missing') {
  // node i18n.mjs missing <tệp ra> [lang] : lớp phủ tiếng Việt chỉ gồm chỗ chưa dịch
  const tr = load(size ?? 'en'), out = {};
  const gap = (src, t) => typeof src === 'string' ? (typeof t === 'string' && t.trim() && !VI.test(t) ? undefined : src)
    : Array.isArray(src) ? (() => { const a = src.map((x, i) => x === null ? null : gap(x, t?.[i]) ?? null); return a.some((x) => x !== null) ? a : undefined; })()
    : (() => { const o = {}; for (const k in src) { const g = gap(src[k], t?.[k]); if (g !== undefined) o[k] = g; } return Object.keys(o).length ? o : undefined; })();
  for (const [, part] of parts()) { const ov = overlayOf(part); for (const k in ov) for (const id in ov[k]) { const g = gap(ov[k][id], tr[k]?.[id]); if (g) (out[k] ??= {})[id] = g; } }
  writeFileSync(arg, JSON.stringify(out, null, 1));
  console.log(`${JSON.stringify(out).length} ký tự cần dịch`);
} else if (cmd === 'check') {
  const tr = load(arg ?? 'en'), out = [];
  for (const [, part] of parts()) { const ov = overlayOf(part); for (const k in ov) for (const id in ov[k]) diff(ov[k][id], tr[k]?.[id], `${k}.${id}`, out); }
  console.log(out.length ? `${out.length} chỗ chưa dịch, ví dụ:\n${out.slice(0, 15).join('\n')}` : 'đủ bản dịch');
  process.exitCode = out.length ? 1 : 0;
}
