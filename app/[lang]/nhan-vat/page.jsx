import CharacterGrid from '../../../components/CharacterGrid.jsx';
import { site } from '../../../lib/site.mjs';
import { t as T } from '../../../lib/i18n.js';

export async function generateMetadata({ params }) { return { title: T((await params).lang).charsTitle }; }
export default async function Page({ params }) {
  const { lang } = await params, s = T(lang), S = site(lang);
  const people = S.people.map((c) => ({ id: c.id, name: c.name, uni: S.unis.get(c.universe).name, img: S.face(c)?.src ?? null, actors: [...new Set(S.seen.get(c.id).map((x) => x.m.actor))].join(' ') }));
  return <div className="wrap"><h1>{s.charsTitle}</h1><CharacterGrid lang={lang} people={people} /></div>;
}
