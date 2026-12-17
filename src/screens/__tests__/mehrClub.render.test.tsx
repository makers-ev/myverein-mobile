import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { apiFetch } from '@/lib/api';
import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { PaletteProvider } from '@/theme/PaletteProvider';
import { resetClubSetupStore } from '@/hooks/useClubSetup';
import MehrScreen from '../MehrScreen';

jest.mock('@/auth/AuthProvider', () => ({ useAuth: () => ({ isAuthenticated: true, user: { id: 'u1' } }) }));
jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/lib/api', () => ({ ...jest.requireActual('@/lib/api'), apiFetch: jest.fn() }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => null), setStoredLanguage: jest.fn(async () => undefined) }));
const mockClubState = { clubs: [] as unknown[], activeClub: null as unknown, loading: false, error: false, refetch: jest.fn(), setActiveClubId: jest.fn() };
jest.mock('@/clubs/ActiveClubProvider', () => ({ useActiveClub: () => mockClubState, ActiveClubProvider: ({ children }: { children: React.ReactNode }) => children }));
let mockGuardianOnly = false;
jest.mock('@/hooks/useWards', () => ({ useWards: () => ({ guardianOnly: mockGuardianOnly, hasWards: false, wards: [] }) }));
let mockExternal = false;
jest.mock('@/external/ExternalAccessProvider', () => ({ useExternalAccess: () => ({ reduced: mockExternal, role: null, roles: [], me: null }) }));
jest.mock('@/hooks/useOwnMembership', () => ({ useOwnMembership: () => ({ membership: null, can: () => false, loading: false }) }));
jest.mock('@/components/verein/ClubSwitcher', () => () => null);
jest.mock('@react-navigation/native', () => {
  const React = jest.requireActual('react');
  return { ...jest.requireActual('@react-navigation/native'), useFocusEffect: (cb: () => void | (() => void)) => React.useEffect(cb, [cb]), useIsFocused: () => true, useNavigation: () => ({ navigate: jest.fn() }), useRoute: () => ({ params: undefined }) };
});
jest.mock('lucide-react-native', () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? (target as Record<string | symbol, unknown>)[key] : Icon) });
});
jest.mock('react-native-keyboard-controller', () => {
  const { ScrollView } = jest.requireActual('react-native');
  return { KeyboardAwareScrollView: ScrollView };
});
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
});
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => undefined), removeItem: jest.fn(async () => undefined), multiGet: jest.fn(async () => []) } }));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(async () => undefined), deleteItemAsync: jest.fn(async () => undefined) }));

const nav = { navigate: jest.fn(), goBack: jest.fn(), setOptions: jest.fn(), addListener: jest.fn(() => () => undefined) };
const club = { clubId: 'c1', memberId: 'm1', clubName: 'TSV Test', orgRole: 'member' };

const show = async () => {
  await render(
    <LanguageProvider>
      <PaletteProvider>
        <MehrScreen {...({ route: { key: 'k', name: 'Mehr' }, navigation: nav } as unknown as React.ComponentProps<typeof MehrScreen>)} />
      </PaletteProvider>
    </LanguageProvider>,
  );
};

beforeEach(() => {
  resetClubSetupStore();
  (apiFetch as jest.Mock).mockResolvedValue({ data: [] });
  mockGuardianOnly = false;
  mockExternal = false;
  mockClubState.activeClub = null;
  mockClubState.clubs = [];
});

describe('Mehr: joining and founding a club', () => {
  it('offers both without a club', async () => {
    await show();
    expect(await screen.findByText('Join a club')).toBeTruthy();
    expect(screen.getByText('Start a club')).toBeTruthy();
  });

  it('offers founding to a member who is already in a club (decision D1)', async () => {
    mockClubState.activeClub = club;
    mockClubState.clubs = [club];
    await show();
    expect(await screen.findByText('Start a club')).toBeTruthy();
    expect(screen.getByText('Join a club')).toBeTruthy();
  });

  it('offers founding to a guardian-only account', async () => {
    mockClubState.activeClub = club;
    mockClubState.clubs = [club];
    mockGuardianOnly = true;
    await show();
    expect(await screen.findByText('Start a club')).toBeTruthy();
  });

  it('offers neither to an external login', async () => {
    mockClubState.activeClub = club;
    mockClubState.clubs = [club];
    mockExternal = true;
    await show();
    await screen.findByText('Settings');
    expect(screen.queryByText('Start a club')).toBeNull();
    expect(screen.queryByText('Join a club')).toBeNull();
  });
});
