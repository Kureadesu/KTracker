// src/components/StatusBanner.tsx
import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useElapsed } from '../hooks/useClock';
import { ShiftStatus } from '../types';
import { Radius, Spacing } from '../constants/theme';

interface Props {
  status: ShiftStatus;
  timeIn: string | null;
  currentBreakStart: string | null;
  maxBreakMinutes?: number;
}

export const StatusBanner: React.FC<Props> = ({
  status,
  timeIn,
  currentBreakStart,
  maxBreakMinutes = 15,
}) => {
  const { colors } = useTheme();
  const workElapsed = useElapsed(status !== 'idle' ? timeIn : null);
  const breakElapsed = useElapsed(status === 'on_break' ? currentBreakStart : null);

  const breakOverdue = breakElapsed.totalMinutes > maxBreakMinutes;

  const getConfig = () => {
    switch (status) {
      case 'idle':
        return { color: colors.textMuted, bg: colors.bgElevated, label: 'Not Clocked In', timer: null };
      case 'working':
        return { color: colors.success, bg: colors.successBg, label: '● Working', timer: workElapsed.display };
      case 'on_break':
        return {
          color: breakOverdue ? colors.warning : colors.info,
          bg: breakOverdue ? colors.warningBg : colors.infoBg,
          label: breakOverdue ? '⚠ Break Exceeded!' : '⏸ On Break',
          timer: breakElapsed.display,
        };
      case 'finished':
        return { color: colors.primary, bg: colors.primaryGlow, label: '✓ Shift Complete', timer: null };
    }
  };

  const cfg = getConfig();

  return (
    <View style={[styles.banner, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.statusLabel, { color: cfg.color }]}>{cfg.label}</Text>
      {cfg.timer && (
        <Text style={[styles.timer, { color: cfg.color }]}>{cfg.timer}</Text>
      )}
      {status === 'working' && (
        <Text style={[styles.subtext, { color: colors.textSecondary }]}>
          Working since {timeIn ? new Date(timeIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
        </Text>
      )}
      {status === 'on_break' && breakOverdue && (
        <Text style={[styles.warn, { color: colors.warning }]}>
          Break limit is {maxBreakMinutes} min — please return to work
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  timer: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
    marginBottom: 2,
  },
  subtext: {
    fontSize: 12,
    fontWeight: '500',
  },
  warn: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
});