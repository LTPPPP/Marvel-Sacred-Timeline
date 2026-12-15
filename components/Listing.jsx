'use client';
// Danh sách mọi phim, đổi được thứ tự (nhớ lựa chọn như trang dòng thời gian)
import { useEffect, useState } from 'react';
import { sortTitles, store } from '../lib/view.js';

export default function Listing({ items, s }) {
  const [sort, setSort] = useState('story');
  useEffect(() => setSort(store.get('sort', 'story')), []);
  return (
    <>
      <p><select aria-label={s.sortLabel} value={sort} onChange={(e) => { setSort(e.target.value); store.set('sort', e.target.value); }}>
        <option value="story">{s.sortStory}</option><option value="release">{s.sortReleasePlain}</option>
      </select></p>
      <ul className="cast one">{sortTitles(items, sort).map((t) => <li key={t.id}>{t.node}</li>)}</ul>
    </>
  );
}
