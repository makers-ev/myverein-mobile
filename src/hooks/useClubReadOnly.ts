import { useContext } from 'react';

import { ClubDeletionScheduledContext } from '@/clubs/clubReadOnlyContext';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { formatDeletionDate } from '@/lib/clubDeletion';

export interface ClubReadOnly {
  /** The active club is in its deletion grace period: the backend answers every write with 403 CLUB_DELETION_PENDING. */
  readOnly: boolean;
  /** ISO instant of the scheduled deletion, null when none / unknown. */
  scheduledFor: string | null;
  /** "Verein ist schreibgeschützt (Löschung am <Datum>)" while read-only, otherwise null. Use as accessibility hint / visible note. */
  hint: string | null;
}

/**
 * Central read-only state of the active club (Wave 18), derived from `deletionScheduledFor` of `GET /my-clubs`.
 * Write actions are disabled via the shared primitives (`Button write`, `FormSheet`, `IconButton write`); exempt actions
 * (cancel deletion, own data export/erasure, exit request, logout) simply do not opt in. Safe outside the provider (default null) (not read-only).
 */
export function useClubReadOnly(): ClubReadOnly {
  const scheduledFor = useContext(ClubDeletionScheduledContext);
  const { t, language } = useLanguage();
  if (!scheduledFor) return { readOnly: false, scheduledFor: null, hint: null };
  const date = formatDeletionDate(scheduledFor, language);
  return { readOnly: true, scheduledFor, hint: date ? t('club-deletion.readonly.hint', { date }) : t('club-deletion.readonly.hint.nodate') };
}
