import { useCallback, useEffect, useSyncExternalStore } from 'react';

import { ApiError, apiFetch } from '@/lib/api';
import { type ClubSetup, parseClubSetup, type SetupPatch } from '@/lib/clubSetup';
import { getDismissedSetupClubs, restoreSetupChecklist } from '@/settings/setupChecklistStorage';

/**
 * - `idle`: no club or not asked (`enabled` false)
 * - `loading`: first answer pending (including the one-time hand-over of the old device-local mark)
 * - `ready`: `setup` holds the server answer
 * - `unavailable`: the endpoint answered 404 (older backend): callers fall back to `today.setup`
 * - `forbidden`: 403, the person may not see the setup (deny by default: show nothing)
 * - `error`: network/server failure; the last answer (if any) stays in `setup`
 */
export type ClubSetupStatus = 'idle' | 'loading' | 'ready' | 'unavailable' | 'forbidden' | 'error';

/** Result of a `PATCH`: `error` is the thrown error (an `ApiError` for HTTP failures) so the UI can map it with `apiErrorKey`. */
export type PatchResult = { ok: true } | { ok: false; error: unknown };

interface Entry {
  setup: ClubSetup | null;
  status: ClubSetupStatus;
  /** The old device-local "hidden" mark could not be handed to the server (yet) and still counts. */
  localDismissed: boolean;
}

const IDLE: Entry = { setup: null, status: 'idle', localDismissed: false };
const LOADING: Entry = { setup: null, status: 'loading', localDismissed: false };

// One shared state per club for every screen (Heute, Mehr, intro, settings): a successful PATCH is seen by all of them at once.
const entries = new Map<string, Entry>();
const sequence = new Map<string, number>();
const inflight = new Map<string, Promise<void>>();
const handOverTried = new Set<string>();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const setEntry = (clubId: string, change: Partial<Entry>) => {
  entries.set(clubId, { ...(entries.get(clubId) ?? LOADING), ...change });
  emit();
};
const bump = (clubId: string) => {
  const n = (sequence.get(clubId) ?? 0) + 1;
  sequence.set(clubId, n);
  return n;
};
const isLatest = (clubId: string, n: number) => sequence.get(clubId) === n;
const path = (clubId: string) => `/clubs/${encodeURIComponent(clubId)}/setup`;
const statusOf = (err: unknown) => (err instanceof ApiError ? err.status : 0);

/** Forgets everything (tests, sign-out). */
export function resetClubSetupStore() {
  entries.clear();
  sequence.clear();
  inflight.clear();
  handOverTried.clear();
  emit();
}

async function run(clubId: string): Promise<void> {
  const seq = bump(clubId);
  const known = entries.get(clubId);
  if (!known?.setup) setEntry(clubId, { status: 'loading' });
  try {
    const raw = await apiFetch<unknown>(path(clubId));
    if (!isLatest(clubId, seq)) return;
    let parsed = parseClubSetup(raw);
    if (!parsed) {
      setEntry(clubId, { setup: null, status: 'unavailable' });
      return;
    }
    let localDismissed = entries.get(clubId)?.localDismissed ?? false;
    // One-time hand-over of the old device-local "hidden" mark (decision D3), one attempt per session. The result is awaited
    // before anything is shown, so the checklist does not flash up. When it fails the local mark keeps counting.
    if (!handOverTried.has(clubId)) {
      handOverTried.add(clubId);
      const local = await getDismissedSetupClubs();
      if (local.includes(clubId)) {
        if (parsed.dismissed) {
          await restoreSetupChecklist(clubId).catch(() => undefined);
        } else {
          try {
            const next = await apiFetch<unknown>(path(clubId), { method: 'PATCH', body: { dismissed: true } });
            parsed = parseClubSetup(next) ?? parsed;
            await restoreSetupChecklist(clubId).catch(() => undefined);
          } catch {
            localDismissed = true;
          }
        }
      }
    }
    if (!isLatest(clubId, seq)) return;
    setEntry(clubId, { setup: parsed, status: 'ready', localDismissed });
  } catch (err) {
    if (!isLatest(clubId, seq)) return;
    const code = statusOf(err);
    setEntry(clubId, { status: code === 404 ? 'unavailable' : code === 403 ? 'forbidden' : 'error' });
  }
}

/** Asks `GET /clubs/:clubId/setup` again (one request at a time per club). */
export function reloadClubSetup(clubId: string): Promise<void> {
  const running = inflight.get(clubId);
  if (running) return running;
  const p = run(clubId).finally(() => inflight.delete(clubId));
  inflight.set(clubId, p);
  return p;
}

/** `PATCH /clubs/:clubId/setup`; on success every screen sees the answer. A 403 or 422 re-reads the state (rights or step may have changed). */
export async function patchClubSetup(clubId: string, body: SetupPatch): Promise<PatchResult> {
  const seq = bump(clubId);
  try {
    const raw = await apiFetch<unknown>(path(clubId), { method: 'PATCH', body });
    const parsed = parseClubSetup(raw);
    if (!parsed) return { ok: false, error: new Error('Unexpected setup answer') };
    if (isLatest(clubId, seq)) {
      let localDismissed = entries.get(clubId)?.localDismissed ?? false;
      if (typeof body.dismissed === 'boolean' && localDismissed) {
        localDismissed = false;
        void restoreSetupChecklist(clubId).catch(() => undefined);
      }
      setEntry(clubId, { setup: parsed, status: 'ready', localDismissed });
    }
    return { ok: true };
  } catch (error) {
    const code = statusOf(error);
    if (code === 403 || code === 422) void reloadClubSetup(clubId);
    return { ok: false, error };
  }
}

/**
 * `GET /clubs/:clubId/setup` (Wave 17) and `PATCH` for hide / "Habe ich geprüft" / intro seen, shared by every screen through one
 * store per club (a club switch never shows another club's progress; a PATCH from Mehr updates Heute). Pass `enabled=false` (or no
 * club) for people without `club_info:write`: nothing is requested. `dismissed` is the server flag or a local mark that could not be
 * handed over yet.
 */
export function useClubSetup(clubId: string | null, enabled = true) {
  const active = !!clubId && enabled;
  const entry = useSyncExternalStore(
    subscribe,
    () => (active ? (entries.get(clubId) ?? LOADING) : IDLE),
    () => IDLE,
  );

  useEffect(() => {
    if (active) void reloadClubSetup(clubId);
  }, [active, clubId]);

  const reload = useCallback(async () => {
    if (active) await reloadClubSetup(clubId);
  }, [active, clubId]);
  const patch = useCallback(
    async (body: SetupPatch): Promise<PatchResult> => (active ? patchClubSetup(clubId, body) : { ok: false, error: new Error('Setup not available') }),
    [active, clubId],
  );

  return { setup: entry.setup, status: entry.status, dismissed: !!entry.setup?.dismissed || entry.localDismissed, reload, patch };
}
