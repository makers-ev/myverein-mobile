import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '@/auth/AuthProvider';
import { apiFetch } from '@/lib/api';
import { isOfflineError } from '@/lib/apiErrorMessage';
import { loadOffline, pruneOfflineClubs, saveOffline } from '@/lib/offlineCache';
import { parseDeletionScheduledFor } from '@/lib/clubDeletion';
import { parseSuspension, type ClubSuspension } from '@/lib/outreach';
import { isOwnClub } from '@/lib/ward';
import { setClubWriteLock } from '@/lib/clubWriteGuard';
import { ClubDeletionScheduledContext } from './clubReadOnlyContext';
import { clearStoredActiveClubId, getStoredActiveClubId, setStoredActiveClubId } from './activeClubStorage';

export interface MyClub {
  clubId: string;
  memberId: string;
  clubName: string | null;
  orgRole: string;
  /** Public club slug (Wave 17), when the server sends it. */
  slug?: string | null;
  /** Role types of the membership (Wave 17), empty when the server does not send them. */
  roleTypes?: string[];
  /** The platform suspended the club (Wave 15 B7): club routes answer 403 CLUB_SUSPENDED. Set from `suspension` / `suspended`; null otherwise. */
  suspension?: ClubSuspension | null;
  /** The club is scheduled for deletion (Wave 18): ISO date, null otherwise. The club is read-only until cancelled. */
  deletionScheduledFor?: string | null;
}

interface ActiveClubContextValue {
  clubs: MyClub[];
  /** The selected club, falling back to the first own (non-guest) membership; null without any membership. */
  activeClub: MyClub | null;
  loading: boolean;
  /** `/my-clubs` failed: distinct from "no membership" so screens can offer a retry. */
  error: boolean;
  refetch: () => Promise<void>;
  setActiveClubId: (clubId: string) => void;
}

const ActiveClubContext = createContext<ActiveClubContextValue | null>(null);

/**
 * Single source of truth for `GET /my-clubs` and the selected club. The
 * choice is persisted (`activeClubStorage.ts`); if the stored club is no
 * longer one of the user's memberships, `activeClub` falls back to the first
 * one. Must sit below `AuthProvider`.
 */
export function ActiveClubProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [clubs, setClubs] = useState<MyClub[]>([]);
  const [loading, setLoading] = useState(isAuthenticated);
  const [error, setError] = useState(false);
  // True once a fetch finished for the current sign-in; lets `loading` be derived synchronously at sign-in.
  const [fetched, setFetched] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectionLoaded, setSelectionLoaded] = useState(false);

  // Only the newest fetch may write state (sign-out or a refetch bumps this).
  const requestId = useRef(0);

  useEffect(() => {
    let cancelled = false;
    getStoredActiveClubId()
      .then((id) => {
        if (!cancelled) setSelectedId(id);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setSelectionLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refetch = useCallback(async () => {
    const id = ++requestId.current;
    if (!isAuthenticated) {
      setClubs([]);
      setLoading(false);
      setError(false);
      setFetched(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const { data: raw } = await apiFetch<{ data: MyClub[] }>('/my-clubs');
      // Only the whitelisted suspension fields (since, note) are kept; nothing else the server adds enters the state.
      const data = raw.map((c) => ({ clubId: c.clubId, memberId: c.memberId, clubName: c.clubName, orgRole: c.orgRole, slug: typeof c.slug === 'string' ? c.slug : null, roleTypes: Array.isArray(c.roleTypes) ? c.roleTypes.filter((r): r is string => typeof r === 'string') : [], suspension: parseSuspension(c as { suspension?: unknown; suspended?: unknown }), deletionScheduledFor: parseDeletionScheduledFor((c as { deletionScheduledFor?: unknown }).deletionScheduledFor) }));
      if (id === requestId.current) {
        setClubs(data);
        // Offline start: the club list is what lets Kalender and Mitgliederliste show their copies. Copies of clubs
        // the person is no longer in are removed.
        void saveOffline('clubs', 'my-clubs', 'list', data);
        void pruneOfflineClubs(data.map((c) => c.clubId));
      }
    } catch (err) {
      // No connection and nothing loaded yet: use the last known list so the offline copies can be shown.
      const copy = isOfflineError(err) ? await loadOffline<MyClub[]>('clubs', 'my-clubs', 'list') : null;
      if (id === requestId.current) {
        if (copy && Array.isArray(copy.payload)) setClubs((prev) => (prev.length > 0 ? prev : copy.payload));
        // Keep the previous list and flag the failure instead of reporting "no club".
        else setError(true);
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setFetched(true);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  // A different account on the same device must not inherit the old choice.
  const wasAuthenticated = useRef(isAuthenticated);
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) {
      setSelectedId(null);
      void clearStoredActiveClubId().catch(() => undefined);
    }
    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated]);

  const setActiveClubId = useCallback((clubId: string) => {
    setSelectedId(clubId);
    void setStoredActiveClubId(clubId).catch(() => undefined);
  }, []);

  const deletionScheduledFor = useMemo(
    () => (clubs.find((c) => c.clubId === selectedId) ?? clubs.find(isOwnClub) ?? clubs[0] ?? null)?.deletionScheduledFor ?? null,
    [clubs, selectedId],
  );

  const guardClubId = (clubs.find((c) => c.clubId === selectedId) ?? clubs.find(isOwnClub) ?? clubs[0] ?? null)?.clubId ?? null;
  // Central write-lock safety net in `apiFetch`; set during render so a request fired right after the change is covered.
  setClubWriteLock(guardClubId && deletionScheduledFor ? { clubId: guardClubId, scheduledFor: deletionScheduledFor } : null);

  const value = useMemo<ActiveClubContextValue>(() => {
    const activeClub = clubs.find((c) => c.clubId === selectedId) ?? clubs.find(isOwnClub) ?? clubs[0] ?? null;
    return {
      clubs,
      activeClub,
      // Wait for the stored choice too, so the first club never flashes before the saved one.
      loading: isAuthenticated && (loading || !fetched || !selectionLoaded),
      error,
      refetch,
      setActiveClubId,
    };
  }, [clubs, selectedId, loading, error, fetched, isAuthenticated, selectionLoaded, refetch, setActiveClubId]);

  return (
    <ActiveClubContext.Provider value={value}>
      <ClubDeletionScheduledContext.Provider value={deletionScheduledFor}>{children}</ClubDeletionScheduledContext.Provider>
    </ActiveClubContext.Provider>
  );
}

export function useActiveClub(): ActiveClubContextValue {
  const ctx = useContext(ActiveClubContext);
  if (!ctx) throw new Error('useActiveClub must be used inside ActiveClubProvider');
  return ctx;
}
