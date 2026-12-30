import React from 'react';
import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { ClubDeletionScheduledContext } from '@/clubs/clubReadOnlyContext';
import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { useClubReadOnly } from './useClubReadOnly';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => 'de'), setStoredLanguage: jest.fn(async () => undefined) }));

function Probe() {
  const { readOnly, hint } = useClubReadOnly();
  return <Text>{`${readOnly}|${hint ?? ''}`}</Text>;
}
const ui = (scheduled: string | null | undefined) => (
  <LanguageProvider>
    {scheduled === undefined ? <Probe /> : <ClubDeletionScheduledContext.Provider value={scheduled}><Probe /></ClubDeletionScheduledContext.Provider>}
  </LanguageProvider>
);

describe('useClubReadOnly', () => {
  it('is read-only with the dated hint while the deletion is scheduled', async () => {
    await render(ui('2027-01-30T10:00:00.000Z'));
    expect(await screen.findByText(/^true\|Verein ist schreibgeschützt \(Löschung am .*2027\)$/)).toBeTruthy();
  });

  it('is not read-only without a scheduled deletion, or outside the provider', async () => {
    for (const scheduled of [null, undefined]) {
      const { unmount } = await render(ui(scheduled));
      expect(await screen.findByText('false|')).toBeTruthy();
      await unmount();
    }
  });
});
