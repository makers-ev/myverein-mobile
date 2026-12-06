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
  SETUP_COLLAPSE_AT,
  setupDocsPath,
  setupFromLegacy,
  setupTarget,
  type SetupStep,
} from '@/lib/clubSetup';
import { useClubSetup } from '@/hooks/useClubSetup';
import DocsLink from '@/components/ui/DocsLink';
import { DOCS_PATHS } from '@/lib/docsUrl';
import Button from '@/components/ui/Button';
import { useThemeColors } from '@/theme/colors';
import { dismissSetupChecklist, getDismissedSetupClubs } from '@/settings/setupChecklistStorage';
import Surface from '@/components/ui/Surface';

export { SETUP_COLLAPSE_AT };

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
  // One status line, most important first: no right -> ask; default -> adjust here; no app screen -> website.
  const note = !step.canEdit ? t('setup.ask-chair') : step.state === 'default' ? t('setup.state.default') : !target ? t('setup.web-only') : null;
  const webHint = step.canEdit && !target && step.state === 'default' ? t('setup.web-only') : null;
  return (
    <View className="py-1">
      <TouchableOpacity
        disabled={!go}
        accessibilityRole={go ? 'button' : 'text'}
        accessibilityLabel={[label, note, webHint].filter(Boolean).join('. ')}
        onPress={() => go && navigate(go.route, go.tab ? ({ tab: go.tab } as never) : undefined)}
        className="flex-row items-center"
        style={{ minHeight: 48, gap: 12 }}
      >
        <Circle size={20} strokeWidth={1.75} color={colors.mutedForeground} />
        <View className="flex-1">
          <Text className="text-foreground dark:text-foreground-dark text-[17px] leading-[22px]">{label}</Text>
          {note ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">{note}</Text> : null}
          {webHint ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px]">{webHint}</Text> : null}
        </View>
        {go ? <ChevronRight size={20} strokeWidth={1.75} color={colors.mutedForeground} /> : null}
      </TouchableOpacity>
      <View className="flex-row items-center flex-wrap" style={{ paddingLeft: 32, columnGap: 8 }}>
        {step.ackable && step.canEdit && step.state !== 'custom' ? (
          <Button variant="secondary" size="M" label={t('setup.ack')} accessibilityLabel={t('setup.ack.label', { step: label })} disabled={busy} onPress={() => onAck(step)} />
        ) : null}
        <DocsLink path={setupDocsPath(step.key)} />
      </View>
    </View>
  );
}

/**
 * Setup checklist for the people who manage the club (Wave 14 N3, Wave 17 M3). Data: `GET /clubs/:id/setup` with the 17 steps, their
 * state (open / "Standard aktiv – hier anpassen" / angepasst), `canEdit`, `ackable` and phases. Hiding is stored on the server for the
 * whole club (`PATCH {dismissed}`); an older device-local mark is handed over once (`useClubSetup`). Without that endpoint (404) it falls
 * back to the five legacy steps of `today.setup` and the device-local mark. Below 4 done required steps it is a card with the open
 * steps first (required ones by phase, then the optional ones; done steps are one muted line, no strikethrough). From 4 done steps on
 * it is a single progress row that expands on tap. Steps that exist only on the website say so and link the guide. It is gone once
 * every required step is adjusted.
 */
export default function SetupChecklist({ clubId, legacySetup = null, enabled = true }: { clubId: string; legacySetup?: TodaySetup | null; enabled?: boolean }) {
  const { t } = useLanguage();
  const colors = useThemeColors();
  const { setup: serverSetup, status, reload, patch } = useClubSetup(clubId, enabled);
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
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
  if (!data || hidden || (!legacyMode && data.dismissed) || data.steps.length === 0 || isSetupComplete(data)) return null;

  const hide = () => {
    setHidden(true);
    setFailed(false);
    if (legacyMode) {
      void dismissSetupChecklist(clubId);
      return;
    }
    void patch({ dismissed: true }).then((ok) => {
      if (!ok) {
        setHidden(false);
        setFailed(true);
      }
    });
  };
  const acknowledge = (step: SetupStep) => {
    setBusyKey(step.key);
    setFailed(false);
    void patch({ acknowledge: [step.key] }).then((ok) => {
      setBusyKey(null);
      if (!ok) setFailed(true);
    });
  };

  const pending = data.steps.filter((s) => s.state !== 'custom');
  const done = data.steps.filter((s) => s.state === 'custom');
  const requiredPending = pending.filter((s) => s.required);
  const optionalPending = pending.filter((s) => !s.required);
  const next = nextSetupStep(data.steps);
  const nextText = next ? t(setupTarget(next.key) && next.canEdit ? 'setup.next' : 'setup.next-web', { step: t(`setup.step.${next.key}`) }) : null;
  const progress = t('setup.row', { done: data.progress.done, total: data.progress.total });
  const collapsed = data.progress.done >= SETUP_COLLAPSE_AT && !expanded;
  const failure = failed ? (
    <Text accessibilityRole="alert" className="text-destructive dark:text-destructive-dark text-[13px] leading-[18px] mb-2">
      {t('setup.ack.failed')}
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
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('setup.dismiss.label')} onPress={hide} className="items-center justify-center" style={{ width: 48, height: 56 }}>
            <X size={20} strokeWidth={1.75} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
        {failed ? <View className="px-4 pb-3">{failure}</View> : null}
      </Surface>
    );
  }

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
        {groupByPhase(requiredPending).map((group) => (
          <View key={group.phase}>
            <Text accessibilityRole="header" className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium mt-3 mb-1">
              {t(`setup.phase.${group.phase}`)}
            </Text>
            {group.steps.map((step) => (
              <StepRow key={step.key} step={step} busy={busyKey === step.key} onAck={acknowledge} />
            ))}
          </View>
        ))}
        {optionalPending.length > 0 ? (
          <View>
            <Text accessibilityRole="header" className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium mt-3 mb-1">
              {t('setup.optional')}
            </Text>
            {optionalPending.map((step) => (
              <StepRow key={step.key} step={step} busy={busyKey === step.key} onAck={acknowledge} />
            ))}
          </View>
        ) : null}
        {done.length > 0 ? (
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
        {data.progress.done >= SETUP_COLLAPSE_AT ? (
          <Button variant="tertiary" size="M" icon={ChevronUp} label={t('setup.show-less')} onPress={() => setExpanded(false)} />
        ) : (
          <Button variant="tertiary" size="M" icon={X} label={t('setup.dismiss')} onPress={hide} />
        )}
      </View>
    </Surface>
  );
}
