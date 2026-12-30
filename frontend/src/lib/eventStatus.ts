import { useEffect, useState } from "react";
import type { EventRecord, EventStatus } from "../types/cms";

export const EVENT_TIMEZONE = "Asia/Kolkata";
export const IST_OFFSET = "+05:30";
export const EVENT_FALLBACK_IMAGE = "/event-fallback.svg";

export const EVENT_TYPES = [
  "Workshop",
  "Seminar",
  "Competition",
  "Session",
  "Panel Discussion",
  "Guest Lecture",
  "Social",
] as const;

export interface EventScheduleInput {
  event_date: string;
  start_time?: string;
  end_time?: string;
  event_time?: string;
}

export interface EventScheduleBounds {
  startMs: number | null;
  endMs: number | null;
  startTime: string;
  endTime: string;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/** Normalizes "HH:MM" or "HH:MM:SS" to "HH:MM". Returns "" if invalid. */
export function normalizeTime(raw?: string | null): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  const match = TIME_RE.exec(trimmed);
  if (!match) return "";
  return `${match[1]}:${match[2]}`;
}

/** Converts "HH:MM" to minutes since midnight. Returns null if invalid. */
export function timeToMinutes(raw?: string | null): number | null {
  const norm = normalizeTime(raw);
  if (!norm) return null;
  const [hh, mm] = norm.split(":").map(Number);
  return hh * 60 + mm;
}

/** Converts a date ("YYYY-MM-DD") and time ("HH:MM") in Asia/Kolkata to UTC epoch ms. */
export function parseIstDateTime(dateStr?: string | null, timeStr?: string | null): number | null {
  if (!dateStr || !DATE_RE.test(dateStr.trim())) return null;
  const normTime = normalizeTime(timeStr);
  if (!normTime) return null;

  const iso = `${dateStr.trim()}T${normTime}:00${IST_OFFSET}`;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;

  // Reject impossible calendar dates like 2026-02-31 that Date.parse might roll over
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));

  return formatted === dateStr.trim() ? ms : null;
}

/** Returns today's calendar date in Asia/Kolkata as "YYYY-MM-DD". */
export function getTodayIstDate(nowMs: number = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(nowMs));
}

/** Adds whole days to a "YYYY-MM-DD" calendar string safely in UTC. */
export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** Formats epoch ms to "HH:MM" in Asia/Kolkata (24-hour). */
export function formatIstTime24(ms: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: EVENT_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(ms));
}

/** Formats a "YYYY-MM-DD" date for display in Asia/Kolkata (e.g. "Thu, 31 Dec 2026"). */
export function formatEventDate(dateStr?: string | null): string {
  const ms = parseIstDateTime(dateStr, "12:00");
  if (ms === null) return "Date TBD";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(ms));
}

/** Formats "HH:MM" to 12-hour IST string (e.g. "4:30 PM"). */
export function formatSingleTime(timeStr?: string | null): string {
  const norm = normalizeTime(timeStr);
  if (!norm) return "";
  const ms = parseIstDateTime("2026-01-01", norm);
  if (ms === null) return norm;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(ms))
    .toUpperCase();
}

/** Formats start and end times with IST label (e.g. "4:00 PM – 6:00 PM IST"). */
export function formatEventTimeRange(ev: EventScheduleInput): string {
  const start = normalizeTime(ev.start_time || ev.event_time);
  const end = normalizeTime(ev.end_time);
  if (start && end) {
    return `${formatSingleTime(start)} – ${formatSingleTime(end)} IST`;
  }
  if (start) {
    return `${formatSingleTime(start)} IST`;
  }
  return "Time TBD";
}

/** Resolves start/end timestamps in Asia/Kolkata for an event. */
export function getEventScheduleBounds(ev: EventScheduleInput): EventScheduleBounds {
  const startTime = normalizeTime(ev.start_time || ev.event_time);
  const endTime = normalizeTime(ev.end_time);
  const startMs = parseIstDateTime(ev.event_date, startTime);

  let endMs = parseIstDateTime(ev.event_date, endTime);
  // Safe fallback for legacy records that only stored event_time without end_time
  if (endMs === null && startMs !== null) {
    endMs = startMs + 2 * 60 * 60 * 1000;
  }

  return {
    startMs,
    endMs,
    startTime,
    endTime,
  };
}

/**
 * Automatically derives event status from date + start/end time in Asia/Kolkata:
 * - now < start  -> "Upcoming"
 * - start <= now < end -> "Live"
 * - now >= end   -> "Past"
 */
export function computeEventStatus(
  ev: EventScheduleInput,
  nowMs: number = Date.now()
): EventStatus {
  const { startMs, endMs } = getEventScheduleBounds(ev);

  // If date is valid but times are missing, treat the whole IST day as live/upcoming/past
  if (startMs === null) {
    const dayStart = parseIstDateTime(ev.event_date, "00:00");
    if (dayStart === null) return "Upcoming";
    const dayEnd = dayStart + 24 * 60 * 60 * 1000;
    if (nowMs < dayStart) return "Upcoming";
    if (nowMs < dayEnd) return "Live";
    return "Past";
  }

  if (nowMs < startMs) return "Upcoming";
  if (endMs !== null && nowMs < endMs) return "Live";
  return "Past";
}

