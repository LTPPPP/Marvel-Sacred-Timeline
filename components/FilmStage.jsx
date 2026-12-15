'use client';
// Trang phim: phim ở giữa, nhánh "cần biết trước" bên trái, "dẫn tới" bên phải; dải sáng vẽ trên canvas nối các nhánh
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { t as T } from '../lib/i18n.js';

const still = () => matchMedia('(prefers-reduced-motion:reduce)');
const wave = (x, y) => y + 7 * Math.sin(x * 0.006 + y) + 4 * Math.sin(x * 0.017 + y * 2);
const stars = Array.from({ length: 260 }, (_, i) => [(i * 7919) % 1000 / 1000, (i * 104729) % 997 / 997, i % 11 ? 0.7 : 1.6]);

function sky(ctx, w, h, shift) {
  ctx.fillStyle = '#dfe9ff';
  for (const [x, y, r] of stars) { ctx.beginPath(); ctx.arc(((x * w - shift * 0.06 * r) % w + w) % w, y * h, r, 0, 7); ctx.fill(); }
}
// points: mảng [x, y]; thick: độ dày lõi
function glow(ctx, points, col, thick, t) {
  ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = col;
  for (let i = 9; i > 0; i--) { // nhiều lớp mờ chồng nhau thay cho blur, đỡ tốn máy
    ctx.globalAlpha = 0.05; ctx.lineWidth = thick * (0.9 + i * 0.42); ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath();
  const half = (x, s) => thick * (0.32 + 0.2 * Math.sin(x * 0.02 + s + t * 1.3) + 0.12 * Math.sin(x * 0.07 - t * 2 + s));
  points.forEach(([x, y, k = x], i) => i ? ctx.lineTo(x, y - half(k, 0)) : ctx.moveTo(x, y - half(k, 0)));
  for (let i = points.length - 1; i >= 0; i--) { const [x, y, k = x] = points[i]; ctx.lineTo(x, y + half(k, 2)); }
  ctx.fill();
}

const MAX = 3;
function Side({ links, name, dir, none, more }) {
  const [open, setOpen] = useState(false);
  const shown = open ? links : links.slice(0, MAX);
  return (
    <div className="branch" data-side={dir}>
      <h2>{name}</h2>
      {shown.length ? shown.map((l, i) => (
        <Link key={l.id} href={l.href} className={l.strength} style={{ '--c': l.color, '--from': `${dir}px`, animationDelay: `${(open && i >= MAX ? i - MAX : i) * 50}ms` }}>
          {l.poster ? <img className="poster" src={l.poster} alt="" loading="lazy" decoding="async" /> : null}
          <span><b>{l.title}</b> <small>{l.year}</small><br />{l.why}</span>
        </Link>
      )) : <p>{none}</p>}
      {!open && links.length > MAX ? <button className="more" onClick={() => setOpen(true)}>{more(links.length - MAX)}</button> : null}
    </div>
  );
}

export default function FilmStage({ lang, color, before, after, core }) {
  const s = T(lang);
  const stage = useRef(null), canvas = useRef(null), coreRef = useRef(null);
  useEffect(() => {
    const cv = canvas.current, ctx = cv.getContext('2d'), mq = still(), t0 = performance.now();
    let raf = 0, last = -99, dirty = true;
    const size = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 2);
      cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); dirty = true;
    });
    size.observe(cv);
    const paint = (w, h, time) => {
      sky(ctx, w, h, 0);
      const o = stage.current.getBoundingClientRect(), c = coreRef.current.getBoundingClientRect(), cx = c.left - o.left + c.width / 2, cy = c.top - o.top + c.height / 2;
      const narrow = innerWidth <= 760, grown = mq.matches ? 1 : Math.min(1, (performance.now() - t0) / 700);
      if (!narrow) { const line = []; for (let x = -20; x <= w + 20; x += 10) line.push([x, cy + wave(x, 0)]); glow(ctx, line, color, 16, time); }
      for (const a of stage.current.querySelectorAll('.branch a')) {
        const r = a.getBoundingClientRect(), left = a.parentElement.dataset.side === '40';
        const ex = (narrow || !left ? r.left : r.right) - o.left, ey = r.top - o.top + r.height / 2;
        const p = narrow ? [[18, cy], [18, cy], [18, ey], [ex, ey]] : [[cx, cy], [cx + (ex - cx) * 0.75, cy], [cx + (ex - cx) * 0.55, ey], [ex, ey]];
        const pts = [];
        for (let q = 0; q <= grown + 1e-6; q += 0.04) { const u = 1 - q, f = (k) => u ** 3 * p[0][k] + 3 * u * u * q * p[1][k] + 3 * u * q * q * p[2][k] + q ** 3 * p[3][k]; pts.push([f(0), f(1), q * 400 + ey]); }
        if (pts.length > 1) glow(ctx, pts, a.style.getPropertyValue('--c'), (a.classList.contains('must') ? 7 : 3.5) / (narrow ? 2.5 : 1), time);
      }
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!dirty && (mq.matches || now - last < 33)) return;
      last = now; dirty = false;
      const w = cv.clientWidth, h = cv.clientHeight;
      ctx.clearRect(0, 0, w, h);
      paint(w, h, mq.matches ? 0 : now / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); size.disconnect(); };
  }, [color]);

  return (
    <div className="stage focus" style={{ '--c': color }} ref={stage}>
      <canvas aria-hidden="true" ref={canvas} />
      <div className="cols">
        <Side links={before} name={s.needBefore} dir={40} none={s.noneBefore} more={s.moreBranches} />
        <div className="core" ref={coreRef}>{core}</div>
        <Side links={after} name={s.leadsTo} dir={-40} none={s.noneAfter} more={s.moreBranches} />
      </div>
    </div>
  );
}
