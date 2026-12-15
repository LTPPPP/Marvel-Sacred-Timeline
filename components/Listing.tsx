'use client';
// Every title in one list; the order choice is shared with the timeline
import { useEffect, useState, type ReactNode } from 'react';
import { sortTitles, store, type Sort } from '@/lib/view';
import { t as T } from '@/lib/strings';

export interface ListItem { id: string; order: number | null; release: string | null; node: ReactNode }

export default function Listing({ lang, items }: { lang: string; items: ListItem[] }) {
  const s = T(lang), [sort, setSort] = useState<Sort>('release');
  useEffect(() => setSort(store.get('sort', 'release') as Sort), []);
  return (
    <>
      <p><select aria-label={s.sortLabel} value={sort} onChange={(e) => { setSort(e.target.value as Sort); store.set('sort', e.target.value); }}>
        <option value="story">{s.sortStory}</option><option value="release">{s.sortReleasePlain}</option>
      </select></p>
      <ul className="cast one">{sortTitles(items, sort).map((t) => <li key={t.id}>{t.node}</li>)}</ul>
    </>
  );
}
