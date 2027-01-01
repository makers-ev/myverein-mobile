import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Check, ChevronRight, ChevronUp, Circle, X } from 'lucide-react-native';

import { useLanguage } from '@/contexts/translation/LanguageContext';
import { navigate } from '@/navigation/navigationRef';
import type { TodaySetup } from '@/lib/today';
import {
  type ClubSetup,
  groupByPhase,
  isSetupComplete,
  nextSetupStep,
  SETUP_VISIBLE_STEPS,
  setupDocsPath,
  setupExtraDocs,
  setupFromLegacy,
  setupTarget,
  shouldCollapse,
  type SetupStep,
  stepNoteKeys,
} from '@/lib/clubSetup';
import { apiErrorKey } from '@/lib/apiErrorMessage';
import { useClubSetup } from '@/hooks/useClubSetup';
import DocsLink from '@/components/ui/DocsLink';
import { DOCS_PATHS } from '@/lib/docsUrl';
import Button from '@/components/ui/Button';
import { useThemeColors } from '@/theme/colors';
import { dismissSetupChecklist, getDismissedSetupClubs } from '@/settings/setupChecklistStorage';
import Surface from '@/components/ui/Surface';
import { WriteTouchable } from '@/components/ui/WriteTouchable';


function ProgressBar({ done, total }: { done: number; total: number }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="bg-muted dark:bg-muted-dark rounded-full overflow-hidden" style={{ height: 4 }}>
      <View className="bg-primary dark:bg-primary-dark rounded-full" style={{ height: 4, width: `${total ? Math.min(100, Math.round((done / total) * 100)) : 0}%` }} />
    </View>
  );
}

interface StepRowProps {
  step: SetupStep;
  busy: boolean;
  onAck: (step: SetupStep) => void;
}

/** One open step: title, state line, link to the target (when the app has one and the person may edit), "Habe ich geprüft", guide. */
function StepRow({ step, busy, onAck }: StepRowProps) {
  const { t } = useLanguage();
  const colors = useThemeColors();
  const target = setupTarget(step.key);
  const go = target && step.canEdit ? target : null;
  const label = t(`setup.step.${step.key}`);
  const notes = stepNoteKeys(step).map((k) => t(k));
  return (
    <View className="py-1">
      <TouchableOpacity
        disabled={!go}
        accessibilityRole={go ? 'button' : 'text'}
        accessibilityLabel={[label, ...notes].join('. ')}
        onPress={() => go && navigate(go.route, go.tab ? ({ tab: go.tab } as never) : undefined)}
        className="flex-row items-center"
        style={{ minHeight: 48, gap: 12 }}
      >
        <Circle size={20} strokeWidth={1.75} color={colors.mutedForeground} />
        <View className="flex-1">
          <Text className="text-foreground dark:text-foreground-dark text-[17px] leading-[22px]">{label}</Text>
          {notes.map((note) => (
            <Text key={note} className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">
              {note}
            </Text>
          ))}
        </View>
        {go ? <ChevronRight size={20} strokeWidth={1.75} color={colors.mutedForeground} /> : null}
      </TouchableOpacity>
      <View className="flex-row items-center flex-wrap" style={{ paddingLeft: 32, columnGap: 8 }}>
        {step.ackable && step.canEdit && step.state !== 'custom' ? (
          <Button write variant="secondary" size="M" label={t('setup.ack')} accessibilityLabel={t('setup.ack.label', { step: label })} disabled={busy} onPress={() => onAck(step)} />
        ) : null}
        <DocsLink path={setupDocsPath(step.key)} accessibilityLabel={`${t('docs.link')}: ${label}`} />
        {setupExtraDocs(step.key).map((extra) => (
          <DocsLink key={extra.path} path={extra.path} labelKey={extra.labelKey} accessibilityLabel={`${t(extra.labelKey)}: ${label}`} />
        ))}
      </View>
    </View>
  );
}

/**
 * Setup checklist for the people who manage the club (Wave 14 N3, Wave 17 M3). Data: `GET /clubs/:id/setup` with the 17 steps, their
 * state (open / "Standard aktiv – hier anpassen" / angepasst), `canEdit`, `ackable` and phases, shared with Mehr and the intro through
 * `useClubSetup`. Hiding is stored on the server for the whole club (`PATCH {dismissed}`); an older device-local mark is handed over
 * once and keeps counting if that fails. Without the endpoint (404) it falls back to the five legacy steps of `today.setup` and the
 * device-local mark. It lists the next five open required steps by phase and "Alle Schritte anzeigen" opens the rest (more required
 * ones, then the optional ones; done steps are one muted line, no strikethrough). Once 80 % of the required steps are adjusted it is
 * a single progress row that expands on tap. Steps that exist only on the website say so and link the guide. It is gone once every
 * required step is adjusted.
 */
