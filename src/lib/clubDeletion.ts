import { ApiError } from './api';

/** State of a club deletion request (`GET /clubs/:clubId/deletion`, Wave 18). */
export type ClubDeletionState = 'none' | 'requested' | 'on_hold' | 'deleting';
/** Who started the request: the owner (cancellable by the owner) or the platform (only the platform can cancel). */
export type ClubDeletionOrigin = 'owner' | 'platform';

export interface ClubDeletionStatus {
  pending: boolean;
  status: ClubDeletionState;
  /** ISO instant the deletion runs at; null when nothing is scheduled. */
  scheduledFor: string | null;
  requestedAt: string | null;
  origin: ClubDeletionOrigin | null;
}

const STATES: readonly ClubDeletionState[] = ['none', 'requested', 'on_hold', 'deleting'];

function isoOrNull(v: unknown): string | null {
  return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null;
}

/** Reads the `{ data }` of `GET /clubs/:clubId/deletion`; whitelist only, unknown states count as "none". */
export function parseDeletionStatus(raw: unknown): ClubDeletionStatus {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const status = STATES.includes(r.status as ClubDeletionState) ? (r.status as ClubDeletionState) : 'none';
  return {
    pending: r.pending === true && status !== 'none',
    status,
    scheduledFor: isoOrNull(r.scheduledFor),
    requestedAt: isoOrNull(r.requestedAt),
    origin: r.origin === 'owner' || r.origin === 'platform' ? r.origin : null,
  };
}

/** `deletionScheduledFor` of a `GET /my-clubs` row: an ISO date or null. */
export function parseDeletionScheduledFor(raw: unknown): string | null {
  return isoOrNull(raw);
}

/** `403 CLUB_DELETION_PENDING` (`details.code = club_deletion_pending`): the club is read-only until the deletion is cancelled. */
export function isClubDeletionPendingError(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false;
  const detail = String((err.details as { code?: unknown } | undefined)?.code ?? '').toLowerCase();
  return err.code.toLowerCase() === 'club_deletion_pending' || detail === 'club_deletion_pending';
}

/** `details.scheduledFor` of a `CLUB_DELETION_PENDING` error, when the server sent a valid date. */
export function deletionPendingDate(err: unknown): string | null {
  if (!isClubDeletionPendingError(err)) return null;
  return isoOrNull((err as ApiError).details && ((err as ApiError).details as { scheduledFor?: unknown }).scheduledFor);
}

/** Translation key for a failed cancel (`DELETE /clubs/:clubId/deletion`); null = use the generic error mapping. */
export function cancelErrorKey(err: unknown): string | null {
  if (!(err instanceof ApiError)) return null;
  const detail = (err.details as { code?: unknown } | undefined)?.code;
  if (err.status === 404) return 'club-deletion.cancel.error.none';
  if (err.status === 409 && detail === 'deletion_running') return 'club-deletion.cancel.error.running';
  if (err.status === 403 && detail === 'platform_deletion') return 'club-deletion.cancel.error.platform';
  return null;
}

/** Whether the orgRole string ("owner", "guest, owner") contains the owner role. */
export function isClubOwner(orgRole: string | null | undefined): boolean {
  return (orgRole ?? '').split(',').map((r) => r.trim()).includes('owner');
}

/** ISO instant as a calendar date ("30.01.2027") in the app language and the club's time zone (Berlin); null when invalid. */
export function formatDeletionDate(iso: string | null | undefined, language: string): string | null {
  if (!iso || Number.isNaN(Date.parse(iso))) return null;
  try {
    return new Date(iso).toLocaleDateString(language, { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return new Date(iso).toLocaleDateString(language);
  }
}
