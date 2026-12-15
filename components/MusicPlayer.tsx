'use client';
// Background music: on a title page it plays that title's theme (an official 30-second iTunes preview),
// elsewhere the Avengers theme. It lives in the layout, so it keeps playing across page changes.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { t as T } from '@/lib/strings';
import { store } from '@/lib/view';
import type { Music } from '@/lib/types';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const HOME = 'the-avengers', VOLUME = 0.35, FADE = 600;

export default function MusicPlayer({ lang }: { lang: string }) {
  const s = T(lang), path = usePathname() ?? '';
  const [all, setAll] = useState<Record<string, Music | null> | null>(null);
  const [on, setOn] = useState(false), [playing, setPlaying] = useState<Music | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const id = path.match(/\/film\/([^/]+)/)?.[1];
  const want = all ? (id ? all[id] : null) ?? (id ? null : all[HOME]) : null;

  useEffect(() => {
    setOn(store.get('music', 'on') === 'on');
    fetch(`${BASE}/data/music.json`).then((r) => (r.ok ? r.json() : {})).then(setAll, () => setAll({}));
  }, []);

  // Fade the volume of one element, then run done
  const fade = (el: HTMLAudioElement, to: number, done?: () => void) => {
    const from = el.volume, start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / FADE);
      el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step); else done?.();
    };
    requestAnimationFrame(step);
  };

  useEffect(() => {
    const old = audio.current;
    // Off, or a title with no theme found: fade to silence
    if (!on || !want) { if (old) fade(old, 0, () => old.pause()); audio.current = null; setPlaying(null); return; }
    if (old && old.src === want.preview && !old.paused) return;
    if (old) fade(old, 0, () => old.pause());
    const el = new Audio(want.preview);
    el.loop = true; el.volume = 0;
    audio.current = el;
    const go = () => el.play().then(() => { fade(el, VOLUME); setPlaying(want); }, () => {});
    go();
    // Browsers block sound until the visitor interacts; start on the first click or key press
    const first = () => { if (el.paused && audio.current === el) go(); };
    addEventListener('pointerdown', first, { once: true }); addEventListener('keydown', first, { once: true });
    return () => { removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  }, [on, want]);

  if (!all || !Object.keys(all).length) return null;
  const toggle = () => { store.set('music', on ? 'off' : 'on'); setOn(!on); };
  return (
    <div className={`music ${on && playing ? 'live' : ''}`}>
      <button type="button" aria-pressed={on} aria-label={on ? s.musicOff : s.musicOn} title={on ? s.musicOff : s.musicOn} onClick={toggle}>
        <span className="eq" aria-hidden="true"><i /><i /><i /></span>
      </button>
      {on && playing ? <a href={playing.url} rel="noopener" target="_blank" title={s.musicVia}><b>{playing.track}</b> <small>{playing.artist}</small></a> : null}
    </div>
  );
}
