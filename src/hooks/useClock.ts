// src/hooks/useClock.ts
import { useState, useEffect } from "react";
import dayjs from "dayjs";
import { getTimezone, getTimezoneOffset } from "../utils/time";

export const useClock = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return {
    now,
    timeString: dayjs(now).format("hh:mm:ss A"),
    dateString: dayjs(now).format("dddd, MMMM D, YYYY"),
    dayOfWeek: dayjs(now).format("dddd"),
    timezone: getTimezone(),
    timezoneOffset: getTimezoneOffset(),
  };
};

// Hook to track elapsed time from a start ISO string
export const useElapsed = (startIso: string | null) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startIso) {
      setElapsed(0);
      return;
    }
    const update = () => {
      const diff = dayjs().diff(dayjs(startIso), "second");
      setElapsed(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [startIso]);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  return {
    totalSeconds: elapsed,
    hours,
    minutes,
    seconds,
    display: [hours, minutes, seconds]
      .map((v) => String(v).padStart(2, "0"))
      .join(":"),
    displayShort: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`,
    totalMinutes: elapsed / 60,
  };
};
