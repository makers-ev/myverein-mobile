import React from 'react';
import { Switch, TouchableOpacity, type SwitchProps, type TouchableOpacityProps } from 'react-native';

import { useClubReadOnly } from '@/hooks/useClubReadOnly';

/**
 * Drop-in `TouchableOpacity` for a control that triggers a write of the active club (POST/PATCH/PUT/DELETE): while the
 * club is scheduled for deletion it is disabled, dimmed and carries the hint "Verein ist schreibgeschützt (Löschung am
 * <Datum>)". Exempt actions (cancel deletion, own data requests, exit request, logout) keep using `TouchableOpacity`.
 */
export function WriteTouchable({ disabled, accessibilityHint, accessibilityState, style, ...rest }: TouchableOpacityProps) {
  const ro = useClubReadOnly();
  if (!ro.readOnly) return <TouchableOpacity disabled={disabled} accessibilityHint={accessibilityHint} accessibilityState={accessibilityState} style={style} {...rest} />;
  return (
    <TouchableOpacity
      {...rest}
      disabled
      accessibilityHint={ro.hint ?? accessibilityHint}
      accessibilityState={{ ...accessibilityState, disabled: true }}
      style={[style, { opacity: 0.5 }]}
    />
  );
}

/** `Switch` for a write of the active club; see `WriteTouchable`. */
export function WriteSwitch({ disabled, accessibilityHint, ...rest }: SwitchProps) {
  const ro = useClubReadOnly();
  return <Switch {...rest} disabled={disabled || ro.readOnly} accessibilityHint={ro.readOnly ? ro.hint ?? accessibilityHint : accessibilityHint} />;
}
