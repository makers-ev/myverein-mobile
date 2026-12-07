import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, ChevronDown, Plus, UserPlus, type LucideIcon } from 'lucide-react-native';

import { useLanguage } from '@/contexts/translation/LanguageContext';
import { useThemeColors } from '@/theme/colors';
import { useMyClubs } from '@/hooks/useMyClubs';
import { useExternalAccess } from '@/external/ExternalAccessProvider';
import { navigate } from '@/navigation/navigationRef';
import { DOCS_PATHS } from '@/lib/docsUrl';
import DocsLink from '@/components/ui/DocsLink';

function FooterRow({ icon: Icon, label, hint, onPress }: { icon: LucideIcon; label: string; hint: string; onPress: () => void }) {
  const themeColors = useThemeColors();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      className="flex-row items-center"
      style={{ minHeight: 48, gap: 12 }}
    >
      <Icon size={20} strokeWidth={1.75} color={themeColors.primaryText} />
      <View className="flex-1">
        <Text className="text-primary dark:text-primary-dark text-[17px] leading-[22px] font-semibold">{label}</Text>
        <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">{hint}</Text>
      </View>
    </TouchableOpacity>
  );
}

/**
 * Club context (rule 9: the club is always visible, tapping it switches the club).
 * - `context` (default): the club name as a small line above the screen title (`ScreenHeader`'s `context`), with a
 *   chevron and a target of at least 32pt (hitSlop to 44pt); tappable from the first club on (Wave 17 M1), because the sheet also
 *   leads to joining or founding another club.
 * - `pill`: the boxed trigger, for places without a screen header. Renders nothing without a club.
 * The bottom sheet lists the memberships with the current one marked and ends with "Weiteren Verein beitreten" /
 * "Neuen Verein gründen" (founding is allowed from inside a club, decision D1) and the guide. External logins (sponsor,
 * service provider) only switch.
 */
export default function ClubSwitcher({ onBeforeSwitch, variant = 'context' }: { onBeforeSwitch?: (proceed: () => void) => void; variant?: 'context' | 'pill' } = {}) {
  const { t } = useLanguage();
  const themeColors = useThemeColors();
  const { clubs, activeClub, setActiveClubId } = useMyClubs();
  const { reduced: externalRole } = useExternalAccess();
  const [open, setOpen] = useState(false);

  if (!activeClub) return null;
  const name = activeClub.clubName ?? t('club-switcher.unnamed');
  // An external login (sponsor, service provider) with a single club has nothing to switch to: plain text as before.
  if (externalRole && clubs.length < 2) {
    return (
      <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium" numberOfLines={2}>
        {name}
      </Text>
    );
  }
  const goTo = (route: 'JoinClub' | 'CreateClub') => {
    setOpen(false);
    navigate(route);
  };

  return (
    <>
      {variant === 'context' ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${t('club-switcher.open')}: ${name}`}
          onPress={() => setOpen(true)}
          hitSlop={{ top: 6, bottom: 6 }}
          className="flex-row items-center self-start"
          style={{ gap: 4, maxWidth: '100%', minHeight: 32 }}
        >
          <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium flex-shrink" numberOfLines={1}>
            {name}
          </Text>
          <ChevronDown size={16} strokeWidth={1.75} color={themeColors.mutedForeground} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${t('club-switcher.open')}: ${name}`}
          onPress={() => setOpen(true)}
          className="flex-row items-center self-start bg-muted dark:bg-muted-dark rounded-control px-3 py-1.5 min-h-[44px]"
          style={{ gap: 6, maxWidth: '100%' }}
        >
          <Text className="text-foreground dark:text-foreground-dark text-[13px] font-medium flex-shrink" numberOfLines={1}>
            {name}
          </Text>
          <ChevronDown size={16} strokeWidth={1.75} color={themeColors.mutedForeground} />
        </TouchableOpacity>
      )}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View accessibilityViewIsModal className="flex-1 justify-end" style={{ backgroundColor: 'rgba(11,12,15,0.48)' }}>
          <Pressable className="flex-1" onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel={t('ui.cancel')} />
          <SafeAreaView edges={['bottom']} className="bg-card dark:bg-card-dark rounded-t-sheet" style={{ maxHeight: '70%' }}>
            <View className="items-center pt-2">
              <View className="w-10 h-1 rounded-full bg-border-control dark:bg-border-control-dark" />
            </View>
            <Text accessibilityRole="header" className="text-foreground dark:text-foreground-dark text-[20px] leading-[26px] font-semibold px-5 pt-3 pb-2">{t('club-switcher.title')}</Text>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}>
              {clubs.map((club) => {
                const selected = club.clubId === activeClub.clubId;
                return (
                  <TouchableOpacity
                    key={club.clubId}
                    accessibilityRole="radio"
                    accessibilityState={{ selected, checked: selected }}
                    onPress={() => {
                      setOpen(false);
                      if (selected) return;
                      const proceed = () => setActiveClubId(club.clubId);
                      if (onBeforeSwitch) onBeforeSwitch(proceed);
                      else proceed();
                    }}
                    className={`flex-row items-center justify-between rounded-card px-4 py-3 mb-2 min-h-[52px] ${
                      selected ? 'bg-primary-soft dark:bg-primary-soft-dark' : 'bg-muted dark:bg-muted-dark'
                    }`}
                  >
                    <Text className={`text-[17px] leading-[22px] flex-1 ${selected ? 'text-primary-soft-foreground dark:text-primary-soft-foreground-dark font-semibold' : 'text-foreground dark:text-foreground-dark'}`}>
                      {club.clubName ?? t('club-switcher.unnamed')}
                    </Text>
                    {selected ? <Check size={20} strokeWidth={1.75} color={themeColors.primarySoftForeground} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {externalRole ? null : (
              <View className="px-5 pb-3" style={{ gap: 4 }}>
                <FooterRow icon={UserPlus} label={t('club-switcher.join')} hint={t('club-switcher.join.hint')} onPress={() => goTo('JoinClub')} />
                <FooterRow icon={Plus} label={t('club-switcher.create')} hint={t('club-switcher.create.hint')} onPress={() => goTo('CreateClub')} />
                <DocsLink path={DOCS_PATHS.switchClub} />
              </View>
            )}
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}
