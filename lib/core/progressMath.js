import {
  BACKDROP_PRESETS,
  CARD_COLORS,
  DEFAULT_SETTINGS,
  DEFAULT_STATE,
  THEMES,
  generateUniqueId,
} from "../constants.js";

const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));
const VALID_BACKDROP_IDS = new Set(BACKDROP_PRESETS.map((b) => b.id));
const VALID_SORTS = new Set(["soonest", "progressDesc", "progressAsc", "name", "newest"]);
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const ISO_TZ_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i;

/**
 * Coerces a boolean-like value, accepting real booleans and the exact strings
 * `"true"` / `"false"` (as returned by `app.settings`), otherwise falls back.
 * @param {unknown} value - Candidate boolean value.
 * @param {boolean} fallback - Fallback boolean.
 * @returns {boolean} Coerced boolean.
 */
export function normalizeBoolean(value, fallback) {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

/**
 * Verifies that year/month/day form a real calendar date (rejects 2026-02-30).
 * @param {number} year - Full year.
 * @param {number} month - 1-indexed month.
 * @param {number} day - Day of month.
 * @returns {boolean} True when the triplet is a real date.
 */
function isValidCalendarDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(year, month - 1, day, 0, 0, 0, 0);
  return probe.getFullYear() === year && probe.getMonth() === month - 1 && probe.getDate() === day;
}

/**
 * Validates and normalizes an HH:MM 24-hour string.
 * @param {unknown} value - Candidate time string.
 * @param {string} fallback - Fallback HH:MM value.
 * @returns {string} Validated time string.
 */
export function normalizeTimeString(value, fallback) {
  if (typeof value === "string" && TIME_RE.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

/**
 * Validates a safe image URL (http/https/data:image only) or returns empty string.
 * @param {unknown} url - Candidate image URL.
 * @returns {string} Sanitized image URL or empty string.
 */
export function sanitizeImageUrl(url) {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\/[^\s"'()<>\\]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return "";
}

/**
 * Normalizes a CSS hex color string.
 * @param {unknown} color - Candidate hex color string.
 * @param {string} [fallback=CARD_COLORS[0].value] - Fallback hex color.
 * @returns {string} Validated 6-digit hex color string.
 */
export function sanitizeColor(color, fallback = CARD_COLORS[0].value) {
  if (typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color.trim())) {
    return color.trim();
  }
  return fallback;
}

/**
 * Parses a date or datetime string safely into epoch ms, or null if invalid.
 * @param {unknown} value - Date or datetime string.
 * @param {boolean} [endOfDayIfDateOnly=false] - Whether date-only values resolve to 23:59:59.999.
 * @returns {number|null} Epoch timestamp in milliseconds or null.
 */
export function parseDateTimeMs(value, endOfDayIfDateOnly = false) {
  if (typeof value !== "string" || !value.trim()) return null;
  const trimmed = value.trim();

  const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    if (!isValidCalendarDate(Number(y), Number(m), Number(d))) return null;
    const dt = endOfDayIfDateOnly
      ? new Date(Number(y), Number(m) - 1, Number(d), 23, 59, 59, 999)
      : new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }

  const localDtMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (localDtMatch) {
    const [, y, m, d, hh, mm, ss] = localDtMatch;
    if (!isValidCalendarDate(Number(y), Number(m), Number(d))) return null;
    if (Number(hh) > 23 || Number(mm) > 59 || Number(ss || 0) > 59) return null;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss || 0), 0);
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }

  if (!ISO_TZ_RE.test(trimmed)) return null;
  const timePart = trimmed.slice(11, 16);
  if (Number(timePart.slice(0, 2)) > 23 || Number(timePart.slice(3, 5)) > 59) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
}

/**
 * Normalizes tracker settings, rejecting out-of-range values gracefully.
 * @param {unknown} raw - Raw settings object.
 * @returns {object} Normalized settings object.
 */
export function normalizeSettings(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const gridDivisions = [0, 2, 4, 5, 10].includes(Number(src.gridDivisions))
    ? Number(src.gridDivisions)
    : DEFAULT_SETTINGS.gridDivisions;
  const precisionDecimals = [0, 1, 2].includes(Number(src.precisionDecimals))
    ? Number(src.precisionDecimals)
    : DEFAULT_SETTINGS.precisionDecimals;
  const tickIntervalMs = [1000, 5000, 60000].includes(Number(src.tickIntervalMs))
    ? Number(src.tickIntervalMs)
    : DEFAULT_SETTINGS.tickIntervalMs;

  return {
    dayStart: normalizeTimeString(src.dayStart, DEFAULT_SETTINGS.dayStart),
    dayEnd: normalizeTimeString(src.dayEnd, DEFAULT_SETTINGS.dayEnd),
    dayLabel: typeof src.dayLabel === "string" && src.dayLabel.trim()
      ? src.dayLabel.trim().slice(0, 80)
      : DEFAULT_SETTINGS.dayLabel,
    showTodayBar: typeof src.showTodayBar === "boolean" ? src.showTodayBar : DEFAULT_SETTINGS.showTodayBar,
    theme: VALID_THEME_IDS.has(src.theme) ? src.theme : DEFAULT_SETTINGS.theme,
    animationsEnabled: typeof src.animationsEnabled === "boolean"
      ? src.animationsEnabled
      : DEFAULT_SETTINGS.animationsEnabled,
    gridDivisions,
    precisionDecimals,
    tickIntervalMs,
    autoMoveCompleted: normalizeBoolean(src.autoMoveCompleted, DEFAULT_SETTINGS.autoMoveCompleted),
    showSeconds: typeof src.showSeconds === "boolean" ? src.showSeconds : DEFAULT_SETTINGS.showSeconds,
    dashboardBgUrl: sanitizeImageUrl(src.dashboardBgUrl),
    defaultSort: VALID_SORTS.has(src.defaultSort) ? src.defaultSort : DEFAULT_SETTINGS.defaultSort,
    viewMode: src.viewMode === "compact" ? "compact" : "grid",
  };
}

