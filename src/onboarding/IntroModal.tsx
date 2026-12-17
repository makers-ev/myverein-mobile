import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarCheck, ChevronRight, Ellipsis, ListChecks, Users, type LucideIcon } from 'lucide-react-native';

import { tabBarClearance } from '@/components/Navbar';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { useThemeColors } from '@/theme/colors';
import Button from '@/components/ui/Button';
import DocsLink from '@/components/ui/DocsLink';
import { DOCS_PATHS } from '@/lib/docsUrl';
import { type ClubSetup, isSetupComplete, setupDocsPath, setupExtraDocs, setupTarget, type SetupStep, stepNoteKeys } from '@/lib/clubSetup';
import { apiErrorKey } from '@/lib/apiErrorMessage';
import type { PatchResult } from '@/hooks/useClubSetup';
import { goToTab, navigate } from '@/navigation/navigationRef';

type CardKey = 'step1' | 'step2' | 'step3' | 'step4';
const CARDS: { icon: LucideIcon; key: CardKey }[] = [
  { icon: CalendarCheck, key: 'step1' },
  { icon: Users, key: 'step2' },
  { icon: Ellipsis, key: 'step3' },
  { icon: ListChecks, key: 'step4' },
];

/** How many open steps the fourth card lists (the rest is on Heute). */
const NEXT_STEPS = 3;

interface IntroModalProps {
  visible: boolean;
  onClose: () => void;
  /** Setup progress of the active club (Wave 17 M4). Only given to people who manage the club: it adds the fourth card "Einrichtung". */
  setup?: ClubSetup | null;
  /** The checklist on Heute is hidden (server flag, or a local mark that was not handed over yet). */
  setupDismissed?: boolean;
  /** Re-reads the progress; called whenever the modal opens so the card is current. */
  onReloadSetup?: () => void;
  /** Un-hides the checklist on Heute (`PATCH {dismissed: false}`); resolves with the outcome (the error is shown under the buttons). */
  onRestoreChecklist?: () => Promise<PatchResult>;
  /** Open on the card "Einrichtung" (a newly founded club for somebody who already saw the general tour). */
  startAtSetup?: boolean;
}

