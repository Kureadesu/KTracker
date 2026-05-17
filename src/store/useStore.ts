// src/store/useStore.ts
import dayjs from "dayjs";
import { create } from "zustand";
import { StorageService } from "./../services/storage";
import { ActiveShift, AppSettings, ShiftLog } from "../types";

interface AppState {
  // Active shift
  activeShift: ActiveShift;

  // Logs
  logs: ShiftLog[];

  // Settings
  settings: AppSettings;

  // Theme (resolved)
  isDark: boolean;

  // Actions
  timeIn: () => Promise<void>;
  startBreak: () => Promise<void>;
  endBreak: () => Promise<void>;
  timeOut: () => Promise<void>;
  addNote: (note: string) => Promise<void>;

  // Log management
  loadLogs: () => Promise<void>;
  deleteLog: (id: string) => Promise<void>;
  editLog: (log: ShiftLog) => Promise<void>;
  restoreUnfinishedShift: (shift: ActiveShift) => void;

  // Settings
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setTheme: (isDark: boolean) => void;

  // Backup
  exportBackup: () => Promise<string>;
  importBackup: (json: string) => Promise<void>;
}

const DEFAULT_ACTIVE_SHIFT: ActiveShift = {
  status: "idle",
  timeIn: null,
  breaks: [],
  currentBreakStart: null,
  currentBreakIndex: 0,
  pendingNote: "",
};

const DEFAULT_SETTINGS: AppSettings = {
  employeeName: "",
  overtimeThresholdHours: 8,
  maxBreakMinutes: 15,
  theme: "system",
  notificationsEnabled: true,
  reminderTimeOut: true,
  reminderBreak: true,
};

export const useStore = create<AppState>((set, get) => ({
  activeShift: DEFAULT_ACTIVE_SHIFT,
  logs: [],
  settings: DEFAULT_SETTINGS,
  isDark: true,

  // ── SHIFT ACTIONS ──────────────────────────────────────────

  timeIn: async () => {
    const now = dayjs().toISOString();
    const newShift: ActiveShift = {
      status: "working",
      timeIn: now,
      breaks: [],
      currentBreakStart: null,
      currentBreakIndex: 0,
      pendingNote: "",
    };
    set({ activeShift: newShift });
    await StorageService.saveActiveShift(newShift);
  },

  startBreak: async () => {
    const { activeShift } = get();
    if (activeShift.status !== "working") return;
    if (activeShift.breaks.length >= 2) return; // Max 2 breaks

    const now = dayjs().toISOString();
    const updatedShift: ActiveShift = {
      ...activeShift,
      status: "on_break",
      currentBreakStart: now,
      currentBreakIndex: activeShift.breaks.length,
    };
    set({ activeShift: updatedShift });
    await StorageService.saveActiveShift(updatedShift);
  },

  endBreak: async () => {
    const { activeShift } = get();
    if (activeShift.status !== "on_break" || !activeShift.currentBreakStart)
      return;

    const now = dayjs().toISOString();
    const durationMinutes = dayjs(now).diff(
      dayjs(activeShift.currentBreakStart),
      "minute",
      true,
    );

    const newBreak = {
      start: activeShift.currentBreakStart,
      end: now,
      durationMinutes: Math.round(durationMinutes * 10) / 10,
    };

    const updatedShift: ActiveShift = {
      ...activeShift,
      status: "working",
      breaks: [...activeShift.breaks, newBreak],
      currentBreakStart: null,
    };
    set({ activeShift: updatedShift });
    await StorageService.saveActiveShift(updatedShift);
  },

  timeOut: async () => {
    const { activeShift, logs, settings } = get();
    if (!activeShift.timeIn) return;

    const now = dayjs().toISOString();
    const totalBreakMinutes = activeShift.breaks.reduce(
      (sum, b) => sum + b.durationMinutes,
      0,
    );
    const totalWorkedHours = dayjs(now).diff(
      dayjs(activeShift.timeIn),
      "hour",
      true,
    );
    const netProductiveHours = totalWorkedHours - totalBreakMinutes / 60;
    const hasOvertime = netProductiveHours > settings.overtimeThresholdHours;

    const log: ShiftLog = {
      id: `shift_${Date.now()}`,
      date: dayjs(activeShift.timeIn).format("YYYY-MM-DD"),
      timezone: dayjs.tz?.guess?.() ?? "UTC",
      timeIn: activeShift.timeIn,
      breaks: activeShift.breaks,
      timeOut: now,
      totalWorkedHours: Math.round(totalWorkedHours * 100) / 100,
      totalBreakMinutes: Math.round(totalBreakMinutes * 10) / 10,
      netProductiveHours: Math.round(netProductiveHours * 100) / 100,
      notes: activeShift.pendingNote.trim() || undefined,
      isComplete: true,
      hasOvertime,
    };

    const newLogs = [log, ...logs];
    set({ logs: newLogs, activeShift: DEFAULT_ACTIVE_SHIFT });
    await StorageService.saveLogs(newLogs);
    await StorageService.saveActiveShift(DEFAULT_ACTIVE_SHIFT);
  },

  addNote: async (note: string) => {
    const updatedShift: ActiveShift = {
      ...get().activeShift,
      pendingNote: note,
    };
    set({ activeShift: updatedShift });
    await StorageService.saveActiveShift(updatedShift);
  },

  // ── LOG MANAGEMENT ────────────────────────────────────────

  loadLogs: async () => {
    const logs = await StorageService.loadLogs();
    const activeShift = await StorageService.loadActiveShift();
    set({ logs, activeShift: activeShift ?? DEFAULT_ACTIVE_SHIFT });
  },

  deleteLog: async (id: string) => {
    const newLogs = get().logs.filter((l) => l.id !== id);
    set({ logs: newLogs });
    await StorageService.saveLogs(newLogs);
  },

  editLog: async (log: ShiftLog) => {
    const newLogs = get().logs.map((l) => (l.id === log.id ? log : l));
    set({ logs: newLogs });
    await StorageService.saveLogs(newLogs);
  },

  restoreUnfinishedShift: (shift: ActiveShift) => {
    set({ activeShift: shift });
  },

  // ── SETTINGS ─────────────────────────────────────────────

  loadSettings: async () => {
    const settings = await StorageService.loadSettings();
    set({ settings: settings ?? DEFAULT_SETTINGS });
  },

  updateSettings: async (partial: Partial<AppSettings>) => {
    const newSettings = { ...get().settings, ...partial };
    set({ settings: newSettings });
    await StorageService.saveSettings(newSettings);
  },

  setTheme: (isDark: boolean) => {
    set({ isDark });
  },

  // ── BACKUP ────────────────────────────────────────────────

  exportBackup: async () => {
    const { logs, settings } = get();
    const backup = {
      logs,
      settings,
      exportedAt: new Date().toISOString(),
      version: "1.0.0",
    };
    return JSON.stringify(backup, null, 2);
  },

  importBackup: async (json: string) => {
    const backup = JSON.parse(json);
    if (backup.logs) {
      await StorageService.saveLogs(backup.logs);
      set({ logs: backup.logs });
    }
    if (backup.settings) {
      await StorageService.saveSettings(backup.settings);
      set({ settings: backup.settings });
    }
  },
}));
