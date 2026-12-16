import { useCallback } from 'react';

import { apiFetch } from '@/lib/api';
import { toLinkCategory, type ClubLink, type LinkCategory, type LinkVisibility } from '@/lib/clubLinks';
import { useScopedResource } from './useScopedResource';

export interface ClubLinkInput {
  title?: string;
  url?: string;
  category?: LinkCategory;
  visibility?: LinkVisibility;
}

function parseLinks(raw: unknown): ClubLink[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): ClubLink[] => {
    const r = item as Partial<ClubLink> | null;
    if (!r || typeof r.id !== 'string' || typeof r.title !== 'string' || typeof r.url !== 'string') return [];
    return [{ id: r.id, title: r.title, url: r.url, category: toLinkCategory(r.category), sortOrder: typeof r.sortOrder === 'number' ? r.sortOrder : 0, visibility: r.visibility }];
  });
}

/**
 * Club-wide links (`GET /clubs/:clubId/links`, sorted by the server). Data is tied to its club, only the newest
 * request writes, a failed reload keeps the list (see `useScopedResource`). Nothing is persisted on the device:
 * links are deliberately not part of the offline cache.
 */
export function useClubLinks(clubId: string | null) {
  const base = clubId ? `/clubs/${encodeURIComponent(clubId)}/links` : null;
  const { data, loading, error, reload, mutate } = useScopedResource<unknown>(base);
  const links = data === null ? null : parseLinks(data);

  const create = useCallback(
    async (input: ClubLinkInput & { title: string; url: string }) => {
      if (!base) return;
      await apiFetch(base, { method: 'POST', body: input });
      await reload();
    },
    [base, reload],
  );
  const update = useCallback(
    async (linkId: string, input: ClubLinkInput) => {
      if (!base) return;
      await apiFetch(`${base}/${encodeURIComponent(linkId)}`, { method: 'PATCH', body: input });
      await reload();
    },
    [base, reload],
  );
  const remove = useCallback(
    async (linkId: string) => {
      if (!base) return;
      await apiFetch(`${base}/${encodeURIComponent(linkId)}`, { method: 'DELETE' });
      await reload();
    },
    [base, reload],
  );
  /** `ids` = all link ids in the new order. The list follows at once, the server answer is reloaded afterwards. */
  const reorder = useCallback(
    async (ids: string[]) => {
      if (!base) return;
      await apiFetch(`${base}/order`, { method: 'PUT', body: { ids } });
      mutate((prev) => {
        const list = parseLinks(prev);
        return ids.flatMap((id) => list.filter((l) => l.id === id));
      });
      await reload();
    },
    [base, mutate, reload],
  );

  return { links, loading, error, reload, create, update, remove, reorder };
}
