// src/screens/SettingsScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Switch,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { ActionButton } from '../components/ActionButton';
import { Spacing, Radius } from '../constants/theme';
import { StorageService } from '../services/storage';
import { generateMockLogs } from '../utils/time';
import dayjs from 'dayjs';

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, logs, loadLogs } = useStore();
  const { colors, isDark } = useTheme();

  const [name, setName] = useState(settings.employeeName);
  const [nameSaved, setNameSaved] = useState(true);

  const handleSaveName = async () => {
    await updateSettings({ employeeName: name });
    setNameSaved(true);
  };

  const handleThemeChange = async (value: 'light' | 'dark' | 'system') => {
    await updateSettings({ theme: value });
  };

  const handleLoadMockData = async () => {
    Alert.alert(
      'Load Sample Data',
      'This will add 10 sample shift logs for testing. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load',
          onPress: async () => {
            const mock = generateMockLogs();
            const merged = [...mock.filter((m) => !logs.find((l) => l.date === m.date)), ...logs];
            await StorageService.saveLogs(merged as any);
            await loadLogs();
          },
        },
      ]
    );
  };

  const handleClearAll = async () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete ALL shift logs and reset the app. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await StorageService.clearAll();
            await loadLogs();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>

        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        </View>

        {/* Profile */}
        <SectionHeader title="PROFILE" colors={colors} />
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Employee Name</Text>
          <View style={styles.nameRow}>
            <TextInput
              value={name}
              onChangeText={(v) => { setName(v); setNameSaved(false); }}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              style={[styles.nameInput, { color: colors.text, borderColor: nameSaved ? colors.border : colors.primary }]}
            />
            {!nameSaved && (
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={handleSaveName}
              >
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Appears on exported timesheets
          </Text>
        </View>

        {/* Work Policy */}
        <SectionHeader title="WORK POLICY" colors={colors} />
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <SettingRow
            label="Overtime Threshold"
            value={`${settings.overtimeThresholdHours}h`}
            colors={colors}
          >
            <StepControl
              value={settings.overtimeThresholdHours}
              min={1}
              max={16}
              onChange={(v) => updateSettings({ overtimeThresholdHours: v })}
              colors={colors}
            />
          </SettingRow>
          <Divider colors={colors} />
          <SettingRow
            label="Max Break Duration"
            value={`${settings.maxBreakMinutes} min`}
            colors={colors}
          >
            <StepControl
              value={settings.maxBreakMinutes}
              min={5}
              max={60}
              step={5}
              onChange={(v) => updateSettings({ maxBreakMinutes: v })}
              colors={colors}
            />
          </SettingRow>
        </View>

        {/* Appearance */}
        <SectionHeader title="APPEARANCE" colors={colors} />
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          {(['system', 'dark', 'light'] as const).map((t, i, arr) => (
            <React.Fragment key={t}>
              <TouchableOpacity
                style={styles.themeRow}
                onPress={() => handleThemeChange(t)}
              >
                <Text style={[styles.themeLabel, { color: colors.text }]}>
                  {t === 'system' ? '🌗 Follow System' : t === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}
                </Text>
                <View style={[styles.radio, { borderColor: settings.theme === t ? colors.primary : colors.border }]}>
                  {settings.theme === t && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
                </View>
              </TouchableOpacity>
              {i < arr.length - 1 && <Divider colors={colors} />}
            </React.Fragment>
          ))}
        </View>

        {/* Notifications */}
        <SectionHeader title="NOTIFICATIONS" colors={colors} />
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <ToggleRow
            label="Enable Notifications"
            value={settings.notificationsEnabled}
            onChange={(v) => updateSettings({ notificationsEnabled: v })}
            colors={colors}
          />
          <Divider colors={colors} />
          <ToggleRow
            label="Remind to Time Out"
            value={settings.reminderTimeOut}
            onChange={(v) => updateSettings({ reminderTimeOut: v })}
            colors={colors}
            disabled={!settings.notificationsEnabled}
          />
          <Divider colors={colors} />
          <ToggleRow
            label="Break Exceeded Alert"
            value={settings.reminderBreak}
            onChange={(v) => updateSettings({ reminderBreak: v })}
            colors={colors}
            disabled={!settings.notificationsEnabled}
          />
        </View>

        {/* Data */}
        <SectionHeader title="DATA" colors={colors} />
        <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>Shift Logs</Text>
            <Text style={[styles.dataValue, { color: colors.text }]}>{logs.length} records</Text>
          </View>
          <Divider colors={colors} />
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>First Entry</Text>
            <Text style={[styles.dataValue, { color: colors.text }]}>
              {logs.length ? dayjs(logs[logs.length - 1].date).format('MMM D, YYYY') : '--'}
            </Text>
          </View>
        </View>

        {/* Developer */}
        <SectionHeader title="DEVELOPER" colors={colors} />
        <View style={styles.devActions}>
          <ActionButton
            label="Load Sample Data"
            sublabel="Adds 10 mock shift logs"
            onPress={handleLoadMockData}
            variant="ghost"
          />
          <ActionButton
            label="Clear All Data"
            sublabel="Permanently deletes everything"
            onPress={handleClearAll}
            variant="danger"
          />
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: colors.primary }]}>TimeTracker</Text>
          <Text style={[styles.appVersion, { color: colors.textMuted }]}>Version 1.0.0 · Data stored locally</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  </TouchableWithoutFeedback>
