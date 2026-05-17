// src/screens/LogsScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
} from 'react-native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { ShiftCard } from '../components/StatCard';
import { ShiftLog } from '../types';
import { Spacing, Radius } from '../constants/theme';
import dayjs from 'dayjs';
import { formatHoursDecimal } from '../utils/time';
import { ActionButton } from '../components/ActionButton';

type SortOrder = 'newest' | 'oldest';
type FilterRange = 'all' | 'week' | 'month';

export const LogsScreen: React.FC = () => {
  const { logs, deleteLog, editLog } = useStore();
  const { colors } = useTheme();

  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [filterRange, setFilterRange] = useState<FilterRange>('all');
  const [selectedLog, setSelectedLog] = useState<ShiftLog | null>(null);
  const [detailModal, setDetailModal] = useState(false);
  const [noteEditText, setNoteEditText] = useState('');

  const filtered = useMemo(() => {
    let result = [...logs];

    // Filter by range
    if (filterRange === 'week') {
      const weekStart = dayjs().startOf('week');
      result = result.filter((l) => dayjs(l.date).isAfter(weekStart) || dayjs(l.date).isSame(weekStart, 'day'));
    } else if (filterRange === 'month') {
      const monthStart = dayjs().startOf('month');
      result = result.filter((l) => dayjs(l.date).isAfter(monthStart) || dayjs(l.date).isSame(monthStart, 'day'));
    }

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.date.includes(q) ||
          l.notes?.toLowerCase().includes(q) ||
          dayjs(l.date).format('MMMM D, YYYY').toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      const diff = dayjs(a.date).diff(dayjs(b.date));
      return sortOrder === 'newest' ? -diff : diff;
    });

    return result;
  }, [logs, search, sortOrder, filterRange]);

  // Summary stats for current filter
  const totalHours = filtered.reduce((s, l) => s + l.netProductiveHours, 0);
  const totalDays = filtered.length;

  const handleDelete = (log: ShiftLog) => {
    Alert.alert(
      'Delete Log',
      `Delete shift log for ${dayjs(log.date).format('MMMM D, YYYY')}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteLog(log.id),
        },
      ]
    );
  };

  const openDetail = (log: ShiftLog) => {
    setSelectedLog(log);
    setNoteEditText(log.notes ?? '');
    setDetailModal(true);
  };

  const saveNote = async () => {
    if (!selectedLog) return;
    await editLog({ ...selectedLog, notes: noteEditText });
    setDetailModal(false);
  };

  const renderHeader = () => (
    <View>
      {/* Summary */}
      <View style={[styles.summary, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.primary }]}>{totalDays}</Text>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Days</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{formatHoursDecimal(totalHours)}</Text>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total Hours</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.text }]}>
            {totalDays ? formatHoursDecimal(totalHours / totalDays) : '--'}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Avg/Day</Text>
        </View>
      </View>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <Text style={{ color: colors.textMuted }}>🔍</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search logs..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: colors.textMuted }}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        <View style={styles.chipRow}>
          {(['all', 'week', 'month'] as FilterRange[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filterRange === f ? colors.primary : colors.bgCard,
                  borderColor: filterRange === f ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFilterRange(f)}
            >
              <Text style={{ color: filterRange === f ? '#fff' : colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                {f === 'all' ? 'All Time' : f === 'week' ? 'This Week' : 'This Month'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          style={[styles.sortBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
          onPress={() => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'))}
        >
          <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
            {sortOrder === 'newest' ? '↓ Newest' : '↑ Oldest'}
          </Text>
        </TouchableOpacity>
      </View>

      {filtered.length === 0 && (
        <View style={styles.empty}>
          <Text style={[styles.emptyIcon, { color: colors.textMuted }]}>📋</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>No logs found</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
          <ShiftCard
            log={item}
            onPress={() => openDetail(item)}
            onLongPress={() => handleDelete(item)}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      />

      {/* Detail Modal */}
      <Modal visible={detailModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgElevated }]}>
            {selectedLog && (
              <>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {dayjs(selectedLog.date).format('dddd, MMMM D, YYYY')}
                </Text>

                <View style={styles.detailGrid}>
                  <DetailRow label="Time In" value={selectedLog.timeIn ? dayjs(selectedLog.timeIn).format('h:mm:ss A') : '--'} colors={colors} />
                  <DetailRow label="Time Out" value={selectedLog.timeOut ? dayjs(selectedLog.timeOut).format('h:mm:ss A') : '--'} colors={colors} />
                  <DetailRow label="Total Worked" value={formatHoursDecimal(selectedLog.totalWorkedHours)} colors={colors} />
                  <DetailRow label="Break Time" value={`${selectedLog.totalBreakMinutes.toFixed(0)} min`} colors={colors} />
                  <DetailRow label="Net Hours" value={formatHoursDecimal(selectedLog.netProductiveHours)} colors={colors} accent />
                  <DetailRow label="Overtime" value={selectedLog.hasOvertime ? 'Yes ⚠' : 'No'} colors={colors} warn={selectedLog.hasOvertime} />
                </View>

                <Text style={[styles.noteLabel, { color: colors.textSecondary }]}>Notes</Text>
                <TextInput
                  value={noteEditText}
                  onChangeText={setNoteEditText}
                  placeholder="Add a note..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  style={[styles.noteInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgCard }]}
                />

                <View style={styles.modalBtns}>
                  <ActionButton label="Close" onPress={() => setDetailModal(false)} variant="ghost" style={{ flex: 1 }} />
                  <ActionButton label="Save Note" onPress={saveNote} variant="primary" style={{ flex: 1 }} />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const DetailRow: React.FC<{ label: string; value: string; colors: any; accent?: boolean; warn?: boolean }> = ({
  label, value, colors, accent, warn
}) => (
  <View style={detailStyles.row}>
    <Text style={[detailStyles.label, { color: colors.textMuted }]}>{label}</Text>
    <Text style={[detailStyles.value, { color: warn ? colors.warning : accent ? colors.primary : colors.text }]}>{value}</Text>
  </View>
);

const detailStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  label: { fontSize: 13, fontWeight: '500' },
  value: { fontSize: 13, fontWeight: '700' },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  summary: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: { alignItems: 'center', flex: 1 },
  summaryValue: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  summaryLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 },
  divider: { width: 1, height: 36 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '500' },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: 8,
  },
  chipRow: { flexDirection: 'row', gap: 6, flex: 1 },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  sortBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 14, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16, letterSpacing: -0.5 },
  detailGrid: { marginBottom: 16 },
  noteLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  noteInput: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalBtns: { flexDirection: 'row', gap: Spacing.sm },
});