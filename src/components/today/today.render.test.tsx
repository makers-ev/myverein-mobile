import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { PaletteProvider } from '@/theme/PaletteProvider';
import ListSection from '@/components/ui/ListSection';
import ListRow from '@/components/ui/ListRow';
import { navigate } from '@/navigation/navigationRef';
import { dismissSetupChecklist, getDismissedSetupClubs, restoreSetupChecklist } from '@/settings/setupChecklistStorage';
import { ApiError, apiFetch } from '@/lib/api';
import { SETUP_KEYS, phaseOf, type SetupKey, type SetupState } from '@/lib/clubSetup';
import SetupChecklist from './SetupChecklist';
import BoardSection, { requestsRow } from './BoardSection';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => null), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('@/navigation/navigationRef', () => ({ navigate: jest.fn(), goToTab: jest.fn() }));
jest.mock('@/settings/setupChecklistStorage', () => ({ getDismissedSetupClubs: jest.fn(async () => []), dismissSetupChecklist: jest.fn(async () => undefined), restoreSetupChecklist: jest.fn(async () => undefined) }));
jest.mock('@/lib/api', () => ({ ...jest.requireActual('@/lib/api'), apiFetch: jest.fn() }));
jest.mock('@react-navigation/native', () => {
  const React = jest.requireActual('react');
  return { useFocusEffect: (cb: () => void | (() => void)) => React.useEffect(cb, [cb]) };
});
jest.mock('lucide-react-native', () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? (target as Record<string | symbol, unknown>)[key] : Icon) });
});
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => undefined), removeItem: jest.fn(async () => undefined), multiGet: jest.fn(async () => []) } }));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(async () => undefined), deleteItemAsync: jest.fn(async () => undefined) }));

const wrap = (ui: React.ReactElement) => (
  <PaletteProvider>
    <LanguageProvider>{ui}</LanguageProvider>
  </PaletteProvider>
);

const REQUIRED_OPTIONAL: SetupKey[] = ['profile_fields', 'documents', 'public_page', 'first_announcement'];
const ACKABLE: SetupKey[] = ['roles', 'categories', 'exit_form', 'consents', 'retention', 'documents'];

/** The contract answer of `GET /clubs/:id/setup`: `states` overrides the default `open` of a step, `noEdit` removes `canEdit`. */
function setupAnswer(states: Partial<Record<SetupKey, SetupState>> = {}, opts: { noEdit?: SetupKey[]; dismissed?: boolean } = {}) {
  const steps = SETUP_KEYS.map((key) => ({
    key,
    phase: phaseOf(key),
    required: !REQUIRED_OPTIONAL.includes(key),
    state: states[key] ?? 'open',
    acknowledged: false,
    ackable: ACKABLE.includes(key),
    canEdit: !(opts.noEdit ?? []).includes(key),
  }));
  const required = steps.filter((x) => x.required);
  return { data: { steps, progress: { done: required.filter((x) => x.state === 'custom').length, total: required.length }, dismissed: !!opts.dismissed, introPending: false } };
}
const api = apiFetch as jest.Mock;
const answer = (body: unknown) => api.mockImplementation(async () => body);
const ALL_REQUIRED_CUSTOM = Object.fromEntries(SETUP_KEYS.filter((k) => !REQUIRED_OPTIONAL.includes(k)).map((k) => [k, 'custom'])) as Partial<Record<SetupKey, SetupState>>;

