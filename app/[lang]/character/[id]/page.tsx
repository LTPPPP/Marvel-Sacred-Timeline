import type { Metadata } from 'next';
import Link from 'next/link';
import { asLang, getDb, LANGS } from '@/lib/db';
import { site } from '@/lib/site';
import { t } from '@/lib/strings';
import { href, sortTitles, year } from '@/lib/view';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => getDb(lang).characters.map((c) => ({ lang, id: c.id })));

export async function generateMetadata({ params }: PageProps<'/[lang]/character/[id]'>): Promise<Metadata> {
  const { lang, id } = await params, c = site(asLang(lang)).chars.get(id)!;
  return { title: c.name, description: c.bio };
}

const SECTIONS = ['origin', 'powers', 'family', 'comics'] as const;

export default async function Page({ params }: PageProps<'/[lang]/character/[id]'>) {
  const { lang: l, id } = await params, lang = asLang(l), s = t(lang), S = site(lang), { db, chars, unis, seen } = S, c = chars.get(id)!;
  const root = c.variantOf ?? c.id, variants = db.characters.filter((x) => x.id !== c.id && (x.variantOf === root || x.id === root));
  const apps = sortTitles(seen.get(c.id)!.map((x) => x.t), 'story'), role = new Map(seen.get(c.id)!.map((x) => [x.t.id, x.m])), im = S.face(c);
  const actors = [...new Set(seen.get(c.id)!.map((x) => x.m.actor).filter(Boolean))];
  return (
    <div className="wrap read">
      <div className="who">{im ? <img src={im.src} alt="" /> : null}<div>
        <h1>{c.name}</h1><p><small>{actors.join(', ')}</small></p><p className="lead">{c.bio}</p>
        <p>{s.homeUniverse}: <Link href={`${href(lang, 'multiverse')}#u-${c.universe}`}>{unis.get(c.universe)!.name}</Link></p>
        {im ? <p><small>{im.poster ? s.posterFallback(im.poster.title) : s.inFilm}<a href={im.page} rel="noopener">{s.credit(im)}</a></small></p> : null}
      </div></div>
      {SECTIONS.map((k) => c[k] ? <section key={k}><h2>{s[k]}</h2><p>{c[k]}</p></section> : null)}
      {variants.length ? <><h2>{s.variants}</h2><ul className="lines">{variants.map((v) => <li key={v.id}><Link href={href(lang, 'character', v.id)}>{v.name}</Link> <small>{unis.get(v.universe)!.name}</small></li>)}</ul></> : null}
      <h2>{s.appears(apps.length)}</h2>
      <ul className="cast one">{apps.map((x) => (
        <li key={x.id}>{db.images.titles[x.id] ? <img className="poster" src={db.images.titles[x.id].src} alt="" loading="lazy" decoding="async" /> : <i />}
          <div><Link href={href(lang, 'film', x.id)}>{x.title}</Link> <small>{year(x, s.noDate)}</small><br />{role.get(x.id)!.role}</div></li>
      ))}</ul>
    </div>
  );
}
