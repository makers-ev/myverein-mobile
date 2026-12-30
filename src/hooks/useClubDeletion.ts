import { useCallback, useEffect, useRef, useState } from 'react';

import { apiFetch } from '@/lib/api';
import { parseDeletionStatus, type ClubDeletionStatus } from '@/lib/clubDeletion';

/**
 * Deletion status of a club (`GET /clubs/:clubId/deletion`, readable by every member) and the owner's cancel
 * (`DELETE /clubs/:clubId/deletion`). Requesting a deletion is website-only. `cancel` rethrows the `ApiError` so the
 * screen can name 404 / `deletion_running` / `platform_deletion`; after any outcome the status is re-read.
 */
export function useClubDeletion(clubId: string | null) {
  const [status, setStatus] = useState<ClubDeletionStatus | null>(null);
  const [loading, setLoading] = useState(!!clubId);
  const [error, setError] = useState<unknown>(null);
  const [cancelling, setCancelling] = useState(false);
  // Only the newest read may write state (club switch, retry).
  const seq = useRef(0);

  const load = useCallback(async () => {
    const id = ++seq.current;
    if (!clubId) {
      setStatus(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: unknown }>(`/clubs/${encodeURIComponent(clubId)}/deletion`);
      if (id === seq.current) setStatus(parseDeletionStatus(res.data));
    } catch (err) {
      if (id === seq.current) {
        setStatus(null);
        setError(err);
      }
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    void load();
    return () => {
      seq.current++;
    };
  }, [load]);

  const cancel = useCallback(async () => {
    if (!clubId || cancelling) return;
    setCancelling(true);
    try {
      await apiFetch<unknown>(`/clubs/${encodeURIComponent(clubId)}/deletion`, { method: 'DELETE' });
    } finally {
      setCancelling(false);
      void load();
    }
  }, [clubId, cancelling, load]);

  return { status, loading, error, reload: load, cancel, cancelling };
}
