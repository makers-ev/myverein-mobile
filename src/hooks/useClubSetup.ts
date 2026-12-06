import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, apiFetch } from '@/lib/api';
import { type ClubSetup, parseClubSetup, type SetupPatch } from '@/lib/clubSetup';
import { getDismissedSetupClubs, restoreSetupChecklist } from '@/settings/setupChecklistStorage';

/**
 * - `idle`: no club or not asked (`enabled` false)
 * - `loading`: first answer pending
 * - `ready`: `setup` holds the server answer
 * - `unavailable`: the endpoint answered 404 (older backend): callers fall back to `today.setup`
 * - `forbidden`: 403, the person may not see the setup (deny by default: show nothing)
 * - `error`: network/server failure; the last answer (if any) stays in `setup`
 */
export type ClubSetupStatus = 'idle' | 'loading' | 'ready' | 'unavailable' | 'forbidden' | 'error';

const path = (clubId: string) => `/clubs/${encodeURIComponent(clubId)}/setup`;

/**
 * `GET /clubs/:clubId/setup` (Wave 17) and `PATCH` for hide / "Habe ich geprüft" / intro seen. Pass `enabled=false` (or no club)
 * for people without `club_info:write`: nothing is requested. The answer is kept together with its club, so a club switch never
 * shows the previous club's progress. A device-local "hidden" mark from before Wave 17 (`setupChecklistStorage.ts`) is moved to the
 * server once and then dropped from the device.
 */
export function useClubSetup(clubId: string | null, enabled = true) {
  const active = !!clubId && enabled;
  const [stored, setStored] = useState<{ clubId: string; setup: ClubSetup } | null>(null);
  const [status, setStatus] = useState<{ clubId: string; value: ClubSetupStatus } | null>(null);
  const requestId = useRef(0);
  const migrated = useRef<string | null>(null);

  const apply = useCallback((id: string, raw: unknown): ClubSetup | null => {
    const parsed = parseClubSetup(raw);
    if (parsed) setStored({ clubId: id, setup: parsed });
    return parsed;
  }, []);

  const reload = useCallback(async () => {
    if (!clubId || !enabled) return;
    const id = ++requestId.current;
    setStatus((s) => (s?.clubId === clubId && s.value === 'ready' ? s : { clubId, value: 'loading' }));
    try {
      const raw = await apiFetch<unknown>(path(clubId));
      if (id !== requestId.current) return;
      let parsed = apply(clubId, raw);
      if (!parsed) {
        setStatus({ clubId, value: 'unavailable' });
        return;
      }
      setStatus({ clubId, value: 'ready' });
      // One-time hand-over of the old device-local "hidden" mark.
      if (migrated.current !== clubId) {
        migrated.current = clubId;
        const local = await getDismissedSetupClubs();
        if (local.includes(clubId)) {
          if (!parsed.dismissed) {
            try {
              const next = await apiFetch<unknown>(path(clubId), { method: 'PATCH', body: { dismissed: true } });
              if (id === requestId.current) parsed = apply(clubId, next) ?? parsed;
              await restoreSetupChecklist(clubId);
            } catch {
              migrated.current = null; // try again on the next load
            }
          } else {
            await restoreSetupChecklist(clubId);
          }
        }
      }
    } catch (err) {
      if (id !== requestId.current) return;
      const code = err instanceof ApiError ? err.status : 0;
      setStatus({ clubId, value: code === 404 ? 'unavailable' : code === 403 ? 'forbidden' : 'error' });
    }
  }, [apply, clubId, enabled]);

  useEffect(() => {
    if (active) void reload();
    return () => {
      requestId.current += 1;
    };
  }, [active, reload]);

  /** `PATCH`; resolves true and replaces the state with the answer, false on any failure (nothing changes then). */
  const patch = useCallback(
    async (body: SetupPatch): Promise<boolean> => {
      if (!clubId || !enabled) return false;
      try {
        const raw = await apiFetch<unknown>(path(clubId), { method: 'PATCH', body });
        return apply(clubId, raw) !== null;
      } catch {
        return false;
      }
    },
    [apply, clubId, enabled],
  );

  const setup = stored && stored.clubId === clubId ? stored.setup : null;
  const current = status && status.clubId === clubId ? status.value : null;
  const value: ClubSetupStatus = !active ? 'idle' : current ?? 'loading';
  return { setup, status: value, reload, patch };
}
