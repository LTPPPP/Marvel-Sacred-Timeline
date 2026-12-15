import Link from 'next/link';
import Multiverse from '../../../components/Multiverse.jsx';
import { site } from '../../../lib/site.mjs';
import { norm } from '../../../lib/logic.js';
import { t as T, groupName } from '../../../lib/i18n.js';
import { sortTitles } from '../../../lib/view.js';

export async function generateMetadata({ params }) { return { title: T((await params).lang).multiTitle }; }
export default async function Page({ params }) {
  const { lang } = await params, s = T(lang), S = site(lang), { db, unis, jumps, color } = S;
  const own = new Map(db.universes.map((u) => [u.id, sortTitles(db.titles.filter((x) => x.universe === u.id), 'story')]));
  const li = (j, home) => <li key={`${j.char.id}-${j.title.id}`}><Link href={`/${lang}/nv/${j.char.id}/`}>{j.char.name}</Link>{home ? <> <small>({s.homeOf}: {unis.get(j.from).name})</small></> : null}, {s.inTitle} <Link href={`/${lang}/phim/${j.title.id}/`}>{j.title.title}</Link></li>;
  const items = [...db.universes].sort((a, b) => own.get(b.id).length - own.get(a.id).length).map((u) => {
    const films = own.get(u.id), came = jumps.filter((j) => j.to === u.id), went = jumps.filter((j) => j.from === u.id);
    return {
      id: u.id, films: films.length, group: films[0]?.group ?? null, official: !!u.official && /^Earth-\d/.test(u.designation ?? ''), cross: came.length + went.length > 0,
      text: norm([u.name, u.designation, u.desc, ...films.map((x) => x.title), ...came.map((j) => j.char.name), ...went.map((j) => j.char.name)].join(' ')),
      node: (
        <section key={u.id} className="uni" id={`u-${u.id}`} tabIndex={-1} style={{ '--c': color(films[0]?.group ?? 'MCU') }}>
          <h2>{u.name}</h2>
          <p><small>{u.designation ?? s.noDesignation}{/^Earth-\d/.test(u.designation ?? '') ? (u.official ? s.official : s.conventional) : ''}{u.source ? <> · <a href={u.source} rel="noopener">{s.source}</a></> : null}</small></p>
          <p>{u.desc}</p>
          {films.length ? <div className="strip">{films.map((x) => <Link key={x.id} href={`/${lang}/phim/${x.id}/`}>{db.images.titles[x.id] ? <img className="poster" src={db.images.titles[x.id].src} alt="" loading="lazy" decoding="async" /> : null}<span>{x.title}</span></Link>)}</div> : null}
          {came.length ? <details><summary>{s.came(came.length)}</summary><ul className="lines">{came.map((j) => li(j, true))}</ul></details> : null}
          {went.length ? <details><summary>{s.went(went.length)}</summary><ul className="lines">{went.map((j) => li(j))}</ul></details> : null}
        </section>
      ),
    };
  });
  const groups = S.groups.filter((g) => items.some((u) => u.group === g));
  return <div className="wrap"><h1>{s.multiTitle}</h1><p className="lead">{s.multiLead}</p><Multiverse lang={lang} items={items} groups={groups} groupNames={Object.fromEntries(groups.map((g) => [g, groupName(lang, g)]))} /></div>;
}
