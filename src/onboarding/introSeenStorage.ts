import { asyncStore } from '@/lib/appStorage';
import { readWithMigration, removeItem, writeItem } from '@/lib/storageMigration';

// Same tool/convention as legal/tosAcceptanceStorage.ts -- a plain "have they seen this" UI flag, not a secret.
const INTRO_SEEN_KEY = 'intro-seen';

export async function hasSeenIntro(): Promise<boolean> {
  return (await readWithMigration(asyncStore, INTRO_SEEN_KEY)) === '1';
}

export async function setIntroSeen(seen: boolean): Promise<void> {
  if (seen) await writeItem(asyncStore, INTRO_SEEN_KEY, '1');
  else await removeItem(asyncStore, INTRO_SEEN_KEY);
}

// Wave 17 M4: the "Einrichtung" intro of a newly founded club, per club (`setup-intro-seen.<clubId>`). Written when the person closes it,
// so it never opens twice even if the server flag (`PATCH {introSeen}`) could not be set; the PATCH is then repeated quietly.
const setupIntroKey = (clubId: string) => `setup-intro-seen.${clubId}`;

export async function hasSeenSetupIntro(clubId: string): Promise<boolean> {
  return (await readWithMigration(asyncStore, setupIntroKey(clubId))) === '1';
}

export async function setSetupIntroSeen(clubId: string): Promise<void> {
  await writeItem(asyncStore, setupIntroKey(clubId), '1');
}
