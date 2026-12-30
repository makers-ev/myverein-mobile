import React from 'react';
import { View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import Banner from '@/components/ui/Banner';
import { useActiveClub } from '@/clubs/ActiveClubProvider';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { formatDeletionDate } from '@/lib/clubDeletion';
import { navigate } from '@/navigation/navigationRef';

/**
 * Notice for every role while the active club is scheduled for deletion (Wave 18; `GET /my-clubs` `deletionScheduledFor`):
 * the date and the fact that the club is read-only until then. Taps open the status view. Renders nothing otherwise.
 */
export default function ClubDeletionBanner() {
  const { t, language } = useLanguage();
  const { activeClub } = useActiveClub();
  const scheduled = activeClub?.deletionScheduledFor;
  if (!scheduled) return null;
  const date = formatDeletionDate(scheduled, language);
  return (
    <View className="px-4 mb-4">
      <Banner
        tone="warning"
        icon={Trash2}
        alert
        title={date ? t('club-deletion.banner.title', { date }) : t('club-deletion.banner.title.nodate')}
        body={t('club-deletion.banner.body')}
        action={{ label: t('club-deletion.banner.hint'), onPress: () => navigate('ClubDeletion') }}
      />
    </View>
  );
}