/**
 * Normalizes a single tracked event/goal record.
 * @param {unknown} raw - Raw event object.
 * @returns {object|null} Normalized event record or null if invalid.
 */
export function normalizeEvent(raw) {
  if (!raw || typeof raw !== "object") return null;

  const endMs = parseDateTimeMs(raw.endDate, true);
  if (endMs === null) return null;

  const nowIsoLocal = toLocalDateTimeInput(new Date());
  const startMs = parseDateTimeMs(raw.startDate, false);
  const safeStartDate = startMs !== null ? raw.startDate.trim() : nowIsoLocal;

  if (startMs !== null && endMs <= startMs) return null;

  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateUniqueId("evt");
  const name = typeof raw.name === "string" && raw.name.trim()
    ? raw.name.trim().slice(0, 120)
    : "Untitled Event";
  const context = typeof raw.context === "string" ? raw.context.slice(0, 2000) : "";
  const category = typeof raw.category === "string" ? raw.category.trim().slice(0, 40) : "";
  const color = sanitizeColor(raw.color, CARD_COLORS[0].value);
  const backdrop = VALID_BACKDROP_IDS.has(raw.backdrop) ? raw.backdrop : "none";
  const bgImageUrl = sanitizeImageUrl(raw.bgImageUrl);
  const completed = normalizeBoolean(raw.completed, false);
  const pinned = normalizeBoolean(raw.pinned, false);
  const createdAt =
    typeof raw.createdAt === "string" && parseDateTimeMs(raw.createdAt, false) !== null
      ? raw.createdAt.trim()
      : new Date().toISOString();
  const completedAt = completed
    ? typeof raw.completedAt === "string" && parseDateTimeMs(raw.completedAt, false) !== null
      ? raw.completedAt.trim()
      : new Date().toISOString()
    : null;
  const lastCompletedAt =
    !completed && typeof raw.lastCompletedAt === "string" && parseDateTimeMs(raw.lastCompletedAt, false) !== null
      ? raw.lastCompletedAt.trim()
      : null;

  return {
    id,
    name,
    startDate: safeStartDate,
    endDate: raw.endDate.trim(),
    context,
    category,
    color,
    backdrop,
    bgImageUrl,
    completed,
    pinned,
    createdAt,
    completedAt,
    lastCompletedAt,
  };
}

/**
 * Normalizes the entire persisted tracker state.
 * @param {unknown} parsed - Parsed tracker state object.
 * @returns {{version: number, settings: object, events: Array<object>}} Normalized state.
 */
export function normalizeState(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return {
      version: DEFAULT_STATE.version,
      settings: { ...DEFAULT_SETTINGS },
      events: [],
    };
  }

  const seenIds = new Set();
  const events = [];
  if (Array.isArray(parsed.events)) {
    for (const item of parsed.events) {
      const evt = normalizeEvent(item);
      if (!evt || seenIds.has(evt.id)) continue;
      seenIds.add(evt.id);
      events.push(evt);
    }
  }

  return {
    version: 1,
    settings: normalizeSettings(parsed.settings),
    events,
  };
}

/**
 * Formats a Date into YYYY-MM-DDTHH:MM for datetime-local inputs.
 * @param {Date} date - Source date instance.
 * @returns {string} Local datetime input string.
 */
