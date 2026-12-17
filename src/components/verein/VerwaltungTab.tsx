import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { useLanguage } from '@/contexts/translation/LanguageContext';
import { useThemeColors } from '@/theme/colors';
import { navigate } from '@/navigation/navigationRef';
import { useOwnMembership } from '@/hooks/useOwnMembership';
import { useClubApplications } from '@/hooks/useClubApplications';
import Button from '@/components/ui/Button';
import HeroCard from '@/components/ui/HeroCard';
import ListRow from '@/components/ui/ListRow';
import ListSection from '@/components/ui/ListSection';
import { Handshake, Landmark, SlidersHorizontal, UserPlus, Users, Vote } from 'lucide-react-native';
import { canSeeSponsors } from '@/lib/outreach';
import { CardCheckEntry } from '@/components/documents/DocumentsEntry';
import MemberStatsCard from './MemberStatsCard';
import ExitRequestsQueue from './ExitRequestsQueue';
import DocsLink from '@/components/ui/DocsLink';
import { DOCS_PATHS } from '@/lib/docsUrl';

/** True when the role-dependent "Verwaltung" entry has anything to show (board roles only, deny by default). */
export function canSeeVerwaltung(can: (p: 'members:write' | 'members:read_sensitive' | 'club_stats:read' | 'forms:write' | 'sponsors:read' | 'sponsors:write') => boolean): boolean {
  return can('members:write') || can('club_stats:read') || can('forms:write') || canSeeSponsors(can);
}

/** Row to the join applications with the number of open ones. */
function ApplicationsEntry({ clubId }: { clubId: string }) {
  const { t } = useLanguage();
  const { applications, total, loading, error } = useClubApplications(clubId);
  const hint = error
    ? t('admin.applications.hint-error')
    : loading && applications.length === 0
      ? undefined
      : total === 0
        ? t('admin.applications.hint-zero')
        : t('admin.applications.hint', { count: total });
  if (!error && total > 0) {
    return (
      <View className="mb-6">
        <HeroCard eyebrow={t('admin.applications.hero.eyebrow')} title={t('verein.applications.open')} meta={hint}>
          <Button variant="inverse" label={t('admin.applications.hero.action')} onPress={() => navigate('ClubApplications')} />
        </HeroCard>
      </View>
    );
  }
  return (
    <ListSection title={t('admin.section.open')} inset={60}>
      <ListRow icon={UserPlus} title={t('verein.applications.open')} hint={hint} onPress={() => navigate('ClubApplications')} />
    </ListSection>
  );
}

/**
 * Role-dependent "Verwaltung" section of the Verein tab (Wave 7 M9, placed by Wave 14 N1 instead of a sixth tab):
 * join applications, exit-request queue, member list and KPIs, each
 * gated by `permissions` (`members:write` / `club_stats:read`). Create/edit/
 * import stay on the website.
 */
export default function VerwaltungTab({ clubId, onOpenMembers }: { clubId: string; onOpenMembers: () => void }) {
  const { t } = useLanguage();
  const themeColors = useThemeColors();
  const { membership, can, loading } = useOwnMembership(clubId);

  if (loading && !membership) {
    return (
      <View className="py-12 items-center">
        <ActivityIndicator color={themeColors.primaryText} />
      </View>
    );
  }
  if (!canSeeVerwaltung(can)) {
    return <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[15px] leading-[22px]">{t('verein.applications.forbidden')}</Text>;
  }

  return (
    <>
      {can('members:write') ? <ApplicationsEntry clubId={clubId} /> : null}
      {can('members:write') ? <ExitRequestsQueue clubId={clubId} ownMemberId={membership?.memberId ?? null} /> : null}
      <ListSection title={t('admin.section.tools')} inset={60}>
        {can('members:write') || can('members:read_sensitive') ? (
          <ListRow key="members" icon={Users} title={t('admin.members.open')} hint={t('admin.members.hint')} onPress={onOpenMembers} />
        ) : null}
        {can('forms:write') ? <ListRow key="pm" icon={SlidersHorizontal} title={t('forms.pm.title')} hint={t('forms.pm.entry.hint')} onPress={() => navigate('ProfileModules')} /> : null}
        {canSeeSponsors(can) ? <ListRow key="sponsors" icon={Handshake} title={t('sponsors.title')} hint={t('sponsors.entry.hint')} onPress={() => navigate('Sponsoren')} /> : null}
        <CardCheckEntry key="check" clubId={clubId} />
      </ListSection>
      {can('assembly:manage') ? (
        <ListSection title={t('admin.section.assembly')} inset={60}>
          <ListRow key="ballots" icon={Vote} title={t('assembly.dashboard.Abstimmungen')} onPress={() => navigate('Abstimmungen')} />
          <ListRow key="assembly" icon={Landmark} title={t('assembly.dashboard.Versammlung')} onPress={() => navigate('Versammlung')} />
        </ListSection>
      ) : null}
      {can('club_stats:read') ? <MemberStatsCard clubId={clubId} /> : null}
      <DocsLink path={DOCS_PATHS.members} />
    </>
  );
}
