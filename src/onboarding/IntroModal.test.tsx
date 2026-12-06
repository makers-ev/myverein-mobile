import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { PaletteProvider } from '@/theme/PaletteProvider';
import { goToTab, navigate } from '@/navigation/navigationRef';
import { type ClubSetup, parseClubSetup, SETUP_KEYS, phaseOf, type SetupKey, type SetupState } from '@/lib/clubSetup';
import { hasSeenIntro, setIntroSeen } from '@/onboarding/introSeenStorage';
import { hasAcceptedTos } from '@/legal/tosAcceptanceStorage';
import { useIntroSetup } from '@/onboarding/useIntroSetup';
import IntroModal from './IntroModal';
import FirstRunGate from './FirstRunGate';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => null), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('@/navigation/navigationRef', () => ({ navigate: jest.fn(), goToTab: jest.fn() }));
jest.mock('@/onboarding/introSeenStorage', () => ({ hasSeenIntro: jest.fn(async () => true), setIntroSeen: jest.fn(async () => undefined) }));
jest.mock('@/legal/tosAcceptanceStorage', () => ({ hasAcceptedTos: jest.fn(async () => true), setTosAccepted: jest.fn(async () => undefined) }));
jest.mock('@/legal/AcceptTosModal', () => () => null);
jest.mock('@/onboarding/useIntroSetup', () => ({ useIntroSetup: jest.fn() }));
jest.mock('@/components/Navbar', () => ({ tabBarClearance: () => 0 }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('lucide-react-native', () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? (target as Record<string | symbol, unknown>)[key] : Icon) });
});
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => undefined), removeItem: jest.fn(async () => undefined), multiGet: jest.fn(async () => []) } }));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(async () => undefined), deleteItemAsync: jest.fn(async () => undefined) }));

const OPTIONAL: SetupKey[] = ['profile_fields', 'documents', 'public_page', 'first_announcement'];
function makeSetup(states: Partial<Record<SetupKey, SetupState>> = {}, over: { dismissed?: boolean; introPending?: boolean; noEdit?: SetupKey[] } = {}): ClubSetup {
  const steps = SETUP_KEYS.map((key) => ({ key, phase: phaseOf(key), required: !OPTIONAL.includes(key), state: states[key] ?? 'open', acknowledged: false, ackable: false, canEdit: !(over.noEdit ?? []).includes(key) }));
  const total = steps.filter((s) => s.required).length;
  return parseClubSetup({ steps, progress: { done: steps.filter((s) => s.required && s.state === 'custom').length, total }, dismissed: !!over.dismissed, introPending: !!over.introPending })!;
}

const wrap = (ui: React.ReactElement) => (
  <PaletteProvider>
    <LanguageProvider>{ui}</LanguageProvider>
  </PaletteProvider>
);

beforeEach(() => jest.clearAllMocks());

describe('IntroModal', () => {
  it('has three cards for people who do not manage the club', async () => {
    await render(wrap(<IntroModal visible onClose={jest.fn()} />));
    expect(await screen.findByText('Step 1 of 3')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 3 of 3')).toBeTruthy();
    expect(screen.getByRole('button', { name: "Let's go" })).toBeTruthy();
  });

  it('adds the card "Einrichtung" with progress, next steps and guide links for people who manage the club', async () => {
    const onClose = jest.fn();
    await render(wrap(<IntroModal visible onClose={onClose} setup={makeSetup({ logo: 'custom', exit_form: 'default' })} />));
    expect(await screen.findByText('Step 1 of 4')).toBeTruthy();
    for (let i = 0; i < 3; i += 1) await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 4 of 4')).toBeTruthy();
    expect(screen.getByText('1 of 13 required steps done')).toBeTruthy();
    expect(screen.getByText('Next steps')).toBeTruthy();
    // letterhead, departments and roles come first: all three exist only on the website
    expect(screen.getByText('Letterhead (address, register, footer)')).toBeTruthy();
    expect(screen.getAllByText('Do this on the website, on a computer')).toHaveLength(3);
    expect(screen.getAllByRole('link', { name: 'View guide' }).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole('link', { name: 'Guide: set up your club' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Open the checklist on Today' }));
    expect(onClose).toHaveBeenCalled();
    expect(goToTab).toHaveBeenCalledWith('Dashboard');
  });

  it('links an app screen and says "ask the chair" without the right', async () => {
    const onClose = jest.fn();
    const states: Partial<Record<SetupKey, SetupState>> = Object.fromEntries(SETUP_KEYS.filter((k) => !['members', 'calendar'].includes(k) && !OPTIONAL.includes(k)).map((k) => [k, 'custom']));
    await render(wrap(<IntroModal visible startAtSetup onClose={onClose} setup={makeSetup(states, { noEdit: ['calendar'] })} />));
    expect(await screen.findByText('Step 4 of 4')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Import or invite members' }));
    expect(onClose).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('Verein', { tab: 'mitglieder' });
    expect(screen.getByText('Please ask the chair')).toBeTruthy();
  });

  it('brings a hidden checklist back before opening Heute', async () => {
    const restore = jest.fn(async () => true);
    await render(wrap(<IntroModal visible startAtSetup onClose={jest.fn()} onRestoreChecklist={restore} setup={makeSetup({}, { dismissed: true })} />));
    await fireEvent.press(await screen.findByRole('button', { name: 'Show the checklist on Today again' }));
    await waitFor(() => expect(restore).toHaveBeenCalled());
    await waitFor(() => expect(goToTab).toHaveBeenCalledWith('Dashboard'));
  });

  it('reloads the progress whenever it opens', async () => {
    const reload = jest.fn();
    await render(wrap(<IntroModal visible onClose={jest.fn()} onReloadSetup={reload} setup={makeSetup()} />));
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe('FirstRunGate', () => {
  const hook = (setup: ClubSetup | null) => {
    const patch = jest.fn(async () => true);
    (useIntroSetup as jest.Mock).mockReturnValue({ clubId: 'c1', setup, reload: jest.fn(), patch });
    return patch;
  };

  it('opens once on "Einrichtung" in a newly founded club although the tour was seen, and reports it as seen on close', async () => {
    const patch = hook(makeSetup({}, { introPending: true }));
    await render(wrap(<FirstRunGate />));
    expect(await screen.findByText('Step 4 of 4')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: "Let's go" }));
    await waitFor(() => expect(patch).toHaveBeenCalledWith({ introSeen: true }));
    expect(setIntroSeen).toHaveBeenCalledWith(true);
    await waitFor(() => expect(screen.queryByText('Step 4 of 4')).toBeNull());
  });

  it('stays closed for an established club and does not ask people who manage nothing', async () => {
    hook(makeSetup());
    await render(wrap(<FirstRunGate />));
    await waitFor(() => expect(hasSeenIntro).toHaveBeenCalled());
    expect(screen.queryByText(/Step \d of/)).toBeNull();
    hook(null);
    await render(wrap(<FirstRunGate />));
    expect(screen.queryByText(/Step \d of/)).toBeNull();
  });

  it('shows the whole tour first when it was never seen, with the extra card', async () => {
    (hasSeenIntro as jest.Mock).mockResolvedValue(false);
    hook(makeSetup({}, { introPending: true }));
    await render(wrap(<FirstRunGate />));
    expect(await screen.findByText('Step 1 of 4')).toBeTruthy();
    expect(hasAcceptedTos).toHaveBeenCalled();
    (hasSeenIntro as jest.Mock).mockResolvedValue(true);
  });
});
