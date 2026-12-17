import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { PaletteProvider } from '@/theme/PaletteProvider';
import { navigate } from '@/navigation/navigationRef';
import { useMyClubs } from '@/hooks/useMyClubs';
import { useExternalAccess } from '@/external/ExternalAccessProvider';
import ClubSwitcher from './ClubSwitcher';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => null), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('@/navigation/navigationRef', () => ({ navigate: jest.fn(), goToTab: jest.fn() }));
jest.mock('@/hooks/useMyClubs', () => ({ useMyClubs: jest.fn() }));
jest.mock('@/external/ExternalAccessProvider', () => ({ useExternalAccess: jest.fn() }));
jest.mock('lucide-react-native', () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? (target as Record<string | symbol, unknown>)[key] : Icon) });
});
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => undefined), removeItem: jest.fn(async () => undefined), multiGet: jest.fn(async () => []) } }));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(async () => undefined), deleteItemAsync: jest.fn(async () => undefined) }));

const club = (id: string, name: string) => ({ clubId: id, memberId: `m-${id}`, clubName: name, orgRole: 'member' });
const mockClubs = (clubs: ReturnType<typeof club>[]) =>
  (useMyClubs as jest.Mock).mockReturnValue({ clubs, activeClub: clubs[0] ?? null, setActiveClubId: jest.fn() });

const wrap = (ui: React.ReactElement) => (
  <PaletteProvider>
    <LanguageProvider>{ui}</LanguageProvider>
  </PaletteProvider>
);

beforeEach(() => {
  jest.clearAllMocks();
  (useExternalAccess as jest.Mock).mockReturnValue({ reduced: false });
});

describe('ClubSwitcher', () => {
  it('is tappable with a single club and offers joining and founding', async () => {
    mockClubs([club('c1', 'TSV Beispiel')]);
    await render(wrap(<ClubSwitcher />));
    await fireEvent.press(screen.getByRole('button', { name: /TSV Beispiel/ }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Join another club' }));
    expect(navigate).toHaveBeenCalledWith('JoinClub');
  });

  it('opens the club registration from inside a club (decision D1)', async () => {
    mockClubs([club('c1', 'TSV Beispiel')]);
    await render(wrap(<ClubSwitcher />));
    await fireEvent.press(screen.getByRole('button', { name: /TSV Beispiel/ }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Start a new club' }));
    expect(navigate).toHaveBeenCalledWith('CreateClub');
  });

  it('links the guide in the sheet', async () => {
    mockClubs([club('c1', 'TSV Beispiel'), club('c2', 'FC Test')]);
    await render(wrap(<ClubSwitcher />));
    await fireEvent.press(screen.getByRole('button', { name: /TSV Beispiel/ }));
    expect(await screen.findByRole('link', { name: 'View guide' })).toBeTruthy();
    expect(screen.getByText('FC Test')).toBeTruthy();
  });

  it('hides the join and found entries for external logins', async () => {
    (useExternalAccess as jest.Mock).mockReturnValue({ reduced: true });
    mockClubs([club('c1', 'TSV Beispiel'), club('c2', 'FC Test')]);
    await render(wrap(<ClubSwitcher />));
    await fireEvent.press(screen.getByRole('button', { name: /TSV Beispiel/ }));
    await screen.findByText('Select club');
    expect(screen.queryByRole('button', { name: 'Join another club' })).toBeNull();
  });

  it('is plain text for an external login with a single club', async () => {
    (useExternalAccess as jest.Mock).mockReturnValue({ reduced: true });
    mockClubs([club('c1', 'TSV Beispiel')]);
    await render(wrap(<ClubSwitcher />));
    expect(screen.getByText('TSV Beispiel')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('lets an external login with several clubs switch, without join and found entries', async () => {
    (useExternalAccess as jest.Mock).mockReturnValue({ reduced: true });
    mockClubs([club('c1', 'TSV Beispiel'), club('c2', 'FC Test')]);
    await render(wrap(<ClubSwitcher />));
    await fireEvent.press(screen.getByRole('button', { name: /TSV Beispiel/ }));
    expect(await screen.findByText('FC Test')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start a new club' })).toBeNull();
  });

  it('renders nothing without a club, also as pill', async () => {
    mockClubs([]);
    await render(wrap(<ClubSwitcher variant="pill" />));
    expect(screen.queryByRole('button')).toBeNull();
  });
});
