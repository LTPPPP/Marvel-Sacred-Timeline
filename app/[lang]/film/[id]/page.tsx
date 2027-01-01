import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import FilmStage, { type Card } from '@/components/FilmStage';
import Expand from '@/components/Expand';
import { asLang, getDb, LANGS } from '@/lib/db';
import { site } from '@/lib/site';
import { prerequisites } from '@/lib/logic';
import { t, fmtDate } from '@/lib/strings';
import { href, PHASE, year } from '@/lib/view';
import type { CastMember, TitleLink } from '@/lib/types';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => getDb(lang).titles.map((x) => ({ lang, id: x.id })));

export async function generateMetadata({ params }: PageProps<'/[lang]/film/[id]'>): Promise<Metadata> {
  const { lang, id } = await params, x = site(asLang(lang)).titles.get(id)!;
  return { title: x.title, description: x.synopsis };
}

const Fold = ({ name, children }: { name: string; children: ReactNode }) => children ? <details><summary>{name}</summary>{children}</details> : null;
const Lines = ({ items }: { items?: string[] }) => items?.length ? <ul className="lines">{items.map((x, i) => <li key={i}>{x}</li>)}</ul> : null;
const CAST = 8;

export default async function Page({ params }: PageProps<'/[lang]/film/[id]'>) {
  const { lang: l, id } = await params, lang = asLang(l), s = t(lang), S = site(lang), { db, titles, chars, unis, color } = S, x = titles.get(id)!;
  const order = (a: TitleLink, b: TitleLink) => Number(a.strength === 'nice') - Number(b.strength === 'nice') || (titles.get(a.to)!.release ?? '9').localeCompare(titles.get(b.to)!.release ?? '9');
  const card = (link: TitleLink): Card => {
    const o = titles.get(link.to)!;
    return { id: o.id, href: href(lang, 'film', o.id), title: o.title, year: year(o, s.noDate), why: link.why, strength: link.strength, color: color(o.group), poster: db.images.titles[o.id]?.src ?? null };
  };
  const pre = prerequisites(titles, x.id), u = x.universe ? unis.get(x.universe) : undefined, im = db.images.titles[x.id];
  const events = db.events.filter((e) => e.titles.includes(x.id)), today = new Date().toLocaleDateString('sv');
  const facts = [x.status === 'upcoming' ? s.planned(fmtDate(lang, x.release)) : s.released(fmtDate(lang, x.release)), x.setIn && s.setIn(x.setIn), x.director && s.director(x.director), x.runtime].filter(Boolean);
  const scenes = (when: string) => x.credits?.filter((c) => c.when === when).length ?? 0;
  // The current Phase as of the build; the timeline page recomputes it from the visitor's date
  const nowPhase = PHASE(db.titles.filter((o) => PHASE(o) && o.release && o.release <= today).sort((a, b) => b.release!.localeCompare(a.release!))[0] ?? {});
  const person = (m: CastMember) => {
    const c = chars.get(m.c)!, pic = db.images.characters[m.c] ?? S.actorImg(m.actor);
    return <li key={m.c}>{pic ? <img src={pic.src} alt="" loading="lazy" decoding="async" /> : <i />}<div><Link href={href(lang, 'character', m.c)}>{c.name}</Link><br /><small>{[m.actor, s.kind[m.kind]].filter(Boolean).join(' · ')}</small><br />{m.role}</div></li>;
  };
  const core = <>{im ? <img className="poster" src={im.src} alt="" /> : null}<h1>{x.title}</h1>
    <p>{year(x, s.noDate)}{PHASE(x) ? ` · Phase ${PHASE(x)}${PHASE(x) === nowPhase ? ` (${s.current})` : ''}` : ''} · {u ? <Link href={`${href(lang, 'multiverse')}#u-${u.id}`}>{u.name}</Link> : s.noUniverse}</p></>;
  return (
    <>
      <FilmStage lang={lang} color={color(x.group)} before={[...x.links].sort(order).map(card)} after={[...S.after.get(x.id)!].sort(order).map(card)} core={core} />
      <div className="wrap read">
        <p className="lead">{x.synopsis}</p><p><small>{facts.join(' · ')}</small></p>
        {x.status === 'released' ? <p className="scenes">{x.credits ? s.sceneCount(scenes('mid'), scenes('post')) : s.sceneUnknown}</p> : null}
        <Fold name={s.plot}>{x.plot?.length ? <Lines items={x.plot} /> : null}</Fold>
        <Fold name={s.ending}>{x.ending ? <p>{x.ending}</p> : null}</Fold>
        <Fold name={s.scenes}>{x.credits?.length ? <><p><small>{s.scenesAbout}</small></p><ul className="lines">{x.credits.map((c, i) => <li key={i}><b>{s.scene[c.when]}:</b> {c.text}</li>)}</ul></> : null}</Fold>
        <Fold name={s.facts}>{x.facts?.length ? <Lines items={x.facts} /> : null}</Fold>
        <Fold name={s.prereq(pre.length)}>{pre.length ? <ol className="steps">{pre.map((p) => <li key={p.id}><span><Link href={href(lang, 'film', p.id)}>{p.title}</Link> <small>{year(p, s.noDate)}</small></span></li>)}</ol> : null}</Fold>
        <Fold name={s.events}>{events.length ? events.map((e) => <p key={e.id}><b>{e.name}</b> <small>{e.when}</small><br />{e.desc}</p>) : null}</Fold>
        <h2>{s.cast}</h2>
        <Expand className="cast" items={x.cast.map(person)} first={CAST} label={s.allCast(x.cast.length)} />
        <Fold name={s.sources}><>{x.note ? <p>{x.note}</p> : null}<ul className="lines">
          {x.sources.map((src) => <li key={src}><a href={src} rel="noopener">{decodeURIComponent(src.replace(/^https:\/\/(www\.)?/, ''))}</a></li>)}
          {im ? <li><a href={im.page} rel="noopener">{s.credit(im)}</a></li> : null}
        </ul></></Fold>
      </div>
    </>
  );
}