describe('SetupChecklist', () => {
  beforeEach(() => {
    api.mockReset();
    (getDismissedSetupClubs as jest.Mock).mockResolvedValue([]);
  });

  it('shows the required steps by phase below 4 done steps with the server progress', async () => {
    answer(setupAnswer({ logo: 'custom', departments: 'custom' }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    expect(await screen.findByText('Set up your club')).toBeTruthy();
    expect(screen.getByText('2 of 13 required steps done')).toBeTruthy();
    expect(screen.getByText('Basics')).toBeTruthy();
    expect(screen.getByText('Privacy')).toBeTruthy();
    expect(screen.getByText('Optional')).toBeTruthy();
    expect(screen.getByText('Publish the privacy notice')).toBeTruthy();
    expect(api).toHaveBeenCalledWith('/clubs/c1/setup');
  });

  it('hides for the whole club on the server', async () => {
    answer(setupAnswer({ logo: 'custom' }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    await fireEvent.press(screen.getByRole('button', { name: 'Hide' }));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { dismissed: true } }));
    expect(screen.queryByText('Set up your club')).toBeNull();
    expect(dismissSetupChecklist).not.toHaveBeenCalled();
  });

  it('shows nothing when the club hid it, or when every required step is adjusted', async () => {
    answer(setupAnswer({}, { dismissed: true }));
    const first = await render(wrap(<SetupChecklist clubId="c1" />));
    await waitFor(() => expect(api).toHaveBeenCalled());
    expect(screen.queryByText('Set up your club')).toBeNull();
    await first.unmount();
    answer(setupAnswer(ALL_REQUIRED_CUSTOM));
    await render(wrap(<SetupChecklist clubId="c2" />));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c2/setup'));
    expect(screen.queryByText('Set up your club')).toBeNull();
  });

  it('is a single progress row from 4 done steps on and expands on tap', async () => {
    answer(setupAnswer({ logo: 'custom', letterhead: 'custom', departments: 'custom', members: 'custom' }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    expect(await screen.findByText('Set up your club · 4 of 13')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /Set up your club · 4 of 13/ }));
    expect(await screen.findByRole('button', { name: 'Show less' })).toBeTruthy();
  });

  it('tells the state, the website-only steps and a missing right per step', async () => {
    answer(setupAnswer({ exit_form: 'default' }, { noEdit: ['privacy_notice'] }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    expect(screen.getByText('Default active – adjust here')).toBeTruthy();
    expect(screen.getAllByText('Please ask the chair')).toHaveLength(1);
    expect(screen.getAllByText('Do this on the website, on a computer').length).toBeGreaterThan(0);
  });

  it('acknowledges a step with "I have checked this" and offers it only with the right to edit', async () => {
    answer(setupAnswer({}, { noEdit: ['consents'] }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    expect(screen.queryByRole('button', { name: 'Check the consent texts: I have checked this' })).toBeNull();
    api.mockClear();
    await fireEvent.press(screen.getByRole('button', { name: 'Fill the board and other roles: I have checked this' }));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { acknowledge: ['roles'] } }));
  });

  it('opens an app target and links the guide of every step', async () => {
    answer(setupAnswer());
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    await fireEvent.press(screen.getByRole('button', { name: 'Create the first event' }));
    expect(navigate).toHaveBeenCalledWith('Kalender', { tab: 'termine' });
    expect(screen.getAllByRole('link', { name: 'View guide' }).length).toBeGreaterThanOrEqual(17);
  });

  it('hands a device-local "hidden" mark over to the server once', async () => {
    (getDismissedSetupClubs as jest.Mock).mockResolvedValue(['c1']);
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => (opts?.method === 'PATCH' ? setupAnswer({}, { dismissed: true }) : setupAnswer()));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { dismissed: true } }));
    await waitFor(() => expect(restoreSetupChecklist).toHaveBeenCalledWith('c1'));
    await waitFor(() => expect(screen.queryByText('Set up your club')).toBeNull());
  });

  it('falls back to the five legacy steps when the endpoint does not exist (404)', async () => {
    api.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'not found'));
    await render(wrap(<SetupChecklist clubId="c1" legacySetup={{ done: ['logo', 'departments'], open: ['calendar', 'location', 'members'] }} />));
    expect(await screen.findByText('Set up your club')).toBeTruthy();
    expect(screen.getByText('2 of 5 required steps done')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Hide' }));
    await waitFor(() => expect(dismissSetupChecklist).toHaveBeenCalledWith('c1'));
    expect(screen.queryByText('Set up your club')).toBeNull();
  });

  it('renders nothing in the fallback when the club was hidden on this device', async () => {
    api.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'not found'));
    (getDismissedSetupClubs as jest.Mock).mockResolvedValue(['c1']);
    await render(wrap(<SetupChecklist clubId="c1" legacySetup={{ done: [], open: ['logo'] }} />));
    await waitFor(() => expect(getDismissedSetupClubs).toHaveBeenCalled());
    expect(screen.queryByText('Set up your club')).toBeNull();
  });

  it('shows nothing when the person may not see the setup (403)', async () => {
    api.mockRejectedValue(new ApiError(403, 'FORBIDDEN', 'no'));
    await render(wrap(<SetupChecklist clubId="c1" legacySetup={{ done: [], open: ['logo'] }} />));
    await waitFor(() => expect(api).toHaveBeenCalled());
    expect(screen.queryByText('Set up your club')).toBeNull();
  });
});

describe('ListSection', () => {
  it('renders nothing at all without any row (permission-gated entries)', async () => {
    await render(wrap(<ListSection title="Leerer Titel">{null}</ListSection>));
    expect(screen.queryByText('Leerer Titel')).toBeNull();
  });
  it('renders its title and rows otherwise', async () => {
    await render(
      wrap(
        <ListSection title="Titel">
          <ListRow title="Zeile" />
        </ListSection>,
      ),
    );
    expect(await screen.findByText('Titel')).toBeTruthy();
    expect(screen.getByText('Zeile')).toBeTruthy();
  });
});

describe('BoardSection', () => {
  it('sums applications and exits into one row and sends exits to Verwaltung', async () => {
    expect(requestsRow({ openApplications: 3, openExits: 2 }, false)).toEqual({ count: 5, route: 'Verein' });
    expect(requestsRow({ openApplications: 3 }, false)).toEqual({ count: 3, route: 'ClubApplications' });
    expect(requestsRow({ openApplications: 3, openExits: 2 }, true)).toEqual({ count: 2, route: 'Verein' });
    await render(wrap(<BoardSection board={{ openApplications: 3, openExits: 2 }} />));
    await fireEvent.press(await screen.findByRole('button', { name: /Applications and exits/ }));
    expect(navigate).toHaveBeenCalledWith('Verein', { tab: 'verwaltung' });
  });
  it('goes straight to the review list for applications only', async () => {
    await render(wrap(<BoardSection board={{ openApplications: 1 }} />));
    await fireEvent.press(await screen.findByRole('button', { name: /Applications and exits/ }));
    expect(navigate).toHaveBeenCalledWith('ClubApplications');
  });
});
