import { ApiError } from './api';
import { apiErrorKey } from './apiErrorMessage';
import {
  cancelErrorKey,
  deletionPendingDate,
  formatDeletionDate,
  isClubDeletionPendingError,
  isClubOwner,
  parseDeletionScheduledFor,
  parseDeletionStatus,
} from './clubDeletion';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test' }));

describe('parseDeletionStatus', () => {
  it('reads a pending request with origin', () => {
    expect(parseDeletionStatus({ pending: true, status: 'requested', scheduledFor: '2027-01-30T10:00:00.000Z', requestedAt: '2026-12-31T10:00:00.000Z', origin: 'platform', extra: 'x' })).toEqual({
      pending: true,
      status: 'requested',
      scheduledFor: '2027-01-30T10:00:00.000Z',
      requestedAt: '2026-12-31T10:00:00.000Z',
      origin: 'platform',
    });
  });
  it('treats garbage and unknown states as no deletion', () => {
    expect(parseDeletionStatus(null)).toEqual({ pending: false, status: 'none', scheduledFor: null, requestedAt: null, origin: null });
    expect(parseDeletionStatus({ pending: true, status: 'weird', scheduledFor: 'nope', origin: 'x' })).toEqual({ pending: false, status: 'none', scheduledFor: null, requestedAt: null, origin: null });
  });
  it('parses the my-clubs date only when valid', () => {
    expect(parseDeletionScheduledFor('2027-01-30T10:00:00.000Z')).toBe('2027-01-30T10:00:00.000Z');
    expect(parseDeletionScheduledFor(null)).toBeNull();
    expect(parseDeletionScheduledFor('x')).toBeNull();
  });
});

describe('CLUB_DELETION_PENDING', () => {
  const err = new ApiError(403, 'CLUB_DELETION_PENDING', 'x', { code: 'club_deletion_pending', status: 'requested', scheduledFor: '2027-01-30T10:00:00.000Z' });
  it('is recognised and carries the date', () => {
    expect(isClubDeletionPendingError(err)).toBe(true);
    expect(deletionPendingDate(err)).toBe('2027-01-30T10:00:00.000Z');
    expect(isClubDeletionPendingError(new ApiError(403, 'FORBIDDEN', 'x'))).toBe(false);
    expect(deletionPendingDate(new ApiError(403, 'FORBIDDEN', 'x'))).toBeNull();
  });
  it('maps to the friendly read-only text, not the generic forbidden one', () => {
    expect(apiErrorKey(err)).toBe('api.error.club-deletion-pending');
    expect(apiErrorKey(new ApiError(403, 'FORBIDDEN', 'x', { code: 'club_deletion_pending' }))).toBe('api.error.club-deletion-pending');
    expect(apiErrorKey(new ApiError(403, 'FORBIDDEN', 'x'))).toBe('api.error.forbidden');
  });
});

describe('cancelErrorKey', () => {
  it('names the three refusals', () => {
    expect(cancelErrorKey(new ApiError(404, 'NOT_FOUND', 'x'))).toBe('club-deletion.cancel.error.none');
    expect(cancelErrorKey(new ApiError(409, 'CONFLICT', 'x', { code: 'deletion_running' }))).toBe('club-deletion.cancel.error.running');
    expect(cancelErrorKey(new ApiError(403, 'FORBIDDEN', 'x', { code: 'platform_deletion' }))).toBe('club-deletion.cancel.error.platform');
    expect(cancelErrorKey(new ApiError(500, 'X', 'x'))).toBeNull();
    expect(cancelErrorKey(new Error('x'))).toBeNull();
  });
});

describe('helpers', () => {
  it('detects the owner role in a role list', () => {
    expect(isClubOwner('owner')).toBe(true);
    expect(isClubOwner('guest, owner')).toBe(true);
    expect(isClubOwner('admin')).toBe(false);
    expect(isClubOwner(undefined)).toBe(false);
  });
  it('formats the date in Berlin time', () => {
    expect(formatDeletionDate('2027-01-30T23:30:00.000Z', 'de-DE')).toBe('31.01.2027');
    expect(formatDeletionDate(null, 'de')).toBeNull();
    expect(formatDeletionDate('x', 'de')).toBeNull();
  });
});