export function toLocalDateTimeInput(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Breaks a millisecond duration (>= 0) into { days, hours, minutes, seconds }.
 * @param {number} ms - Duration in milliseconds.
 * @returns {{days: number, hours: number, minutes: number, seconds: number}} Countdown parts.
 */
export function formatCountdownParts(ms) {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return { days, hours, minutes, seconds };
}

/**
 * Resolves the concrete start/end Date instances for the tracking window that is
 * active, upcoming, or most recently ended relative to `now`.
 *
 * A window whose end is at or before its start is treated as a full 24-hour
 * window (an equal start/end means "the whole day", e.g. 00:00 → 00:00), and an
 * overnight window is placed on the correct calendar night: during the early
 * morning it belongs to yesterday evening, and during the day it belongs to
 * tonight, so the hours before it opens are correctly reported as `upcoming`.
 * @param {Date} now - Current date/time.
 * @param {string} dayStart - Start time in HH:MM.
 * @param {string} dayEnd - End time in HH:MM.
 * @returns {{startMs: number, endMs: number}} Resolved window bounds in epoch ms.
 */
function resolveWindowBounds(now, dayStart, dayEnd) {
  const [sh, sm] = normalizeTimeString(dayStart, "00:00").split(":").map(Number);
  const [eh, em] = normalizeTimeString(dayEnd, "23:59").split(":").map(Number);
  const nowMs = now.getTime();

  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), sh, sm, 0, 0);
  let endToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), eh, em, 59, 999);
  if (eh * 60 + em <= sh * 60 + sm) {
    endToday = new Date(endToday.getTime() + 86400000);
  }

  const DAY_MS = 86400000;
  const tonight = { startMs: startToday.getTime(), endMs: endToday.getTime() };
  const lastNight = { startMs: startToday.getTime() - DAY_MS, endMs: endToday.getTime() - DAY_MS };

  if (nowMs >= tonight.startMs && nowMs < tonight.endMs) return tonight;
  if (nowMs >= lastNight.startMs && nowMs < lastNight.endMs) return lastNight;
  if (nowMs < tonight.startMs) return tonight;
  return tonight;
}

/**
 * Computes live progress and countdown metrics for today's configured tracking window.
 * @param {Date} now - Current date/time.
 * @param {string} dayStart - Start time in HH:MM.
 * @param {string} dayEnd - End time in HH:MM.
 * @returns {{status: string, percent: number, elapsedMs: number, remainingMs: number, parts: object}} Window progress metrics.
 */
export function computeWindowProgress(now, dayStart, dayEnd) {
  const { startMs, endMs } = resolveWindowBounds(now, dayStart, dayEnd);
  const totalMs = Math.max(1, endMs - startMs);
  const nowMs = now.getTime();
  const elapsedMs = nowMs - startMs;
  const percent = Math.max(0, Math.min(100, (elapsedMs / totalMs) * 100));

  let status = "active";
  let targetMs = endMs - nowMs;
  if (nowMs < startMs) {
    status = "upcoming";
    targetMs = startMs - nowMs;
  } else if (nowMs >= endMs) {
    status = "ended";
    targetMs = 0;
  }

  return {
    status,
    percent,
    elapsedMs: Math.max(0, Math.min(totalMs, elapsedMs)),
    remainingMs: Math.max(0, targetMs),
    parts: formatCountdownParts(targetMs),
  };
}

/** Window (ms) before `endDate` during which an active event counts as due soon. */
export const DUE_SOON_MS = 24 * 60 * 60 * 1000;

/**
 * Resolves the persisted completion instant for an event: `completedAt` while
 * the event is done, or `lastCompletedAt` (the most recent completion) after
 * it has been reopened. Returns epoch ms, or null when never completed.
 * @param {object} event - Tracked event object.
 * @returns {number|null} Completion instant in epoch ms, or null.
 */
export function getCompletionMs(event) {
  if (!event || typeof event !== "object") return null;
  const raw = event.completed ? event.completedAt : event.lastCompletedAt;
  return parseDateTimeMs(raw, false);
}

/**
 * Computes progress, status, and countdown parts for a single event.
 * @param {object} event - Tracked event object.
 * @param {number} [nowMs=Date.now()] - Current epoch time in ms.
 * @returns {{status: string, percent: number, startMs: number, endMs: number, totalMs: number, deltaMs: number, parts: object, dueSoon: boolean, completedMs: number|null, completionDeltaMs: number|null, finishedEarly: boolean|null}} Event metrics.
 */
export function computeEventMetrics(event, nowMs = Date.now()) {
  const startMs = parseDateTimeMs(event.startDate, false) ?? nowMs;
  const endMs = parseDateTimeMs(event.endDate, true) ?? nowMs;
  const totalMs = Math.max(1, endMs - startMs);

  let status = "active";
  let percent = 0;
  let deltaMs = 0;

  if (event.completed) {
    status = "completed";
    percent = 100;
    deltaMs = 0;
  } else if (nowMs < startMs) {
    status = "upcoming";
    percent = 0;
    deltaMs = startMs - nowMs;
  } else if (nowMs >= endMs) {
    status = "overdue";
    percent = 100;
    deltaMs = nowMs - endMs;
  } else {
    status = "active";
    percent = Math.max(0, Math.min(100, ((nowMs - startMs) / totalMs) * 100));
    deltaMs = endMs - nowMs;
  }

  const completedMs = getCompletionMs(event);
  const completionDeltaMs =
    completedMs !== null ? completedMs - endMs : null;

  return {
    status,
    percent,
    startMs,
    endMs,
    totalMs,
    deltaMs,
    parts: formatCountdownParts(deltaMs),
    dueSoon: status === "active" && deltaMs <= DUE_SOON_MS,
    completedMs,
    completionDeltaMs,
    finishedEarly: completionDeltaMs === null ? null : completionDeltaMs <= 0,
  };
}
