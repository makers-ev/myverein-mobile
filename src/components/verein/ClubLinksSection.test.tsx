import React from 'react';
import { Alert, Linking } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { ApiError, apiFetch } from '@/lib/api';
import ClubLinksSection from './ClubLinksSection';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => 'de'), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('lucide-react-native', () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? (target as Record<string | symbol, unknown>)[key] : Icon) });
});
jest.mock('@/theme/colors', () => ({ useThemeColors: () => new Proxy({}, { get: () => '#000' }) }));
jest.mock('react-native-keyboard-controller', () => {
  const { ScrollView } = jest.requireActual('react-native');
  return { KeyboardAwareScrollView: ScrollView };
});
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return { SafeAreaView: View };
});
jest.mock('@/lib/api', () => ({ ...jest.requireActual('@/lib/api'), apiFetch: jest.fn() }));
jest.mock('@/auth/AuthProvider', () => ({ useAuth: () => ({ isAuthenticated: true }) }));
let mockCanWrite = false;
jest.mock('@/hooks/useOwnMembership', () => ({ useOwnMembership: () => ({ can: (p: string) => mockCanWrite && p === 'club_info:write' }) }));

const apiFetchMock = apiFetch as jest.Mock;
const LINKS = [
  { id: 'l1', title: 'Vereinscloud', url: 'https://cloud.verein.de/s/abc', category: 'cloud', sortOrder: 0, visibility: 'mitglied' },
  { id: 'l2', title: 'Instagram', url: 'https://instagram.com/verein', category: 'social', sortOrder: 1, visibility: 'gast' },
  { id: 'l3', title: 'Vorstand mailen', url: 'mailto:vorstand@verein.de', category: 'other', sortOrder: 2, visibility: 'vorstand' },
];

const ui = () => (
  <LanguageProvider>
    <ClubLinksSection clubId="c1" />
  </LanguageProvider>
);

let openURL: jest.SpyInstance;
let alertSpy: jest.SpyInstance;
beforeEach(() => {
  apiFetchMock.mockReset();
  mockCanWrite = false;
  openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});
afterEach(() => {
  openURL.mockRestore();
  alertSpy.mockRestore();
});