</KeyboardAvoidingView>
  );
};

// ── Sub-components ────────────────────────────────────────────────────────────

const SectionHeader: React.FC<{ title: string; colors: any }> = ({ title, colors }) => (
  <Text style={[sectStyles.header, { color: colors.textMuted }]}>{title}</Text>
);

const Divider: React.FC<{ colors: any }> = ({ colors }) => (
  <View style={[sectStyles.divider, { backgroundColor: colors.border }]} />
);

const ToggleRow: React.FC<{
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  colors: any;
  disabled?: boolean;
}> = ({ label, value, onChange, colors, disabled }) => (
  <View style={sectStyles.toggleRow}>
    <Text style={[sectStyles.toggleLabel, { color: disabled ? colors.textMuted : colors.text }]}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      trackColor={{ false: colors.border, true: colors.primary + '80' }}
      thumbColor={value ? colors.primary : colors.bgElevated}
    />
  </View>
);

const SettingRow: React.FC<{ label: string; value: string; colors: any; children: React.ReactNode }> = ({
  label, value, colors, children
}) => (
  <View style={sectStyles.settingRow}>
    <View>
      <Text style={[sectStyles.settingLabel, { color: colors.text }]}>{label}</Text>
      <Text style={[sectStyles.settingValue, { color: colors.primary }]}>{value}</Text>
    </View>
    {children}
  </View>
);

const StepControl: React.FC<{
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  colors: any;
}> = ({ value, min, max, step = 1, onChange, colors }) => (
  <View style={sectStyles.stepRow}>
    <TouchableOpacity
      style={[sectStyles.stepBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
      onPress={() => value - step >= min && onChange(value - step)}
    >
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>−</Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={[sectStyles.stepBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
      onPress={() => value + step <= max && onChange(value + step)}
    >
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>+</Text>
    </TouchableOpacity>
  </View>
);

const sectStyles = StyleSheet.create({
  header: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginHorizontal: Spacing.lg,
    marginBottom: 6,
    marginTop: Spacing.lg,
  },
  divider: { height: 1, marginVertical: 2 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  toggleLabel: { fontSize: 14, fontWeight: '500' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  settingLabel: { fontSize: 14, fontWeight: '500' },
  settingValue: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  stepRow: { flexDirection: 'row', gap: 6 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: { padding: Spacing.lg, paddingBottom: 0 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.8 },
  section: {
    marginHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
  },
  fieldLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: Spacing.md, marginBottom: 8 },
  nameRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  nameInput: { flex: 1, borderWidth: 1.5, borderRadius: Radius.sm, padding: 10, fontSize: 15, fontWeight: '600' },
  saveBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: Radius.sm },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  hint: { fontSize: 11, fontWeight: '500', marginTop: 6, marginBottom: Spacing.md },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  themeLabel: { fontSize: 14, fontWeight: '500' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  dataLabel: { fontSize: 14, fontWeight: '500' },
  dataValue: { fontSize: 14, fontWeight: '700' },
  devActions: { marginHorizontal: Spacing.md, gap: Spacing.sm },
  appInfo: { alignItems: 'center', paddingVertical: Spacing.xl, gap: 4 },
  appName: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5 },
  appVersion: { fontSize: 12, fontWeight: '500' },
});