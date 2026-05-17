// src/types/index.ts

export interface BreakEntry {
  start: string; // ISO timestamp
  end: string | null; // ISO timestamp or null if break is ongoing
  durationMinutes: number;
}

export interface ShiftLog {
  id: string;
  date: string; // YYYY-MM-DD
  timezone: string; // e.g. "Asia/Manila"
  timeIn: string | null; // ISO timestamp
  breaks: BreakEntry[];
  timeOut: string | null; // ISO timestamp
  totalWorkedHours: number;
  totalBreakMinutes: number;
  netProductiveHours: number;
  notes?: string;
  isComplete: boolean;
  hasOvertime: boolean;
}

export type ShiftStatus =
  | "idle" // Not clocked in
  | "working" // Clocked in, working
  | "on_break" // On a break
  | "finished"; // Clocked out

export interface ActiveShift {
  status: ShiftStatus;
  timeIn: string | null;
  breaks: BreakEntry[];
  currentBreakStart: string | null;
  currentBreakIndex: number; // 0 or 1
  pendingNote: string; // saved mid-shift, attached to log on Time Out
}

export interface AppSettings {
  employeeName: string;
  overtimeThresholdHours: number; // default 8
  maxBreakMinutes: number; // default 15
  theme: "light" | "dark" | "system";
  notificationsEnabled: boolean;
  reminderTimeOut: boolean;
  reminderBreak: boolean;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  totalHours: number;
  totalDays: number;
  avgHoursPerDay: number;
  overtimeDays: number;
}

export interface MonthlyStats {
  month: string; // YYYY-MM
  totalHours: number;
  totalDays: number;
  avgHoursPerDay: number;
  overtimeDays: number;
  avgBreakMinutes: number;
}
