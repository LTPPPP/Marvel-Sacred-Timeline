'use client';
// A main line with branches splitting off, like the Ancient One showing Hulk the timelines in Endgame.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { t as T, groupName, fmtDate } from '@/lib/strings';
import { colorOf, PHASE, sortTitles, href, ui, store, year, COLORS, type Sort } from '@/lib/view';
import type { Title } from '@/lib/types';

export type TimelineTitle = Pick<Title, 'id' | 'title' | 'group' | 'universe' | 'status' | 'release' | 'order'> & { setIn: string | null; phase: number | null; saga: string | null; poster: string | null };
type Seg = { k: string; from: number; to: number; level: number };

const STEP = 100, CURVE = 150, GAP = 5; // a branch more than GAP titles apart starts a new segment
const smooth = (x: number) => x * x * (3 - 2 * x);

export default function Timeline({ lang, titles, uniNames, groups }: { lang: string; titles: TimelineTitle[]; uniNames: Record<string, string>; groups: string[] }) {
  const s = T(lang), color = colorOf(groups);
  const [sort, setSort] = useState<Sort>('release');
  const [lane, setLane] = useState(ui.lane);
  const [hidden, setHidden] = useState(new Set<string>());
  const [today, setToday] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null), pick = useRef<HTMLDetailsElement>(null);
  // Read the saved choice and today's date after mount, so the static HTML matches during hydration
  useEffect(() => { setSort(store.get('sort', 'release') as Sort); setToday(new Date().toLocaleDateString('sv')); }, []);
  useEffect(() => { ui.lane = lane; setHidden(new Set(JSON.parse(store.get(`an:${lane}`, '[]')) as string[])); }, [lane]);

  const v = useMemo(() => {
    const all = lane === 'all';
    const items = titles.filter((t) => all || t.group === lane);
    const count = new Map<string, number>();
    for (const t of items) if (t.universe) count.set(t.universe, (count.get(t.universe) ?? 0) + 1);
    // All universes: each franchise is a branch. One franchise: each universe is a branch.
    const MAIN = all ? 'MCU' : [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
    const keyOf = (t: TimelineTitle) => all ? t.group : t.universe ?? MAIN;
    const nameOf = (k: string) => all ? groupName(lang, k) : uniNames[k] ?? k;
    const keys = [...new Set(items.map(keyOf))].filter((k) => k !== MAIN);
    const tint = (k: string) => k === MAIN ? (all || lane === 'MCU' ? '#bfe4ff' : color(lane)) : all ? color(k) : COLORS[keys.indexOf(k) % COLORS.length];
    const list = sortTitles(items.filter((t) => !hidden.has(keyOf(t))), sort);
    const x = new Map(list.map((t, i) => [t.id, 270 + i * STEP])); // 270: room for the branch labels on the left
    const segs: Seg[] = [], segOf = new Map<string, Seg>();
    for (const t of list) {
      const k = keyOf(t);
      if (k === MAIN) continue;
      const last = segs.findLast((g) => g.k === k);
      const g = last && x.get(t.id)! - last.to <= GAP * STEP ? last : (segs.push({ k, from: x.get(t.id)! - (all ? 70 : CURVE + 110), to: 0, level: 0 }), segs.at(-1)!);
      g.to = x.get(t.id)! + 70; segOf.set(t.id, g);
    }
    const size = (k: string) => items.filter((t) => keyOf(t) === k).length;
    const shown = keys.filter((k) => !hidden.has(k)).sort((a, b) => size(b) - size(a));
    const row = new Map(shown.map((k, i) => [k, i + 1]));
    const PH = all ? 64 : 92, BAND = PH + (all ? 74 : 90); // the gap holds the title, the date and the next row's branch label
    const mainY = 86 + PH / 2, H = mainY + shown.length * BAND + PH / 2 + 78, width = list.length * STEP + 380;
    for (const g of segs) g.level = row.get(g.k)!;
    const main0: Seg = { k: MAIN, from: 0, to: width, level: 0 }, lines = [main0, ...segs];
    const yOf = (g: { level: number }) => mainY + g.level * BAND;
    const path = ({ from, to, ...g }: Seg) => {
      const y = yOf(g), pts: string[] = [];
      const start = all || g.k === MAIN ? y : mainY, bend = Math.max(CURVE, (y - mainY) * 0.6);
      for (let px = from; px <= from + bend; px += 10) pts.push(`${px},${(start + (y - start) * smooth((px - from) / bend)).toFixed(1)}`);
      return `M${pts.join('L')}L${to},${y}`;
    };
    const rows = [main0, ...shown.map((k) => ({ k, level: row.get(k)! }))];
    const runs: { ph: number; saga: string | null; from: number; to: number }[] = [];
    if (sort === 'release') for (const t of list) { const ph = PHASE(t); if (!ph) continue; const r = runs.at(-1); if (r?.ph === ph) r.to = x.get(t.id)!; else runs.push({ ph, saga: t.saga, from: x.get(t.id)!, to: x.get(t.id)! }); }
    return { all, items, MAIN, keyOf, nameOf, keys, tint, list, x, segOf, PH, H, width, lines, yOf, path, rows, runs, main0, size };
  }, [lane, hidden, sort, titles, uniNames, lang]);

  // Where we are now: the latest released title, the current MCU Phase, and where "Today" falls
  const aired = (t: TimelineTitle) => today && t.release && t.release <= today;
  const newest = (l: TimelineTitle[]) => l.reduce<TimelineTitle | null>((a, t) => (!a || t.release! > a.release! ? t : a), null);
  const latest = today ? newest(titles.filter(aired)) : null;
  // The one shown in this view: another franchise jumps to its own latest title
  const current = today ? newest(v.list.filter(aired)) : null;
  const nowPhase = today ? PHASE(newest(titles.filter((t) => aired(t) && PHASE(t))) ?? {}) : null;
  const cut = today ? v.list.findIndex((t) => !aired(t)) : -1;
  const nowX = sort === 'release' && cut > 0 ? v.x.get(v.list[cut].id)! - STEP / 2 : null;
  // Story order: titles with no known in-story year sit together at the end
  const lost = sort === 'story' ? v.list.find((t) => t.order === null) : undefined;
  const key = lane + sort;

  useEffect(() => {
    const el = scroller.current!;
    if (ui.scroll?.key === key) el.scrollLeft = ui.scroll.x;
    else if (nowX) el.scrollLeft = nowX - el.clientWidth * 0.7; // open right where we are now
    const onScroll = () => { ui.scroll = { key, x: el.scrollLeft }; };
    el.addEventListener('scroll', onScroll);
    // Drag with the mouse to pan: sideways scrolls the strip, up and down scrolls the page; a drag is not a click
    let drag: { x: number; y: number; left: number; top: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: scrollY, moved: false }; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; el.classList.add('dragging'); }
      if (drag.moved) { el.scrollLeft = drag.left - dx; scrollTo(scrollX, drag.top - dy); }
    };
    const up = () => { el.classList.remove('dragging'); if (drag?.moved) el.addEventListener('click', (e: Event) => e.preventDefault(), { capture: true, once: true }); drag = null; };
    const nodrag = (e: Event) => e.preventDefault();
    // The vertical wheel scrolls the strip while it fits on screen; at either end the page scrolls again
    const wheel = (e: WheelEvent) => {
      if (v.H > innerHeight - 160 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
      const end = el.scrollWidth - el.clientWidth, sx = el.scrollLeft;
      if ((e.deltaY > 0 && sx < end - 1) || (e.deltaY < 0 && sx > 0)) { e.preventDefault(); el.scrollLeft += e.deltaY; }
    };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
    el.addEventListener('dragstart', nodrag); el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('scroll', onScroll); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move);
      removeEventListener('pointerup', up); el.removeEventListener('dragstart', nodrag); el.removeEventListener('wheel', wheel);
    };
  }, [key, nowX, v.H]);

  // Close the branch panel on an outside click or Escape
  useEffect(() => {
    const close = (e: Event) => {
      const d = pick.current;
      if (d?.open && (e.type === 'keydown' ? (e as KeyboardEvent).key === 'Escape' : !d.contains(e.target as Node))) d.open = false;
    };
    document.addEventListener('click', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', close); };
  }, []);

  const toggle = (k: string) => {
    const next = new Set(hidden);
    next.has(k) ? next.delete(k) : next.add(k);
    store.set(`an:${lane}`, JSON.stringify([...next])); setHidden(next);
  };
  const goNow = () => {
    const node = document.getElementById(`t-${current?.id}`);
    node?.scrollIntoView({ block: 'center', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    node?.focus({ preventScroll: true });
  };
  let prev: string | number | undefined;
  return (
    <>
      <div className="bar">
        <select aria-label={s.sortLabel} value={sort} onChange={(e) => { setSort(e.target.value as Sort); store.set('sort', e.target.value); }}>
          <option value="story">{s.sortStory}</option><option value="release">{s.sortRelease}</option>
        </select>
        <select aria-label={s.universeLabel} value={lane} onChange={(e) => setLane(e.target.value)}>
          {['MCU', 'all', ...groups.slice(1)].map((g) => <option key={g} value={g}>{g === 'all' ? s.allUniverses : groupName(lang, g)}</option>)}
        </select>
        {v.keys.length ? (
          // One compact button; the branch toggles open in a panel instead of rows of chips
          <details className="pick" ref={pick}>
            <summary>{s.branches(v.keys.filter((k) => !hidden.has(k)).length, v.keys.length)}</summary>
            <div className="chips" role="group" aria-label={s.toggleBranches}>
              <span style={{ '--c': v.tint(v.MAIN) } as CSSProperties}>{v.nameOf(v.MAIN)}: {s.mainLine}</span>
              {v.keys.map((k) => <button type="button" key={k} aria-pressed={!hidden.has(k)} onClick={() => toggle(k)} style={{ '--c': v.tint(k) } as CSSProperties}>{v.nameOf(k)} <small>{v.size(k)}</small></button>)}
            </div>
          </details>
        ) : null}
        <button type="button" className="gonow" onClick={goNow} disabled={!current} title={current?.title}>{s.goNow}</button>
        <Link className="aslist" href={href(lang, 'list')}>{s.asList}</Link>
      </div>
      <div className={`stage ${v.all ? 'all' : ''}`} style={{ '--ph': `${v.PH}px` } as CSSProperties}>
        {v.rows.map((g) => <div key={g.k} className="lane" style={{ '--c': v.tint(g.k), top: v.yOf(g) - v.PH / 2 - 34 } as CSSProperties}>{v.nameOf(g.k)}{g.k === v.MAIN ? ` · ${s.mainLine}` : ''}</div>)}
        <div className="scroller" tabIndex={0} role="region" aria-label={s.timelineRegion} ref={scroller}>
          <div className="track" style={{ width: v.width, height: v.H }}>
            {v.runs.map((r) => (
              <div key={r.ph + '-' + r.from} className={`phase ${r.ph % 2 ? '' : 'alt'} ${r.ph === nowPhase ? 'now' : ''}`} style={{ left: r.from - STEP / 2, width: r.to - r.from + STEP }}>
                <b>Phase {r.ph}{r.ph === nowPhase ? ` · ${s.current}` : ''}</b><small>{r.saga ?? ''}</small>
              </div>
            ))}
            {lost ? <div className="phase" style={{ left: v.x.get(lost.id)! - STEP / 2, right: 0 }}><b>{s.unknownYear}</b></div> : null}
            {nowX ? <div className="today" style={{ left: nowX }}><b>{s.today}</b></div> : null}
            <svg width={v.width} height={v.H} aria-hidden="true">
              {v.rows.map((g) => <line key={g.k} x1="0" x2={v.width} y1={v.yOf(g)} y2={v.yOf(g)} stroke={v.tint(g.k)} strokeWidth="1" opacity=".22" strokeDasharray="2 8" />)}
              {v.lines.map((g, i) => (
                <g key={i}>
                  <path id={`l${i}`} d={v.path(g)} />
                  <g stroke={v.tint(g.k)}><use href={`#l${i}`} strokeWidth="30" opacity=".06" /><use href={`#l${i}`} strokeWidth="18" opacity=".1" /><use href={`#l${i}`} strokeWidth="9" opacity=".22" /></g>
                  <use href={`#l${i}`} stroke="#fff" strokeWidth={g.k === v.MAIN ? 3.5 : 2.5} />
                </g>
              ))}
            </svg>
            {v.list.map((t) => {
              const yr = sort === 'story' ? (t.order === null || (t.setIn && !/^\d{4}/.test(t.setIn) && !t.setIn.includes(`${Math.floor(t.order)}`)) ? '' : t.order < 0 ? `${-Math.floor(t.order)} ${s.bc}` : Math.floor(t.order)) : year(t, s.noDate);
              const tick = yr !== '' && yr !== prev;
              if (yr !== '') prev = yr;
              const px = v.x.get(t.id)!, g = v.segOf.get(t.id) ?? v.main0, ph = PHASE(t);
              return [
                // Story order marks in-universe years, so say so; titles below always show the real release date
                tick ? <div key={`y${t.id}`} className={`tick ${sort}`} style={{ left: px }}>{yr}{sort === 'story' ? <small>{s.inStory}</small> : null}</div> : null,
                <Link key={t.id} id={`t-${t.id}`} className={`node ${t.status} ${t.id === latest?.id ? 'latest' : ''}`} href={href(lang, 'film', t.id)} title={sort === 'story' && t.setIn ? `${s.setInLabel}: ${t.setIn}` : undefined} style={{ left: px, top: v.yOf(g), '--c': v.tint(v.keyOf(t)) } as CSSProperties} draggable={false}>
                  <span>
                    {t.id === latest?.id ? <strong>{s.latest}</strong> : null}
                    {ph ? <em>P{ph}</em> : null}
                    {/* No poster on Wikipedia: a released title gets a title card, an upcoming one an empty frame */}
                    {t.poster ? <img className="poster" src={t.poster} alt="" loading="lazy" decoding="async" /> : <i className={t.status === 'released' ? 'card' : ''}>{t.status === 'released' ? t.title : null}</i>}
                    <b>{t.title}</b><small>{fmtDate(lang, t.release)}</small>
                  </span>
                </Link>,
              ];
            })}
          </div>
        </div>
      </div>
    </>
  );
}
