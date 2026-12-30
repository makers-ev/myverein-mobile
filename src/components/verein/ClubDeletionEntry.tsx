import React from 'react';
import { Trash2 } from 'lucide-react-native';

import ListRow from '@/components/ui/ListRow';
import { useActiveClub } from '@/clubs/ActiveClubProvider';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { formatDeletionDate, isClubOwner } from '@/lib/clubDeletion';
import { navigate } from '@/navigation/navigationRef';

/**
 * Entry to the deletion status view. Shown to the owner always (status and cancel) and to every other member only while
 * a deletion is scheduled; nobody else has a use for it (deny by default).
 */
export default function ClubDeletionEntry() {
  const { t, language } = useLanguage();
  const { activeClub } = useActiveClub();
  const scheduled = activeClub?.deletionScheduledFor ?? null;
  const owner = isClubOwner(activeClub?.orgRole);
  if (!activeClub || (!owner && !scheduled)) return null;
  const date = formatDeletionDate(scheduled, language);
  const hint = date ? t('club-deletion.entry.hint.pending', { date }) : t('club-deletion.entry.hint.owner');
  return <ListRow icon={Trash2} title={t('club-deletion.entry')} hint={hint} onPress={() => navigate('ClubDeletion')} />;
}
