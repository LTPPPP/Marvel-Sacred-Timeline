import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import Multiverse, { type UniverseItem } from '@/components/Multiverse';
import { asLang } from '@/lib/db';
import { site } from '@/lib/site';
import { norm, type Crossing } from '@/lib/logic';
import { t, groupName } from '@/lib/strings';
import { href, sortTitles } from '@/lib/view';
import type { Character, Title } from '@/lib/types';

export async function generateMetadata({ params }: PageProps<'/[lang]/multiverse'>): Promise<Metadata> { return { title: t((await params).lang).multiTitle }; }

export default async function Page({ params }: PageProps<'/[lang]/multiverse'>) {
  const lang = asLang((await params).lang), s = t(lang), S = site(lang), { db, unis, jumps, color } = S;
  const own = new Map(db.universes.map((u) => [u.id, sortTitles(db.titles.filter((x) => x.universe === u.id), 'story')]));
  const li = (j: Crossing<Title, Character>, home?: boolean) => (
    <li key={`${j.char.id}-${j.title.id}`}><Link href={href(lang, 'character', j.char.id)}>{j.char.name}</Link>
      {home ? <> <small>({s.homeOf}: {unis.get(j.from)!.name})</small></> : null}, {s.inTitle} <Link href={href(lang, 'film', j.title.id)}>{j.title.title}</Link></li>
  );
  const items: UniverseItem[] = [...db.universes].sort((a, b) => own.get(b.id)!.length - own.get(a.id)!.length).map((u) => {
    const films = own.get(u.id)!, came = jumps.filter((j) => j.to === u.id), went = jumps.filter((j) => j.from === u.id);
    const numbered = /^Earth-\d/.test(u.designation ?? '');
    return {
      id: u.id, films: films.length, group: films[0]?.group ?? null, official: !!u.official && numbered, cross: came.length + went.length > 0,
      text: norm([u.name, u.designation ?? '', u.desc, ...films.map((x) => x.title), ...came.map((j) => j.char.name), ...went.map((j) => j.char.name)].join(' ')),
      node: (
        <section key={u.id} className="uni" id={`u-${u.id}`} tabIndex={-1} style={{ '--c': color(films[0]?.group ?? 'MCU') } as CSSProperties}>
          <h2>{u.name}</h2>
          <p><small>{u.designation ?? s.noDesignation}{numbered ? (u.official ? s.official : s.conventional) : ''}{u.source ? <> · <a href={u.source} rel="noopener">{s.source}</a></> : null}</small></p>
          <p>{u.desc}</p>
          {films.length ? <div className="strip">{films.map((x) => <Link key={x.id} href={href(lang, 'film', x.id)}>{db.images.titles[x.id] ? <img className="poster" src={db.images.titles[x.id].src} alt="" loading="lazy" decoding="async" /> : null}<span>{x.title}</span></Link>)}</div> : null}
          {came.length ? <details><summary>{s.came(came.length)}</summary><ul className="lines">{came.map((j) => li(j, true))}</ul></details> : null}
          {went.length ? <details><summary>{s.went(went.length)}</summary><ul className="lines">{went.map((j) => li(j))}</ul></details> : null}
        </section>
      ),
    };
  });
  const groups = S.groups.filter((g) => items.some((u) => u.group === g));
  return (
    <div className="wrap"><h1>{s.multiTitle}</h1><p className="lead">{s.multiLead}</p>
      <Multiverse lang={lang} items={items} groups={groups} groupNames={Object.fromEntries(groups.map((g) => [g, groupName(lang, g)]))} />
    </div>
  );
}
