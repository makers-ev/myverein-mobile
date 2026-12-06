import type { TodaySetup } from '@/lib/today';
import { DOCS_PATHS } from '@/lib/docsUrl';

/**
 * Club setup progress (Wave 17): `GET /clubs/:clubId/setup`, `PATCH /clubs/:clubId/setup`. The server answers with states
 * and booleans only, never with contents (addresses, sender, privacy texts). The 17 step keys below are the contract; keys this
 * app does not know are dropped (an older app never shows a step it has no title for).
 */
export const SETUP_PHASES = ['grundlagen', 'mitglieder', 'datenschutz', 'kommunikation', 'betrieb', 'aussenwirkung'] as const;
export type SetupPhase = (typeof SETUP_PHASES)[number];

export const SETUP_KEYS = [
  'logo',
  'letterhead',
  'departments',
  'roles',
  'members',
  'categories',
  'profile_fields',
  'exit_form',
  'privacy_notice',
  'consents',
  'retention',
  'mail_sender',
  'calendar',
  'location',
  'documents',
  'public_page',
  'first_announcement',
] as const;
export type SetupKey = (typeof SETUP_KEYS)[number];

/** `open`: nothing there, has to be done; `default`: a default applies, adjusting is optional; `custom`: adjusted / done. */
export type SetupState = 'open' | 'default' | 'custom';

export interface SetupStep {
  key: SetupKey;
  phase: SetupPhase;
  required: boolean;
  state: SetupState;
  acknowledged: boolean;
  ackable: boolean;
  /** The caller holds the permission for the step's target; false -> "Bitte Vorsitz fragen". */
  canEdit: boolean;
}

export interface ClubSetup {
  steps: SetupStep[];
  progress: { done: number; total: number };
  /** Checklist hidden for the whole club (server side). */
  dismissed: boolean;
  /** Newly founded club whose intro with the setup card was not shown yet. */
  introPending: boolean;
}

export interface SetupPatch {
  dismissed?: boolean;
  acknowledge?: SetupKey[];
  unacknowledge?: SetupKey[];
  introSeen?: boolean;
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object';
const isKey = (x: unknown): x is SetupKey => typeof x === 'string' && (SETUP_KEYS as readonly string[]).includes(x);
const isPhase = (x: unknown): x is SetupPhase => typeof x === 'string' && (SETUP_PHASES as readonly string[]).includes(x);
const isState = (x: unknown): x is SetupState => x === 'open' || x === 'default' || x === 'custom';

const PHASE_OF: Record<SetupKey, SetupPhase> = {
  logo: 'grundlagen',
  letterhead: 'grundlagen',
  departments: 'grundlagen',
  roles: 'grundlagen',
  members: 'mitglieder',
  categories: 'mitglieder',
  profile_fields: 'mitglieder',
  exit_form: 'mitglieder',
  privacy_notice: 'datenschutz',
  consents: 'datenschutz',
  retention: 'datenschutz',
  mail_sender: 'kommunikation',
  calendar: 'betrieb',
  location: 'betrieb',
  documents: 'betrieb',
  public_page: 'aussenwirkung',
  first_announcement: 'betrieb',
};
export const phaseOf = (key: SetupKey): SetupPhase => PHASE_OF[key];

/** Tolerant reader of the `GET/PATCH /clubs/:clubId/setup` answer (`{ data }` envelope or bare). `null` when it is not a setup answer. */
export function parseClubSetup(raw: unknown): ClubSetup | null {
  const body = isObj(raw) && isObj(raw.data) && !('steps' in raw) ? raw.data : raw;
  if (!isObj(body) || !Array.isArray(body.steps)) return null;
  const steps: SetupStep[] = [];
  for (const s of body.steps) {
    if (!isObj(s) || !isKey(s.key) || !isState(s.state)) continue;
    steps.push({
      key: s.key,
      phase: isPhase(s.phase) ? s.phase : phaseOf(s.key),
      required: s.required === true,
      state: s.state,
      acknowledged: s.acknowledged === true,
      ackable: s.ackable === true,
      // Deny by default: only an explicit true lets the person edit.
      canEdit: s.canEdit === true,
    });
  }
  const requiredSteps = steps.filter((s) => s.required);
  const p = isObj(body.progress) ? body.progress : {};
  const count = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback);
  return {
    steps,
    progress: { done: count(p.done, requiredSteps.filter((s) => s.state === 'custom').length), total: count(p.total, requiredSteps.length) },
    dismissed: body.dismissed === true,
    introPending: body.introPending === true,
  };
}

/**
 * Installed apps and older backends only know `today.setup` (five keys). Used as the fallback when `GET /clubs/:id/setup`
 * answers 404: same shape, every step required, no acknowledgements, editing allowed (the legacy data was only sent to people with
 * `club_info:write`).
 */