/** Fourth card: progress, the next open steps (state, link to the app screen or the website hint, guide) and the way to the checklist on Heute. */
function SetupCard({ setup, dismissed, onClose, onRestoreChecklist }: { setup: ClubSetup; dismissed: boolean; onClose: () => void; onRestoreChecklist?: () => Promise<PatchResult> }) {
  const { t } = useLanguage();
  const themeColors = useThemeColors();
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const complete = isSetupComplete(setup);
  const pending = setup.steps.filter((s) => s.state !== 'custom');
  // Everything required is adjusted: the optional steps that are still open stay visible (under "Optional"), nothing else is left.
  const next: SetupStep[] = (complete ? pending.filter((s) => !s.required) : [...pending.filter((s) => s.required), ...pending.filter((s) => !s.required)]).slice(0, NEXT_STEPS);
  const total = setup.progress.total;
  const pct = total ? Math.min(100, Math.round((setup.progress.done / total) * 100)) : 0;
  const open = (step: SetupStep) => {
    const target = setupTarget(step.key);
    if (!target || !step.canEdit) return;
    onClose();
    navigate(target.route, target.tab ? ({ tab: target.tab } as never) : undefined);
  };
  const showChecklist = async () => {
    setErrorKey(null);
    if (dismissed && onRestoreChecklist) {
      const result = await onRestoreChecklist();
      if (!result.ok) {
        setErrorKey(apiErrorKey(result.error, 'setup.ack.failed'));
        return;
      }
    }
    onClose();
    goToTab('Dashboard');
  };
  return (
    <View style={{ gap: 12 }}>
      <View>
        <Text className="text-foreground dark:text-foreground-dark text-[15px] leading-5" style={{ fontVariant: ['tabular-nums'] }}>
          {t('setup.progress', { done: setup.progress.done, total })}
        </Text>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="bg-muted dark:bg-muted-dark rounded-full overflow-hidden mt-2" style={{ height: 4 }}>
          <View className="bg-primary dark:bg-primary-dark rounded-full" style={{ height: 4, width: `${pct}%` }} />
        </View>
      </View>
      {complete ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-sm">{t('onboarding.intro.step4.all-done')}</Text> : null}
      {next.length > 0 ? (
        <View>
          <Text accessibilityRole="header" className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium mb-1">
            {t(complete ? 'setup.optional' : 'onboarding.intro.step4.next')}
          </Text>
          {next.map((step) => {
            const target = setupTarget(step.key);
            const go = !!target && step.canEdit;
            const notes = stepNoteKeys(step).map((k) => t(k));
            const label = t(`setup.step.${step.key}`);
            return (
              <View key={step.key}>
                <TouchableOpacity
                  disabled={!go}
                  accessibilityRole={go ? 'button' : 'text'}
                  accessibilityLabel={[label, ...notes].join('. ')}
                  onPress={() => open(step)}
                  className="flex-row items-center"
                  style={{ minHeight: 48, gap: 8 }}
                >
                  <View className="flex-1">
                    <Text className="text-foreground dark:text-foreground-dark text-base">{label}</Text>
                    {notes.map((note) => (
                      <Text key={note} className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">
                        {note}
                      </Text>
                    ))}
                  </View>
                  {go ? <ChevronRight size={20} strokeWidth={1.75} color={themeColors.mutedForeground} /> : null}
                </TouchableOpacity>
                <View className="flex-row flex-wrap" style={{ columnGap: 12 }}>
                  <DocsLink path={setupDocsPath(step.key)} accessibilityLabel={`${t('docs.link')}: ${label}`} />
                  {setupExtraDocs(step.key).map((extra) => (
                    <DocsLink key={extra.path} path={extra.path} labelKey={extra.labelKey} accessibilityLabel={`${t(extra.labelKey)}: ${label}`} />
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
      <View className="flex-row flex-wrap items-center" style={{ columnGap: 12 }}>
        {complete ? null : (
          <Button variant="secondary" size="M" label={t(dismissed ? 'onboarding.intro.step4.restore' : 'onboarding.intro.step4.open-list')} onPress={() => void showChecklist()} />
        )}
        <DocsLink path={DOCS_PATHS.setup} labelKey="onboarding.intro.step4.guide" />
      </View>
      {errorKey ? (
        <Text accessibilityRole="alert" className="text-destructive dark:text-destructive-dark text-[13px] leading-[18px]">
          {t(errorKey)}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * First-launch introduction (Wave 14 N3): three cards, one per tab idea (Heute, Kalender/Mitteilungen/Verein, Mehr), always skippable.
 * Wave 17 M4: people who manage the club get a fourth card "Einrichtung" with the progress, the next steps (state, link, guide) and the
 * way to the checklist on Heute; everybody else keeps three cards. It opens by itself once in a newly founded club (`FirstRunGate`).
 * Shown once after the ToS (see HomeScreen.tsx, tracked via `introSeenStorage.ts`) and replayable from Settings. Floating card with
 * `marginBottom` clearing the tab bar below it; its height is bounded by the window so it stays on screen on short devices, the card
 * content scrolls.
 */
export default function IntroModal({ visible, onClose, setup = null, setupDismissed = false, onReloadSetup, onRestoreChecklist, startAtSetup = false }: IntroModalProps) {
  const { t } = useLanguage();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const navbarClearance = tabBarClearance(insets.bottom);
  const topClearance = insets.top + 12;
  const maxCardHeight = Math.min(windowHeight * 0.85, windowHeight - topClearance - navbarClearance);
  const hasSetup = !!setup && setup.steps.length > 0;
  const cards = hasSetup ? CARDS : CARDS.slice(0, 3);

  // Start from the first card every time the modal opens (replay from Settings), or on "Einrichtung" for a newly founded club.
  useEffect(() => {
    if (!visible) return;
    setIndex(startAtSetup && hasSetup ? CARDS.length - 1 : 0);
    onReloadSetup?.();
    // Only when it opens: a later answer of the reload must not throw the person back to another card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const step = cards[Math.min(index, cards.length - 1)]!;
  const Icon = step.icon;
  const last = index >= cards.length - 1;

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
        <TouchableOpacity accessibilityRole="button" className="flex-1" onPress={onClose} activeOpacity={1} accessibilityElementsHidden importantForAccessibility="no" />
        <View
          accessibilityViewIsModal
          className="bg-card dark:bg-card-dark rounded-hero px-6 pt-6 pb-6"
          style={{ marginHorizontal: 16, marginBottom: navbarClearance, maxHeight: maxCardHeight }}
        >
          <Text accessibilityRole="header" className="text-[28px] leading-8 font-semibold text-foreground dark:text-foreground-dark mb-1">
            {t('onboarding.intro.title')}
          </Text>
          <Text className="text-muted-foreground dark:text-muted-foreground-dark text-xs mb-4">
            {t('onboarding.intro.progress', { current: index + 1, total: cards.length })}
          </Text>

          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
            <View className="flex-row mb-5" style={{ gap: 12 }}>
              <View className="w-12 h-12 rounded-tile items-center justify-center bg-primary/10 dark:bg-primary-dark/15">
                <Icon size={22} color={themeColors.primaryText} />
              </View>
              <View className="flex-1">
                <Text className="text-foreground dark:text-foreground-dark font-semibold text-base mb-1">{t(`onboarding.intro.${step.key}.title`)}</Text>
                <Text className="text-muted-foreground dark:text-muted-foreground-dark text-sm leading-relaxed">{t(`onboarding.intro.${step.key}.text`)}</Text>
              </View>
            </View>
            {step.key === 'step4' && setup ? <SetupCard setup={setup} dismissed={setupDismissed} onClose={onClose} onRestoreChecklist={onRestoreChecklist} /> : <DocsLink path={DOCS_PATHS.firstSteps} />}
          </ScrollView>

          <View style={{ gap: 8 }}>
            <Button label={last ? t('onboarding.intro.done') : t('onboarding.intro.next')} onPress={() => (last ? onClose() : setIndex(index + 1))} />
            {last ? null : <Button variant="secondary" label={t('onboarding.intro.skip')} onPress={onClose} />}
          </View>
        </View>
      </View>
    </Modal>
  );
}
