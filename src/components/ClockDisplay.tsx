// src/components/ClockDisplay.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useClock } from '../hooks/useClock';
import { useTheme } from '../hooks/useTheme';

export const ClockDisplay: React.FC = () => {
  const { timeString, dateString, timezone, timezoneOffset } = useClock();
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.time, { color: colors.text }]}>{timeString}</Text>
      <Text style={[styles.date, { color: colors.textSecondary }]}>{dateString}</Text>
      <Text style={[styles.tz, { color: colors.textMuted }]}>
        {timezoneOffset} · {timezone}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  time: {
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: -1,
    marginBottom: 4,
  },
  date: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  tz: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});