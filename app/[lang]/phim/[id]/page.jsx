import Link from 'next/link';
import FilmStage from '../../../../components/FilmStage.jsx';
import Expand from '../../../../components/Expand.jsx';
import { site } from '../../../../lib/site.mjs';
import { LANGS, getDb } from '../../../../lib/db.mjs';
import { prerequisites } from '../../../../lib/logic.js';
import { t as T, fmtDate } from '../../../../lib/i18n.js';
import { PHASE, year } from '../../../../lib/view.js';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => getDb(lang).titles.map((x) => ({ lang, id: x.id })));
export async function generateMetadata({ params }) { const { lang, id } = await params, x = site(lang).titles.get(id); return { title: x.title, description: x.synopsis }; }

const Fold = ({ name, children }) => children ? <details><summary>{name}</summary>{children}</details> : null;
const Lines = ({ items }) => items?.length ? <ul className="lines">{items.map((x, i) => <li key={i}>{x}</li>)}</ul> : null;
const CAST = 8;

export default async function Page({ params }) {
  const { lang, id } = await params, s = T(lang), S = site(lang), { db, titles, chars, unis, color } = S, t = titles.get(id);
  const order = (a, b) => (a.strength === 'nice') - (b.strength === 'nice') || (titles.get(a.to).release ?? '9').localeCompare(titles.get(b.to).release ?? '9');
  const card = (l) => { const x = titles.get(l.to); return { id: x.id, href: `/${lang}/phim/${x.id}/`, title: x.title, year: year(x, s), why: l.why, strength: l.strength, color: color(x.group), poster: db.images.titles[x.id]?.src ?? null }; };
  const pre = prerequisites(titles, t.id), u = unis.get(t.universe), events = db.events.filter((e) => e.titles.includes(t.id)), im = db.images.titles[t.id];
  const today = new Date().toLocaleDateString('sv');
  const facts = [t.status === 'upcoming' ? s.planned(fmtDate(lang, t.release)) : s.released(fmtDate(lang, t.release)), t.setIn && s.setIn(t.setIn), t.director && s.director(t.director), t.runtime].filter(Boolean);
  // Phase đang diễn ra tính lúc build; trang dòng thời gian tính lại theo ngày của người xem
  const nowPhase = PHASE(db.titles.filter((x) => PHASE(x) && x.release && x.release <= today).sort((a, b) => b.release.localeCompare(a.release))[0] ?? {});
  const person = (m) => {
    const c = chars.get(m.c), pic = db.images.characters[m.c] ?? S.actorImg(m.actor);
    return <li key={m.c}>{pic ? <img src={pic.src} alt="" loading="lazy" decoding="async" /> : <i />}<div><Link href={`/${lang}/nv/${m.c}/`}>{c.name}</Link><br /><small>{[m.actor, s.kind[m.kind]].filter(Boolean).join(' · ')}</small><br />{m.role}</div></li>;
  };
  const core = <>{im ? <img className="poster" src={im.src} alt="" /> : null}<h1>{t.title}</h1>
    <p>{year(t, s)}{PHASE(t) ? ` · Phase ${PHASE(t)}${PHASE(t) === nowPhase ? ` (${s.current})` : ''}` : ''} · {u ? <Link href={`/${lang}/da-vu-tru/#u-${u.id}`}>{u.name}</Link> : s.noUniverse}</p></>;
  return (
    <>
      <FilmStage lang={lang} color={color(t.group)} before={[...t.links].sort(order).map(card)} after={[...S.after.get(t.id)].sort(order).map(card)} core={core} />
      <div className="wrap read">
        <p className="lead">{t.synopsis}</p><p><small>{facts.join(' · ')}</small></p>
        <Fold name={s.plot}>{t.plot?.length ? <Lines items={t.plot} /> : null}</Fold>
        <Fold name={s.ending}>{t.ending || t.credits?.length ? <>{t.ending ? <p>{t.ending}</p> : null}<Lines items={t.credits} /></> : null}</Fold>
        <Fold name={s.facts}>{t.facts?.length ? <Lines items={t.facts} /> : null}</Fold>
        <Fold name={s.prereq(pre.length)}>{pre.length ? <ol className="steps">{pre.map((p) => <li key={p.id}><span><Link href={`/${lang}/phim/${p.id}/`}>{p.title}</Link> <small>{year(p, s)}</small></span></li>)}</ol> : null}</Fold>
        <Fold name={s.events}>{events.length ? events.map((e) => <p key={e.id}><b>{e.name}</b> <small>{e.when}</small><br />{e.desc}</p>) : null}</Fold>
        <h2>{s.cast}</h2>
        <Expand className="cast" items={t.cast.map(person)} first={CAST} label={s.allCast(t.cast.length)} />
        <Fold name={s.sources}><>{t.note ? <p>{t.note}</p> : null}<ul className="lines">{t.sources.map((x) => <li key={x}><a href={x} rel="noopener">{decodeURIComponent(x.replace(/^https:\/\/(www\.)?/, ''))}</a></li>)}{im ? <li><a href={im.page} rel="noopener">{s.credit(im)}</a></li> : null}</ul></></Fold>
      </div>
    </>
  );
}
