import { ApiError } from './api';

/**
 * Safety net for the club-deletion write lock (Wave 18): while the active club is read-only, `apiFetch` refuses mutating
 * requests for that club with the same `CLUB_DELETION_PENDING` error the backend would answer, without a network call.
 * The UI disables write controls (`write` prop, `FormSheet`); this catches any trigger that was missed. The backend stays
 * the authority: a request this guard lets through is still checked there.
 */
let lock: { clubId: string; scheduledFor: string | null } | null = null;

/** Called by `ActiveClubProvider` whenever the active club or its deletion date changes. */
export function setClubWriteLock(next: { clubId: string; scheduledFor: string | null } | null): void {
  lock = next;
}

/** Writes that stay possible in a read-only club: cancel deletion, own data requests, own exit request, push tokens. */
const EXEMPT: readonly RegExp[] = [
  /^\/clubs\/[^/?]+\/deletion(?:[/?]|$)/,
  /^\/club-members\/me\/(?:erasure-request|data-export|data-requests)(?:[/?]|$)/,
  /^\/club-exit-requests(?:\?|$)/,
  /^\/club-exit-requests\/[^/?]+\/withdraw(?:\?|$)/,
  /^\/club-members\/[^/?]+\/consents\//, // withdrawing consent is a data-subject right
  /^\/notification-preferences(?:[/?]|$)/, // user level, not club data
  /^\/event-series\/preview(?:[/?]|$)/, // POST used as a read
  /^\/member-cards\/verify(?:[/?]|$)/, // verification is a read
  /^\/push-tokens(?:[/?]|$)/,
  /^\/api\/auth(?:[/?]|$)/,
];

function targetClubId(path: string): string | null {
  const q = /[?&]clubId=([^&#]+)/.exec(path);
  if (q) return decodeURIComponent(q[1]);
  const seg = /^\/clubs\/([^/?]+)/.exec(path);
  return seg ? decodeURIComponent(seg[1]) : null;
}

/** Throws the friendly read-only error when `method path` is a write to the locked club; no-op otherwise. */
export function assertClubWritable(method: string, path: string): void {
  if (!lock || method === 'GET') return;
  if (EXEMPT.some((re) => re.test(path))) return;
  // Requests without a club in the path (form submissions, own profile of another club ...) are left to the backend.
  if (targetClubId(path) !== lock.clubId) return;
  throw new ApiError(403, 'CLUB_DELETION_PENDING', 'Club is read-only while its deletion is pending', {
    code: 'club_deletion_pending',
    scheduledFor: lock.scheduledFor,
  });
}
