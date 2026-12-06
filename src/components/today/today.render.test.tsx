import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { PaletteProvider } from '@/theme/PaletteProvider';
import ListSection from '@/components/ui/ListSection';
import ListRow from '@/components/ui/ListRow';
import { navigate } from '@/navigation/navigationRef';
import { dismissSetupChecklist, getDismissedSetupClubs, restoreSetupChecklist } from '@/settings/setupChecklistStorage';
import { ApiError, apiFetch } from '@/lib/api';
import { patchClubSetup, reloadClubSetup, resetClubSetupStore, useClubSetup } from '@/hooks/useClubSetup';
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
function Probe() {
  const { dismissed } = useClubSetup('c1');
  return <Text>{dismissed ? 'probe:hidden' : 'probe:visible'}</Text>;
}
const answer = (body: unknown) => api.mockImplementation(async () => body);
const ALL_REQUIRED_CUSTOM = Object.fromEntries(SETUP_KEYS.filter((k) => !REQUIRED_OPTIONAL.includes(k)).map((k) => [k, 'custom'])) as Partial<Record<SetupKey, SetupState>>;

describe('SetupChecklist', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetClubSetupStore();
    api.mockReset();
    (getDismissedSetupClubs as jest.Mock).mockResolvedValue([]);
  });

  it('shows the required steps by phase below 4 done steps with the server progress', async () => {
    answer(setupAnswer({ logo: 'custom', departments: 'custom' }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    expect(await screen.findByText('Set up your club')).toBeTruthy();
    expect(screen.getByText('2 of 13 required steps done')).toBeTruthy();
    expect(screen.getByText('Basics')).toBeTruthy();
    // Only the next five open required steps; the rest is behind "Show all steps".
    expect(screen.getByText('Fill the board and other roles')).toBeTruthy();
    expect(screen.queryByText('Publish the privacy notice, enter the controller and contact')).toBeNull();
    expect(screen.queryByText('Optional')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Show all steps' }));
    expect(screen.getByText('Privacy')).toBeTruthy();
    expect(screen.getByText('Optional')).toBeTruthy();
    expect(screen.getByText('Publish the privacy notice, enter the controller and contact')).toBeTruthy();
    expect(api).toHaveBeenCalledWith('/clubs/c1/setup');
    await fireEvent.press(screen.getByRole('button', { name: 'Show fewer steps' }));
    expect(screen.queryByText('Optional')).toBeNull();
  });

  it('hides for the whole club on the server', async () => {
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => setupAnswer({ logo: 'custom' }, { dismissed: opts?.method === 'PATCH' }));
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

  it('is a single progress row from 80 % done steps on and expands on tap', async () => {
    // 11 of 13 required steps (>= 80 %): one progress row.
    const states = { ...ALL_REQUIRED_CUSTOM, privacy_notice: 'open', retention: 'open' } as Partial<Record<SetupKey, SetupState>>;
    answer(setupAnswer(states));
    await render(wrap(<SetupChecklist clubId="c1" />));
    expect(await screen.findByText('Set up your club · 11 of 13')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /Set up your club · 11 of 13/ }));
    expect(await screen.findByRole('button', { name: 'Show less' })).toBeTruthy();
  });

  it('tells the state, the website-only steps and a missing right per step', async () => {
    answer(setupAnswer({ exit_form: 'default', mail_sender: 'default', location: 'default' }, { noEdit: ['mail_sender'] }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    await fireEvent.press(screen.getByRole('button', { name: 'Show all steps' }));
    // state and missing right are both shown
    expect(screen.getAllByText('Please ask the chair')).toHaveLength(1);
    expect(screen.getByText('Default active – adjust here')).toBeTruthy();
    // exit_form exists only on the website: the default state names the place to adjust it
    expect(screen.getAllByText('Default active – adjust on the website, on a computer')).toHaveLength(2);
    expect(screen.getByText('Default active – adjust here')).toBeTruthy();
    expect(screen.getAllByText('Do this on the website, on a computer').length).toBeGreaterThan(0);
  });

  it('acknowledges a step with "I have checked this" and offers it only with the right to edit', async () => {
    answer(setupAnswer({}, { noEdit: ['consents'] }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    await fireEvent.press(screen.getByRole('button', { name: 'Show all steps' }));
    expect(screen.queryByRole('button', { name: 'Check the consent texts: I have checked this' })).toBeNull();
    api.mockClear();
    await fireEvent.press(screen.getByRole('button', { name: 'Fill the board and other roles: I have checked this' }));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { acknowledge: ['roles'] } }));
  });

  it('opens an app target and links the guide of every step', async () => {
    answer(setupAnswer());
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    await fireEvent.press(screen.getByRole('button', { name: 'Show all steps' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Create the first event' }));
    expect(navigate).toHaveBeenCalledWith('Kalender', { tab: 'termine' });
    // one guide link per step (named after the step) plus the Excel import of the members step
    expect(screen.getAllByRole('link', { name: /^View guide: / }).length).toBe(17);
    expect(screen.getByRole('link', { name: 'Guide: import from Excel: Import or invite members' })).toBeTruthy();
  });

  it('hands a device-local "hidden" mark over to the server once', async () => {
    (getDismissedSetupClubs as jest.Mock).mockResolvedValue(['c1']);
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => (opts?.method === 'PATCH' ? setupAnswer({}, { dismissed: true }) : setupAnswer()));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { dismissed: true } }));
    await waitFor(() => expect(restoreSetupChecklist).toHaveBeenCalledWith('c1'));
    await waitFor(() => expect(screen.queryByText('Set up your club')).toBeNull());
  });

  it('keeps a local hidden mark when handing it over fails, tries only once and shows nothing meanwhile', async () => {
    (getDismissedSetupClubs as jest.Mock).mockResolvedValue(['c1']);
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => {
      if (opts?.method === 'PATCH') throw new ApiError(500, 'INTERNAL', 'x');
      return setupAnswer();
    });
    await render(wrap(<SetupChecklist clubId="c1" />));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { dismissed: true } }));
    expect(screen.queryByText('Set up your club')).toBeNull();
    await reloadClubSetup('c1');
    expect(screen.queryByText('Set up your club')).toBeNull();
    expect(api.mock.calls.filter(([, o]) => o?.method === 'PATCH')).toHaveLength(1);
    expect(restoreSetupChecklist).not.toHaveBeenCalled();
  });

  it('names a missing data processing agreement when hiding is refused and reads the state again', async () => {
    answer(setupAnswer({ logo: 'custom' }));
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    api.mockClear();
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => {
      if (opts?.method === 'PATCH') throw new ApiError(403, 'DPA_REQUIRED', 'x');
      return setupAnswer({ logo: 'custom' });
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Hide' }));
    expect(await screen.findByText(/has not yet confirmed the data processing agreement/)).toBeTruthy();
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup'));
    expect(screen.getByText('Set up your club')).toBeTruthy();
  });

  it('reports a refused acknowledgement (422) and re-reads', async () => {
    answer(setupAnswer());
    await render(wrap(<SetupChecklist clubId="c1" />));
    await screen.findByText('Set up your club');
    await fireEvent.press(screen.getByRole('button', { name: 'Show all steps' }));
    api.mockClear();
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => {
      if (opts?.method === 'PATCH') throw new ApiError(422, 'not_ackable', 'x');
      return setupAnswer();
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Fill the board and other roles: I have checked this' }));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/clubs/c1/setup'));
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('shows another club only its own progress and ignores a late answer of the club left', async () => {
    let resolveA: (v: unknown) => void = () => undefined;
    api.mockImplementation((path: string) => (path === '/clubs/a/setup' ? new Promise((r) => (resolveA = r)) : Promise.resolve(setupAnswer({ logo: 'custom', departments: 'custom' }))));
    const view = await render(wrap(<SetupChecklist clubId="a" />));
    await view.rerender(wrap(<SetupChecklist clubId="b" />));
    expect(await screen.findByText('2 of 13 required steps done')).toBeTruthy();
    await act(async () => resolveA(setupAnswer(ALL_REQUIRED_CUSTOM)));
    expect(screen.getByText('2 of 13 required steps done')).toBeTruthy();
  });

  it('shares one state: hiding in one place hides it in every other', async () => {
    api.mockImplementation(async (_path: string, opts?: { method?: string }) => setupAnswer({ logo: 'custom' }, { dismissed: opts?.method === 'PATCH' }));
    await render(wrap(<><SetupChecklist clubId="c1" /><Probe /></>));
    await screen.findByText('Set up your club');
    expect(await screen.findByText('probe:visible')).toBeTruthy();
    await act(async () => {
      await patchClubSetup('c1', { dismissed: true });
    });
    await waitFor(() => expect(screen.queryByText('Set up your club')).toBeNull());
    expect(screen.getByText('probe:hidden')).toBeTruthy();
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
