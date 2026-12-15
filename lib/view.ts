// Display helpers shared by server pages and client components.
import type { Title } from './types.ts';

export const COLORS = ['#ffd166', '#ff6b6b', '#5cc8ff', '#c792ff', '#7ee0a3', '#ff9f5a', '#ff8fc7', '#a8c0ff', '#e6e08a'];
export const groupsOf = (titles: Pick<Title, 'group'>[]) => [...new Set(titles.map((t) => t.group))].sort((a, b) => Number(b === 'MCU') - Number(a === 'MCU'));
export const colorOf = (groups: string[]) => (g: string) => g === 'MCU' ? '#bfe4ff' : COLORS[(groups.indexOf(g) - 1) % COLORS.length];
export const PHASE = (t: Partial<Pick<Title, 'group' | 'phase'>>) => t.group === 'MCU' && t.phase ? t.phase : null;
export const year = (t: Pick<Title, 'release'>, noDate: string) => t.release?.slice(0, 4) ?? noDate;

export type Sort = 'story' | 'release';
export const sortTitles = <T extends Pick<Title, 'order' | 'release'>>(list: T[], sort: Sort): T[] => [...list].sort((a, b) => sort === 'story'
  ? (a.order ?? 1e9) - (b.order ?? 1e9) || (a.release ?? '9').localeCompare(b.release ?? '9')
  : (a.release ?? '9').localeCompare(b.release ?? '9'));

// URLs inside the site. next/link adds the base path itself.
export type Section = 'film' | 'character' | 'characters' | 'multiverse' | 'list';
export const href = (lang: string, section?: Section, id?: string) => `/${lang}/${section ? `${section}/` : ''}${id ? `${id}/` : ''}`;

// UI state that survives client-side navigation
export const ui: { lane: string; scroll: { key: string; x: number } | null; uni: { q: string; group: string; kind: string } | null } = { lane: 'MCU', scroll: null, uni: null };
export const store = {
  get(k: string, d: string) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
