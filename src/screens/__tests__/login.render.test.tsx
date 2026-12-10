import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { LanguageProvider } from '@/contexts/translation/LanguageContext';
import { PaletteProvider } from '@/theme/PaletteProvider';
import LoginScreen from '../LoginScreen';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test', websiteUrl: 'http://web' }));
jest.mock('@/contexts/translation/languagePreferenceStorage', () => ({ getStoredLanguage: jest.fn(async () => 'de'), setStoredLanguage: jest.fn(async () => undefined) }));
jest.mock('@react-navigation/native', () => ({ ...jest.requireActual('@react-navigation/native'), useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => false }) }));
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

describe('LoginScreen', () => {
  it('shows an error instead of failing silently when the login call throws', async () => {
    const onLogin = jest.fn(async () => {
      throw new TypeError('Network request failed');
    });
    await render(
      <PaletteProvider>
        <LanguageProvider>
          <LoginScreen onLogin={onLogin} />
        </LanguageProvider>
      </PaletteProvider>,
    );
    await fireEvent.changeText(screen.getByLabelText('E-Mail'), 'a@b.de');
    await fireEvent.changeText(screen.getByLabelText('Passwort'), 'secret123');
    await fireEvent.press(screen.getByText('Anmelden'));
    await waitFor(() => expect(onLogin).toHaveBeenCalled());
    expect(await screen.findByText('Ein unerwarteter Fehler ist aufgetreten. Bitte versuche es später erneut.')).toBeTruthy();
  });

  it('keeps the button tappable and explains missing input instead of doing nothing', async () => {
    const onLogin = jest.fn(async () => ({ success: true }));
    await render(
      <PaletteProvider>
        <LanguageProvider>
          <LoginScreen onLogin={onLogin} />
        </LanguageProvider>
      </PaletteProvider>,
    );
    await fireEvent.press(screen.getByText('Anmelden'));
    expect(await screen.findByText('Bitte gib deine E-Mail-Adresse und dein Passwort ein.')).toBeTruthy();
    expect(onLogin).not.toHaveBeenCalled();
  });
});
