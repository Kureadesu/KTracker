// src/screens/HomeScreen.tsx
import dayjs from "dayjs";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { ActionButton } from "..//components/ActionButton";
import { ClockDisplay } from "..//components/ClockDisplay";
import { StatCard } from "..//components/StatCard";
import { StatusBanner } from "..//components/StatusBanner";
import { Radius, Spacing } from "..//constants/theme";
import { useElapsed } from "..//hooks/useClock";
import { useTheme } from "..//hooks/useTheme";
import { showError, showInfo, showSuccess } from "..//services/toast";
import { useStore } from "..//store/useStore";
import { formatHoursDecimal } from "..//utils/time";

export const HomeScreen: React.FC = () => {
  const {
    activeShift,
    logs,
    settings,
    timeIn,
    startBreak,
    endBreak,
    timeOut,
    addNote,
  } = useStore();
  const { colors, isDark } = useTheme();
  const [noteModal, setNoteModal] = useState(false);
  // Pre-fill with any note already saved to the active shift
  const [noteText, setNoteText] = useState(activeShift.pendingNote ?? "");

  const workElapsed = useElapsed(
    activeShift.status !== "idle" ? activeShift.timeIn : null,
  );

  // Today's stats
  const today = dayjs().format("YYYY-MM-DD");
  const todayLog = logs.find((l) => l.date === today);

  // Weekly hours
  const weekStart = dayjs().startOf("week");
  const weekLogs = logs.filter(
    (l) =>
      dayjs(l.date).isSame(weekStart, "week") ||
      dayjs(l.date).isAfter(weekStart),
  );
  const weekHours = weekLogs.reduce((s, l) => s + l.netProductiveHours, 0);

  // Total breaks used
  const breaksUsed = activeShift.breaks.length;
  const totalBreakMins = activeShift.breaks.reduce(
    (s, b) => s + b.durationMinutes,
    0,
  );

  const handleTimeIn = async () => {
    if (activeShift.status !== "idle") return;
    try {
      await timeIn();
      showSuccess("Clocked In", `Shift started at ${dayjs().format("h:mm A")}`);
    } catch (e) {
      showError("Clock In Failed", String(e));
    }
  };

  const handleBreak = async () => {
    if (activeShift.status === "working") {
      if (breaksUsed >= 2) {
        showInfo("No Breaks Left", "Both 15-minute breaks have been used.");
        return;
      }
      try {
        await startBreak();
        showInfo(
          `Break ${breaksUsed + 1} Started`,
          `${settings.maxBreakMinutes} min allowed`,
        );
      } catch (e) {
        showError("Break Failed", String(e));
      }
    } else if (activeShift.status === "on_break") {
      try {
        await endBreak();
        // activeShift updates after endBreak, so read the last break from the upcoming state
        showSuccess("Break Ended", "Back to work!");
      } catch (e) {
        showError("Break Failed", String(e));
      }
    }
  };

  const handleTimeOut = async () => {
    Alert.alert("Clock Out", "Are you sure you want to clock out now?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clock Out",
        style: "destructive",
        onPress: async () => {
          try {
            await timeOut();
            showSuccess(
              "Clocked Out",
              `Shift ended at ${dayjs().format("h:mm A")}`,
            );
          } catch (e) {
            showError("Clock Out Failed", String(e));
          }
        },
      },
    ]);
  };

  const handleSaveNote = async () => {
    try {
      await addNote(noteText);
      setNoteModal(false);
      showSuccess(
        "Note Saved",
        noteText.trim() ? "Shift note saved." : "Note cleared.",
      );
    } catch (e) {
      showError("Save Failed", String(e));
    }
  };

  const handleOpenNote = () => {
    // Sync local input with whatever is currently stored
    setNoteText(activeShift.pendingNote ?? "");
    setNoteModal(true);
  };

  const getBreakButtonLabel = () => {
    if (activeShift.status === "on_break") return "End Break";
    if (breaksUsed >= 2) return "Breaks Used";
    return `Start Break ${breaksUsed + 1}`;
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Gradient */}
        <LinearGradient
          colors={
            isDark
              ? ["rgba(124,110,250,0.15)", "transparent"]
              : ["rgba(108,99,255,0.08)", "transparent"]
          }
          style={styles.headerGradient}
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                {getGreeting()}
              </Text>
              <Text style={[styles.name, { color: colors.text }]}>
                {settings.employeeName || "Welcome back!"}
              </Text>
            </View>
            <View
              style={[styles.avatar, { backgroundColor: colors.primaryGlow }]}
            >
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {(settings.employeeName?.[0] ?? "T").toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Live Clock */}
          <ClockDisplay />
        </LinearGradient>

        {/* Status Banner */}
        <StatusBanner
          status={activeShift.status}
          timeIn={activeShift.timeIn}
          currentBreakStart={activeShift.currentBreakStart}
          maxBreakMinutes={settings.maxBreakMinutes}
        />

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            label="Today"
            value={
              todayLog
                ? formatHoursDecimal(todayLog.netProductiveHours)
                : workElapsed.totalSeconds > 0
                  ? workElapsed.displayShort
                  : "--"
            }
            sublabel="net hours"
            accent
            style={{ marginLeft: Spacing.md }}
          />
          <StatCard
            label="This Week"
            value={formatHoursDecimal(weekHours)}
            sublabel={`${weekLogs.length} days`}
            style={{ marginRight: Spacing.md }}
          />
        </View>

        {/* Break Info */}
        {activeShift.status !== "idle" && (
          <View
            style={[
              styles.breakInfo,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.breakTitle, { color: colors.textSecondary }]}>
              Break Usage
            </Text>
            <View style={styles.breakDots}>
              {[0, 1].map((i) => {
                const used = i < breaksUsed;
                const active =
                  activeShift.status === "on_break" && i === breaksUsed;
                return (
                  <View
                    key={i}
                    style={[
                      styles.breakDot,
                      {
                        backgroundColor: active
                          ? colors.warning
                          : used
                            ? colors.success
                            : colors.bgElevated,
                        borderColor: active
                          ? colors.warning
                          : used
                            ? colors.success
                            : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}
                    >
                      {active ? "▶" : used ? "✓" : String(i + 1)}
                    </Text>
                  </View>
                );
              })}
              <Text style={[styles.breakMins, { color: colors.textMuted }]}>
                {totalBreakMins.toFixed(0)} / {settings.maxBreakMinutes * 2} min
                used
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          {/* Time In */}
          <ActionButton
            label="Time In"
            sublabel={
              activeShift.timeIn
                ? `Clocked in at ${dayjs(activeShift.timeIn).format("h:mm A")}`
                : "Start your shift"
            }
            onPress={handleTimeIn}
            variant="success"
            disabled={activeShift.status !== "idle"}
            large
            style={styles.btn}
          />

          {/* Break buttons */}
          <View style={styles.row}>
            <ActionButton
              label={getBreakButtonLabel()}
              sublabel={
                activeShift.status === "on_break"
                  ? "Return to work"
                  : `${settings.maxBreakMinutes} min allowed`
              }
              onPress={handleBreak}
              variant={activeShift.status === "on_break" ? "warning" : "ghost"}
              disabled={
                activeShift.status === "idle" ||
                activeShift.status === "finished" ||
                (activeShift.status === "working" && breaksUsed >= 2)
              }
              style={styles.halfBtn}
            />

            {/* Time Out */}
            <ActionButton
              label="Time Out"
              sublabel="End your shift"
              onPress={handleTimeOut}
              variant="danger"
              disabled={
                activeShift.status !== "working" &&
                activeShift.status !== "on_break"
              }
              style={styles.halfBtn}
            />
          </View>

          {/* Add / Edit Note */}
          {activeShift.status !== "idle" && (
            <TouchableOpacity
              style={[
                styles.noteBtn,
                {
                  borderColor: activeShift.pendingNote
                    ? colors.primary
                    : colors.border,
                },
              ]}
              onPress={handleOpenNote}
            >
              <Text
                style={[
                  styles.noteBtnText,
                  {
                    color: activeShift.pendingNote
                      ? colors.primary
                      : colors.textSecondary,
                  },
                ]}
              >
                {activeShift.pendingNote
                  ? `📝 ${activeShift.pendingNote}`
                  : "📝 Add shift note..."}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Today's Break Timeline */}
        {activeShift.breaks.length > 0 && (
          <View
            style={[
              styles.section,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Break Log
            </Text>
            {activeShift.breaks.map((b, i) => (
              <View key={i} style={styles.breakRow}>
                <View
                  style={[
                    styles.breakBullet,
                    { backgroundColor: colors.warning },
                  ]}
                />
                <Text
                  style={[styles.breakRowText, { color: colors.textSecondary }]}
                >
                  Break {i + 1}: {dayjs(b.start).format("h:mm A")} →{" "}
                  {b.end ? dayjs(b.end).format("h:mm A") : "Ongoing"} ·{" "}
                  <Text
                    style={{
                      color:
                        b.durationMinutes > settings.maxBreakMinutes
                          ? colors.danger
                          : colors.success,
                    }}
                  >
                    {b.durationMinutes.toFixed(0)} min
                    {b.durationMinutes > settings.maxBreakMinutes ? " ⚠" : ""}
                  </Text>
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Note Modal */}
      <Modal visible={noteModal} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView
              style={styles.modalKeyboardAvoid}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
            >
              <TouchableWithoutFeedback onPress={() => {}}>
                <View
                  style={[
                    styles.modalCard,
                    { backgroundColor: colors.bgElevated },
                  ]}
                >
                  <Text style={[styles.modalTitle, { color: colors.text }]}>
                    Shift Note
                  </Text>
                  <TextInput
                    value={noteText}
                    onChangeText={setNoteText}
                    placeholder="Accomplishments, issues, reminders..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={5}
                    style={[
                      styles.noteInput,
                      {
                        color: colors.text,
                        borderColor: colors.border,
                        backgroundColor: colors.bgCard,
                      },
                    ]}
                  />
                  <View style={styles.modalButtons}>
                    <ActionButton
                      label="Cancel"
                      onPress={() => setNoteModal(false)}
                      variant="ghost"
                      style={{ flex: 1 }}
                    />
                    <ActionButton
                      label="Save"
                      onPress={handleSaveNote}
                      variant="primary"
                      style={{ flex: 1 }}
                    />
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning,";
  if (h < 17) return "Good afternoon,";
  return "Good evening,";
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  modalKeyboardAvoid: { flex: 1, justifyContent: "center" },
  content: { paddingBottom: 32 },
  headerGradient: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  greeting: { fontSize: 13, fontWeight: "500" },
  name: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 18, fontWeight: "800" },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  breakInfo: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  breakTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  breakDots: { flexDirection: "row", alignItems: "center", gap: 8 },
  breakDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  breakMins: { fontSize: 12, fontWeight: "500", marginLeft: 8 },
  actions: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  btn: { width: "100%" },
  row: { flexDirection: "row", gap: Spacing.sm },
  halfBtn: { flex: 1 },
  noteBtn: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: 14,
    borderStyle: "dashed",
    alignItems: "center",
  },
  noteBtnText: { fontSize: 13, fontWeight: "500" },
  section: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  breakRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  breakBullet: { width: 6, height: 6, borderRadius: 3 },
  breakRowText: { fontSize: 13, fontWeight: "500", flex: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 16 },
  noteInput: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontSize: 14,
    lineHeight: 22,
    minHeight: 120,
    textAlignVertical: "top",
    marginBottom: 16,
  },
  modalButtons: { flexDirection: "row", gap: Spacing.sm },
});
