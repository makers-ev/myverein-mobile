import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import ClubDeletionBanner from './ClubDeletionBanner';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => 'de'), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('lucide-react-native', () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? (target as Record<string | symbol, unknown>)[key] : Icon) });
});
jest.mock('@/theme/colors', () => ({ useThemeColors: () => new Proxy({}, { get: () => '#000' }) }));
jest.mock('@/navigation/navigationRef', () => ({ navigate: jest.fn() }));
let mockClub: { deletionScheduledFor?: string | null } | null = null;
jest.mock('@/clubs/ActiveClubProvider', () => ({ useActiveClub: () => ({ activeClub: mockClub }) }));

const ui = () => (
  <LanguageProvider>
    <ClubDeletionBanner />
  </LanguageProvider>
);

describe('ClubDeletionBanner', () => {
  it('names the date and the read-only state', async () => {
    mockClub = { deletionScheduledFor: '2027-01-30T10:00:00.000Z' };
    await render(ui());
    expect(await screen.findByText(/^Dieser Verein wird am .*2027 gelöscht$/)).toBeTruthy();
    expect(screen.getByText(/schreibgeschützt/)).toBeTruthy();
  });

  it('shows nothing without a scheduled deletion or club', async () => {
    for (const club of [{ deletionScheduledFor: null }, {}, null]) {
      mockClub = club;
      const { unmount } = await render(ui());
      expect(screen.queryByText(/gelöscht/)).toBeNull();
      await unmount();
    }
  });
});
