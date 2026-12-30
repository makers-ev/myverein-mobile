import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2 } from 'lucide-react-native';

import { useActiveClub } from '@/clubs/ActiveClubProvider';
import Banner from '@/components/ui/Banner';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import Skeleton from '@/components/ui/Skeleton';
import Surface from '@/components/ui/Surface';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { useClubDeletion } from '@/hooks/useClubDeletion';
import { useConfirm } from '@/hooks/useConfirm';
import { cancelErrorKey, formatDeletionDate, isClubOwner } from '@/lib/clubDeletion';
import { mapApiError } from '@/lib/mapApiError';

/**
 * "Löschung des Vereins" (Wave 18 M2): the state of a deletion request for every member (date, status, who started it)
 * and, for the owner only, the cancel. Asking for the deletion is deliberately website-only (re-authentication, member
 * notice, preview of what is removed): the app names where to find it. Reached from Verein > Vereinsinfo and from the
 * deletion banner.
 */
export default function ClubDeletionScreen() {
  const { t, language } = useLanguage();
  const { activeClub, loading: clubLoading, refetch: refetchClubs } = useActiveClub();
  const clubId = activeClub?.clubId ?? null;
  const { status, loading, error, reload, cancel, cancelling } = useClubDeletion(clubId);
  const { confirm } = useConfirm();
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const owner = isClubOwner(activeClub?.orgRole);

  const onCancel = useCallback(async () => {
    const ok = await confirm({
      title: t('club-deletion.cancel.confirm.title'),
      message: t('club-deletion.cancel.confirm.body'),
      confirmLabel: t('club-deletion.cancel.confirm.action'),
      destructive: false,
    });
    if (!ok) return;
    setMessage(null);
    try {
      await cancel();
      setMessage({ tone: 'success', text: t('club-deletion.cancel.done') });
    } catch (err) {
      const key = cancelErrorKey(err);
      setMessage({ tone: 'danger', text: key ? t(key) : mapApiError(err, t) });
    }
    // The banner and the Verein entry read `/my-clubs`.
    void refetchClubs();
  }, [cancel, confirm, refetchClubs, t]);

  const date = formatDeletionDate(status?.scheduledFor, language);
  const open = !!status && status.status !== 'none';
  const fromPlatform = status?.origin === 'platform';
  const canCancel = owner && open && status.status !== 'deleting' && !fromPlatform;

  let body: React.ReactNode;
  if (clubLoading || (loading && !status)) {
    body = <Skeleton shape="rows" lines={3} />;
  } else if (!clubId) {
    body = <EmptyState icon={Trash2} title={t('archive.no-club')} />;
  } else if (error || !status) {
    body = <ErrorState error={error} onRetry={() => void reload()} />;
  } else if (!open) {
    body = (
      <>
        <EmptyState icon={Trash2} title={t('club-deletion.status.none')} hint={t('club-deletion.none.body')} />
        {owner ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[15px] leading-[22px] mt-4 px-1">{t('club-deletion.website-hint')}</Text> : null}
      </>
    );
  } else {
    body = (
      <Surface className="px-4 py-4" style={{ gap: 8 }}>
        <Text accessibilityRole="header" className="text-foreground dark:text-foreground-dark text-[17px] leading-6 font-semibold">{t(`club-deletion.status.${status.status}`)}</Text>
        {date && status.status !== 'on_hold' ? <Text className="text-foreground dark:text-foreground-dark text-[15px] leading-[22px]">{t('club-deletion.scheduled', { date })}</Text> : null}
        {status.status === 'on_hold' ? <Text className="text-foreground dark:text-foreground-dark text-[15px] leading-[22px]">{t('club-deletion.on-hold')}</Text> : null}
        {status.status === 'deleting' ? <Text className="text-foreground dark:text-foreground-dark text-[15px] leading-[22px]">{t('club-deletion.running')}</Text> : <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[15px] leading-[22px]">{t('club-deletion.readonly')}</Text>}
        {status.origin ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">{t(`club-deletion.origin.${status.origin}`)}</Text> : null}
        {owner && fromPlatform && status.status !== 'deleting' ? <Text className="text-foreground dark:text-foreground-dark text-[15px] leading-[22px] mt-1">{t('club-deletion.cancel.platform')}</Text> : null}
        {!owner && status.status !== 'deleting' ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">{t('club-deletion.cancel.owner-only')}</Text> : null}
        {canCancel ? (
          <View className="mt-2">
            <Button label={t('club-deletion.cancel')} variant="secondary" block loading={cancelling} onPress={() => void onCancel()} />
          </View>
        ) : null}
      </Surface>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 120 }}>
        {/* The stack header names the screen (no second large title). */}
        {activeClub?.clubName ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium mb-4 px-1">{activeClub.clubName}</Text> : <View className="mb-4" />}
        {message ? (
          <View className="mb-4" accessibilityLiveRegion="polite">
            <Banner tone={message.tone} body={message.text} alert={message.tone === 'danger'} />
          </View>
        ) : null}
        {body}
      </ScrollView>
    </SafeAreaView>
  );
}
