// src/utils/time.ts
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import weekOfYear from "dayjs/plugin/weekOfYear";

dayjs.extend(duration);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(weekOfYear);

export const formatTimeDisplay = (iso: string | null): string => {
  if (!iso) return "--:-- --";
  return dayjs(iso).format("hh:mm A");
};

export const formatDate = (iso: string): string =>
  dayjs(iso).format("ddd, MMM D");

export const formatFullDate = (iso: string): string =>
  dayjs(iso).format("dddd, MMMM D, YYYY");

export const formatLiveClock = (date: Date): string =>
  dayjs(date).format("hh:mm:ss A");

export const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
};

export const formatHoursDecimal = (hours: number): string => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
};

export const getElapsedMinutes = (startIso: string): number => {
  return dayjs().diff(dayjs(startIso), "minute", true);
};

export const getElapsedSeconds = (startIso: string): number => {
  return dayjs().diff(dayjs(startIso), "second");
};

export const formatElapsed = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
};

export const getWeekRange = (date: dayjs.Dayjs) => {
  const start = date.startOf("week");
  const end = date.endOf("week");
  return { start: start.format("YYYY-MM-DD"), end: end.format("YYYY-MM-DD") };
};

export const groupLogsByWeek = <T extends { date: string }>(logs: T[]) => {
  const groups: Record<string, T[]> = {};
  for (const log of logs) {
    const week = dayjs(log.date).startOf("week").format("YYYY-MM-DD");
    if (!groups[week]) groups[week] = [];
    groups[week].push(log);
  }
  return groups;
};

export const groupLogsByMonth = <T extends { date: string }>(logs: T[]) => {
  const groups: Record<string, T[]> = {};
  for (const log of logs) {
    const month = dayjs(log.date).format("YYYY-MM");
    if (!groups[month]) groups[month] = [];
    groups[month].push(log);
  }
  return groups;
};

export const getTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

export const getTimezoneOffset = (): string => {
  const offset = -new Date().getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const h = String(Math.floor(Math.abs(offset) / 60)).padStart(2, "0");
  const m = String(Math.abs(offset) % 60).padStart(2, "0");
  return `GMT${sign}${h}:${m}`;
};

// Generate mock data for testing
export const generateMockLogs = () => {
  const logs = [];
  for (let i = 13; i >= 0; i--) {
    if (i % 7 === 0 || i % 7 === 6) continue; // Skip weekends
    const date = dayjs().subtract(i, "day");
    const timeIn = date.hour(8).minute(Math.floor(Math.random() * 30));
    const timeOut = date.hour(17).minute(Math.floor(Math.random() * 30));
    const b1Start = date.hour(10).minute(30);
    const b1End = b1Start.add(15, "minute");
    const b2Start = date.hour(13).minute(0);
    const b2End = b2Start.add(15, "minute");
    const totalBreak = 30;
    const totalWorked = timeOut.diff(timeIn, "hour", true);
    const net = totalWorked - totalBreak / 60;

    logs.push({
      id: `mock_${i}`,
      date: date.format("YYYY-MM-DD"),
      timezone: getTimezone(),
      timeIn: timeIn.toISOString(),
      breaks: [
        {
          start: b1Start.toISOString(),
          end: b1End.toISOString(),
          durationMinutes: 15,
        },
        {
          start: b2Start.toISOString(),
          end: b2End.toISOString(),
          durationMinutes: 15,
        },
      ],
      timeOut: timeOut.toISOString(),
      totalWorkedHours: Math.round(totalWorked * 100) / 100,
      totalBreakMinutes: totalBreak,
      netProductiveHours: Math.round(net * 100) / 100,
      notes:
        i % 3 === 0
          ? "Completed sprint tasks. Team meeting at 2pm."
          : undefined,
      isComplete: true,
      hasOvertime: net > 8,
    });
  }
  return logs;
};
