// Derived data for the pages, computed once per language at build time.
import { getDb, type Lang } from './db.ts';
import { crossings, actorKey } from './logic.ts';
import { groupsOf, colorOf, sortTitles } from './view.ts';
import type { CastMember, Character, Image, Title, TitleLink } from './types.ts';

export type Face = Image & { poster?: Title };
const cache: Partial<Record<Lang, ReturnType<typeof build>>> = {};

function build(lang: Lang) {
  const db = getDb(lang);
  const by = <T extends { id: string }>(l: T[]) => new Map(l.map((x) => [x.id, x]));
  const titles = by(db.titles), chars = by(db.characters), unis = by(db.universes);
  const groups = groupsOf(db.titles), color = colorOf(groups);
  const after = new Map<string, TitleLink[]>(db.titles.map((t) => [t.id, []]));
  for (const t of db.titles) for (const l of t.links) after.get(l.to)!.push({ ...l, to: t.id });
  const seen = new Map<string, { t: Title; m: CastMember }[]>(db.characters.map((c) => [c.id, []]));
  for (const t of db.titles) for (const m of t.cast) seen.get(m.c)!.push({ t, m });
  const people = [...db.characters].sort((a, b) => seen.get(b.id)!.length - seen.get(a.id)!.length || a.name.localeCompare(b.name));
  const today = new Date().toLocaleDateString('sv');
  const aired = (t: Title) => Number(!!t.release && t.release <= today);
  // A still from the films if there is one; otherwise the poster of the character's first released title.
  // Never an off-screen photo of the actor.
  const face = (c: Character): Face | undefined => {
    if (db.images.characters[c.id]) return db.images.characters[c.id];
    const t = sortTitles(seen.get(c.id)!.map((x) => x.t), 'release').filter((t) => db.images.titles[t.id]).sort((a, b) => aired(b) - aired(a))[0];
    return t && { ...db.images.titles[t.id], poster: t };
  };
  const actorImg = (actor: string | null) => db.images.people[actorKey(actor)];
  return { db, titles, chars, unis, groups, color, after, seen, people, face, actorImg, jumps: crossings(db.titles, chars) };
}

export const site = (lang: Lang) => (cache[lang] ??= build(lang));
