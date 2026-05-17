// src/services/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ShiftLog, ActiveShift, AppSettings } from "../types";

const KEYS = {
  LOGS: "@timetracker_logs",
  ACTIVE_SHIFT: "@timetracker_active_shift",
  SETTINGS: "@timetracker_settings",
};

export const StorageService = {
  // ── LOGS ────────────────────────────────────────────────

  saveLogs: async (logs: ShiftLog[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
    } catch (e) {
      console.error("Failed to save logs", e);
    }
  },

  loadLogs: async (): Promise<ShiftLog[]> => {
    try {
      const raw = await AsyncStorage.getItem(KEYS.LOGS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to load logs", e);
      return [];
    }
  },

  // ── ACTIVE SHIFT ──────────────────────────────────────────

  saveActiveShift: async (shift: ActiveShift): Promise<void> => {
    try {
      await AsyncStorage.setItem(KEYS.ACTIVE_SHIFT, JSON.stringify(shift));
    } catch (e) {
      console.error("Failed to save active shift", e);
    }
  },

  loadActiveShift: async (): Promise<ActiveShift | null> => {
    try {
      const raw = await AsyncStorage.getItem(KEYS.ACTIVE_SHIFT);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error("Failed to load active shift", e);
      return null;
    }
  },

  // ── SETTINGS ─────────────────────────────────────────────

  saveSettings: async (settings: AppSettings): Promise<void> => {
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings", e);
    }
  },

  loadSettings: async (): Promise<AppSettings | null> => {
    try {
      const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error("Failed to load settings", e);
      return null;
    }
  },

  // ── CLEAR ALL ────────────────────────────────────────────

  clearAll: async (): Promise<void> => {
    try {
      await AsyncStorage.multiRemove(Object.values(KEYS));
    } catch (e) {
      console.error("Failed to clear storage", e);
    }
  },
};
