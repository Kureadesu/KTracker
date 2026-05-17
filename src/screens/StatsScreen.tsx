// src/screens/StatsScreen.tsx
import React, { useMemo, useState, Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { StatCard } from '../components/StatCard';
import { Spacing, Radius } from '../constants/theme';
import { groupLogsByWeek, groupLogsByMonth, formatHoursDecimal } from '../utils/time';
import dayjs from 'dayjs';

const SCREEN_WIDTH = Dimensions.get('window').width;

type Tab = 'weekly' | 'monthly';

// Catches react-native-svg / chart-kit crashes (e.g. font-weight lookup on iOS)
// without taking down the whole screen.
class ChartSafe extends Component<
  { children: React.ReactNode },
  { crashed: boolean }
> {
  state = { crashed: false };
  static getDerivedStateFromError() { return { crashed: true }; }
  render() {
    if (this.state.crashed) {
      return (
        <Text style={{ color: '#888', fontSize: 13, textAlign: 'center', padding: 16 }}>
          Chart unavailable — run{' '}
          <Text style={{ fontWeight: '700' }}>npx expo install react-native-svg</Text>
          {' '}to fix.
        </Text>
      );
    }
    return this.props.children;
  }
}

export const StatsScreen: React.FC = () => {
  const { logs } = useStore();
  const { colors, isDark } = useTheme();
  const [tab, setTab] = useState<Tab>('weekly');

  // ── WEEKLY DATA ───────────────────────────────────────────────

  const last7Days = useMemo(() => {
    const days: { label: string; hours: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = dayjs().subtract(i, 'day');
      const log = logs.find((l) => l.date === d.format('YYYY-MM-DD'));
      days.push({ label: d.format('ddd'), hours: log?.netProductiveHours ?? 0 });
    }
    return days;
  }, [logs]);

  // ── MONTHLY DATA ──────────────────────────────────────────────

  const last6Months = useMemo(() => {
    const months: { label: string; hours: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const m = dayjs().subtract(i, 'month');
      const key = m.format('YYYY-MM');
      const monthLogs = logs.filter((l) => l.date.startsWith(key));
      const total = monthLogs.reduce((s, l) => s + l.netProductiveHours, 0);
      months.push({ label: m.format('MMM'), hours: total });
    }
    return months;
  }, [logs]);

  // ── SUMMARY STATS ─────────────────────────────────────────────

  const allTime = useMemo(() => {
    const total = logs.reduce((s, l) => s + l.netProductiveHours, 0);
    const overtimeDays = logs.filter((l) => l.hasOvertime).length;
    const avgBreak = logs.length
      ? logs.reduce((s, l) => s + l.totalBreakMinutes, 0) / logs.length
      : 0;
    return { total, overtimeDays, avgBreak, days: logs.length };
  }, [logs]);

  // ── STREAK ────────────────────────────────────────────────────

  const streak = useMemo(() => {
    let count = 0;
    let d = dayjs();
    while (true) {
      const found = logs.find((l) => l.date === d.format('YYYY-MM-DD'));
      if (!found) break;
      count++;
      d = d.subtract(1, 'day');
    }
    return count;
  }, [logs]);

  const chartConfig = {
    backgroundColor: 'transparent',
    backgroundGradientFrom: colors.bgCard,
    backgroundGradientTo: colors.bgCard,
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(${isDark ? '124,110,250' : '108,99,255'},${opacity})`,
    labelColor: () => colors.textSecondary,
    barPercentage: 0.6,
    propsForBackgroundLines: { stroke: colors.border },
  };

  const weeklyData = {
    labels: last7Days.map((d) => d.label),
    datasets: [{ data: last7Days.map((d) => parseFloat(d.hours.toFixed(2))) }],
  };

  const monthlyData = {
    labels: last6Months.map((m) => m.label),
    datasets: [{ data: last6Months.map((m) => parseFloat(m.hours.toFixed(1))) }],
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* All-time stats */}
        <View style={styles.statsGrid}>
          <StatCard label="Total Days" value={String(allTime.days)} sublabel="logged" accent style={styles.card} />
          <StatCard label="Total Hours" value={formatHoursDecimal(allTime.total)} sublabel="net" style={styles.card} />
        </View>
        <View style={styles.statsGrid}>
          <StatCard label="Overtime Days" value={String(allTime.overtimeDays)} color={allTime.overtimeDays > 0 ? colors.warning : colors.success} style={styles.card} />
          <StatCard label="Avg Break" value={`${allTime.avgBreak.toFixed(0)} min`} sublabel="per shift" style={styles.card} />
        </View>

        {/* Streak */}
        <View style={[styles.streakCard, { backgroundColor: colors.primaryGlow, borderColor: colors.primary + '40' }]}>
          <Text style={[styles.streakEmoji]}>🔥</Text>
          <View>
            <Text style={[styles.streakValue, { color: colors.primary }]}>{streak} day{streak !== 1 ? 's' : ''}</Text>
            <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>current attendance streak</Text>
          </View>
        </View>

        {/* Tab Switcher */}
        <View style={[styles.tabRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          {(['weekly', 'monthly'] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.tabBtn,
                { backgroundColor: tab === t ? colors.primary : 'transparent' },
              ]}
              onPress={() => setTab(t)}
            >
              <Text style={{ color: tab === t ? '#fff' : colors.textSecondary, fontWeight: '700', fontSize: 13 }}>
                {t === 'weekly' ? '7 Days' : '6 Months'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bar Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            {tab === 'weekly' ? 'Daily Hours (Last 7 Days)' : 'Monthly Hours (Last 6 Months)'}
          </Text>
          <ChartSafe>
            <BarChart
              data={tab === 'weekly' ? weeklyData : monthlyData}
              width={SCREEN_WIDTH - Spacing.md * 2 - 32}
              height={200}
              chartConfig={chartConfig}
              style={{ borderRadius: 8 }}
              showValuesOnTopOfBars
              yAxisLabel=""
              yAxisSuffix="h"
              fromZero
            />
          </ChartSafe>
        </View>

        {/* Day Distribution */}
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Hours Distribution</Text>
          {last7Days.map((d, i) => {
            const pct = d.hours > 0 ? Math.min(d.hours / 10, 1) : 0;
            return (
              <View key={i} style={styles.barRow}>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{d.label}</Text>
                <View style={[styles.barTrack, { backgroundColor: colors.bgElevated }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${pct * 100}%`,
                        backgroundColor: d.hours > 8 ? colors.warning : colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barValue, { color: colors.text }]}>
                  {d.hours > 0 ? d.hours.toFixed(1) + 'h' : '--'}
                </Text>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  card: { flex: 1 },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  streakEmoji: { fontSize: 32 },
  streakValue: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  streakLabel: { fontSize: 12, fontWeight: '500' },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 4,
    marginBottom: Spacing.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  chartCard: {
    marginHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  chartTitle: { fontSize: 13, fontWeight: '700', marginBottom: 12, letterSpacing: -0.2 },
  section: {
    marginHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 14, letterSpacing: -0.2 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  barLabel: { width: 30, fontSize: 12, fontWeight: '600' },
  barTrack: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barValue: { width: 36, fontSize: 12, fontWeight: '700', textAlign: 'right' },
});