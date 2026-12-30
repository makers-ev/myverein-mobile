import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ClubDeletionScheduledContext } from '@/clubs/clubReadOnlyContext';
import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import Button from './Button';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => 'de'), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('@/theme/colors', () => ({ useThemeColors: () => new Proxy({}, { get: () => '#000' }) }));

const wrap = (node: React.ReactNode, scheduled: string | null) => (
  <LanguageProvider>
    <ClubDeletionScheduledContext.Provider value={scheduled}>{node}</ClubDeletionScheduledContext.Provider>
  </LanguageProvider>
);
const DATE = '2027-01-30T10:00:00.000Z';

describe('Button while the club is read-only', () => {
  it('disables write actions and names the reason', async () => {
    const onPress = jest.fn();
    await render(wrap(<Button write label="Speichern" onPress={onPress} />, DATE));
    const btn = await screen.findByRole('button', { name: 'Speichern' });
    expect(btn.props.accessibilityState.disabled).toBe(true);
    expect(btn.props.accessibilityHint).toMatch(/^Verein ist schreibgeschützt \(Löschung am .*2027\)$/);
    await fireEvent.press(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('keeps exempt actions (no write prop) enabled', async () => {
    const onPress = jest.fn();
    await render(wrap(<Button label="Löschung abbrechen" onPress={onPress} />, DATE));
    const btn = await screen.findByRole('button', { name: 'Löschung abbrechen' });
    await fireEvent.press(btn);
    expect(onPress).toHaveBeenCalled();
  });

  it('stays enabled for a club without scheduled deletion', async () => {
    await render(wrap(<Button write label="Speichern" onPress={() => undefined} />, null));
    expect((await screen.findByRole('button', { name: 'Speichern' })).props.accessibilityState.disabled).toBe(false);
  });
});
