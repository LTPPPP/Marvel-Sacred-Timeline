// Finds more film stills: the Wikipedia page of a character's screen version ("... (film character)",
// "... (Marvel Cinematic Universe)") whose intro names the actor who plays the role most often.
// Adds them to assets/images.json; run after images.ts and before photos.ts.
import { readFileSync, writeFileSync } from 'node:fs';
import { actorKey } from '../lib/logic.ts';
import { readData } from '../lib/overlay.ts';
import { pageUrl, query } from './wiki.ts';
import type { Images } from '../lib/types.ts';

const parts = readData().map(([, p]) => p);
const titles = parts.flatMap((p) => p.titles), characters = parts.flatMap((p) => p.characters);
const images = JSON.parse(readFileSync('assets/images.json', 'utf8')) as Images;
const save = () => writeFileSync('assets/images.json', JSON.stringify(images, null, 1));

const actors = new Map<string, Map<string, number>>();
for (const t of titles) for (const m of t.cast) {
  const k = actorKey(m.actor);
  if (!k) continue;
  const n = actors.get(m.c) ?? new Map<string, number>();
  n.set(k, (n.get(k) ?? 0) + 1);
  actors.set(m.c, n);
}
const actorOf = (id: string) => [...(actors.get(id) ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0];
const count = (id: string) => [...(actors.get(id)?.values() ?? [])].reduce((a, b) => a + b, 0);
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const todo = characters.filter((c) => count(c.id) >= 2 && !images.characters[c.id] && actorOf(c.id));
console.log(`looking for ${todo.length} characters`);
let added = 0;
for (const c of todo) {
  const names = c.name.split(' / ').map((n) => n.replace(/ \(.*/, '').trim());
  const actor = actorOf(c.id)!, surname = norm(actor.split(' ').pop()!);
  const pages = await query({
    generator: 'search', gsrsearch: `${names[0]} ${actor} film character`, gsrlimit: '6', gsrnamespace: '0',
    prop: 'pageimages|extracts', piprop: 'thumbnail|name', pithumbsize: '330', pilicense: 'any', exintro: '1', explaintext: '1', exlimit: '6',
  }).catch((e: Error) => (console.error(c.id, e.message), []));
  const p = pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).find((p) =>
    /\((.+ character|Marvel Cinematic Universe)\)$/.test(p.title) // a screen-version page; a bare "(character)" page is the comics one, with comics art
    && names.some((n) => norm(p.title).includes(norm(n.split(' ').pop()!)))
    && norm(p.extract ?? '').includes(surname) // played by the right actor: no Tom Holland still for Raimi's Spider-Man
    && p.thumbnail?.source.includes('/wikipedia/en/') // stills live on en.wikipedia; Commons images are usually cosplay or candid photos
    && !/_and_.*_as_/.test(p.pageimage ?? '')); // group shots
  const page = p && pageUrl(p.title);
  // A page already used by another character is usually the original of an animated variant: skip it
  if (!p || Object.values(images.characters).some((v) => v.page === page)) continue;
  images.characters[c.id] = { src: p.thumbnail!.source.split('?')[0], page: page! };
  console.log(`${c.id} ← ${p.title}`);
  if (++added % 10 === 0) save(); // Wikipedia is slow; stopping halfway keeps what was found
}
save();
console.log(`added ${added}, character stills now ${Object.keys(images.characters).length}`);
