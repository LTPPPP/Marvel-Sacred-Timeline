import type { Metadata } from 'next';
import CharacterGrid from '@/components/CharacterGrid';
import { asLang } from '@/lib/db';
import { site } from '@/lib/site';
import { t } from '@/lib/strings';

export async function generateMetadata({ params }: PageProps<'/[lang]/characters'>): Promise<Metadata> { return { title: t((await params).lang).charsTitle }; }

export default async function Page({ params }: PageProps<'/[lang]/characters'>) {
  const lang = asLang((await params).lang), S = site(lang);
  const people = S.people.map((c) => ({
    id: c.id, name: c.name, uni: S.unis.get(c.universe)!.name, img: S.face(c)?.src ?? null,
    actors: [...new Set(S.seen.get(c.id)!.map((x) => x.m.actor))].join(' '),
  }));
  return <div className="wrap"><h1>{t(lang).charsTitle}</h1><CharacterGrid lang={lang} people={people} /></div>;
}