export default function SetupChecklist({ clubId, legacySetup = null, enabled = true }: { clubId: string; legacySetup?: TodaySetup | null; enabled?: boolean }) {
  const { t } = useLanguage();
  const colors = useThemeColors();
  const { setup: serverSetup, status, dismissed, reload, patch } = useClubSetup(clubId, enabled);
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [legacyDismissed, setLegacyDismissed] = useState<boolean | null>(null);

  // Back on Heute (e.g. after creating the first event): ask again. The first focus is the mount, which already loads.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else void reload();
      return undefined;
    }, [reload]),
  );

  const legacyMode = status === 'unavailable';
  useEffect(() => {
    if (!legacyMode) return;
    let alive = true;
    void getDismissedSetupClubs().then((ids) => {
      if (alive) setLegacyDismissed(ids.includes(clubId));
    });
    return () => {
      alive = false;
    };
  }, [legacyMode, clubId]);

  const data: ClubSetup | null = legacyMode ? (legacySetup && legacyDismissed === false ? setupFromLegacy(legacySetup) : null) : serverSetup;
  if (!data || (!legacyMode && dismissed) || data.steps.length === 0 || isSetupComplete(data)) return null;

  const run = (body: Parameters<typeof patch>[0], key: string | null) => {
    setBusyKey(key);
    setFailedKey(null);
    void patch(body).then((result) => {
      setBusyKey(null);
      if (!result.ok) setFailedKey(apiErrorKey(result.error, 'setup.ack.failed'));
    });
  };
  const hide = () => {
    if (legacyMode) {
      setLegacyDismissed(true);
      void dismissSetupChecklist(clubId);
      return;
    }
    run({ dismissed: true }, null);
  };
  const acknowledge = (step: SetupStep) => run({ acknowledge: [step.key] }, step.key);

  const pending = data.steps.filter((s) => s.state !== 'custom');
  const done = data.steps.filter((s) => s.state === 'custom');
  const requiredPending = pending.filter((s) => s.required);
  const optionalPending = pending.filter((s) => !s.required);
  const shownRequired = showAll ? requiredPending : requiredPending.slice(0, SETUP_VISIBLE_STEPS);
  const hasMore = requiredPending.length > shownRequired.length || (!showAll && optionalPending.length > 0);
  const next = nextSetupStep(data.steps);
  const nextText = next ? t(setupTarget(next.key) && next.canEdit ? 'setup.next' : 'setup.next-web', { step: t(`setup.step.${next.key}`) }) : null;
  const progress = t('setup.row', { done: data.progress.done, total: data.progress.total });
  const collapsed = shouldCollapse(data.progress) && !expanded;
  const failure = failedKey ? (
    <Text accessibilityRole="alert" className="text-destructive dark:text-destructive-dark text-[13px] leading-[18px] mb-2">
      {t(failedKey)}
    </Text>
  ) : null;

  if (collapsed) {
    return (
      <Surface className="mt-6">
        <View className="flex-row items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={[progress, nextText].filter(Boolean).join('. ')}
            accessibilityHint={t('setup.show-all')}
            onPress={() => setExpanded(true)}
            className="flex-1 pl-4 py-3"
            style={{ minHeight: 56 }}
          >
            <Text className="text-foreground dark:text-foreground-dark text-[17px] leading-[22px]" style={{ fontVariant: ['tabular-nums'] }}>
              {progress}
            </Text>
            {nextText ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[15px] leading-5 mt-0.5">{nextText}</Text> : null}
            <View className="mt-2 mr-2">
              <ProgressBar done={data.progress.done} total={data.progress.total} />
            </View>
          </Pressable>
          <WriteTouchable accessibilityRole="button" accessibilityLabel={t('setup.dismiss.label')} onPress={hide} className="items-center justify-center" style={{ width: 48, height: 56 }}>
            <X size={20} strokeWidth={1.75} color={colors.mutedForeground} />
          </WriteTouchable>
        </View>
        {failure ? <View className="px-4 pb-3">{failure}</View> : null}
      </Surface>
    );
  }

  const phaseHeader = (key: string) => (
    <Text accessibilityRole="header" className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium mt-3 mb-1">
      {key}
    </Text>
  );

  return (
    <Surface className="mt-6 px-4 pt-4 pb-2">
      <Text accessibilityRole="header" className="text-foreground dark:text-foreground-dark text-[17px] leading-[22px] font-semibold">
        {t('setup.title')}
      </Text>
      <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] mt-0.5 mb-3" style={{ fontVariant: ['tabular-nums'] }}>
        {t('setup.progress', { done: data.progress.done, total: data.progress.total })}
      </Text>
      <ProgressBar done={data.progress.done} total={data.progress.total} />
      {failure ? <View className="mt-2">{failure}</View> : null}
      <View className="mt-2">
        {groupByPhase(shownRequired).map((group) => (
          <View key={group.phase}>
            {phaseHeader(t(`setup.phase.${group.phase}`))}
            {group.steps.map((step) => (
              <StepRow key={step.key} step={step} busy={busyKey === step.key} onAck={acknowledge} />
            ))}
          </View>
        ))}
        {showAll && optionalPending.length > 0 ? (
          <View>
            {phaseHeader(t('setup.optional'))}
            {optionalPending.map((step) => (
              <StepRow key={step.key} step={step} busy={busyKey === step.key} onAck={acknowledge} />
            ))}
          </View>
        ) : null}
        {hasMore || showAll ? (
          <View className="self-start" style={{ marginLeft: -12 }}>
            <Button variant="tertiary" size="M" label={t(showAll ? 'setup.show-fewer' : 'setup.show-all')} onPress={() => setShowAll(!showAll)} />
          </View>
        ) : null}
        {done.length > 0 && showAll ? (
          <View accessible className="flex-row items-start py-2 mt-2" style={{ gap: 12, minHeight: 44 }}>
            <Check size={20} strokeWidth={2} color={colors.success} />
            <Text className="flex-1 text-muted-foreground dark:text-muted-foreground-dark text-[15px] leading-[22px]">
              {t('setup.done-list', { steps: done.map((s) => t(`setup.step.${s.key}`)).join(', ') })}
            </Text>
          </View>
        ) : null}
      </View>
      <View className="flex-row items-center justify-between" style={{ marginRight: -12 }}>
        <DocsLink path={DOCS_PATHS.setup} />
        {shouldCollapse(data.progress) ? (
          <Button variant="tertiary" size="M" icon={ChevronUp} label={t('setup.show-less')} onPress={() => setExpanded(false)} />
        ) : (
          <Button write variant="tertiary" size="M" icon={X} label={t('setup.dismiss')} onPress={hide} />
        )}
      </View>
    </Surface>
  );
}
