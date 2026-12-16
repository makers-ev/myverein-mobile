import { ApiError } from './api';

/** Club-wide links (Wave 20): cloud, social media, website ... shown under Verein > Vereinsinfo > Links. */
export const LINK_CATEGORIES = ['cloud', 'social', 'website', 'chat', 'shop', 'video', 'other'] as const;
export type LinkCategory = (typeof LINK_CATEGORIES)[number];
export const LINK_VISIBILITIES = ['gast', 'mitglied', 'vorstand'] as const;
export type LinkVisibility = (typeof LINK_VISIBILITIES)[number];

export interface ClubLink {
  id: string;
  title: string;
  url: string;
  category: LinkCategory;
  sortOrder: number;
  /** Only delivered to viewers with `club_info:write`. */
  visibility?: LinkVisibility;
}

export function toLinkCategory(value: unknown): LinkCategory {
  return (LINK_CATEGORIES as readonly string[]).includes(value as string) ? (value as LinkCategory) : 'other';
}

/** Subtitle of a link row: the host of a web address, the address of a mailto:, the number of a tel:. */
export function linkSubtitle(url: string): string {
  const trimmed = url.trim();
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('mailto:')) return trimmed.slice('mailto:'.length).split('?')[0]!;
  if (lower.startsWith('tel:')) return trimmed.slice('tel:'.length);
  const match = /^[a-z][a-z0-9+.-]*:\/\/(?:[^@/?#]*@)?([^/?#:]+)/i.exec(trimmed);
  return match ? match[1]! : trimmed;
}

/** New id order after moving the entry at `index` one step up (-1) or down (+1); `null` at the ends. */
export function moveId(ids: string[], index: number, direction: -1 | 1): string[] | null {
  const target = index + direction;
  if (index < 0 || index >= ids.length || target < 0 || target >= ids.length) return null;
  const next = [...ids];
  [next[index], next[target]] = [next[target]!, next[index]!];
  return next;
}

/** Own texts for the two failures the form can fix; `null` = use the central `mapApiError`. */
export function clubLinkErrorKey(err: unknown): string | null {
  if (!(err instanceof ApiError)) return null;
  const detailsCode = (err.details as { code?: unknown } | undefined)?.code;
  if (err.status === 409 && detailsCode === 'link_limit_reached') return 'verein.links.error.limit';
  if (err.status === 422) return 'verein.links.error.invalid';
  return null;
}
