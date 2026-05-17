// src/screens/CalendarScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { Spacing, Radius } from '../constants/theme';
import { formatHoursDecimal } from '../utils/time';
import dayjs from 'dayjs';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarScreen: React.FC = () => {
  const { logs, settings } = useStore();
  const { colors } = useTheme();

  const [viewMonth, setViewMonth] = useState(dayjs());

  const logMap = useMemo(() => {
    const map: Record<string, typeof logs[0]> = {};
    for (const log of logs) map[log.date] = log;
    return map;
  }, [logs]);

  // Generate calendar grid
  const calendarDays = useMemo(() => {
    const start = viewMonth.startOf('month');
    const end = viewMonth.endOf('month');
    const days: (null | dayjs.Dayjs)[] = [];

    // Pad start
    for (let i = 0; i < start.day(); i++) days.push(null);

    for (let d = start; d.isBefore(end) || d.isSame(end, 'day'); d = d.add(1, 'day')) {
      days.push(d);
    }

    return days;
  }, [viewMonth]);

  const monthStats = useMemo(() => {
    const key = viewMonth.format('YYYY-MM');
    const monthLogs = logs.filter((l) => l.date.startsWith(key));
    const total = monthLogs.reduce((s, l) => s + l.netProductiveHours, 0);
    const overtime = monthLogs.filter((l) => l.hasOvertime).length;
    return { days: monthLogs.length, total, overtime };
  }, [logs, viewMonth]);

  const today = dayjs().format('YYYY-MM-DD');

  const getCellStyle = (dateStr: string) => {
    const log = logMap[dateStr];
    const isToday = dateStr === today;

    if (!log) {
      const d = dayjs(dateStr);
      const isWeekend = d.day() === 0 || d.day() === 6;
      return { bg: 'transparent', text: isWeekend ? colors.textMuted : colors.textSecondary, border: 'transparent' };
    }

    if (log.hasOvertime) return { bg: colors.warningBg, text: colors.warning, border: colors.warning + '50' };
    return { bg: colors.successBg, text: colors.success, border: colors.success + '50' };
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* Month Navigator */}
        <View style={styles.monthNav}>
          <TouchableOpacity
            style={[styles.navBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
            onPress={() => setViewMonth(viewMonth.subtract(1, 'month'))}
          >
            <Text style={{ color: colors.text, fontSize: 18 }}>‹</Text>
          </TouchableOpacity>

          <Text style={[styles.monthLabel, { color: colors.text }]}>
            {viewMonth.format('MMMM YYYY')}
          </Text>

          <TouchableOpacity
            style={[styles.navBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
            onPress={() => setViewMonth(viewMonth.add(1, 'month'))}
          >
            <Text style={{ color: colors.text, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Month Stats */}
        <View style={styles.statsRow}>
          <MiniStat label="Days Worked" value={String(monthStats.days)} colors={colors} />
          <MiniStat label="Total Hours" value={formatHoursDecimal(monthStats.total)} colors={colors} accent />
          <MiniStat label="Overtime" value={`${monthStats.overtime}d`} colors={colors} warn={monthStats.overtime > 0} />
        </View>

        {/* Calendar Grid */}
        <View style={[styles.calendar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          {/* Day Labels */}
          <View style={styles.dayLabels}>
            {DAY_LABELS.map((d) => (
              <Text key={d} style={[styles.dayLabel, { color: colors.textMuted }]}>{d}</Text>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.grid}>
            {calendarDays.map((day, i) => {
              if (!day) return <View key={`empty-${i}`} style={styles.dayCell} />;

              const dateStr = day.format('YYYY-MM-DD');
              const log = logMap[dateStr];
              const isToday = dateStr === today;
              const style = getCellStyle(dateStr);
              const isPast = day.isBefore(dayjs(), 'day');
              const isWorkday = day.day() !== 0 && day.day() !== 6;

              return (
                <View
                  key={dateStr}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: style.bg,
                      borderColor: isToday ? colors.primary : style.border,
                      borderWidth: isToday ? 2 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.dayNum, { color: isToday ? colors.primary : style.text }]}>
                    {day.date()}
                  </Text>
                  {log && (
                    <Text style={[styles.dayHours, { color: style.text }]}>
                      {log.netProductiveHours.toFixed(1)}h
                    </Text>
                  )}
                  {!log && isPast && isWorkday && (
                    <Text style={[styles.dayMissed, { color: colors.dangerBg ? colors.danger + '60' : '#FF6B6B60' }]}>
                      —
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {[
            { color: colors.success, label: 'Normal Day' },
            { color: colors.warning, label: 'Overtime' },
            { color: colors.primary, label: 'Today' },
          ].map((item) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>{item.label}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const MiniStat: React.FC<{ label: string; value: string; colors: any; accent?: boolean; warn?: boolean }> = ({
  label, value, colors, accent, warn
}) => (
  <View style={msStyles.stat}>
    <Text style={[msStyles.value, { color: warn ? colors.warning : accent ? colors.primary : colors.text }]}>
      {value}
    </Text>
    <Text style={[msStyles.label, { color: colors.textMuted }]}>{label}</Text>
  </View>
);

const msStyles = StyleSheet.create({
  stat: { alignItems: 'center', flex: 1 },
  value: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  label: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthLabel: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5 },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: 'transparent',
  },
  calendar: {
    marginHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  dayLabels: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 0.9,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    borderWidth: 1,
  },
  dayNum: { fontSize: 13, fontWeight: '700', letterSpacing: -0.3 },
  dayHours: { fontSize: 8, fontWeight: '700', marginTop: 1 },
  dayMissed: { fontSize: 10, fontWeight: '700', marginTop: 1 },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginHorizontal: Spacing.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontWeight: '600' },
});