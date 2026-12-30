import React from 'react';
import type { LucideIcon } from 'lucide-react-native';

import { useClubReadOnly } from '@/hooks/useClubReadOnly';
import { useThemeColors } from '@/theme/colors';
import PressScale from './PressScale';

/** 44pt icon-only button for top bars (search, add, more). The label is the accessibility name. */
export default function IconButton({ icon: Icon, label, onPress, hint, write }: { icon: LucideIcon; label: string; onPress: () => void; hint?: string; write?: boolean }) {
  const colors = useThemeColors();
  const ro = useClubReadOnly();
  const locked = !!write && ro.readOnly;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={locked ? ro.hint ?? hint : hint}
      accessibilityState={{ disabled: locked }}
      disabled={locked}
      onPress={onPress}
      scale={0.94}
      className="items-center justify-center rounded-full"
      style={{ width: 44, height: 44 }}
    >
      <Icon size={22} strokeWidth={1.75} color={locked ? colors.mutedForeground : colors.foreground} />
    </PressScale>
  );
}
