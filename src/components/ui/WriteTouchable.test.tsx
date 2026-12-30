import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ClubDeletionScheduledContext } from '@/clubs/clubReadOnlyContext';
import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { WriteTouchable } from './WriteTouchable';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => 'de'), setStoredLanguage: jest.fn(async () => undefined) }));

const wrap = (scheduled: string | null, onPress: () => void) => (
  <LanguageProvider>
    <ClubDeletionScheduledContext.Provider value={scheduled}>
      <WriteTouchable accessibilityRole="button" accessibilityLabel="Absagen" onPress={onPress}>
        <Text>Absagen</Text>
      </WriteTouchable>
    </ClubDeletionScheduledContext.Provider>
  </LanguageProvider>
);

describe('WriteTouchable', () => {
  it('is disabled with the read-only hint while the club is scheduled for deletion', async () => {
    const onPress = jest.fn();
    await render(wrap('2027-01-30T10:00:00.000Z', onPress));
    const btn = await screen.findByRole('button', { name: 'Absagen' });
    expect(btn.props.accessibilityState.disabled).toBe(true);
    expect(btn.props.accessibilityHint).toMatch(/^Verein ist schreibgeschützt \(Löschung am .*2027\)$/);
    await fireEvent.press(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('works normally otherwise', async () => {
    const onPress = jest.fn();
    await render(wrap(null, onPress));
    await fireEvent.press(await screen.findByRole('button', { name: 'Absagen' }));
    expect(onPress).toHaveBeenCalled();
  });
});
