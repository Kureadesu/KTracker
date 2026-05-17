// src/components/StatCard.tsx
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Radius, Spacing } from '../constants/theme';

interface StatCardProps {
  label: string;
  value: string;
  sublabel?: string;
  accent?: boolean;
  style?: ViewStyle;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  accent = false,
  style,
  color,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgCard,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Text
        style={[
          styles.value,
          { color: color ?? (accent ? colors.primary : colors.text) },
        ]}
      >
        {value}
      </Text>
      {sublabel && (
        <Text style={[styles.sublabel, { color: colors.textSecondary }]}>
          {sublabel}
        </Text>
      )}
    </View>
  );
};

// ── SHIFT LOG CARD ────────────────────────────────────────────────────────────

import { ShiftLog } from '../types';
import dayjs from 'dayjs';
import { formatHoursDecimal, formatTimeDisplay } from '../utils/time';
import { TouchableOpacity } from 'react-native';

interface ShiftCardProps {
  log: ShiftLog;
  onPress?: () => void;
  onLongPress?: () => void;
}

export const ShiftCard: React.FC<ShiftCardProps> = ({ log, onPress, onLongPress }) => {
  const { colors, isDark } = useTheme();

  const statusColor = log.hasOvertime ? colors.warning : colors.success;
  const statusBg = log.hasOvertime ? colors.warningBg : colors.successBg;

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
      style={[
        styles.shiftCard,
        {
          backgroundColor: colors.bgCard,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.shiftHeader}>
        <View>
          <Text style={[styles.shiftDate, { color: colors.text }]}>
            {dayjs(log.date).format('ddd, MMM D, YYYY')}
          </Text>
          <Text style={[styles.shiftSub, { color: colors.textMuted }]}>
            {log.breaks.length} break{log.breaks.length !== 1 ? 's' : ''} ·{' '}
            {log.totalBreakMinutes.toFixed(0)} min total break
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: statusBg }]}>
          <Text style={[styles.badgeText, { color: statusColor }]}>
            {log.hasOvertime ? 'OT' : 'OK'}
          </Text>
        </View>
      </View>

      {/* Times row */}
      <View style={styles.timesRow}>
        <TimeChip label="IN" value={formatTimeDisplay(log.timeIn)} color={colors.success} colors={colors} />
        {log.breaks.map((b, i) => (
          <React.Fragment key={i}>
            <TimeChip label={`B${i + 1}`} value={`${b.durationMinutes.toFixed(0)}m`} color={colors.warning} colors={colors} />
          </React.Fragment>
        ))}
        <TimeChip label="OUT" value={formatTimeDisplay(log.timeOut)} color={colors.danger} colors={colors} />
        <TimeChip label="NET" value={formatHoursDecimal(log.netProductiveHours)} color={colors.primary} colors={colors} />
      </View>

      {/* Notes */}
      {log.notes && (
        <Text style={[styles.notes, { color: colors.textSecondary, borderTopColor: colors.border }]} numberOfLines={2}>
          {log.notes}
        </Text>
      )}
    </TouchableOpacity>
  );
};

interface TimeChipProps {
  label: string;
  value: string;
  color: string;
  colors: any;
}

const TimeChip: React.FC<TimeChipProps> = ({ label, value, color, colors }) => (
  <View style={styles.chip}>
    <Text style={[styles.chipLabel, { color }]}>{label}</Text>
    <Text style={[styles.chipValue, { color: colors.text }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  // StatCard
  card: {
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sublabel: {
    fontSize: 11,
    marginTop: 3,
    fontWeight: '500',
  },

  // ShiftCard
  shiftCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.md,
    paddingBottom: 10,
  },
  shiftDate: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  shiftSub: {
    fontSize: 11,
    fontWeight: '500',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timesRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    alignItems: 'center',
    minWidth: 52,
  },
  chipLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  chipValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  notes: {
    fontSize: 12,
    fontStyle: 'italic',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    paddingTop: 10,
    borderTopWidth: 1,
    lineHeight: 18,
  },
});