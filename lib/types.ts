// Shapes of the files in data/ and assets/images.json.
export type Kind = 'hero' | 'villain' | 'ally' | 'cameo';
export type LinkType = 'sequel' | 'plot' | 'character' | 'postcredit' | 'multiverse';
export type Strength = 'must' | 'nice';

export interface CastMember { c: string; actor: string | null; kind: Kind; role: string }
export interface TitleLink { to: string; type: LinkType; strength: Strength; why: string; source?: string }
// mid: during the credits; post: after them; note: worth knowing but not a scene, so not counted
export interface Credit { when: 'mid' | 'post' | 'note'; text: string }
export interface Title {
  id: string; title: string; type: 'film' | 'series' | 'special';
  release: string | null; status: 'released' | 'upcoming';
  saga?: string | null; phase?: number | null; group: string; universe: string | null;
  setIn?: string | null; order: number | null; synopsis: string;
  ending?: string | null; director?: string | null; runtime?: string | null; note?: string | null;
  plot?: string[]; facts?: string[];
  credits: Credit[] | null; // null: not verified; no mid or post entry: verified to have none
  cast: CastMember[]; links: TitleLink[]; sources: string[];
}
export interface Character {
  id: string; name: string; universe: string; bio: string; variantOf: string | null;
  origin?: string; powers?: string; family?: string; comics?: string;
}
export interface Universe { id: string; name: string; designation: string | null; official?: boolean; desc: string; source?: string }
export interface MarvelEvent { id: string; name: string; when: string; order: number; desc: string; titles: string[]; universe: string | null }

export interface Image { src: string; page: string; by?: string; license?: string }
export interface Music { track: string; artist: string; album: string; preview: string; url: string }
export interface Images { titles: Record<string, Image>; characters: Record<string, Image>; people: Record<string, Image> }
export const imageMaps = (im: Images): Record<string, Image>[] => [im.titles, im.characters, im.people];

export interface DataFile { titles: Title[]; characters: Character[]; universes: Universe[]; events: MarvelEvent[] }
export interface Db extends DataFile { images: Images }