describe('ClubLinksSection', () => {
  it('shows title and host / address per link and opens a safe one', async () => {
    apiFetchMock.mockResolvedValue({ data: LINKS });
    await render(ui());
    expect(await screen.findByText('Vereinscloud')).toBeTruthy();
    expect(screen.getByText('cloud.verein.de')).toBeTruthy();
    expect(screen.getByText('instagram.com')).toBeTruthy();
    expect(screen.getByText('vorstand@verein.de')).toBeTruthy();
    expect(apiFetchMock).toHaveBeenCalledWith('/clubs/c1/links');
    await fireEvent.press(screen.getByText('Vereinscloud'));
    expect(openURL).toHaveBeenCalledWith('https://cloud.verein.de/s/abc');
  });

  it('hides add and edit for viewers without club_info:write', async () => {
    apiFetchMock.mockResolvedValue({ data: LINKS });
    await render(ui());
    await screen.findByText('Vereinscloud');
    expect(screen.queryByLabelText('Link hinzufügen')).toBeNull();
    expect(screen.queryByLabelText('Link bearbeiten: Vereinscloud')).toBeNull();
    expect(screen.queryByLabelText('Nach oben: Instagram')).toBeNull();
  });

  it('shows add and edit for writers', async () => {
    mockCanWrite = true;
    apiFetchMock.mockResolvedValue({ data: LINKS });
    await render(ui());
    await screen.findByText('Vereinscloud');
    expect(screen.getByLabelText('Link hinzufügen')).toBeTruthy();
    expect(screen.getByLabelText('Link bearbeiten: Vereinscloud')).toBeTruthy();
  });

  it('hides the whole section when empty for viewers', async () => {
    apiFetchMock.mockResolvedValue({ data: [] });
    await render(ui());
    await act(async () => {});
    expect(screen.queryByText('Links')).toBeNull();
    expect(screen.queryByLabelText('Link hinzufügen')).toBeNull();
  });

  it('explains the empty section to writers', async () => {
    apiFetchMock.mockResolvedValue({ data: [] });
    mockCanWrite = true;
    await render(ui());
    expect(await screen.findByText(/Vereinscloud, Instagram oder die Vereinswebsite/)).toBeTruthy();
  });

  it('opens nothing for an unsafe link', async () => {
    apiFetchMock.mockResolvedValue({ data: [{ id: 'x', title: 'Böse', url: 'javascript:alert(1)', category: 'other', sortOrder: 0 }] });
    await render(ui());
    await fireEvent.press(await screen.findByText('Böse'));
    expect(openURL).not.toHaveBeenCalled();
  });

  it('tells the user when opening fails', async () => {
    apiFetchMock.mockResolvedValue({ data: LINKS });
    openURL.mockRejectedValue(new Error('no handler'));
    await render(ui());
    await fireEvent.press(await screen.findByText('Instagram'));
    await act(async () => {});
    expect(alertSpy).toHaveBeenCalledWith('Link nicht geöffnet', 'Dieser Link konnte nicht geöffnet werden.');
  });

  it('shows an error with retry when loading fails, then the list', async () => {
    apiFetchMock.mockRejectedValueOnce(new ApiError(500, 'INTERNAL', 'x'));
    await render(ui());
    expect(await screen.findByText('Die Links konnten nicht geladen werden.')).toBeTruthy();
    apiFetchMock.mockResolvedValueOnce({ data: LINKS });
    await fireEvent.press(screen.getByText('Erneut versuchen'));
    expect(await screen.findByText('Vereinscloud')).toBeTruthy();
  });

  it('sends the full id order when moving a link down', async () => {
    mockCanWrite = true;
    apiFetchMock.mockResolvedValueOnce({ data: LINKS });
    await render(ui());
    await screen.findByText('Vereinscloud');
    apiFetchMock.mockResolvedValue({ data: LINKS });
    await fireEvent.press(screen.getByLabelText('Nach unten: Vereinscloud'));
    await act(async () => {});
    expect(apiFetchMock).toHaveBeenCalledWith('/clubs/c1/links/order', { method: 'PUT', body: { ids: ['l2', 'l1', 'l3'] } });
  });

  it('creates a link with the typed address and shows the own text for an invalid one', async () => {
    mockCanWrite = true;
    apiFetchMock.mockResolvedValueOnce({ data: [] });
    await render(ui());
    await fireEvent.press(await screen.findByLabelText('Link hinzufügen'));
    await fireEvent.changeText(screen.getByLabelText('Titel'), 'Cloud');
    await fireEvent.changeText(screen.getByLabelText('Adresse'), 'verein.de/cloud');
    apiFetchMock.mockRejectedValueOnce(new ApiError(422, 'VALIDATION', 'x'));
    await fireEvent.press(screen.getByText('Speichern'));
    expect(await screen.findByText('Bitte eine https://-Adresse, mailto: oder tel: angeben.')).toBeTruthy();
    expect(apiFetchMock).toHaveBeenLastCalledWith('/clubs/c1/links', { method: 'POST', body: { title: 'Cloud', url: 'verein.de/cloud', category: 'other', visibility: 'mitglied' } });
  });

  it('shows the limit text on link_limit_reached', async () => {
    mockCanWrite = true;
    apiFetchMock.mockResolvedValueOnce({ data: [] });
    await render(ui());
    await fireEvent.press(await screen.findByLabelText('Link hinzufügen'));
    await fireEvent.changeText(screen.getByLabelText('Titel'), 'Cloud');
    await fireEvent.changeText(screen.getByLabelText('Adresse'), 'https://verein.de');
    apiFetchMock.mockRejectedValueOnce(new ApiError(409, 'CONFLICT', 'x', { code: 'link_limit_reached' }));
    await fireEvent.press(screen.getByText('Speichern'));
    expect(await screen.findByText(/höchstens 30 Links/)).toBeTruthy();
  });
});
