import { renderHook, waitFor } from '@testing-library/react-native';

import { apiFetch } from '@/lib/api';
import { resetClubSetupStore } from '@/hooks/useClubSetup';
import { useAuth } from '@/auth/AuthProvider';
import { useMyClubs } from '@/hooks/useMyClubs';
import { useWards } from '@/hooks/useWards';
import { useExternalAccess } from '@/external/ExternalAccessProvider';
import { useOwnMembership } from '@/hooks/useOwnMembership';
import { useIntroSetup } from './useIntroSetup';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/lib/api', () => ({ ...jest.requireActual('@/lib/api'), apiFetch: jest.fn() }));
jest.mock('@/auth/AuthProvider', () => ({ useAuth: jest.fn() }));
jest.mock('@/hooks/useMyClubs', () => ({ useMyClubs: jest.fn() }));
jest.mock('@/hooks/useWards', () => ({ useWards: jest.fn() }));
jest.mock('@/external/ExternalAccessProvider', () => ({ useExternalAccess: jest.fn() }));
jest.mock('@/hooks/useOwnMembership', () => ({ useOwnMembership: jest.fn() }));
jest.mock('@/settings/setupChecklistStorage', () => ({ getDismissedSetupClubs: jest.fn(async () => []), restoreSetupChecklist: jest.fn(async () => undefined) }));

const api = apiFetch as jest.Mock;
const answer = { data: { steps: [{ key: 'logo', phase: 'grundlagen', required: true, state: 'open', acknowledged: false, ackable: false, canEdit: true }], progress: { done: 0, total: 1 }, dismissed: false, introPending: true } };

function given(over: { auth?: boolean; club?: string | null; guardianOnly?: boolean; external?: boolean; perms?: string[] } = {}) {
  (useAuth as jest.Mock).mockReturnValue({ isAuthenticated: over.auth ?? true });
  (useMyClubs as jest.Mock).mockReturnValue({ activeClub: over.club === null ? null : { clubId: over.club ?? 'c1' } });
  (useWards as jest.Mock).mockReturnValue({ guardianOnly: over.guardianOnly ?? false });
  (useExternalAccess as jest.Mock).mockReturnValue({ reduced: over.external ?? false });
  (useOwnMembership as jest.Mock).mockReturnValue({ can: (p: string) => (over.perms ?? ['club_info:write']).includes(p) });
}

beforeEach(() => {
  jest.clearAllMocks();
  resetClubSetupStore();
  api.mockResolvedValue(answer);
});

describe('useIntroSetup gating', () => {
  it('asks the setup endpoint for a manager of the active club', async () => {
    given();
    const { result } = await renderHook(() => useIntroSetup());
    await waitFor(() => expect(result.current.setup?.introPending).toBe(true));
    expect(result.current.clubId).toBe('c1');
    expect(api).toHaveBeenCalledWith('/clubs/c1/setup');
  });

  it.each([
    ['without the right', { perms: [] }],
    ['signed out', { auth: false }],
    ['without a club', { club: null }],
    ['for a guardian-only account', { guardianOnly: true }],
    ['for an external login', { external: true }],
  ])('asks nothing %s', async (_n, over) => {
    given(over);
    const { result } = await renderHook(() => useIntroSetup());
    expect(result.current.setup).toBeNull();
    expect(api).not.toHaveBeenCalled();
  });

  it('never shows the progress of the club that was left', async () => {
    given({ club: 'c1' });
    const { result, rerender } = await renderHook(() => useIntroSetup());
    await waitFor(() => expect(result.current.setup).not.toBeNull());
    api.mockImplementation(() => new Promise(() => undefined));
    given({ club: 'c2' });
    await rerender({});
    expect(result.current.clubId).toBe('c2');
    expect(result.current.setup).toBeNull();
  });
});
