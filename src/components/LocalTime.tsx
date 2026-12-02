"use client";

import { useSyncExternalStore } from "react";

const TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

let currentTime = "";
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function updateTime() {
  const next = TIME_FORMATTER.format(new Date());
  if (next !== currentTime) {
    currentTime = next;
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    updateTime();
    timer = setInterval(updateTime, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function getClientSnapshot() {
  if (!currentTime) {
    currentTime = TIME_FORMATTER.format(new Date());
  }
  return currentTime;
}

function getServerSnapshot() {
  return null;
}

/** Displays the current GMT+6 (Asia/Dhaka) time in 12-hour AM/PM format without SSR hydration mismatch. */
export function LocalTime() {
  const time = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  if (!time) return null;

  return (
    <span className="tabular-nums" aria-label={`Local time ${time} GMT+6`}>
      · {time}
    </span>
  );
}
