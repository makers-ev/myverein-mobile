import { Linking } from 'react-native';

import { withScheme } from './withScheme';

/** Default docs portal; override with EXPO_PUBLIC_DOCS_URL (see README Configuration). */
export const DEFAULT_DOCS_URL = 'https://docs.myverein.de';

/** Pages of the docs portal (content/de) the app links to. */
export const DOCS_PATHS = {
  setup: 'verein-aufsetzen',
  calendar: 'handbuch/termine-und-anwesenheit',
  members: 'handbuch/mitglieder',
  places: 'handbuch/material-und-orte',
  faq: 'faq-und-fehlerbehebung',
  // Wave 17: one page per setup step and for the club flows (paths as in the docs portal, content/de).
  logo: 'handbuch/dokumente-und-pdf/branding-und-speicher',
  letterhead: 'anleitungen/kommunikation-und-dokumente/logo-farben-briefkopf',
  departments: 'anleitungen/mitglieder-und-verein/abteilung-anlegen-und-zuordnen',
  roles: 'anleitungen/mitglieder-und-verein/rollen-vergeben-und-entziehen',
  membersImport: 'anleitungen/mitglieder-und-verein/mitgliederliste-aus-excel-importieren',
  membersInvite: 'anleitungen/mitglieder-und-verein/mitglieder-einladen',
  categories: 'anleitungen/mitglieder-und-verein/kategorie-und-status-wechseln',
  profileFields: 'handbuch/mitglieder/zusatzangaben',
  exitForm: 'handbuch/mitglieder/austritt',
  privacyNotice: 'handbuch/datenschutz-und-recht/datenschutzhinweis-und-av-vertrag',
  consents: 'handbuch/datenschutz-und-recht/einwilligungen-einfuehren',
  retention: 'handbuch/dokumente-und-pdf/aufbewahrung',
  mailSender: 'handbuch/mitteilungen/erinnerungen-und-vorlagen',
  createEvent: 'anleitungen/termine-und-anwesenheit/termin-anlegen',
  archive: 'handbuch/dokumente-und-pdf/archiv',
  publicPage: 'handbuch/aussenwirkung/oeffentliche-vereinsseite',
  firstAnnouncement: 'verein-aufsetzen/schritt-8-erste-mitteilung',
  switchClub: 'anleitungen/mitglieder-und-verein/verein-wechseln',
  multipleClubs: 'handbuch/konto-und-app/mehrere-vereine',
  foundClub: 'handbuch/mitglieder/verein-gruenden',
  joinClub: 'handbuch/mitglieder/mitglied-werden',
  firstSteps: 'handbuch/konto-und-app/erste-schritte',
} as const;

/** Absolute URL of a docs page: `<base>/de/<path>`. Base without trailing slash, path without leading slash. */
export function docsUrl(path = ''): string {
  const raw = process.env.EXPO_PUBLIC_DOCS_URL?.trim();
  const base = withScheme(raw || DEFAULT_DOCS_URL).replace(/\/+$/, '');
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `${base}/de/${clean}` : `${base}/de`;
}

/** Opens a docs page in the external browser. Resolves true on success, false when no app could open it (never throws). */
export async function openDocs(path = ''): Promise<boolean> {
  try {
    await Linking.openURL(docsUrl(path));
    return true;
  } catch {
    return false;
  }
}
