'use client';
// Universes with a search box (no need to type Vietnamese marks) and filters by franchise and kind
import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { norm } from '@/lib/logic';
import { href, ui } from '@/lib/view';
import { t as T } from '@/lib/strings';

export interface UniverseItem { id: string; films: number; group: string | null; official: boolean; cross: boolean; text: string; node: ReactNode }
type Filter = { q: string; group: string; kind: string };

export default function Multiverse({ lang, items, groups, groupNames }: { lang: string; items: UniverseItem[]; groups: string[]; groupNames: Record<string, string> }) {
  const s = T(lang), router = useRouter();
  const [f, setF] = useState<Filter>(ui.uni ?? { q: '', group: 'all', kind: 'all' });
  const set = (k: keyof Filter, v: string) => { const n = { ...f, [k]: v }; ui.uni = n; setF(n); };
  const words = norm(f.q).split(' ').filter(Boolean);
  const kinds: Record<string, (u: UniverseItem) => boolean> = { all: () => true, films: (u) => u.films > 0, visit: (u) => !u.films, official: (u) => u.official, cross: (u) => u.cross };
  const hit = items.filter((u) => words.every((w) => u.text.includes(w)) && (f.group === 'all' || u.group === f.group) && kinds[f.kind](u));
  const big = hit.filter((u) => u.films), small = hit.filter((u) => !u.films);
  return (
    <>
      <div className="bar filters">
        <input type="search" placeholder={s.multiSearch} aria-label={s.multiSearchLabel} value={f.q} onChange={(e) => set('q', e.target.value)} />
        <select aria-label={s.groupLabel} value={f.group} onChange={(e) => set('group', e.target.value)}>
          <option value="all">{s.allGroups}</option>{groups.map((g) => <option key={g} value={g}>{groupNames[g]}</option>)}
        </select>
        <select aria-label={s.kindLabel} value={f.kind} onChange={(e) => set('kind', e.target.value)}>
          {Object.entries(s.uniKinds).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
        <button className="more" onClick={() => { ui.lane = 'all'; router.push(href(lang)); }}>{s.parallel}</button>
      </div>
      <p id="un" role="status">{hit.length === items.length ? s.uniCount(items.length) : s.uniMatch(hit.length, items.length)}</p>
      {hit.length ? <>{big.map((u) => u.node)}{small.length ? <><h2>{s.visits}</h2>{small.map((u) => u.node)}</> : null}</> : <p>{s.uniNone}</p>}
    </>
  );
}
