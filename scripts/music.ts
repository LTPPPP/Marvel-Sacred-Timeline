// Finds each title's soundtrack album on the iTunes Search API and keeps the theme track's official 30-second preview.
// Only links are stored (assets/music.json); the audio streams from Apple, so no copyrighted file ships with the site.
// Usage: node scripts/music.ts [--redo]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { getDb } from '../lib/db.ts';
import { norm } from '../lib/logic.ts';
import { fetchPolite } from './wiki.ts';
import type { Music, Title } from '../lib/types.ts';

const OUT = 'assets/music.json';
const music: Record<string, Music | null> = existsSync(OUT) && !process.argv.includes('--redo') ? JSON.parse(readFileSync(OUT, 'utf8')) : {};

interface ItunesItem { wrapperType: string; collectionId: number; collectionName: string; artistName: string; releaseDate: string; trackName?: string; trackNumber?: number; discNumber?: number; previewUrl?: string; trackViewUrl?: string; collectionViewUrl?: string }
async function itunes(path: string, q: Record<string, string>): Promise<ItunesItem[]> {
  // iTunes allows roughly 20 calls a minute
  const res = await fetchPolite(`https://itunes.apple.com/${path}?${new URLSearchParams({ country: 'US', ...q })}`, {}, 3200);
  if (!res?.ok) throw new Error(`iTunes returned ${res?.status ?? 'a connection error'}`);
  return ((await res.json()) as { results: ItunesItem[] }).results;
}

const SCORE = /soundtrack|score|music from|original|theme/i, GAME = /video game/i;
const base = (s: string) => norm(s.replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[:\-–].*?(season|volume|vol\.?)\s*\d.*$/i, ' '));

// An album matches when its name (without brackets) equals the title, says it is a soundtrack or score,
// and came out within a year of the title. shortcut: name matching only, so remakes with the same name and year could mix; check new entries by hand.
export function matchAlbum(t: Pick<Title, 'title' | 'release'>, albums: ItunesItem[]): ItunesItem | null {
  const want = base(t.title), year = Number(t.release?.slice(0, 4));
  return albums.find((a) => base(a.collectionName) === want && SCORE.test(a.collectionName) && !GAME.test(a.collectionName) && (!year || Math.abs(Number(a.releaseDate.slice(0, 4)) - year) <= 1)) ?? null;
}

// The theme is the track named after the title, or a main title, theme or suite; otherwise the first track.
export function pickTrack(t: Pick<Title, 'title'>, tracks: ItunesItem[]): ItunesItem | null {
  const name = base(t.title.split(':')[0]), ok = tracks.filter((x) => x.wrapperType === 'track' && x.previewUrl);
  return ok.find((x) => norm(x.trackName ?? '').includes(name)) ?? ok.find((x) => /main title|theme|suite/i.test(x.trackName ?? '')) ?? ok[0] ?? null;
}

if (import.meta.main) {
  const titles = getDb('vi').titles.filter((t) => t.status === 'released' && !(t.id in music));
  let n = 0;
  for (const t of titles) {
    const albums = (await itunes('search', { term: `${t.title.replace(/\(.*?\)/g, '')} soundtrack`, entity: 'album', limit: '15' })).filter((a) => a.wrapperType === 'collection');
    const album = matchAlbum(t, albums);
    const track = album && pickTrack(t, await itunes('lookup', { id: String(album.collectionId), entity: 'song' }));
    music[t.id] = track ? { track: track.trackName!, artist: track.artistName, album: album.collectionName, preview: track.previewUrl!, url: track.trackViewUrl ?? album.collectionViewUrl ?? '' } : null;
    console.log(track ? `${t.id} ← ${track.trackName} (${album.collectionName})` : `${t.id}: none`);
    if (++n % 10 === 0) writeFileSync(OUT, JSON.stringify(music, null, 1));
  }
  writeFileSync(OUT, JSON.stringify(music, null, 1));
  console.log(`${Object.values(music).filter(Boolean).length} titles with a theme`);
}