/** Groups and sorts events into Upcoming (nearest first), Live (ending soonest), Past (most recent first). */
export function partitionEventsByStatus<T extends EventScheduleInput>(
  events: T[],
  nowMs: number = Date.now()
): { Upcoming: T[]; Live: T[]; Past: T[] } {
  const buckets: { Upcoming: T[]; Live: T[]; Past: T[] } = {
    Upcoming: [],
    Live: [],
    Past: [],
  };

  for (const ev of events) {
    buckets[computeEventStatus(ev, nowMs)].push(ev);
  }

  const startKey = (e: T) => getEventScheduleBounds(e).startMs ?? Number.MAX_SAFE_INTEGER;
  const endKey = (e: T) => getEventScheduleBounds(e).endMs ?? getEventScheduleBounds(e).startMs ?? 0;

  buckets.Upcoming.sort((a, b) => startKey(a) - startKey(b));
  buckets.Live.sort((a, b) => endKey(a) - endKey(b));
  buckets.Past.sort((a, b) => endKey(b) - endKey(a));

  return buckets;
}

/** Validates image URL safety (allows http:, https:, or root-relative /path). */
export function isValidImageUrl(raw?: string | null): boolean {
  if (!raw || !raw.trim()) return true; // optional field; fallback is used when blank
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Returns a safe image URL or the local dark-gold fallback banner. */
export function resolveEventImage(raw?: string | null): string {
  if (!raw || !raw.trim()) return EVENT_FALLBACK_IMAGE;
  return isValidImageUrl(raw) ? raw.trim() : EVENT_FALLBACK_IMAGE;
}

/** Validates all required admin event form fields and schedule constraints. */
export interface EventFormInput {
  banner_url: string;
  title: string;
  type: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
}

export interface EventValidationErrors {
  banner_url?: string;
  title?: string;
  type?: string;
  event_date?: string;
  start_time?: string;
  end_time?: string;
  location?: string;
}

export function validateEventForm(input: EventFormInput): EventValidationErrors {
  const errors: EventValidationErrors = {};

  if (!input.title.trim()) errors.title = "Event name is required.";
  if (!input.type.trim()) errors.type = "Event type is required.";
  if (!input.location.trim()) errors.location = "Venue is required.";

  if (!input.event_date.trim()) {
    errors.event_date = "Event date is required.";
  } else if (parseIstDateTime(input.event_date, "00:00") === null) {
    errors.event_date = "Enter a valid date (YYYY-MM-DD).";
  }

  const startMins = timeToMinutes(input.start_time);
  if (!input.start_time.trim()) {
    errors.start_time = "Start time is required.";
  } else if (startMins === null) {
    errors.start_time = "Enter a valid start time (HH:MM).";
  }

  const endMins = timeToMinutes(input.end_time);
  if (!input.end_time.trim()) {
    errors.end_time = "End time is required.";
  } else if (endMins === null) {
    errors.end_time = "Enter a valid end time (HH:MM).";
  } else if (startMins !== null && endMins <= startMins) {
    errors.end_time = "End time must be later than start time.";
  }

  if (input.banner_url.trim() && !isValidImageUrl(input.banner_url)) {
    errors.banner_url = "Enter a valid http(s) image URL or leave blank for fallback.";
  }

  return errors;
}

/** Human-friendly countdown / status label for cards. */
export function getRelativeStatusLabel(ev: EventScheduleInput, nowMs: number = Date.now()): string {
  const status = computeEventStatus(ev, nowMs);
  const { startMs, endMs } = getEventScheduleBounds(ev);

  if (status === "Live" && endMs !== null) {
    const minsLeft = Math.max(1, Math.ceil((endMs - nowMs) / 60000));
    if (minsLeft < 60) return `Ends in ${minsLeft}m`;
    const hrs = Math.floor(minsLeft / 60);
    const rem = minsLeft % 60;
    return rem > 0 ? `Ends in ${hrs}h ${rem}m` : `Ends in ${hrs}h`;
  }

  if (status === "Upcoming" && startMs !== null) {
    const diffMins = Math.ceil((startMs - nowMs) / 60000);
    if (diffMins <= 60) return `Starts in ${Math.max(1, diffMins)}m`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `Starts in ${diffHrs}h`;
    const diffDays = Math.floor(diffHrs / 24);
    return diffDays === 1 ? "Tomorrow" : `In ${diffDays} days`;
  }

  return "Completed";
}

/** Formats epoch ms to a compact live IST readout (e.g. "Wed, 30 Dec · 4:58 PM IST"). */
export function formatIstLiveClock(ms: number): string {
  const datePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(ms));
  const timePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(ms))
    .toUpperCase();
  return `${datePart} · ${timePart} IST`;
}

/**
 * React hook returning the current timestamp (ms), updating on a steady interval,
 * immediately on tab visibility/focus/bfcache return, AND firing right on the
 * soonest Upcoming->Live or Live->Past boundary so tabs switch automatically.
 */
export function useLiveClock(events: EventRecord[], intervalMs = 15000): number {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Steady polling + tab focus/visibility refresh (never churns on every tick)
  useEffect(() => {
    const updateNow = () => setNowMs(Date.now());
    const interval = window.setInterval(updateNow, intervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") updateNow();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", updateNow);
    window.addEventListener("pageshow", updateNow);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", updateNow);
      window.removeEventListener("pageshow", updateNow);
    };
  }, [intervalMs]);

  // Exact boundary timer for the next Upcoming -> Live or Live -> Past transition
  useEffect(() => {
    const current = Date.now();
    let nextBoundary = Number.POSITIVE_INFINITY;

    for (const ev of events) {
      const { startMs, endMs } = getEventScheduleBounds(ev);
      if (startMs !== null && startMs > current && startMs < nextBoundary) {
        nextBoundary = startMs;
      }
      if (endMs !== null && endMs > current && endMs < nextBoundary) {
        nextBoundary = endMs;
      }
    }

    if (!Number.isFinite(nextBoundary)) return;

    const delay = Math.min(Math.max(nextBoundary - current + 100, 100), 2147483000);
    const boundaryTimer = window.setTimeout(() => setNowMs(Date.now()), delay);

    return () => {
      window.clearTimeout(boundaryTimer);
    };
  }, [events, nowMs]);

  return nowMs;
}
