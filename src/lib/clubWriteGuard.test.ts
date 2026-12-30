jest.mock('@/auth/auth-client', () => ({
  backendUrl: 'http://backend.test',
  authClient: { $fetch: jest.fn(async () => ({ data: { ok: true }, error: null })) },
}));

import { authClient } from '@/auth/auth-client';
import { apiFetch } from './api';
import { assertClubWritable, setClubWriteLock } from './clubWriteGuard';
import { isClubDeletionPendingError, deletionPendingDate } from './clubDeletion';

const fetchMock = authClient.$fetch as unknown as jest.Mock;
const DATE = '2027-01-30T10:00:00.000Z';

beforeEach(() => {
  fetchMock.mockClear();
  setClubWriteLock({ clubId: 'c1', scheduledFor: DATE });
});
afterAll(() => setClubWriteLock(null));

describe('club write guard', () => {
  it('short-circuits writes to the locked club without a network call', async () => {
    for (const method of ['POST', 'PATCH', 'PUT', 'DELETE'] as const) {
      const err = await apiFetch('/events?clubId=c1', { method }).catch((e) => e);
      expect(isClubDeletionPendingError(err)).toBe(true);
      expect(deletionPendingDate(err)).toBe(DATE);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('lets reads and other clubs through', async () => {
    await apiFetch('/events?clubId=c1');
    await apiFetch('/events?clubId=c2', { method: 'POST', body: {} });
    await apiFetch('/push-tokens/abc', { method: 'DELETE' });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it.each([
    ['DELETE', '/clubs/c1/deletion'],
    ['POST', '/club-members/me/erasure-request?clubId=c1'],
    ['POST', '/club-exit-requests?clubId=c1'],
    ['POST', '/club-exit-requests/r1/withdraw?clubId=c1'],
    ['POST', '/club-members/m1/consents/p1?clubId=c1'],
    ['PUT', '/notification-preferences?clubId=c1'],
  ])('keeps the exempt %s %s possible', (method, path) => {
    expect(() => assertClubWritable(method, path)).not.toThrow();
  });

  it('still blocks admin exit decisions and writes via /clubs/:id/', () => {
    expect(() => assertClubWritable('POST', '/club-exit-requests/r1/approve?clubId=c1')).toThrow();
    expect(() => assertClubWritable('PATCH', '/clubs/c1/settings')).toThrow();
  });

  it('is inert once the lock is cleared', () => {
    setClubWriteLock(null);
    expect(() => assertClubWritable('POST', '/events?clubId=c1')).not.toThrow();
  });
});
