// Translation tooling for locales/<lang>/*.json (see lib/overlay.ts).
//   node scripts/translations.ts check [lang]           list what is missing or still Vietnamese (exit 1 if anything)
//   node scripts/translations.ts missing <out> [lang]   write only the untranslated parts, ready to translate
//   node scripts/translations.ts extract <dir> [size]   split all Vietnamese text into chunks of about <size> characters
import { writeFileSync, mkdirSync } from 'node:fs';
import { gaps, loadOverlay, overlayOf, readData, VI, type Overlay } from '../lib/overlay.ts';

type Json = Overlay[string][string];
const [cmd, arg, extra] = process.argv.slice(2);
const sources = readData().map(([f, part]) => [f, overlayOf(part)] as const);

if (cmd === 'check') {
  const tr = loadOverlay(arg ?? 'en'), out: string[] = [];
  for (const [, ov] of sources) for (const [k, items] of Object.entries(ov)) for (const [id, x] of Object.entries(items)) gaps(x, tr[k]?.[id], `${k}.${id}`, out);
  console.log(out.length ? `${out.length} gaps, for example:\n${out.slice(0, 15).join('\n')}` : 'translation complete');
  process.exitCode = out.length ? 1 : 0;
} else if (cmd === 'missing') {
  const tr = loadOverlay(extra ?? 'en'), out: Overlay = {};
  const gap = (src: Json, t: Json | undefined): Json | undefined => {
    if (typeof src === 'string') return typeof t === 'string' && t.trim() && !VI.test(t) ? undefined : src;
    if (Array.isArray(src)) { const a = src.map((x, i) => (x === null ? null : gap(x, (t as Json[] | undefined)?.[i]) ?? null)); return a.some((x) => x !== null) ? a : undefined; }
    const o: Record<string, Json> = {};
    for (const [k, x] of Object.entries(src as Record<string, Json>)) { const g = gap(x, (t as Record<string, Json> | undefined)?.[k]); if (g !== undefined) o[k] = g; }
    return Object.keys(o).length ? o : undefined;
  };
  for (const [, ov] of sources) for (const [k, items] of Object.entries(ov)) for (const [id, x] of Object.entries(items)) {
    const g = gap(x, tr[k]?.[id]); if (g) (out[k] ??= {})[id] = g;
  }
  writeFileSync(arg, JSON.stringify(out, null, 1));
  console.log(`${JSON.stringify(out).length} characters to translate`);
} else if (cmd === 'extract') {
  mkdirSync(arg, { recursive: true });
  const max = Number(extra ?? 40000);
  for (const [f, ov] of sources) {
    let cur: Overlay = {}, len = 0, n = 0;
    const flush = () => { if (len) writeFileSync(`${arg}/${f.replace('.json', '')}-${++n}.json`, JSON.stringify(cur, null, 1)); cur = {}; len = 0; };
    for (const [k, items] of Object.entries(ov)) for (const [id, x] of Object.entries(items)) {
      const l = JSON.stringify(x).length;
      if (len + l > max) flush();
      (cur[k] ??= {})[id] = x; len += l;
    }
    flush();
  }
} else {
  console.log('usage: node scripts/translations.ts check|missing|extract ...');
}
