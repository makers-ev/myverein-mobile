import SetupTranslation from './SetupTranslation';
import { SETUP_KEYS, SETUP_PHASES } from '@/lib/clubSetup';

describe('SetupTranslation', () => {
  it('has the same keys in German and English', () => {
    expect(Object.keys(SetupTranslation.de).sort()).toEqual(Object.keys(SetupTranslation.en).sort());
  });

  it('names every step and phase of the contract in both languages', () => {
    for (const lang of ['de', 'en'] as const) {
      for (const key of SETUP_KEYS) expect(SetupTranslation[lang][`setup.step.${key}`]).toBeTruthy();
      for (const phase of SETUP_PHASES) expect(SetupTranslation[lang][`setup.phase.${phase}`]).toBeTruthy();
    }
  });
});
