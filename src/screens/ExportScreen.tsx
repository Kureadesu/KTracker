// src/screens/ExportScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { ExportService } from '../services/export';
import { ActionButton } from '../components/ActionButton';
import { Spacing, Radius } from '../constants/theme';
import dayjs from 'dayjs';
import { formatHoursDecimal } from '../utils/time';

type DatePreset = 'week' | 'month' | 'all';

export const ExportScreen: React.FC = () => {
  const { logs, settings, exportBackup, importBackup } = useStore();
  const { colors } = useTheme();
  const [preset, setPreset] = useState<DatePreset>('week');
  const [loading, setLoading] = useState(false);

  const { dateFrom, dateTo, filteredLogs } = useMemo(() => {
    let from: string;
    let to = dayjs().format('YYYY-MM-DD');
    if (preset === 'week') from = dayjs().startOf('week').format('YYYY-MM-DD');
    else if (preset === 'month') from = dayjs().startOf('month').format('YYYY-MM-DD');
    else from = logs.length ? logs[logs.length - 1].date : dayjs().format('YYYY-MM-DD');

    const filtered = logs.filter((l) => l.date >= from && l.date <= to);
    return { dateFrom: from, dateTo: to, filteredLogs: filtered };
  }, [logs, preset]);

  const totalHours = filteredLogs.reduce((s, l) => s + l.netProductiveHours, 0);
  const overtimeDays = filteredLogs.filter((l) => l.hasOvertime).length;

  const handleExportPDF = async () => {
    if (filteredLogs.length === 0) {
      Alert.alert('No Data', 'No logs found for the selected period.');
      return;
    }
    setLoading(true);
    try {
      const uri = await ExportService.exportPDF(filteredLogs, settings, dateFrom, dateTo);
      if (uri) {
        await ExportService.shareFile(uri);
      } else {
        Alert.alert('Export Failed', 'Could not generate PDF. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExportBackup = async () => {
    setLoading(true);
    try {
      const json = await exportBackup();
      const uri = await ExportService.exportJSON(json);
      if (uri) {
        await ExportService.shareFile(uri);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Export Timesheet</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Generate a professional PDF or backup your data
          </Text>
        </View>

        {/* Date Range Presets */}
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>DATE RANGE</Text>
          {(['week', 'month', 'all'] as DatePreset[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.presetRow,
                {
                  backgroundColor: preset === p ? colors.primaryGlow : 'transparent',
                  borderColor: preset === p ? colors.primary : 'transparent',
                },
              ]}
              onPress={() => setPreset(p)}
            >
              <View>
                <Text style={[styles.presetLabel, { color: preset === p ? colors.primary : colors.text }]}>
                  {p === 'week' ? 'This Week' : p === 'month' ? 'This Month' : 'All Time'}
                </Text>
                <Text style={[styles.presetSub, { color: colors.textMuted }]}>
                  {p === 'week'
                    ? `${dayjs().startOf('week').format('MMM D')} – ${dayjs().format('MMM D, YYYY')}`
                    : p === 'month'
                    ? dayjs().format('MMMM YYYY')
                    : 'All recorded shifts'}
                </Text>
              </View>
              <View style={[styles.radio, { borderColor: preset === p ? colors.primary : colors.border }]}>
                {preset === p && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Preview */}
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>PREVIEW</Text>

          <View style={styles.previewGrid}>
            <PreviewStat label="Shifts" value={String(filteredLogs.length)} colors={colors} />
            <PreviewStat label="Total Hours" value={formatHoursDecimal(totalHours)} colors={colors} accent />
            <PreviewStat label="Avg/Day" value={filteredLogs.length ? formatHoursDecimal(totalHours / filteredLogs.length) : '--'} colors={colors} />
            <PreviewStat label="Overtime" value={`${overtimeDays} day${overtimeDays !== 1 ? 's' : ''}`} colors={colors} warn={overtimeDays > 0} />
          </View>

          {filteredLogs.length === 0 && (
            <Text style={[styles.noData, { color: colors.textMuted }]}>
              No logs in selected period
            </Text>
          )}
        </View>

        {/* Export Actions */}
        <View style={styles.actions}>
          <ActionButton
            label="Export as PDF"
            sublabel="Professional printable report"
            onPress={handleExportPDF}
            variant="primary"
            loading={loading}
            large
          />

          <View style={[styles.dividerRow, { borderColor: colors.border }]}>
            <Text style={[styles.dividerText, { color: colors.textMuted }]}>OR</Text>
          </View>

          <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>DATA BACKUP</Text>
            <Text style={[styles.backupDesc, { color: colors.textSecondary }]}>
              Export all your data as a JSON file for safekeeping or device migration.
            </Text>
            <ActionButton
              label="Export Backup (JSON)"
              sublabel={`${logs.length} shift logs`}
              onPress={handleExportBackup}
              variant="ghost"
              loading={loading}
              style={{ marginTop: 12 }}
            />
          </View>

          {/* Info */}
          <View style={[styles.infoBox, { backgroundColor: colors.infoBg, borderColor: colors.info + '40' }]}>
            <Text style={[styles.infoText, { color: colors.info }]}>
              ℹ All data is stored locally on your device. Exporting lets you save a copy or share your timesheet.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

interface PreviewStatProps {
  label: string;
  value: string;
  colors: any;
  accent?: boolean;
  warn?: boolean;
}

const PreviewStat: React.FC<PreviewStatProps> = ({ label, value, colors, accent, warn }) => (
  <View style={pvStyles.stat}>
    <Text style={[pvStyles.value, { color: warn ? colors.warning : accent ? colors.primary : colors.text }]}>
      {value}
    </Text>
    <Text style={[pvStyles.label, { color: colors.textMuted }]}>{label}</Text>
  </View>
);

const pvStyles = StyleSheet.create({
  stat: { alignItems: 'center', flex: 1 },
  value: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5, marginBottom: 2 },
  label: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.8, marginBottom: 4 },
  subtitle: { fontSize: 14, fontWeight: '500' },
  section: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  sectionTitle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  presetLabel: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  presetSub: { fontSize: 12, fontWeight: '500' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  previewGrid: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8 },
  noData: { textAlign: 'center', fontSize: 13, fontWeight: '500', paddingVertical: 8 },
  actions: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  dividerRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, marginVertical: 4 },
  dividerText: { fontSize: 11, fontWeight: '700', textAlign: 'center', width: '100%' },
  backupDesc: { fontSize: 13, fontWeight: '500', lineHeight: 20 },
  infoBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginTop: Spacing.sm },
  infoText: { fontSize: 12, fontWeight: '500', lineHeight: 18 },
});