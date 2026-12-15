// Looks up image URLs on Wikipedia and writes assets/images.json (addresses and credits only; photos.ts downloads).
// Posters come from the Wikipedia pages in each title's "sources"; character stills from "<name> (Marvel Cinematic Universe)";
// actor photos (Commons, free licences only) from the actor's page. Run faces.ts afterwards for more character stills.
import { writeFileSync, mkdirSync } from 'node:fs';
import { actorKey } from '../lib/logic.ts';
import { readData } from '../lib/overlay.ts';
import { api, clean, pageUrl, WIKI, type WikiPage } from './wiki.ts';
import type { Images, Title } from '../lib/types.ts';

const parts = readData().map(([, p]) => p);
const titles = parts.flatMap((p) => p.titles), characters = parts.flatMap((p) => p.characters);
const thumbs = { prop: 'pageimages|description', piprop: 'thumbnail|name', pilimit: '50', pithumbsize: '330' };

// Shared pages (timelines, lists) are not a title's own page
const pagesOf = (t: Title) => t.sources.filter((s) => s.startsWith(WIKI)).map((s) => decodeURIComponent(s.slice(WIKI.length).split('#')[0]).replace(/_/g, ' '))
  .filter((p) => !/timeline|Infinity Stones|^List of|Cinematic Universe|Phase|One-Shots|Marvel Animated Features/i.test(p));
const posterPages = await api([...new Set(titles.flatMap(pagesOf))], { ...thumbs, pilicense: 'any' });
const result: Images = { titles: {}, characters: {}, people: {} };
const missing: string[] = [], used = new Set<string>();
for (const t of titles) {
  const hits = pagesOf(t).map((p) => posterPages.get(p)).filter((p): p is WikiPage => !!p?.thumbnail);
  // posters and covers first; photos of people or sets are skipped
  const p = hits.find((p) => /poster|cover|logo|title|card|\bdvd/i.test(p.pageimage ?? '')) ?? hits.find((p) => p.thumbnail!.source.includes('/wikipedia/en/'));
  // a page shared by several titles only fits the first of them
  if (p && !used.has(p.title)) { used.add(p.title); result.titles[t.id] = { src: clean(p.thumbnail!.source), page: pageUrl(p.title) }; }
  else missing.push(t.id);
}

const people = [...new Set(titles.flatMap((t) => t.cast.map((m) => actorKey(m.actor))).filter(Boolean))];
const isPerson = (p?: WikiPage) => /act(or|ress)|comedian|singer|musician|model|performer|rapper|filmmaker|director|wrestler|writer|entertainer|artist|personality|host|animator|producer/i.test(p?.description ?? '');
const isActor = (p?: WikiPage) => /act(or|ress)|performer/i.test(p?.description ?? '');
const found = await api(people, { ...thumbs, pilicense: 'free' });
const again = people.filter((n) => !isActor(found.get(n))); // "Graham Greene" is the novelist; "Graham Greene (actor)" is right
const retry = await api(again.map((n) => `${n} (actor)`).concat(again.map((n) => `${n} (actress)`)), { ...thumbs, pilicense: 'free' });
const pick = new Map<string, WikiPage>();
for (const n of people) {
  const all = [found.get(n), retry.get(`${n} (actor)`), retry.get(`${n} (actress)`)];
  const p = all.find(isActor) ?? all.find(isPerson);
  if (p?.thumbnail) pick.set(n, p);
}
console.log('to review:', [...pick].filter(([, p]) => !isActor(p)).map(([n, p]) => `${n}: ${p.description}`).join(' | '));
const info = await api([...new Set([...pick.values()].map((p) => `File:${p.pageimage!.replace(/_/g, ' ')}`))], { prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName' });
const text = (h?: string) => (h ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
for (const [n, p] of pick) {
  const meta = info.get(`File:${p.pageimage!.replace(/_/g, ' ')}`)?.imageinfo?.[0]?.extmetadata;
  if (!meta?.LicenseShortName) continue; // unknown licence: not used
  result.people[n] = { src: clean(p.thumbnail!.source), page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.pageimage!)}`, by: text(meta.Artist?.value).slice(0, 80) || 'unknown author', license: meta.LicenseShortName.value };
}

// Film stills: only on "<name> (Marvel Cinematic Universe)" pages of original MCU characters
const mcu = characters.filter((c) => c.universe === 'earth-616' && !c.variantOf);
const names = (c: { name: string }) => c.name.split(' / ').map((n) => `${n.replace(/ \(.*/, '').trim()} (Marvel Cinematic Universe)`);
const charPages = await api([...new Set(mcu.flatMap(names))], { ...thumbs, pilicense: 'any' });
for (const c of mcu) {
  // The page may redirect to another person, a film or the comics: its title must match the character and be the MCU version
  const p = names(c).map((n) => [n, charPages.get(n)] as const).find(([n, p]) => p?.thumbnail?.source.includes('/wikipedia/en/') && !/_and_.*_as_/.test(p.pageimage ?? '') // group shots: use single portraits
    && (p.title === n || n.startsWith(`${p.title.replace(/ \(Marvel.*/, '')} `) || (p.title.includes(n.replace(/ \(Marvel.*/, '').split(' ').pop()!) && /_as_/.test(p.pageimage ?? ''))))?.[1];
  if (p) result.characters[c.id] = { src: clean(p.thumbnail!.source), page: pageUrl(p.title) };
}
mkdirSync('assets', { recursive: true });
writeFileSync('assets/images.json', JSON.stringify(result, null, 1));
console.log(`posters ${Object.keys(result.titles).length}/${titles.length}; people ${Object.keys(result.people).length}/${people.length}; character stills ${Object.keys(result.characters).length}`);
if (missing.length) console.log('no poster:', missing.join(', '));
