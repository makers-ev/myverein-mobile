import { groupByPhase, setupExtraDocs, shouldCollapse, stepNoteKeys, isSetupComplete, nextSetupStep, parseClubSetup, SETUP_KEYS, setupDocsPath, setupFromLegacy, setupTarget } from './clubSetup';

const step = (key: string, over: Record<string, unknown> = {}) => ({ key, phase: 'grundlagen', required: true, state: 'open', acknowledged: false, ackable: false, canEdit: true, ...over });

describe('parseClubSetup', () => {
  it('reads the contract answer, enveloped or bare', () => {
    const body = { steps: [step('logo', { state: 'custom' }), step('roles', { ackable: true, canEdit: false })], progress: { done: 1, total: 2 }, dismissed: true, introPending: true };
    for (const raw of [{ data: body }, body]) {
      const s = parseClubSetup(raw);
      expect(s?.steps.map((x) => x.key)).toEqual(['logo', 'roles']);
      expect(s?.steps[1]).toMatchObject({ ackable: true, canEdit: false });
      expect(s).toMatchObject({ progress: { done: 1, total: 2 }, dismissed: true, introPending: true });
    }
  });

  it('drops unknown keys and states and denies editing unless the server said so', () => {
    const s = parseClubSetup({ steps: [step('future_step'), step('logo', { state: 'weird' }), { key: 'members', state: 'open' }] });
    expect(s?.steps).toHaveLength(1);
    expect(s?.steps[0]).toMatchObject({ key: 'members', canEdit: false, required: false });
    expect(s?.dismissed).toBe(false);
  });

  it('is null for anything that is not a setup answer', () => {
    expect(parseClubSetup(null)).toBeNull();
    expect(parseClubSetup('Not found')).toBeNull();
    expect(parseClubSetup({ data: {} })).toBeNull();
  });

  it('derives the progress when the server leaves it out', () => {
    const s = parseClubSetup({ steps: [step('logo', { state: 'custom' }), step('roles'), step('documents', { required: false })] });
    expect(s?.progress).toEqual({ done: 1, total: 2 });
  });
});

describe('setupFromLegacy', () => {
  it('maps the five old keys to required steps, editable, without acknowledgements', () => {
    const s = setupFromLegacy({ done: ['logo'], open: ['departments', 'calendar', 'location', 'members'] });
    expect(s.steps.map((x) => x.key)).toEqual(['logo', 'departments', 'members', 'calendar', 'location'].sort((a, b) => SETUP_KEYS.indexOf(a as never) - SETUP_KEYS.indexOf(b as never)));
    expect(s.progress).toEqual({ done: 1, total: 5 });
    expect(s.steps.every((x) => x.required && x.canEdit && !x.ackable)).toBe(true);
  });
});

describe('setupTarget and docs', () => {
  it('maps steps with an app screen and leaves website-only steps without', () => {
    expect(setupTarget('calendar')).toEqual({ route: 'Kalender', tab: 'termine' });
    expect(setupTarget('location')).toEqual({ route: 'Standorte', tab: 'orte' });
    expect(setupTarget('members')).toEqual({ route: 'Verein', tab: 'mitglieder' });
    expect(setupTarget('profile_fields')).toEqual({ route: 'ProfileModules' });
    expect(setupTarget('documents')).toEqual({ route: 'Archiv' });
    for (const key of ['logo', 'letterhead', 'departments', 'roles', 'exit_form', 'privacy_notice', 'mail_sender', 'public_page'] as const) expect(setupTarget(key)).toBeNull();
  });

  it('has a guide page for every step', () => {
    for (const key of SETUP_KEYS) expect(setupDocsPath(key)).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/);
  });
});

describe('progress helpers', () => {
  const s = parseClubSetup({ steps: [step('logo', { state: 'custom' }), step('departments', { phase: 'grundlagen' }), step('members', { phase: 'mitglieder', state: 'default' }), step('documents', { required: false })] })!;

  it('picks the next required step that is not adjusted', () => {
    expect(nextSetupStep(s.steps)?.key).toBe('departments');
    expect(nextSetupStep(s.steps.map((x) => ({ ...x, state: 'custom' as const })))).toBeNull();
  });

  it('groups by phase in contract order', () => {
    expect(groupByPhase(s.steps).map((g) => g.phase)).toEqual(['grundlagen', 'mitglieder']);
  });

  it('is complete when all required steps are adjusted', () => {
    expect(isSetupComplete(s)).toBe(false);
    expect(isSetupComplete({ ...s, progress: { done: 3, total: 3 } })).toBe(true);
  });
});

describe('stepNoteKeys', () => {
  const parse = (over: Record<string, unknown>) => parseClubSetup({ steps: [step('logo', over)] })!.steps[0]!;

  it('names the state and the missing right together', () => {
    expect(stepNoteKeys(parse({ key: 'calendar', state: 'default', canEdit: false }))).toEqual(['setup.state.default', 'setup.ask-chair']);
  });

  it('points a default of a website-only step to the website', () => {
    expect(stepNoteKeys(parse({ state: 'default' }))).toEqual(['setup.state.default-web']);
  });

  it('says website-only for an open step without an app screen and nothing for an open step with one', () => {
    expect(stepNoteKeys(parse({ state: 'open' }))).toEqual(['setup.web-only']);
    expect(stepNoteKeys(parse({ key: 'location', state: 'open' }))).toEqual([]);
  });
});

describe('collapse and extra guides', () => {
  it('folds at 80 percent of the required steps', () => {
    expect(shouldCollapse({ done: 4, total: 5 })).toBe(true);
    expect(shouldCollapse({ done: 4, total: 13 })).toBe(false);
    expect(shouldCollapse({ done: 11, total: 13 })).toBe(true);
    expect(shouldCollapse({ done: 0, total: 0 })).toBe(false);
  });

  it('adds the Excel import guide to the members step only', () => {
    expect(setupExtraDocs('members').map((d) => d.path)).toEqual(['anleitungen/mitglieder-und-verein/mitgliederliste-aus-excel-importieren']);
    expect(setupExtraDocs('logo')).toEqual([]);
  });
});