export function setupFromLegacy(legacy: TodaySetup): ClubSetup {
  const known = SETUP_KEYS.filter((k) => legacy.done.includes(k) || legacy.open.includes(k));
  const steps: SetupStep[] = known.map((key) => ({
    key,
    phase: phaseOf(key),
    required: true,
    state: legacy.done.includes(key) ? 'custom' : 'open',
    acknowledged: false,
    ackable: false,
    canEdit: true,
  }));
  return { steps, progress: { done: steps.filter((s) => s.state === 'custom').length, total: steps.length }, dismissed: false, introPending: false };
}

export type SetupRoute = 'Verein' | 'Kalender' | 'Standorte' | 'ProfileModules' | 'Archiv' | 'Mitteilungen';

/**
 * Where a step is done in the app; `null` for configuration that exists only on the website (the UI then says "Am Computer auf der
 * Website erledigen" and links the guide). Wave 17 plan section 4, "App-Verhalten".
 */
export function setupTarget(key: SetupKey): { route: SetupRoute; tab?: string } | null {
  switch (key) {
    case 'members':
      return { route: 'Verein', tab: 'mitglieder' };
    case 'profile_fields':
      return { route: 'ProfileModules' };
    case 'calendar':
      return { route: 'Kalender', tab: 'termine' };
    case 'location':
      return { route: 'Standorte', tab: 'orte' };
    case 'documents':
      return { route: 'Archiv' };
    case 'first_announcement':
      return { route: 'Mitteilungen' };
    default:
      return null;
  }
}

const DOCS_OF: Record<SetupKey, string> = {
  logo: DOCS_PATHS.logo,
  letterhead: DOCS_PATHS.letterhead,
  departments: DOCS_PATHS.departments,
  roles: DOCS_PATHS.roles,
  members: DOCS_PATHS.membersInvite,
  categories: DOCS_PATHS.categories,
  profile_fields: DOCS_PATHS.profileFields,
  exit_form: DOCS_PATHS.exitForm,
  privacy_notice: DOCS_PATHS.privacyNotice,
  consents: DOCS_PATHS.consents,
  retention: DOCS_PATHS.retention,
  mail_sender: DOCS_PATHS.mailSender,
  calendar: DOCS_PATHS.createEvent,
  location: DOCS_PATHS.places,
  documents: DOCS_PATHS.archive,
  public_page: DOCS_PATHS.publicPage,
  first_announcement: DOCS_PATHS.firstAnnouncement,
};

/** Guide page of a step (path below /de/ in the docs portal). */
export const setupDocsPath = (key: SetupKey): string => DOCS_OF[key];

/**
 * The checklist on Heute folds into one progress row once this share of the required steps is adjusted. The Vereinsheim design
 * (D6) fixed "4 of 5"; with 13 required steps that is the same 80 %, so the rule is relative.
 */
export const SETUP_COLLAPSE_RATIO = 0.8;

export function shouldCollapse(progress: { done: number; total: number }): boolean {
  return progress.total > 0 && progress.done / progress.total >= SETUP_COLLAPSE_RATIO;
}

/** How many open required steps the checklist lists before "Alle Schritte anzeigen". */
export const SETUP_VISIBLE_STEPS = 5;

/**
 * Translation keys of the note lines under a step, in order: the state ("Standard aktiv" with the matching place to adjust it),
 * the hint that the step exists only on the website, and "Bitte Vorsitz fragen" without the right. State and missing right are
 * both shown. Shared by the checklist and the intro card.
 */
export function stepNoteKeys(step: SetupStep): string[] {
  const keys: string[] = [];
  const hasApp = setupTarget(step.key) !== null;
  if (step.state === 'default') keys.push(hasApp ? 'setup.state.default' : 'setup.state.default-web');
  else if (!hasApp) keys.push('setup.web-only');
  if (!step.canEdit) keys.push('setup.ask-chair');
  return keys;
}

/** Extra guide links of a step besides its main page (members: the Excel import). */
export function setupExtraDocs(key: SetupKey): { path: string; labelKey: string }[] {
  return key === 'members' ? [{ path: DOCS_PATHS.membersImport, labelKey: 'setup.docs.import' }] : [];
}

/** The step to do next: first required step that is not custom yet, else the first other one that is not. */
export function nextSetupStep(steps: SetupStep[]): SetupStep | null {
  return steps.find((s) => s.required && s.state !== 'custom') ?? steps.find((s) => s.state !== 'custom') ?? null;
}

/** All required steps are adjusted: nothing left that must be done (optional steps stay reachable in the intro). */
export function isSetupComplete(setup: ClubSetup): boolean {
  return setup.progress.total > 0 ? setup.progress.done >= setup.progress.total : setup.steps.every((s) => s.state === 'custom');
}

/** Steps grouped by phase in contract order; empty phases are left out. */
export function groupByPhase(steps: SetupStep[]): { phase: SetupPhase; steps: SetupStep[] }[] {
  return SETUP_PHASES.map((phase) => ({ phase, steps: steps.filter((s) => s.phase === phase) })).filter((g) => g.steps.length > 0);
}
