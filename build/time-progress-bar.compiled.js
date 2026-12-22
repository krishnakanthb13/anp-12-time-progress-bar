(() => {
// anp-12-time-progress-bar/lib/constants.js
var SETTING_KEYS = {
  TRACKER_DATA: "Time Progress Tracker Data [Do not Edit!]"
};
var SIDEBAR_ASPECT_RATIO = 1.25;
var SIDEBAR_EMBED_ID = "time-progress-tracker";
var AMPLENOTE_PLUGIN_URL = "https://www.amplenote.com/notes/plugins/";
var THEMES = [
  { id: "midnight", name: "Midnight Slate", type: "dark" },
  { id: "obsidian", name: "Obsidian Violet", type: "dark" },
  { id: "emerald", name: "Emerald Forest", type: "dark" },
  { id: "dracula", name: "Dracula Neo", type: "dark" },
  { id: "light", name: "Clean Daylight", type: "light" },
  { id: "sepia", name: "Sepia Parchment", type: "light" },
  { id: "frost", name: "Frost Slate", type: "light" },
  { id: "lavender", name: "Lavender Blossom", type: "light" }
];
var CARD_COLORS = [
  { id: "sky", label: "Sky", value: "#38bdf8" },
  { id: "indigo", label: "Indigo", value: "#6366f1" },
  { id: "emerald", label: "Emerald", value: "#10b981" },
  { id: "amber", label: "Amber", value: "#f59e0b" },
  { id: "rose", label: "Rose", value: "#f43f5e" },
  { id: "violet", label: "Violet", value: "#a855f7" },
  { id: "teal", label: "Teal", value: "#14b8a6" },
  { id: "orange", label: "Orange", value: "#f97316" }
];
var BACKDROP_PRESETS = [
  { id: "none", label: "None (Clean Card)" },
  { id: "aurora", label: "Aurora Borealis" },
  { id: "sunset", label: "Warm Sunset" },
  { id: "ocean", label: "Deep Ocean" },
  { id: "forest", label: "Emerald Mist" },
  { id: "cosmic", label: "Cosmic Grid" },
  { id: "ember", label: "Ember Glow" }
];
var DEFAULT_SETTINGS = {
  dayStart: "00:00",
  dayEnd: "23:59",
  dayLabel: "Today's Time Window",
  showTodayBar: true,
  theme: "midnight",
  animationsEnabled: true,
  gridDivisions: 4,
  precisionDecimals: 2,
  tickIntervalMs: 1e3,
  autoMoveCompleted: false,
  showSeconds: true,
  dashboardBgUrl: "",
  defaultSort: "soonest",
  viewMode: "grid"
};
var DEFAULT_STATE = {
  version: 1,
  settings: { ...DEFAULT_SETTINGS },
  events: []
};
function generateUniqueId(prefix = "evt") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

// anp-12-time-progress-bar/lib/core/progressMath.js
var VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));
var VALID_BACKDROP_IDS = new Set(BACKDROP_PRESETS.map((b) => b.id));
var VALID_SORTS = /* @__PURE__ */ new Set(["soonest", "progressDesc", "progressAsc", "name", "newest"]);
var TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
var ISO_TZ_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i;
function normalizeBoolean(value, fallback) {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}
function isValidCalendarDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(year, month - 1, day, 0, 0, 0, 0);
  return probe.getFullYear() === year && probe.getMonth() === month - 1 && probe.getDate() === day;
}
function normalizeTimeString(value, fallback) {
  if (typeof value === "string" && TIME_RE.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}
function sanitizeImageUrl(url) {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\/[^\s"'()<>\\]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return "";
}
function sanitizeColor(color, fallback = CARD_COLORS[0].value) {
  if (typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color.trim())) {
    return color.trim();
  }
  return fallback;
}
function parseDateTimeMs(value, endOfDayIfDateOnly = false) {
  if (typeof value !== "string" || !value.trim()) return null;
  const trimmed = value.trim();
  const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    if (!isValidCalendarDate(Number(y), Number(m), Number(d))) return null;
    const dt = endOfDayIfDateOnly ? new Date(Number(y), Number(m) - 1, Number(d), 23, 59, 59, 999) : new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0, 0);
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
function normalizeSettings(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const gridDivisions = [0, 2, 4, 5, 10].includes(Number(src.gridDivisions)) ? Number(src.gridDivisions) : DEFAULT_SETTINGS.gridDivisions;
  const precisionDecimals = [0, 1, 2].includes(Number(src.precisionDecimals)) ? Number(src.precisionDecimals) : DEFAULT_SETTINGS.precisionDecimals;
  const tickIntervalMs = [1e3, 5e3, 6e4].includes(Number(src.tickIntervalMs)) ? Number(src.tickIntervalMs) : DEFAULT_SETTINGS.tickIntervalMs;
  return {
    dayStart: normalizeTimeString(src.dayStart, DEFAULT_SETTINGS.dayStart),
    dayEnd: normalizeTimeString(src.dayEnd, DEFAULT_SETTINGS.dayEnd),
    dayLabel: typeof src.dayLabel === "string" && src.dayLabel.trim() ? src.dayLabel.trim().slice(0, 80) : DEFAULT_SETTINGS.dayLabel,
    showTodayBar: typeof src.showTodayBar === "boolean" ? src.showTodayBar : DEFAULT_SETTINGS.showTodayBar,
    theme: VALID_THEME_IDS.has(src.theme) ? src.theme : DEFAULT_SETTINGS.theme,
    animationsEnabled: typeof src.animationsEnabled === "boolean" ? src.animationsEnabled : DEFAULT_SETTINGS.animationsEnabled,
    gridDivisions,
    precisionDecimals,
    tickIntervalMs,
    autoMoveCompleted: normalizeBoolean(src.autoMoveCompleted, DEFAULT_SETTINGS.autoMoveCompleted),
    showSeconds: typeof src.showSeconds === "boolean" ? src.showSeconds : DEFAULT_SETTINGS.showSeconds,
    dashboardBgUrl: sanitizeImageUrl(src.dashboardBgUrl),
    defaultSort: VALID_SORTS.has(src.defaultSort) ? src.defaultSort : DEFAULT_SETTINGS.defaultSort,
    viewMode: src.viewMode === "compact" ? "compact" : "grid"
  };
}
function normalizeEvent(raw) {
  if (!raw || typeof raw !== "object") return null;
  const endMs = parseDateTimeMs(raw.endDate, true);
  if (endMs === null) return null;
  const nowIsoLocal = toLocalDateTimeInput(/* @__PURE__ */ new Date());
  const startMs = parseDateTimeMs(raw.startDate, false);
  const safeStartDate = startMs !== null ? raw.startDate.trim() : nowIsoLocal;
  if (startMs !== null && endMs <= startMs) return null;
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateUniqueId("evt");
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim().slice(0, 120) : "Untitled Event";
  const context = typeof raw.context === "string" ? raw.context.slice(0, 2e3) : "";
  const category = typeof raw.category === "string" ? raw.category.trim().slice(0, 40) : "";
  const color = sanitizeColor(raw.color, CARD_COLORS[0].value);
  const backdrop = VALID_BACKDROP_IDS.has(raw.backdrop) ? raw.backdrop : "none";
  const bgImageUrl = sanitizeImageUrl(raw.bgImageUrl);
  const completed = normalizeBoolean(raw.completed, false);
  const pinned = normalizeBoolean(raw.pinned, false);
  const createdAt = typeof raw.createdAt === "string" && parseDateTimeMs(raw.createdAt, false) !== null ? raw.createdAt.trim() : (/* @__PURE__ */ new Date()).toISOString();
  const completedAt = completed ? typeof raw.completedAt === "string" && parseDateTimeMs(raw.completedAt, false) !== null ? raw.completedAt.trim() : (/* @__PURE__ */ new Date()).toISOString() : null;
  const lastCompletedAt = !completed && typeof raw.lastCompletedAt === "string" && parseDateTimeMs(raw.lastCompletedAt, false) !== null ? raw.lastCompletedAt.trim() : null;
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
    lastCompletedAt
  };
}
function normalizeState(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return {
      version: DEFAULT_STATE.version,
      settings: { ...DEFAULT_SETTINGS },
      events: []
    };
  }
  const seenIds = /* @__PURE__ */ new Set();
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
    events
  };
}
function toLocalDateTimeInput(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
var DUE_SOON_MS = 24 * 60 * 60 * 1e3;

// anp-12-time-progress-bar/lib/api/noteApi.js
var cachedState = null;
var cachedSignature = null;
var mutationQueue = Promise.resolve();
function normalizePromptDueDate(dueDateRaw) {
  if (!dueDateRaw) return null;
  if (dueDateRaw instanceof Date) {
    return toLocalDateTimeInput(
      new Date(dueDateRaw.getFullYear(), dueDateRaw.getMonth(), dueDateRaw.getDate(), 23, 59)
    );
  }
  if (typeof dueDateRaw === "number") {
    const ms = dueDateRaw < 1e12 ? dueDateRaw * 1e3 : dueDateRaw;
    const dateObj = new Date(ms);
    if (Number.isNaN(dateObj.getTime())) return null;
    return toLocalDateTimeInput(
      new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59)
    );
  }
  const trimmed = String(dueDateRaw).trim();
  if (!trimmed) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59` : trimmed;
}
async function loadTrackerState(app) {
  const raw = app?.settings?.[SETTING_KEYS.TRACKER_DATA];
  if (typeof raw === "string" && raw.trim().startsWith("{") && raw === cachedSignature && cachedState) {
    return normalizeState(cachedState);
  }
  if (typeof raw === "string" && raw.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      cachedState = normalizeState(parsed);
      cachedSignature = raw;
      return normalizeState(cachedState);
    } catch (err) {
      console.warn("[TimeTracker] Failed to parse stored settings state, initializing fresh:", err);
    }
  }
  const initial = normalizeState(DEFAULT_STATE);
  cachedState = initial;
  if (typeof app?.setSetting === "function") {
    try {
      const serialized = JSON.stringify(initial);
      if (app?.settings && typeof app.settings === "object") {
        app.settings[SETTING_KEYS.TRACKER_DATA] = serialized;
      }
      await app.setSetting(SETTING_KEYS.TRACKER_DATA, serialized);
      cachedSignature = serialized;
    } catch (err) {
      console.warn("[TimeTracker] Could not initialize tracker setting:", err);
    }
  }
  return initial;
}
async function saveTrackerState(app, rawState) {
  const normalized = normalizeState(rawState);
  const serialized = JSON.stringify(normalized);
  const runSave = async () => {
    if (typeof app?.setSetting === "function") {
      try {
        await app.setSetting(SETTING_KEYS.TRACKER_DATA, serialized);
      } catch (err) {
        console.error("[TimeTracker] Failed to persist state via app.setSetting:", err);
        throw err;
      }
    }
    cachedState = normalized;
    cachedSignature = serialized;
    if (app?.settings && typeof app.settings === "object") {
      try {
        app.settings[SETTING_KEYS.TRACKER_DATA] = serialized;
      } catch (err) {
        console.warn("[TimeTracker] Could not mirror state onto app.settings:", err);
      }
    }
    return normalized;
  };
  mutationQueue = mutationQueue.then(runSave, runSave);
  return mutationQueue;
}
async function openSidebarView(app) {
  if (!app) return;
  try {
    if (typeof app.openSidebarEmbed === "function") {
      let opened = false;
      try {
        opened = await app.openSidebarEmbed({
          id: SIDEBAR_EMBED_ID,
          aspectRatio: SIDEBAR_ASPECT_RATIO
        });
      } catch (optionsErr) {
        console.warn("[TimeTracker] openSidebarEmbed options call failed, using numeric fallback:", optionsErr);
        opened = await app.openSidebarEmbed(SIDEBAR_ASPECT_RATIO, "sidebar");
      }
      if (opened === false && typeof app.openEmbed === "function") {
        await app.openEmbed();
      }
      return;
    }
    if (typeof app.openEmbed === "function") {
      await app.openEmbed();
    }
  } catch (err) {
    console.error("[TimeTracker] Failed to open sidebar tracker:", err);
    if (typeof app.alert === "function") {
      await app.alert(`Could not open Time & Goals Tracker: ${err?.message || err}`);
    }
  }
}
async function openFullscreenView(app) {
  if (!app) return;
  try {
    if (typeof app.openEmbed === "function") {
      await app.openEmbed();
    }
    if (app.context?.pluginUUID && typeof app.navigate === "function") {
      await app.navigate(`${AMPLENOTE_PLUGIN_URL}${app.context.pluginUUID}`);
    }
  } catch (err) {
    console.error("[TimeTracker] Failed to open fullscreen tracker:", err);
    if (typeof app.alert === "function") {
      await app.alert(`Could not open fullscreen tracker: ${err?.message || err}`);
    }
  }
}
async function promptQuickEvent(app) {
  if (typeof app?.prompt !== "function") return null;
  try {
    const result = await app.prompt("Add a New Tracked Event / Goal", {
      inputs: [
        { label: "Event / Goal Name", type: "string", placeholder: "e.g. Launch Beta" },
        { label: "Due / End Date", type: "date" },
        { label: "Context / Notes (shown on info hover)", type: "text", placeholder: "Optional details, links, milestones..." },
        { label: "Category (optional)", type: "string", placeholder: "Work, Personal, Study..." }
      ]
    });
    if (!result) return null;
    const [name, dueDateRaw, context, category] = Array.isArray(result) ? result : [result];
    const endDateStr = normalizePromptDueDate(dueDateRaw);
    if (!name || !String(name).trim() || !endDateStr) {
      if (typeof app.alert === "function") {
        await app.alert("Please provide both an Event Name and a Due Date.");
      }
      return null;
    }
    const startDateStr = toLocalDateTimeInput(/* @__PURE__ */ new Date());
    const startMs = parseDateTimeMs(startDateStr, false);
    const endMs = parseDateTimeMs(endDateStr, true);
    if (startMs !== null && endMs !== null && endMs <= startMs) {
      if (typeof app.alert === "function") {
        await app.alert("The Due Date must be in the future.");
      }
      return null;
    }
    const event = normalizeEvent({
      id: generateUniqueId("evt"),
      name: String(name).trim(),
      startDate: startDateStr,
      endDate: endDateStr,
      context: context ? String(context) : "",
      category: category ? String(category).trim() : "",
      color: CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)].value,
      backdrop: "none",
      completed: false,
      pinned: false
    });
    if (!event) return null;
    const current = await loadTrackerState(app);
    const next = await saveTrackerState(app, { ...current, events: [event, ...current.events] });
    return { event, state: next };
  } catch (err) {
    console.error("[TimeTracker] promptQuickEvent failed:", err);
    if (typeof app?.alert === "function") {
      await app.alert(`Could not add event: ${err?.message || err}`);
    }
    return null;
  }
}

// anp-12-time-progress-bar/lib/ui/styles.js
var DASHBOARD_STYLES = `
:root,
[data-theme="midnight"] {
  --bg-primary: #0b0f19;
  --bg-secondary: #131c2e;
  --bg-card: rgba(19, 28, 46, 0.88);
  --bg-elevated: rgba(30, 41, 59, 0.72);
  --bg-input: rgba(15, 23, 42, 0.78);
  --border-color: rgba(148, 163, 184, 0.14);
  --border-strong: rgba(56, 189, 248, 0.42);
  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #94a3b8;
  --accent-primary: #38bdf8;
  --accent-secondary: #818cf8;
  --success: #10b981;
  --warning: #f59e0b;
  --danger: #f43f5e;
  --track-bg: rgba(15, 23, 42, 0.85);
  --grid-line: rgba(255, 255, 255, 0.22);
  --scrim: rgba(11, 15, 25, 0.74);
  --shadow-card: 0 8px 24px -10px rgba(0, 0, 0, 0.55);
}

[data-theme="obsidian"] {
  --bg-primary: #0d0b16;
  --bg-secondary: #181329;
  --bg-card: rgba(24, 19, 41, 0.9);
  --bg-elevated: rgba(38, 30, 66, 0.75);
  --bg-input: rgba(17, 13, 31, 0.8);
  --border-color: rgba(192, 132, 252, 0.16);
  --border-strong: rgba(192, 132, 252, 0.45);
  --text-primary: #faf5ff;
  --text-secondary: #e9d5ff;
  --text-muted: #a78bfa;
  --accent-primary: #c084fc;
  --accent-secondary: #f472b6;
  --success: #34d399;
  --warning: #fbbf24;
  --danger: #fb7185;
  --track-bg: rgba(13, 11, 22, 0.85);
  --grid-line: rgba(255, 255, 255, 0.22);
  --scrim: rgba(13, 11, 22, 0.76);
  --shadow-card: 0 8px 24px -10px rgba(0, 0, 0, 0.6);
}

[data-theme="emerald"] {
  --bg-primary: #05140d;
  --bg-secondary: #0b2318;
  --bg-card: rgba(13, 37, 26, 0.9);
  --bg-elevated: rgba(20, 56, 39, 0.75);
  --bg-input: rgba(7, 27, 18, 0.8);
  --border-color: rgba(52, 211, 153, 0.16);
  --border-strong: rgba(52, 211, 153, 0.45);
  --text-primary: #ecfdf5;
  --text-secondary: #a7f3d0;
  --text-muted: #6ee7b7;
  --accent-primary: #34d399;
  --accent-secondary: #2dd4bf;
  --success: #10b981;
  --warning: #facc15;
  --danger: #fb7185;
  --track-bg: rgba(5, 20, 13, 0.85);
  --grid-line: rgba(255, 255, 255, 0.22);
  --scrim: rgba(5, 20, 13, 0.74);
  --shadow-card: 0 8px 24px -10px rgba(0, 0, 0, 0.55);
}

[data-theme="dracula"] {
  --bg-primary: #1a1b26;
  --bg-secondary: #242634;
  --bg-card: rgba(40, 42, 56, 0.92);
  --bg-elevated: rgba(62, 66, 88, 0.68);
  --bg-input: rgba(26, 27, 38, 0.82);
  --border-color: rgba(189, 147, 249, 0.18);
  --border-strong: rgba(139, 233, 253, 0.45);
  --text-primary: #f8f8f2;
  --text-secondary: #d6deeb;
  --text-muted: #94a3b8;
  --accent-primary: #bd93f9;
  --accent-secondary: #8be9fd;
  --success: #50fa7b;
  --warning: #ffb86c;
  --danger: #ff5555;
  --track-bg: rgba(24, 25, 36, 0.9);
  --grid-line: rgba(255, 255, 255, 0.22);
  --scrim: rgba(26, 27, 38, 0.76);
  --shadow-card: 0 8px 24px -10px rgba(0, 0, 0, 0.55);
}

[data-theme="light"] {
  --bg-primary: #f1f5f9;
  --bg-secondary: #ffffff;
  --bg-card: rgba(255, 255, 255, 0.96);
  --bg-elevated: #f1f5f9;
  --bg-input: #f8fafc;
  --border-color: rgba(15, 23, 42, 0.1);
  --border-strong: rgba(37, 99, 235, 0.36);
  --text-primary: #0f172a;
  --text-secondary: #334155;
  --text-muted: #64748b;
  --accent-primary: #2563eb;
  --accent-secondary: #4f46e5;
  --success: #059669;
  --warning: #d97706;
  --danger: #e11d48;
  --track-bg: #e2e8f0;
  --grid-line: rgba(15, 23, 42, 0.18);
  --scrim: rgba(241, 245, 249, 0.85);
  --shadow-card: 0 6px 20px -8px rgba(15, 23, 42, 0.1);
}

[data-theme="sepia"] {
  --bg-primary: #fbf7ee;
  --bg-secondary: #f4ede0;
  --bg-card: rgba(255, 252, 244, 0.96);
  --bg-elevated: #efe5d4;
  --bg-input: #fbf7ee;
  --border-color: rgba(120, 53, 15, 0.14);
  --border-strong: rgba(180, 83, 9, 0.4);
  --text-primary: #451a03;
  --text-secondary: #78350f;
  --text-muted: #92400e;
  --accent-primary: #b45309;
  --accent-secondary: #d97706;
  --success: #15803d;
  --warning: #b45309;
  --danger: #be123c;
  --track-bg: #e7dcc8;
  --grid-line: rgba(69, 26, 3, 0.16);
  --scrim: rgba(251, 247, 238, 0.86);
  --shadow-card: 0 6px 20px -8px rgba(120, 53, 15, 0.1);
}

[data-theme="frost"] {
  --bg-primary: #eef2f7;
  --bg-secondary: #ffffff;
  --bg-card: rgba(255, 255, 255, 0.96);
  --bg-elevated: #e6eef7;
  --bg-input: #f4f7fb;
  --border-color: rgba(2, 132, 199, 0.14);
  --border-strong: rgba(2, 132, 199, 0.4);
  --text-primary: #0f172a;
  --text-secondary: #334155;
  --text-muted: #64748b;
  --accent-primary: #0284c7;
  --accent-secondary: #0ea5e9;
  --success: #059669;
  --warning: #d97706;
  --danger: #e11d48;
  --track-bg: #dbe5f0;
  --grid-line: rgba(15, 23, 42, 0.16);
  --scrim: rgba(238, 242, 247, 0.86);
  --shadow-card: 0 6px 20px -8px rgba(2, 132, 199, 0.1);
}

[data-theme="lavender"] {
  --bg-primary: #faf5ff;
  --bg-secondary: #ffffff;
  --bg-card: rgba(255, 255, 255, 0.96);
  --bg-elevated: #f3e8ff;
  --bg-input: #faf5ff;
  --border-color: rgba(124, 58, 237, 0.14);
  --border-strong: rgba(124, 58, 237, 0.4);
  --text-primary: #3b0764;
  --text-secondary: #581c87;
  --text-muted: #7e22ce;
  --accent-primary: #7c3aed;
  --accent-secondary: #a855f7;
  --success: #059669;
  --warning: #d97706;
  --danger: #e11d48;
  --track-bg: #ede9fe;
  --grid-line: rgba(59, 7, 100, 0.16);
  --scrim: rgba(250, 245, 255, 0.86);
  --shadow-card: 0 6px 20px -8px rgba(124, 58, 237, 0.1);
}

* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}

/* Dedicated mouse-wheel friendly scroll root inside sandboxed iframes */
.app-scroll-root {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  overflow-anchor: none;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: var(--accent-primary) transparent;
}

.app-scroll-root::-webkit-scrollbar,
.modal-dialog::-webkit-scrollbar,
.info-popover-context::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.app-scroll-root::-webkit-scrollbar-track,
.modal-dialog::-webkit-scrollbar-track,
.info-popover-context::-webkit-scrollbar-track {
  background: transparent;
}

.app-scroll-root::-webkit-scrollbar-thumb,
.modal-dialog::-webkit-scrollbar-thumb,
.info-popover-context::-webkit-scrollbar-thumb {
  background: var(--accent-primary);
  border-radius: 999px;
}

.custom-bg-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  background-size: cover;
  background-position: center;
  pointer-events: none;
  display: none;
}

body.has-custom-bg .custom-bg-layer {
  display: block;
}

.app-backdrop-overlay {
  min-height: 100%;
}

body.has-custom-bg .app-backdrop-overlay {
  background: var(--scrim);
  backdrop-filter: blur(5px);
}

.app-shell {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 14px 44px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.icon-svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}

.icon-svg.sm {
  width: 13px;
  height: 13px;
}

:focus-visible {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
}

/* Compact, Crisp Top Bar */
.top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 2px 6px;
  border-bottom: 1px solid var(--border-color);
}

.header-brand {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.brand-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1;
}

.brand-title {
  margin: 0;
  font-size: 15px;
  font-weight: 750;
  line-height: 1;
  letter-spacing: -0.02em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.brand-icon {
  color: var(--accent-primary);
}

.live-clock {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
  font-weight: 700;
  font-size: 13px;
  line-height: 1;
  color: var(--accent-primary);
}

.today-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  font-size: 11px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.meta-pill:hover {
  border-color: var(--accent-primary);
  color: var(--text-primary);
}

.overdue-alert-pill {
  background: color-mix(in srgb, var(--danger) 22%, transparent);
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
  color: var(--text-secondary);
  font-weight: 600;
}

.overdue-alert-pill:hover {
  border-color: var(--danger);
  color: var(--text-primary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.btn {
  appearance: none;
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
  color: var(--text-primary);
  border-radius: 9px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
}

.btn:hover {
  border-color: var(--accent-primary);
}

.btn:active {
  transform: scale(0.98);
}

.btn-primary {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border-color: transparent;
  color: #0b0f19;
}

[data-theme="light"] .btn-primary,
[data-theme="sepia"] .btn-primary,
[data-theme="frost"] .btn-primary,
[data-theme="lavender"] .btn-primary {
  color: #ffffff;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 11.5px;
  border-radius: 7px;
}

.btn-icon {
  padding: 6px 8px;
}

.btn-ghost {
  background: transparent;
  border-color: transparent;
}

.btn-ghost:hover {
  background: var(--bg-elevated);
  border-color: var(--border-color);
}

.btn.is-active {
  color: var(--accent-primary);
  border-color: var(--border-strong);
  background: var(--bg-elevated);
}

.btn-danger {
  color: var(--danger);
}

.btn-danger:hover {
  border-color: var(--danger);
}

.theme-label-wide {
  display: inline;
}

/* Quick Preset Dropdown */
.preset-wrap {
  position: relative;
}

.preset-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 215px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  padding: 5px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
  z-index: 50;
  display: none;
  flex-direction: column;
  gap: 2px;
}

.preset-menu.open {
  display: flex;
}

.preset-item {
  width: 100%;
  text-align: left;
  border: none;
  background: transparent;
  color: var(--text-primary);
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.preset-item:hover {
  background: var(--bg-elevated);
}

.preset-item span.sub {
  font-size: 11px;
  color: var(--text-muted);
}

/* Sleek Today's Window Strip */
.today-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.today-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.today-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 650;
  font-size: 12.5px;
  color: var(--text-primary);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.today-stats-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.today-pct {
  font-weight: 800;
  font-size: 12.5px;
  color: var(--accent-primary);
  font-variant-numeric: tabular-nums;
}

/* Clean Precision Progress Bar + Grid Lines */
.progress-track {
  position: relative;
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: var(--track-bg);
  overflow: hidden;
}

.progress-track.slim {
  height: 8px;
}

.progress-fill {
  position: relative;
  height: 100%;
  width: 0%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--bar-color, var(--accent-primary)), var(--accent-secondary));
  transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.progress-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.grid-tick {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--grid-line);
}

.grid-scale-labels {
  display: flex;
  justify-content: space-between;
  font-size: 9.5px;
  color: var(--text-muted);
  opacity: 0.85;
  font-variant-numeric: tabular-nums;
}

/* Unified Minimal Toolbar */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tab-group {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 2px;
}

.tab-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  padding: 5px 9px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.tab-btn:hover {
  color: var(--text-primary);
  background: var(--bg-elevated);
}

.tab-btn.active {
  background: var(--bg-elevated);
  color: var(--accent-primary);
}

.tab-count {
  font-size: 10.5px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.16);
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.tab-btn.active .tab-count {
  background: var(--accent-primary);
  color: #0b0f19;
}

.tab-btn.has-overdue .tab-count {
  background: color-mix(in srgb, var(--danger) 30%, transparent);
  color: var(--text-primary);
}

.tab-btn.active.has-overdue .tab-count {
  background: color-mix(in srgb, var(--danger) 38%, transparent);
  color: var(--text-primary);
}

[data-theme="light"] .tab-btn.active .tab-count,
[data-theme="sepia"] .tab-btn.active .tab-count,
[data-theme="frost"] .tab-btn.active .tab-count,
[data-theme="lavender"] .tab-btn.active .tab-count {
  color: #ffffff;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
}

.input-control, .select-control, .textarea-control {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 8px;
  padding: 5px 9px;
  font-size: 12px;
  font-family: inherit;
  transition: border-color 0.15s ease;
}

.select-control {
  cursor: pointer;
  min-width: 0;
  max-width: 100%;
}

.input-control:focus, .select-control:focus, .textarea-control:focus {
  border-color: var(--accent-primary);
}

.input-control:focus:not(:focus-visible), .select-control:focus:not(:focus-visible), .textarea-control:focus:not(:focus-visible) {
  outline: none;
}

.search-input {
  flex: 1 1 110px;
  max-width: 210px;
  min-width: 80px;
}

/* Events Grid (Adaptive Narrow <-> Wide) */
.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
  gap: 16px;
}

.events-grid.compact-mode {
  grid-template-columns: 1fr;
  gap: 12px;
}

.event-card {
  position: relative;
  border-radius: 13px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  box-shadow: var(--shadow-card);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
  animation: cardEnter 0.2s ease backwards;
  overflow: visible;
  overflow-anchor: none;
}

.event-card:hover {
  border-color: var(--card-accent, var(--accent-primary));
}

.event-card.is-pinned {
  border-color: var(--card-accent, var(--accent-primary));
}

.event-card.is-completed {
  opacity: 0.88;
}

.event-card.is-overdue {
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--danger) 28%, transparent), var(--shadow-card);
}

.event-card.is-due-soon {
  border-color: color-mix(in srgb, var(--warning) 65%, transparent);
}

.event-card.is-overdue.is-due-soon {
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
}

@keyframes cardEnter {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-bg-layer {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.card-bg-image {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0.34;
}

.card-bg-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.08) 0%, var(--scrim) 100%);
}

.backdrop-aurora {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.34) 0%, rgba(168, 85, 247, 0.32) 55%, rgba(16, 185, 129, 0.24) 100%);
}

.backdrop-sunset {
  background: linear-gradient(135deg, rgba(251, 146, 60, 0.38) 0%, rgba(244, 63, 94, 0.34) 60%, rgba(168, 85, 247, 0.24) 100%);
}

.backdrop-ocean {
  background: radial-gradient(circle at 18% 20%, rgba(14, 165, 233, 0.45), transparent 60%),
              radial-gradient(circle at 85% 85%, rgba(20, 184, 166, 0.4), transparent 60%),
              linear-gradient(160deg, rgba(6, 182, 212, 0.16), rgba(37, 99, 235, 0.22));
}

.backdrop-forest {
  background: radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.42), transparent 60%),
              radial-gradient(circle at 85% 80%, rgba(132, 204, 22, 0.28), transparent 60%),
              linear-gradient(135deg, rgba(5, 150, 105, 0.18), rgba(20, 83, 45, 0.28));
}

.backdrop-cosmic {
  background-image:
    radial-gradient(circle at 82% 18%, rgba(129, 140, 248, 0.42), transparent 55%),
    radial-gradient(circle at 18% 85%, rgba(236, 72, 153, 0.26), transparent 55%),
    linear-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.12) 1px, transparent 1px);
  background-size: auto, auto, 18px 18px, 18px 18px;
}

.backdrop-ember {
  background: radial-gradient(circle at 75% 20%, rgba(245, 158, 11, 0.44), transparent 58%),
              radial-gradient(circle at 18% 82%, rgba(239, 68, 68, 0.36), transparent 58%),
              linear-gradient(145deg, rgba(234, 88, 12, 0.18), rgba(153, 27, 27, 0.2));
}

.backdrop-preview {
  height: 36px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background-color: var(--bg-card);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-top: 4px;
}

.card-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.card-title-block {
  min-width: 0;
  flex: 1;
}

.card-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.card-name {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  word-break: break-word;
}

.card-sub-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 2px;
  font-size: 11px;
  color: var(--text-muted);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  display: inline-block;
  flex-shrink: 0;
}

.dot-active { background: var(--accent-primary); }
.dot-upcoming { background: var(--warning); }
.dot-overdue { background: var(--danger); }
.dot-completed { background: var(--success); }

.badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--bg-elevated);
  color: var(--text-secondary);
}

.badge-overdue {
  background: color-mix(in srgb, var(--danger) 26%, transparent);
  border: 1px solid color-mix(in srgb, var(--danger) 50%, transparent);
  color: var(--text-primary);
  font-weight: 650;
}

.badge-due-soon {
  background: color-mix(in srgb, var(--warning) 24%, transparent);
  border: 1px solid color-mix(in srgb, var(--warning) 50%, transparent);
  color: var(--text-primary);
  font-weight: 650;
}

/* Info (i) button & popover */
.info-popover-wrap {
  position: relative;
  flex-shrink: 0;
}

.info-btn {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
  color: var(--accent-primary);
  font-family: Georgia, serif;
  font-style: italic;
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.info-btn:hover,
.info-btn:focus-visible,
.info-popover-wrap.pinned .info-btn {
  background: var(--accent-primary);
  color: #0b0f19;
  border-color: transparent;
}

[data-theme="light"] .info-btn:hover,
[data-theme="light"] .info-btn:focus-visible,
[data-theme="light"] .info-popover-wrap.pinned .info-btn,
[data-theme="sepia"] .info-btn:hover,
[data-theme="sepia"] .info-btn:focus-visible,
[data-theme="sepia"] .info-popover-wrap.pinned .info-btn,
[data-theme="frost"] .info-btn:hover,
[data-theme="frost"] .info-btn:focus-visible,
[data-theme="frost"] .info-popover-wrap.pinned .info-btn,
[data-theme="lavender"] .info-btn:hover,
[data-theme="lavender"] .info-btn:focus-visible,
[data-theme="lavender"] .info-popover-wrap.pinned .info-btn {
  color: #ffffff;
}

.info-popover {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: min(255px, calc(100vw - 44px));
  background: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 11px;
  padding: 10px 11px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.48);
  z-index: 60;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-4px);
  transition: opacity 0.15s ease, transform 0.15s ease, visibility 0.15s ease;
  pointer-events: none;
}

.info-popover-wrap:hover .info-popover,
.info-popover-wrap:focus-within .info-popover,
.info-popover-wrap.pinned .info-popover {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  pointer-events: auto;
}

.info-popover-title {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--accent-primary);
  margin-bottom: 4px;
}

.info-popover-context {
  font-size: 12px;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 135px;
  overflow-y: auto;
}

.info-popover-dates {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--border-color);
  font-size: 10.5px;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-date-row.info-completed-row {
  color: var(--success);
  font-weight: 650;
}

.info-date-row.info-late-row {
  color: var(--danger);
  font-weight: 650;
}

.events-section-header {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  margin: 20px 0 10px;
  padding: 8px 12px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
}

.events-section-header:first-child {
  margin-top: 0;
}

.events-section-header.is-overdue {
  border-color: color-mix(in srgb, var(--danger) 45%, transparent);
  background: color-mix(in srgb, var(--danger) 14%, var(--bg-elevated));
  color: var(--text-primary);
}

.events-section-header.is-active {
  border-color: var(--border-strong);
}

.events-section-header.is-completed {
  border-color: var(--success);
}

.events-section-title {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.events-section-count {
  font-size: 11px;
  font-weight: 800;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--accent-primary);
  color: #0b0f19;
  font-variant-numeric: tabular-nums;
}

.events-section-header.is-overdue .events-section-count {
  background: color-mix(in srgb, var(--danger) 30%, transparent);
  color: var(--text-primary);
}

.events-section-sub {
  font-size: 11px;
  color: var(--text-muted);
}

/* Windows Events Countdown Style Strip */
.countdown-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
}

.countdown-tiles.no-seconds {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.cd-tile {
  background: var(--bg-elevated);
  border-radius: 8px;
  padding: 5px 2px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.cd-num {
  font-size: 15px;
  font-weight: 800;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
  color: var(--text-primary);
}

.cd-unit {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.events-grid.compact-mode .event-card {
  padding: 9px 11px;
  gap: 6px;
}

.events-grid.compact-mode .countdown-tiles {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.events-grid.compact-mode .cd-tile {
  flex-direction: row;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
}

.events-grid.compact-mode .cd-num {
  font-size: 12.5px;
  line-height: 1;
}

.events-grid.compact-mode .cd-unit {
  line-height: 1;
}

.progress-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.progress-pct-text {
  font-weight: 750;
  color: var(--card-accent, var(--accent-primary));
}

.card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding-top: 5px;
  border-top: 1px solid var(--border-color);
}

.card-actions-left,
.card-actions-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Clean Empty State */
.empty-state {
  background: var(--bg-card);
  border: 1px dashed var(--border-strong);
  border-radius: 13px;
  padding: 22px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
}

.empty-icon {
  color: var(--accent-primary);
  opacity: 0.9;
}

.empty-state h3 {
  margin: 0;
  font-size: 14.5px;
}

.empty-state p {
  margin: 0;
  max-width: 380px;
  font-size: 12px;
  color: var(--text-muted);
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 7px;
  margin-top: 4px;
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(4px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 10px;
  z-index: 100;
}

.modal-backdrop.open {
  display: flex;
}

.modal-dialog {
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 20px);
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  padding: 15px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.modal-header h2 {
  margin: 0;
  font-size: 15px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-field.full {
  grid-column: 1 / -1;
}

.form-field label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
}

.textarea-control {
  min-height: 70px;
  resize: vertical;
}

.swatch-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.swatch-btn {
  width: 23px;
  height: 23px;
  border-radius: 999px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease;
}

.swatch-btn.active {
  border-color: var(--text-primary);
  transform: scale(1.14);
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
}

.chip-btn {
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease;
}

.chip-btn:hover {
  border-color: var(--accent-primary);
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--border-color);
}

/* Floating Scroll-to-top */
.scroll-top-btn {
  position: fixed;
  bottom: 14px;
  left: 14px;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-secondary);
  color: var(--accent-primary);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  z-index: 90;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease;
}

.scroll-top-btn.visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

/* Toast */
.toast {
  position: fixed;
  bottom: 14px;
  right: 14px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  border-radius: 9px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
  z-index: 150;
  opacity: 0;
  transform: translateY(10px);
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast.show {
  opacity: 1;
  transform: translateY(0);
}

[data-animations="off"] *,
[data-animations="off"] *::after {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion: reduce) {
  *, *::after {
    animation: none !important;
    transition: none !important;
  }
}

/* Narrow Screens (Peek Viewer & Mobile <= 600px) */
@media (max-width: 600px) {
  .app-shell {
    padding: 8px 10px 36px;
    gap: 8px;
  }
  .top-header {
    padding: 2px 0 6px;
    gap: 6px;
  }
  .brand-title {
    font-size: 14px;
  }
  .theme-label-wide,
  .btn-label-wide {
    display: none;
  }
  .btn {
    padding: 6px 8px;
  }
  .toolbar {
    gap: 6px;
  }
  .tab-group {
    width: 100%;
    justify-content: space-between;
  }
  .tab-btn {
    flex: 1;
    justify-content: center;
    padding: 5px 6px;
  }
  .filter-group {
    width: 100%;
  }
  .search-input {
    max-width: none;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
  .cd-num {
    font-size: 14px;
  }
}

/* Wide Screens (>= 1024px) */
@media (min-width: 1024px) {
  .app-shell {
    padding: 18px 24px 52px;
    gap: 12px;
  }
}
`;

// anp-12-time-progress-bar/lib/ui/clientScript.js
function buildDashboardScript() {
  return `
(function () {
  const BOOT = window.__TIME_TRACKER_BOOTSTRAP__ || {};
  const THEMES = BOOT.themes || [];
  const CARD_COLORS = BOOT.cardColors || [];
  const VALID_BACKDROP_IDS = new Set((BOOT.backdropPresets || []).map((b) => b.id));
  const THEME_STORAGE_KEY = "anp_time_tracker_theme";
  const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));
  const MAX_IMPORT_BYTES = 512 * 1024;
  const MAX_IMPORT_EVENTS = 500;
  const MAX_GRID_DIVISIONS = 20;
  const DUE_SOON_MS = 24 * 60 * 60 * 1000;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const SVG_SPECS = {
    check: { cls: "icon-svg sm", sw: "2.4", paths: [["polyline", { points: "20 6 9 17 4 12" }]] },
    undo: { cls: "icon-svg sm", sw: "2", paths: [["polyline", { points: "9 14 4 9 9 4" }], ["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }]] },
    pin: { cls: "icon-svg sm", sw: "2", paths: [["path", { d: "M12 17v5" }], ["path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" }]] },
    edit: { cls: "icon-svg sm", sw: "2", paths: [["path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }], ["path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" }]] },
    trash: { cls: "icon-svg sm", sw: "2", paths: [["polyline", { points: "3 6 5 6 21 6" }], ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]] },
    clock: { cls: "icon-svg", style: "width:26px;height:26px", sw: "1.8", paths: [["circle", { cx: "12", cy: "12", r: "10" }], ["polyline", { points: "12 6 12 12 16 14" }]] },
    grid: { cls: "icon-svg sm", sw: "2", paths: [["rect", { x: "3", y: "3", width: "7", height: "7" }], ["rect", { x: "14", y: "3", width: "7", height: "7" }], ["rect", { x: "14", y: "14", width: "7", height: "7" }], ["rect", { x: "3", y: "14", width: "7", height: "7" }]] },
    list: { cls: "icon-svg sm", sw: "2", paths: [["line", { x1: "8", y1: "6", x2: "21", y2: "6" }], ["line", { x1: "8", y1: "12", x2: "21", y2: "12" }], ["line", { x1: "8", y1: "18", x2: "21", y2: "18" }], ["line", { x1: "3", y1: "6", x2: "3.01", y2: "6" }], ["line", { x1: "3", y1: "12", x2: "3.01", y2: "12" }], ["line", { x1: "3", y1: "18", x2: "3.01", y2: "18" }]] }
  };

  let state = BOOT.state || { version: 1, settings: {}, events: [] };
  let activeTab = "active";
  let searchQuery = "";
  let categoryFilter = "all";
  let sortMode = state.settings?.defaultSort || "soonest";
  let tickTimer = null;
  let toastTimer = null;
  let syncTimer = null;
  let searchTimer = null;
  let lastDateKey = "";
  let modalEl = null;
  let lastFocusedEl = null;
  let renderedCardRefs = [];
  let eventMap = new Map();

  const $ = (id) => document.getElementById(id);

  function createEl(tag, props, children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [key, val] of Object.entries(props)) {
        if (val === undefined || val === null || val === false) continue;
        if (key === "className") node.className = val;
        else if (key === "textContent") node.textContent = val;
        else if (key === "style") node.style.cssText = val;
        else node.setAttribute(key, String(val));
      }
    }
    if (Array.isArray(children)) {
      for (const child of children) {
        if (child === null || child === undefined || child === false) continue;
        node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
      }
    }
    return node;
  }

  function createSvgIcon(kind) {
    const spec = SVG_SPECS[kind];
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", spec.cls);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", spec.sw);
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    if (spec.style) svg.setAttribute("style", spec.style);
    for (const [shape, attrs] of spec.paths) {
      const child = document.createElementNS(SVG_NS, shape);
      for (const [k, v] of Object.entries(attrs)) {
        child.setAttribute(k, v);
      }
      svg.appendChild(child);
    }
    return svg;
  }

  function rebuildEventMap() {
    eventMap = new Map((state.events || []).map((evt) => [evt.id, evt]));
  }

  function sanitizeUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (/^https?:\\/\\/[^\\s"'()<>\\\\]+$/i.test(trimmed)) return trimmed;
    if (/^data:image\\/(png|jpe?g|gif|webp|svg\\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return trimmed;
    return "";
  }

  function sanitizeColor(color) {
    if (typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color.trim())) {
      return color.trim();
    }
    return CARD_COLORS[0]?.value || "#38bdf8";
  }

  function genId(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toLocalInput(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      "T" + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function parseDateTimeMs(value, endOfDayIfDateOnly) {
    if (typeof value !== "string" || !value.trim()) return null;
    const t = value.trim();
    const validDate = (y, m, d) => {
      const probe = new Date(y, m - 1, d);
      return probe.getFullYear() === y && probe.getMonth() === m - 1 && probe.getDate() === d;
    };
    const dOnly = t.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
    if (dOnly) {
      const y = Number(dOnly[1]), m = Number(dOnly[2]), d = Number(dOnly[3]);
      if (!validDate(y, m, d)) return null;
      const dt = endOfDayIfDateOnly
        ? new Date(y, m - 1, d, 23, 59, 59, 999)
        : new Date(y, m - 1, d, 0, 0, 0, 0);
      return Number.isNaN(dt.getTime()) ? null : dt.getTime();
    }
    const dtMatch = t.match(/^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})(?::(\\d{2}))?$/);
    if (dtMatch) {
      const y = Number(dtMatch[1]), m = Number(dtMatch[2]), d = Number(dtMatch[3]);
      if (!validDate(y, m, d)) return null;
      if (Number(dtMatch[4]) > 23 || Number(dtMatch[5]) > 59 || Number(dtMatch[6] || 0) > 59) return null;
      const dt = new Date(y, m - 1, d, Number(dtMatch[4]), Number(dtMatch[5]), Number(dtMatch[6] || 0), 0);
      return Number.isNaN(dt.getTime()) ? null : dt.getTime();
    }
    if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d{1,3})?)?(?:Z|[+-]\\d{2}:\\d{2})$/i.test(t)) return null;
    if (Number(t.slice(11, 13)) > 23 || Number(t.slice(14, 16)) > 59) return null;
    const parsed = new Date(t);
    return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
  }

  function coerceBoolean(value, fallback) {
    if (typeof value === "boolean") return value;
    if (value === "true") return true;
    if (value === "false") return false;
    return fallback;
  }

  function normalizeTime(value, fallback) {
    return typeof value === "string" && /^([01]\\d|2[0-3]):([0-5]\\d)$/.test(value.trim())
      ? value.trim()
      : fallback;
  }

  function clampInteger(value, allowed, fallback) {
    const n = Number(value);
    return allowed.includes(n) ? n : fallback;
  }

  function sanitizeSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    return {
      dayStart: normalizeTime(src.dayStart, state.settings.dayStart),
      dayEnd: normalizeTime(src.dayEnd, state.settings.dayEnd),
      dayLabel: typeof src.dayLabel === "string" && src.dayLabel.trim()
        ? src.dayLabel.trim().slice(0, 80)
        : state.settings.dayLabel,
      showTodayBar: coerceBoolean(src.showTodayBar, state.settings.showTodayBar),
      theme: VALID_THEME_IDS.has(src.theme) ? src.theme : state.settings.theme,
      animationsEnabled: coerceBoolean(src.animationsEnabled, state.settings.animationsEnabled),
      gridDivisions: clampInteger(src.gridDivisions, [0, 2, 4, 5, 10], state.settings.gridDivisions),
      precisionDecimals: clampInteger(src.precisionDecimals, [0, 1, 2], state.settings.precisionDecimals),
      tickIntervalMs: clampInteger(src.tickIntervalMs, [1000, 5000, 60000], state.settings.tickIntervalMs),
      autoMoveCompleted: coerceBoolean(src.autoMoveCompleted, state.settings.autoMoveCompleted),
      showSeconds: coerceBoolean(src.showSeconds, state.settings.showSeconds),
      dashboardBgUrl: sanitizeUrl(src.dashboardBgUrl || ""),
      defaultSort: ["soonest", "progressDesc", "progressAsc", "name", "newest"].includes(src.defaultSort)
        ? src.defaultSort
        : state.settings.defaultSort,
      viewMode: src.viewMode === "compact" ? "compact" : "grid"
    };
  }

  function sanitizeImportedEvent(item) {
    if (!item || typeof item !== "object") return null;
    const endMs = parseDateTimeMs(item.endDate, true);
    if (endMs === null) return null;
    const startMs = parseDateTimeMs(item.startDate, false);
    if (startMs !== null && endMs <= startMs) return null;
    const isCompleted = coerceBoolean(item.completed, false);
    const validTs = (v) => typeof v === "string" && v.trim() && parseDateTimeMs(v, false) !== null;
    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : genId("evt"),
      name: typeof item.name === "string" && item.name.trim() ? item.name.trim().slice(0, 120) : "Untitled Event",
      startDate: startMs !== null ? item.startDate.trim() : toLocalInput(new Date()),
      endDate: item.endDate.trim(),
      context: typeof item.context === "string" ? item.context.slice(0, 2000) : "",
      category: typeof item.category === "string" ? item.category.trim().slice(0, 40) : "",
      color: sanitizeColor(item.color),
      backdrop: VALID_BACKDROP_IDS.has(item.backdrop) ? item.backdrop : "none",
      bgImageUrl: sanitizeUrl(item.bgImageUrl),
      completed: isCompleted,
      pinned: coerceBoolean(item.pinned, false),
      createdAt: validTs(item.createdAt) ? item.createdAt.trim() : new Date().toISOString(),
      completedAt: isCompleted
        ? (validTs(item.completedAt) ? item.completedAt.trim() : new Date().toISOString())
        : null,
      lastCompletedAt: !isCompleted && validTs(item.lastCompletedAt) ? item.lastCompletedAt.trim() : null
    };
  }

  function getCompletionMs(evt) {
    if (!evt || typeof evt !== "object") return null;
    return parseDateTimeMs(evt.completed ? evt.completedAt : evt.lastCompletedAt, false);
  }

  function formatDisplayDate(ms) {
    try {
      return new Date(ms).toLocaleString(undefined, {
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
    } catch (err) {
      console.warn("[TimeTracker] Date formatting fallback:", err);
      return "";
    }
  }

  function formatParts(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    return {
      days: Math.floor(sec / 86400),
      hours: Math.floor((sec % 86400) / 3600),
      minutes: Math.floor((sec % 3600) / 60),
      seconds: sec % 60
    };
  }

  function formatDurationLabel(ms) {
    const p = formatParts(ms);
    if (p.days > 0) return p.days + "d " + pad2(p.hours) + "h " + pad2(p.minutes) + "m";
    return pad2(p.hours) + "h " + pad2(p.minutes) + "m " + pad2(p.seconds) + "s";
  }

  function resolveWindowBounds(now, dayStart, dayEnd) {
    const [sh, sm] = normalizeTime(dayStart, "00:00").split(":").map(Number);
    const [eh, em] = normalizeTime(dayEnd, "23:59").split(":").map(Number);
    const nowMs = now.getTime();
    const DAY_MS = 86400000;

    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), sh, sm, 0, 0);
    let endToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), eh, em, 59, 999);
    if (eh * 60 + em <= sh * 60 + sm) {
      endToday = new Date(endToday.getTime() + DAY_MS);
    }

    const tonight = { startMs: startToday.getTime(), endMs: endToday.getTime() };
    const lastNight = { startMs: startToday.getTime() - DAY_MS, endMs: endToday.getTime() - DAY_MS };

    if (nowMs >= tonight.startMs && nowMs < tonight.endMs) return tonight;
    if (nowMs >= lastNight.startMs && nowMs < lastNight.endMs) return lastNight;
    return tonight;
  }

  function computeWindow(now, dayStart, dayEnd) {
    const bounds = resolveWindowBounds(now, dayStart, dayEnd);
    const total = Math.max(1, bounds.endMs - bounds.startMs);
    const nowMs = now.getTime();
    let status = "active";
    let targetMs = bounds.endMs - nowMs;
    if (nowMs < bounds.startMs) {
      status = "upcoming";
      targetMs = bounds.startMs - nowMs;
    } else if (nowMs >= bounds.endMs) {
      status = "ended";
      targetMs = 0;
    }
    const pct = Math.max(0, Math.min(100, ((nowMs - bounds.startMs) / total) * 100));
    return { status, pct, targetMs, parts: formatParts(targetMs) };
  }

  function computeEvent(evt, nowMs) {
    const startMs = parseDateTimeMs(evt.startDate, false) ?? nowMs;
    const endMs = parseDateTimeMs(evt.endDate, true) ?? nowMs;
    const totalMs = Math.max(1, endMs - startMs);
    let status = "active";
    let pct = 0;
    let deltaMs = 0;
    if (evt.completed) {
      status = "completed";
      pct = 100;
      deltaMs = 0;
    } else if (nowMs < startMs) {
      status = "upcoming";
      pct = 0;
      deltaMs = startMs - nowMs;
    } else if (nowMs >= endMs) {
      status = "overdue";
      pct = 100;
      deltaMs = nowMs - endMs;
    } else {
      status = "active";
      pct = Math.max(0, Math.min(100, ((nowMs - startMs) / totalMs) * 100));
      deltaMs = endMs - nowMs;
    }
    const completedMs = getCompletionMs(evt);
    const completionDeltaMs = completedMs !== null ? completedMs - endMs : null;
    return {
      status,
      pct,
      startMs,
      endMs,
      totalMs,
      deltaMs,
      parts: formatParts(deltaMs),
      dueSoon: status === "active" && deltaMs <= DUE_SOON_MS,
      completedMs,
      completionDeltaMs,
      finishedEarly: completionDeltaMs === null ? null : completionDeltaMs <= 0
    };
  }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function persistState(immediate) {
    rebuildEventMap();
    try {
      if (state.settings?.theme) {
        localStorage.setItem(THEME_STORAGE_KEY, state.settings.theme);
      }
    } catch (err) {
      console.warn("[TimeTracker] Could not cache theme in localStorage:", err);
    }

    const send = () => {
      if (typeof window.callAmplenotePlugin !== "function") return;
      window.callAmplenotePlugin("saveState", state)
        .then((res) => {
          if (res && res.ok === false) {
            throw new Error(res.error || "Host rejected saveState");
          }
        })
        .catch((err) => {
          console.warn("[TimeTracker] Host saveState failed:", err);
          showToast("Warning: could not sync changes to Amplenote settings");
        });
    };

    clearTimeout(syncTimer);
    if (immediate) {
      send();
    } else {
      syncTimer = setTimeout(send, 350);
    }
  }

  function refreshFromHost() {
    if (typeof window.callAmplenotePlugin !== "function" || syncTimer) return;
    window.callAmplenotePlugin("loadState").then((res) => {
      if (!res || res.ok === false || !res.state || !Array.isArray(res.state.events)) return;
      const incoming = JSON.stringify(res.state);
      if (incoming === JSON.stringify(state)) return;
      state = res.state;
      applyTheme(state.settings?.theme || "midnight", false);
      applyVisualSettings();
      updateCategoryControls();
      renderEvents();
      startTickLoop();
    }).catch((err) => {
      console.warn("[TimeTracker] Host loadState failed:", err);
    });
  }

  function createGridTickNodes(divisions) {
    const n = Math.min(MAX_GRID_DIVISIONS, Math.max(0, Number(divisions) || 0));
    const nodes = [];
    if (n <= 1) return nodes;
    for (let i = 1; i < n; i++) {
      const left = ((i / n) * 100).toFixed(4);
      nodes.push(createEl("span", { className: "grid-tick", style: "left:" + left + "%" }));
    }
    return nodes;
  }

  function createScaleLabelNodes(divisions) {
    const n = Math.min(MAX_GRID_DIVISIONS, Math.max(0, Number(divisions) || 0));
    const nodes = [];
    if (n <= 1) return nodes;
    for (let i = 0; i <= n; i++) {
      nodes.push(createEl("span", { textContent: Math.round((i / n) * 100) + "%" }));
    }
    return nodes;
  }

  function applyTheme(themeId, shouldPersist) {
    const matched = THEMES.find((t) => t.id === themeId) || THEMES[0];
    if (!matched) return;
    state.settings.theme = matched.id;
    document.documentElement.setAttribute("data-theme", matched.id);
    const nameEl = $("theme-name");
    if (nameEl) nameEl.textContent = matched.name;
    if (shouldPersist) persistState(false);
  }

  function cycleTheme() {
    const idx = THEMES.findIndex((t) => t.id === state.settings.theme);
    const next = THEMES[(idx + 1) % THEMES.length] || THEMES[0];
    applyTheme(next.id, true);
    showToast("Theme: " + next.name);
  }

  function updateViewModeButton() {
    const btn = $("btn-view-mode");
    if (!btn) return;
    const isCompact = state.settings.viewMode === "compact";
    btn.replaceChildren(createSvgIcon(isCompact ? "grid" : "list"));
    btn.title = isCompact ? "Switch to Grid cards" : "Switch to Compact list";
  }

  function applyVisualSettings() {
    const s = state.settings;
    document.documentElement.setAttribute("data-animations", s.animationsEnabled === false ? "off" : "on");

    const bgLayer = $("custom-bg-layer");
    const bgUrl = sanitizeUrl(s.dashboardBgUrl);
    if (bgLayer && bgUrl) {
      bgLayer.style.backgroundImage = 'url("' + bgUrl + '")';
      document.body.classList.add("has-custom-bg");
    } else {
      if (bgLayer) bgLayer.style.backgroundImage = "";
      document.body.classList.remove("has-custom-bg");
    }

    const todaySection = $("today-section");
    if (todaySection) todaySection.style.display = s.showTodayBar === false ? "none" : "flex";

    const barLabel = $("today-bar-label");
    if (barLabel) barLabel.textContent = s.dayLabel || "Today's Time Window";

    const rangeLabel = $("window-range-label");
    if (rangeLabel) rangeLabel.textContent = (s.dayStart || "00:00") + " \u2192 " + (s.dayEnd || "23:59");

    const gridEl = $("today-grid");
    const scaleEl = $("today-scale-labels");
    if (gridEl) gridEl.replaceChildren(...createGridTickNodes(s.gridDivisions));
    if (scaleEl) scaleEl.replaceChildren(...createScaleLabelNodes(s.gridDivisions));
    updateViewModeButton();
  }

  function updateCategoryControls() {
    const categories = Array.from(
      new Set((state.events || []).map((e) => (e.category || "").trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const filterSel = $("category-filter");
    if (filterSel) {
      const prev = categoryFilter;
      const optionNodes = [
        createEl("option", { value: "all", textContent: "All Categories" }),
        ...categories.map((c) => createEl("option", { value: c, textContent: c }))
      ];
      filterSel.replaceChildren(...optionNodes);
      categoryFilter = categories.includes(prev) ? prev : "all";
      filterSel.value = categoryFilter;
      filterSel.style.display = categories.length > 0 ? "" : "none";
    }

    const chipsEl = $("category-suggestions");
    if (chipsEl) {
      const defaults = ["Work", "Personal", "Health", "Study", "Project"];
      const all = Array.from(new Set([...categories, ...defaults])).slice(0, 8);
      chipsEl.replaceChildren(
        ...all.map((c) => createEl("button", { type: "button", className: "chip-btn", "data-cat": c, textContent: c }))
      );
    }
  }

  function getStatusMeta(status) {
    switch (status) {
      case "upcoming": return { label: "Upcoming", dotCls: "dot-upcoming" };
      case "overdue": return { label: "Overdue", dotCls: "dot-overdue" };
      case "completed": return { label: "Done", dotCls: "dot-completed" };
      default: return { label: "In Progress", dotCls: "dot-active" };
    }
  }

  function isOverdueEvent(evt, nowMs) {
    if (!evt || evt.completed) return false;
    const endMs = parseDateTimeMs(evt.endDate, true);
    return endMs !== null && nowMs >= endMs;
  }

  function getFilteredAndSortedEvents(nowMs) {
    const q = searchQuery.trim().toLowerCase();
    const list = (state.events || []).filter((evt) => {
      if (activeTab === "active" && evt.completed) return false;
      if (activeTab === "overdue" && !isOverdueEvent(evt, nowMs)) return false;
      if (activeTab === "completed" && !evt.completed) return false;
      if (categoryFilter !== "all" && (evt.category || "").trim() !== categoryFilter) return false;
      if (!q) return true;
      const hay = ((evt.name || "") + " " + (evt.context || "") + " " + (evt.category || "")).toLowerCase();
      return hay.includes(q);
    });

    const enriched = list.map((evt) => ({ evt, metrics: computeEvent(evt, nowMs) }));
    enriched.sort((a, b) => {
      if (a.evt.pinned !== b.evt.pinned) return a.evt.pinned ? -1 : 1;
      switch (sortMode) {
        case "progressDesc": return b.metrics.pct - a.metrics.pct;
        case "progressAsc": return a.metrics.pct - b.metrics.pct;
        case "name": return (a.evt.name || "").localeCompare(b.evt.name || "");
        case "newest": return (b.evt.createdAt || "").localeCompare(a.evt.createdAt || "");
        case "soonest":
        default:
          return a.metrics.endMs - b.metrics.endMs;
      }
    });

    return enriched;
  }

  function getTimingHint(metrics) {
    if (metrics.status === "completed") return "Completed";
    if (metrics.status === "upcoming") return "Starts in " + formatDurationLabel(metrics.deltaMs);
    if (metrics.status === "overdue") return "Ended " + formatDurationLabel(metrics.deltaMs) + " ago";
    return formatDurationLabel(metrics.deltaMs) + " left";
  }

  function createEmptyStateNode(hasAny) {
    const emptyTexts = {
      overdue: {
        title: "Nothing overdue \u2014 nice!",
        body: "No unfinished events have passed their due date."
      },
      completed: {
        title: "No completed events yet",
        body: "Mark an event Done and its full date record will appear here."
      }
    };
    const tabEmpty = emptyTexts[activeTab];
    return createEl("div", { className: "empty-state" }, [
      createEl("div", { className: "empty-icon" }, [createSvgIcon("clock")]),
      createEl("h3", { textContent: tabEmpty ? tabEmpty.title : hasAny ? "No matching events" : "No tracked events yet" }),
      createEl("p", {
        textContent: tabEmpty
          ? tabEmpty.body
          : hasAny
            ? "Clear your search or switch between Active and Done."
            : "Add a custom event with a due date and context, or load dynamic presets."
      }),
      createEl("div", { className: "empty-actions" }, [
        activeTab !== "completed"
          ? createEl("button", { type: "button", className: "btn btn-primary", "data-empty-action": "add", textContent: "+ Add Event" })
          : null,
        !hasAny
          ? createEl("button", { type: "button", className: "btn", "data-empty-action": "presets", textContent: "Load Presets" })
          : null
      ])
    ]);
  }

  function createCardNode(evt, metrics, opts) {
    const statusMeta = getStatusMeta(metrics.status);
    const pctText = metrics.pct.toFixed(opts.decimals) + "%";
    const safeColor = sanitizeColor(evt.color);
    const safeBackdrop = VALID_BACKDROP_IDS.has(evt.backdrop) ? evt.backdrop : "none";
    const backdropCls = safeBackdrop !== "none" ? "backdrop-" + safeBackdrop : "";
    const bgUrl = sanitizeUrl(evt.bgImageUrl);

    const bgLayer = createEl("div", { className: ("card-bg-layer " + backdropCls).trim() }, [
      bgUrl ? createEl("div", { className: "card-bg-image", style: "background-image:url('" + bgUrl + "')" }) : null,
      bgUrl ? createEl("div", { className: "card-bg-scrim" }) : null
    ]);

    const dotEl = createEl("span", { className: "status-dot " + statusMeta.dotCls, title: statusMeta.label });
    const statusEl = createEl("span", { textContent: statusMeta.label });
    const createdMs = parseDateTimeMs(evt.createdAt, false);
    const completionLabel =
      metrics.completedMs === null
        ? null
        : evt.completed
          ? "Done: " + formatDisplayDate(metrics.completedMs)
          : "Last done: " + formatDisplayDate(metrics.completedMs);
    const timingLabel =
      metrics.completionDeltaMs === null
        ? metrics.status === "overdue"
          ? "Overdue by: " + formatDurationLabel(metrics.deltaMs)
          : null
        : metrics.completionDeltaMs <= 0
          ? "Finished " + formatDurationLabel(Math.abs(metrics.completionDeltaMs)) + " before due"
          : "Finished " + formatDurationLabel(metrics.completionDeltaMs) + " after due";
    const infoDateRows = [
      createEl("span", { className: "info-date-row", textContent: "Start: " + formatDisplayDate(metrics.startMs) }),
      createEl("span", { className: "info-date-row", textContent: "Due: " + formatDisplayDate(metrics.endMs) }),
      createEl("span", { className: "info-date-row", textContent: "Span: " + formatDurationLabel(metrics.totalMs) })
    ];
    if (createdMs !== null) {
      infoDateRows.push(createEl("span", { className: "info-date-row", textContent: "Created: " + formatDisplayDate(createdMs) }));
    }
    if (completionLabel) {
      infoDateRows.push(createEl("span", { className: "info-date-row info-completed-row", textContent: completionLabel }));
    }
    if (timingLabel) {
      infoDateRows.push(
        createEl("span", {
          className: metrics.completionDeltaMs !== null && metrics.completionDeltaMs > 0 ? "info-date-row info-late-row" : "info-date-row",
          textContent: timingLabel
        })
      );
    }
    const contextText = evt.context || "No context added yet. Click Edit to add notes, links, or milestones.";

    const infoWrap = createEl("div", { className: "info-popover-wrap" }, [
      createEl("button", {
        type: "button",
        className: "info-btn",
        "data-action": "toggle-info",
        "aria-label": "Show event details",
        "aria-expanded": "false",
        title: "Hover or tap for details",
        textContent: "i"
      }),
      createEl("div", { className: "info-popover", role: "tooltip" }, [
        createEl("div", { className: "info-popover-title", textContent: "Event Details" }),
        createEl("div", { className: "info-popover-context", textContent: contextText }),
        createEl("div", { className: "info-popover-dates" }, infoDateRows)
      ])
    ]);

    const dEl = createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.days) });
    const hEl = createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.hours) });
    const mEl = createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.minutes) });
    const sEl = opts.showSeconds ? createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.seconds) }) : null;

    const countdownTiles = createEl("div", { className: "countdown-tiles" + (opts.showSeconds ? "" : " no-seconds") }, [
      createEl("div", { className: "cd-tile" }, [dEl, createEl("span", { className: "cd-unit", textContent: "Days" })]),
      createEl("div", { className: "cd-tile" }, [hEl, createEl("span", { className: "cd-unit", textContent: "Hrs" })]),
      createEl("div", { className: "cd-tile" }, [mEl, createEl("span", { className: "cd-unit", textContent: "Min" })]),
      sEl ? createEl("div", { className: "cd-tile" }, [sEl, createEl("span", { className: "cd-unit", textContent: "Sec" })]) : null
    ]);

    const fillEl = createEl("div", {
      className: "progress-fill",
      style: "width:" + metrics.pct.toFixed(4) + "%;--bar-color:" + safeColor
    });
    const progressTrack = createEl("div", { className: "progress-track slim" }, [
      fillEl,
      createEl("div", { className: "progress-grid" }, createGridTickNodes(opts.gridDivisions))
    ]);

    const hintEl = createEl("span", { textContent: getTimingHint(metrics) });
    const pctEl = createEl("span", { className: "progress-pct-text", textContent: pctText });

    const isOverdue = metrics.status === "overdue";
    const primaryActionBtn = evt.completed
      ? createEl("button", { type: "button", className: "btn btn-sm", "data-action": "reopen" }, [createSvgIcon("undo"), " Reopen"])
      : createEl(
          "button",
          {
            type: "button",
            className: "btn btn-sm" + (isOverdue ? " btn-danger" : ""),
            "data-action": "complete",
            title: isOverdue ? "Mark overdue event as done" : "Mark as done"
          },
          [createSvgIcon("check"), isOverdue ? " Mark Done" : " Done"]
        );
    const cardCls =
      "event-card" +
      (evt.pinned ? " is-pinned" : "") +
      (evt.completed ? " is-completed" : "") +
      (isOverdue ? " is-overdue" : "") +
      (metrics.dueSoon ? " is-due-soon" : "");

    const card = createEl(
      "article",
      {
        className: cardCls,
        "data-event-id": evt.id,
        "data-status": metrics.status,
        style: "--card-accent:" + (isOverdue ? "var(--danger)" : safeColor)
      },
      [
        bgLayer,
        createEl("div", { className: "card-content" }, [
          createEl("div", { className: "card-header" }, [
            createEl("div", { className: "card-title-block" }, [
              createEl("div", { className: "card-name-row" }, [
                dotEl,
                createEl("h3", { className: "card-name", textContent: evt.name }),
                evt.category ? createEl("span", { className: "badge", textContent: evt.category }) : null,
                evt.pinned ? createEl("span", { className: "badge", textContent: "Pinned" }) : null,
                isOverdue ? createEl("span", { className: "badge badge-overdue", textContent: "Overdue" }) : null,
                metrics.dueSoon ? createEl("span", { className: "badge badge-due-soon", textContent: "Due soon" }) : null
              ]),
              createEl("div", { className: "card-sub-meta" }, evt.completed
                ? [
                    statusEl,
                    createEl("span", { textContent: " \xB7 Done " + formatDisplayDate(metrics.completedMs) + " \xB7 Due was " + formatDisplayDate(metrics.endMs) })
                  ]
                : [
                    statusEl,
                    " \xB7 ",
                    createEl("span", { textContent: "Due " + formatDisplayDate(metrics.endMs) })
                  ])
            ]),
            infoWrap
          ]),
          countdownTiles,
          progressTrack,
          createEl("div", { className: "progress-meta-row" }, [hintEl, pctEl]),
          createEl("div", { className: "card-actions" }, [
            createEl("div", { className: "card-actions-left" }, [
              primaryActionBtn,
              createEl(
                "button",
                {
                  type: "button",
                  className: "btn btn-sm btn-ghost" + (evt.pinned ? " is-active" : ""),
                  "data-action": "pin",
                  "aria-label": evt.pinned ? "Unpin event" : "Pin event",
                  "aria-pressed": evt.pinned ? "true" : "false",
                  title: evt.pinned ? "Unpin" : "Pin to top"
                },
                [createSvgIcon("pin")]
              )
            ]),
            createEl("div", { className: "card-actions-right" }, [
              createEl("button", { type: "button", className: "btn btn-sm btn-ghost", "data-action": "edit", "aria-label": "Edit event" }, [
                createSvgIcon("edit"),
                " Edit"
              ]),
              createEl("button", { type: "button", className: "btn btn-sm btn-ghost btn-danger", "data-action": "delete", "aria-label": "Delete event" }, [
                createSvgIcon("trash")
              ])
            ])
          ])
        ])
      ]
    );

    return {
      card,
      ref: { id: evt.id, cardEl: card, lastStatus: metrics.status, fillEl, pctEl, statusEl, dotEl, hintEl, dEl, hEl, mEl, sEl }
    };
  }

  function getEventGroup(metrics) {
    if (metrics.status === "completed") return "completed";
    if (metrics.status === "overdue") return "overdue";
    return "active";
  }

  function createSectionHeaderNode(groupKey, count) {
    const meta = {
      overdue: { cls: "is-overdue", title: "Overdue", sub: "Past due date \u2014 not marked Done yet" },
      active: { cls: "is-active", title: "In Progress & Upcoming", sub: "Still within their start \u2192 due window" },
      completed: { cls: "is-completed", title: "Done", sub: "Completed \u2014 full date record kept on each card" }
    }[groupKey] || { cls: "", title: groupKey, sub: "" };
    return createEl("div", { className: "events-section-header " + meta.cls, role: "heading", "aria-level": "2" }, [
      createEl("span", { className: "events-section-title", textContent: meta.title }),
      createEl("span", { className: "events-section-count", textContent: String(count) }),
      meta.sub ? createEl("span", { className: "events-section-sub", textContent: meta.sub }) : null
    ]);
  }

  function updateOverdueAlert(overdueCount) {
    const alertEl = $("overdue-alert-pill");
    if (!alertEl) return;
    alertEl.style.display = overdueCount > 0 ? "inline-flex" : "none";
    alertEl.textContent = overdueCount + " overdue";
    const tabBtn = document.querySelector('[data-tab="overdue"]');
    if (tabBtn) tabBtn.classList.toggle("has-overdue", overdueCount > 0);
  }

  function renderEvents() {
    rebuildEventMap();
    const nowMs = Date.now();
    const events = state.events || [];
    let activeCount = 0;
    let overdueCount = 0;
    let completedCount = 0;
    for (const e of events) {
      if (e.completed) completedCount++;
      else if (isOverdueEvent(e, nowMs)) overdueCount++;
      else activeCount++;
    }

    if ($("tab-count-active")) $("tab-count-active").textContent = String(activeCount);
    if ($("tab-count-overdue")) $("tab-count-overdue").textContent = String(overdueCount);
    if ($("tab-count-completed")) $("tab-count-completed").textContent = String(completedCount);
    if ($("tab-count-all")) $("tab-count-all").textContent = String(events.length);
    updateOverdueAlert(overdueCount);

    const clearBtn = $("btn-clear-completed");
    if (clearBtn) {
      clearBtn.style.display = activeTab === "completed" && completedCount > 0 ? "inline-flex" : "none";
    }

    const container = $("events-container");
    if (!container) return;

    const items = getFilteredAndSortedEvents(nowMs);
    if (items.length === 0) {
      renderedCardRefs = [];
      container.replaceChildren(createEmptyStateNode(events.length > 0));
      updateTick(nowMs);
      return;
    }

    const opts = {
      decimals: Math.max(0, Math.min(2, Number(state.settings.precisionDecimals) || 0)),
      gridDivisions: state.settings.gridDivisions,
      showSeconds: state.settings.showSeconds !== false
    };
    const isCompact = state.settings.viewMode === "compact";
    const groups = new Map();
    for (const item of items) {
      const key = getEventGroup(item.metrics);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    const groupOrder = activeTab === "all" ? ["overdue", "active", "completed"] : [...groups.keys()];
    const nextRefs = [];
    const sectionNodes = [];

    const visibleGroupCount = groupOrder.filter((k) => (groups.get(k) || []).length > 0).length;
    for (const groupKey of groupOrder) {
      const groupItems = groups.get(groupKey);
      if (!groupItems || groupItems.length === 0) continue;
      if (visibleGroupCount > 1) {
        sectionNodes.push(createSectionHeaderNode(groupKey, groupItems.length));
      }
      const gridNode = createEl("div", { className: "events-grid" + (isCompact ? " compact-mode" : "") });
      for (const { evt, metrics } of groupItems) {
        const { card, ref } = createCardNode(evt, metrics, opts);
        gridNode.appendChild(card);
        nextRefs.push(ref);
      }
      sectionNodes.push(gridNode);
    }

    renderedCardRefs = nextRefs;
    container.replaceChildren(...sectionNodes);
    updateTick(nowMs);
  }

  function updateTick(explicitNowMs) {
    const now = explicitNowMs ? new Date(explicitNowMs) : new Date();
    const nowMs = now.getTime();
    const s = state.settings;
    const decimals = Math.max(0, Math.min(2, Number(s.precisionDecimals) || 0));

    const clockEl = $("live-clock");
    if (clockEl) clockEl.textContent = pad2(now.getHours()) + ":" + pad2(now.getMinutes()) + ":" + pad2(now.getSeconds());

    const dateKey = now.getFullYear() + "-" + now.getMonth() + "-" + now.getDate();
    if (dateKey !== lastDateKey) {
      lastDateKey = dateKey;
      const dateEl = $("today-date-label");
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString(undefined, {
          weekday: "short", month: "short", day: "numeric"
        });
      }
    }

    const win = computeWindow(now, s.dayStart, s.dayEnd);
    const pctText = win.pct.toFixed(decimals) + "%";
    const todayFill = $("today-fill");
    const todayPct = $("today-pct");
    const todayStatus = $("today-status-text");
    if (todayFill) todayFill.style.width = win.pct.toFixed(4) + "%";
    if (todayPct) todayPct.textContent = pctText;
    if (todayStatus) {
      if (win.status === "upcoming") {
        todayStatus.textContent = "Starts in " + formatDurationLabel(win.targetMs);
      } else if (win.status === "ended") {
        todayStatus.textContent = "Complete";
      } else {
        todayStatus.textContent = formatDurationLabel(win.targetMs) + " left";
      }
    }

    let autoMoved = false;
    if (s.autoMoveCompleted) {
      for (const evt of state.events || []) {
        if (!evt.completed) {
          const endMs = parseDateTimeMs(evt.endDate, true);
          if (endMs !== null && nowMs >= endMs) {
            evt.completed = true;
            evt.completedAt = new Date(nowMs).toISOString();
            autoMoved = true;
          }
        }
      }
    }

    if (autoMoved) {
      persistState(true);
      renderEvents();
      return;
    }

    let becameOverdue = false;
    for (const ref of renderedCardRefs) {
      const evt = eventMap.get(ref.id);
      if (!evt) continue;
      const m = computeEvent(evt, nowMs);
      if (ref.lastStatus && ref.lastStatus !== m.status && (ref.lastStatus === "overdue" || m.status === "overdue")) {
        becameOverdue = true;
      }
      ref.lastStatus = m.status;
      const statusMeta = getStatusMeta(m.status);
      const cardPct = m.pct.toFixed(decimals) + "%";

      if (ref.fillEl) ref.fillEl.style.width = m.pct.toFixed(4) + "%";
      if (ref.pctEl) ref.pctEl.textContent = cardPct;
      if (ref.statusEl) ref.statusEl.textContent = statusMeta.label;
      if (ref.dotEl) ref.dotEl.className = "status-dot " + statusMeta.dotCls;
      if (ref.hintEl) ref.hintEl.textContent = getTimingHint(m);
      if (ref.dEl) ref.dEl.textContent = pad2(m.parts.days);
      if (ref.hEl) ref.hEl.textContent = pad2(m.parts.hours);
      if (ref.mEl) ref.mEl.textContent = pad2(m.parts.minutes);
      if (ref.sEl) ref.sEl.textContent = pad2(m.parts.seconds);
      if (ref.cardEl) {
        ref.cardEl.classList.toggle("is-overdue", m.status === "overdue");
        ref.cardEl.classList.toggle("is-due-soon", m.dueSoon);
        ref.cardEl.setAttribute("data-status", m.status);
      }
    }

    if (becameOverdue) {
      const wasPinned = document.querySelector(".info-popover-wrap.pinned");
      renderEvents();
      if (wasPinned) showToast("An event just became overdue");
    }
  }

  function startTickLoop() {
    clearInterval(tickTimer);
    const interval = Number(state.settings?.tickIntervalMs) || 1000;
    updateTick();
    tickTimer = setInterval(() => updateTick(), interval);
  }

  function setActiveColorSwatch(color) {
    document.querySelectorAll("#color-swatches .swatch-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-color")?.toLowerCase() === String(color).toLowerCase());
    });
    const customInput = $("evt-color-custom");
    if (customInput && /^#[0-9a-fA-F]{6}$/.test(color || "")) {
      customInput.value = color;
    }
  }

  function updateBackdropPreview() {
    const preview = $("evt-backdrop-preview");
    if (!preview) return;
    const preset = $("evt-backdrop")?.value || "none";
    const bgUrl = sanitizeUrl($("evt-bg-url")?.value || "");
    preview.className = "backdrop-preview" + (preset !== "none" ? " backdrop-" + preset : "");
    preview.style.backgroundImage = bgUrl ? 'url("' + bgUrl + '")' : "";
  }

  function openModal(modalId, focusId) {
    const modal = $(modalId);
    if (!modal) return;
    if (!modalEl || !modalEl.contains(document.activeElement)) {
      lastFocusedEl = document.activeElement;
    }
    modalEl = modal;
    modal.classList.add("open");
    const target = focusId ? $(focusId) : modal.querySelector("input, textarea, select, button");
    if (target) target.focus();
  }

  function closeModal(modalId) {
    const modal = $(modalId);
    if (modal) modal.classList.remove("open");
    if (modalEl === modal) modalEl = null;
    if (lastFocusedEl && lastFocusedEl.isConnected) {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  function openEventModal(evt) {
    const isEdit = Boolean(evt);
    $("event-modal-title").textContent = isEdit ? "Edit Event" : "Add Tracked Event";
    $("evt-id").value = isEdit ? evt.id : "";
    $("evt-name").value = isEdit ? evt.name : "";

    const now = new Date();
    const defaultStart = toLocalInput(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0));
    const defaultEnd = toLocalInput(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 23, 59));
    $("evt-start").value = isEdit ? (evt.startDate.length === 10 ? evt.startDate + "T00:00" : evt.startDate.slice(0, 16)) : defaultStart;
    $("evt-end").value = isEdit ? (evt.endDate.length === 10 ? evt.endDate + "T23:59" : evt.endDate.slice(0, 16)) : defaultEnd;
    $("evt-context").value = isEdit ? (evt.context || "") : "";
    $("evt-category").value = isEdit ? (evt.category || "") : "";
    $("evt-backdrop").value = isEdit ? (evt.backdrop || "none") : "none";
    $("evt-bg-url").value = isEdit ? (evt.bgImageUrl || "") : "";
    $("evt-pinned").checked = isEdit ? Boolean(evt.pinned) : false;

    const chosenColor = isEdit ? (evt.color || CARD_COLORS[0].value) : CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)].value;
    setActiveColorSwatch(chosenColor);
    updateBackdropPreview();

    openModal("event-modal", "evt-name");
  }

  function closeEventModal() {
    closeModal("event-modal");
  }

  function openSettingsModal() {
    const s = state.settings;
    $("set-day-label").value = s.dayLabel || "Today's Time Window";
    $("set-day-start").value = s.dayStart || "00:00";
    $("set-day-end").value = s.dayEnd || "23:59";
    $("set-theme").value = s.theme || "midnight";
    $("set-grid-div").value = String(s.gridDivisions ?? 4);
    $("set-precision").value = String(s.precisionDecimals ?? 2);
    $("set-tick").value = String(s.tickIntervalMs ?? 1000);
    $("set-bg-url").value = s.dashboardBgUrl || "";
    $("set-show-today").checked = s.showTodayBar !== false;
    $("set-show-seconds").checked = s.showSeconds !== false;
    $("set-animations").checked = s.animationsEnabled !== false;
    $("set-auto-complete").checked = Boolean(s.autoMoveCompleted);
    openModal("settings-modal", "set-day-label");
  }

  function closeSettingsModal() {
    closeModal("settings-modal");
  }

  function buildPresetEvent(presetKey) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    if (presetKey === "today") {
      return {
        name: "Rest of Today",
        startDate: toLocalInput(now),
        endDate: toLocalInput(new Date(y, m, d, 23, 59)),
        context: "Remaining hours for today's calendar date.",
        category: "Daily",
        color: "#38bdf8",
        backdrop: "ocean"
      };
    }
    if (presetKey === "week") {
      const day = (now.getDay() + 6) % 7;
      const mon = new Date(y, m, d - day, 0, 0);
      const sun = new Date(y, m, d - day + 6, 23, 59);
      return {
        name: "This Week",
        startDate: toLocalInput(mon),
        endDate: toLocalInput(sun),
        context: "Monday through Sunday of the current week.",
        category: "Weekly",
        color: "#6366f1",
        backdrop: "aurora"
      };
    }
    if (presetKey === "month") {
      const monthName = now.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      const first = new Date(y, m, 1, 0, 0);
      const last = new Date(y, m + 1, 0, 23, 59);
      return {
        name: monthName,
        startDate: toLocalInput(first),
        endDate: toLocalInput(last),
        context: "Full month progress for " + monthName + ".",
        category: "Monthly",
        color: "#10b981",
        backdrop: "forest"
      };
    }
    if (presetKey === "quarter") {
      const q = Math.floor(m / 3);
      const first = new Date(y, q * 3, 1, 0, 0);
      const last = new Date(y, q * 3 + 3, 0, 23, 59);
      return {
        name: "Q" + (q + 1) + " " + y,
        startDate: toLocalInput(first),
        endDate: toLocalInput(last),
        context: "Quarter " + (q + 1) + " milestone horizon for " + y + ".",
        category: "Quarterly",
        color: "#a855f7",
        backdrop: "cosmic"
      };
    }
    return {
      name: "Year " + y,
      startDate: toLocalInput(new Date(y, 0, 1, 0, 0)),
      endDate: toLocalInput(new Date(y, 11, 31, 23, 59)),
      context: "Annual progress bar for " + y + ".",
      category: "Yearly",
      color: "#f59e0b",
      backdrop: "sunset"
    };
  }

  function addPreset(presetKey) {
    const spec = buildPresetEvent(presetKey);
    const evt = {
      id: genId("evt"),
      name: spec.name,
      startDate: spec.startDate,
      endDate: spec.endDate,
      context: spec.context,
      category: spec.category,
      color: spec.color,
      backdrop: spec.backdrop,
      bgImageUrl: "",
      completed: false,
      pinned: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
      lastCompletedAt: null
    };
    state.events.unshift(evt);
    activeTab = "active";
    updateTabButtons();
    updateCategoryControls();
    renderEvents();
    persistState(true);
    showToast("Added: " + evt.name);
  }

  function closePinnedPopovers() {
    document.querySelectorAll(".info-popover-wrap.pinned").forEach((w) => {
      w.classList.remove("pinned");
      const infoBtn = w.querySelector(".info-btn");
      if (infoBtn) infoBtn.setAttribute("aria-expanded", "false");
    });
  }

  function updateTabButtons() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isSelected = btn.getAttribute("data-tab") === activeTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
    });
  }

  function bindEvents() {
    $("btn-add-event").addEventListener("click", () => openEventModal(null));
    const overdueAlert = $("overdue-alert-pill");
    if (overdueAlert) {
      overdueAlert.addEventListener("click", () => {
        activeTab = "overdue";
        updateTabButtons();
        renderEvents();
      });
    }
    $("window-pill").addEventListener("click", openSettingsModal);
    $("btn-settings").addEventListener("click", openSettingsModal);
    $("theme-cycler-btn").addEventListener("click", cycleTheme);

    $("btn-view-mode").addEventListener("click", () => {
      state.settings.viewMode = state.settings.viewMode === "compact" ? "grid" : "compact";
      updateViewModeButton();
      renderEvents();
      persistState(false);
    });

    $("close-event-modal").addEventListener("click", closeEventModal);
    $("cancel-event-modal").addEventListener("click", closeEventModal);
    $("close-settings-modal").addEventListener("click", closeSettingsModal);
    $("cancel-settings-modal").addEventListener("click", closeSettingsModal);

    $("event-modal").addEventListener("click", (e) => {
      if (e.target === $("event-modal")) closeEventModal();
    });
    $("settings-modal").addEventListener("click", (e) => {
      if (e.target === $("settings-modal")) closeSettingsModal();
    });

    $("btn-presets").addEventListener("click", (e) => {
      e.stopPropagation();
      const menu = $("preset-menu");
      const isOpen = menu.classList.toggle("open");
      $("btn-presets").setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    $("preset-menu").addEventListener("click", async (e) => {
      if (e.target.closest("#btn-quick-prompt")) {
        $("preset-menu").classList.remove("open");
        $("btn-presets").setAttribute("aria-expanded", "false");
        if (typeof window.callAmplenotePlugin !== "function") {
          openEventModal(null);
          return;
        }
        try {
          const res = await window.callAmplenotePlugin("promptAddEvent");
          if (res && res.state) {
            state = res.state;
            activeTab = "active";
            updateTabButtons();
            updateCategoryControls();
            renderEvents();
            showToast("Added via Prompt: " + (res.event?.name || "Event"));
          }
        } catch (err) {
          console.warn("[TimeTracker] Prompt cancelled or failed:", err);
          showToast("Prompt cancelled or unavailable");
        }
        return;
      }

      const item = e.target.closest("[data-preset]");
      if (!item) return;
      $("preset-menu").classList.remove("open");
      $("btn-presets").setAttribute("aria-expanded", "false");
      addPreset(item.getAttribute("data-preset"));
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".preset-wrap")) {
        $("preset-menu").classList.remove("open");
        $("btn-presets").setAttribute("aria-expanded", "false");
      }
      if (!e.target.closest(".info-popover-wrap")) {
        closePinnedPopovers();
      }
    });

    $("color-swatches").addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch-btn");
      if (!btn) return;
      setActiveColorSwatch(btn.getAttribute("data-color"));
    });
    $("evt-color-custom").addEventListener("input", (e) => setActiveColorSwatch(e.target.value));
    $("evt-backdrop").addEventListener("change", updateBackdropPreview);
    $("evt-bg-url").addEventListener("input", updateBackdropPreview);

    $("category-suggestions").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-cat]");
      if (!chip) return;
      $("evt-category").value = chip.getAttribute("data-cat");
    });

    $("event-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("evt-id").value.trim();
      const name = $("evt-name").value.trim();
      const startDate = $("evt-start").value;
      const endDate = $("evt-end").value;
      const startMs = parseDateTimeMs(startDate, false);
      const endMs = parseDateTimeMs(endDate, true);

      if (!name || startMs === null || endMs === null) {
        showToast("Please enter a valid name and dates");
        return;
      }
      if (endMs <= startMs) {
        showToast("End date/time must be after start date/time");
        return;
      }

      const activeSwatch = document.querySelector("#color-swatches .swatch-btn.active");
      const rawColor = activeSwatch ? activeSwatch.getAttribute("data-color") : $("evt-color-custom").value;
      const chosenColor = sanitizeColor(rawColor);
      const rawBgUrl = $("evt-bg-url").value.trim();
      const safeBgUrl = sanitizeUrl(rawBgUrl);
      if (rawBgUrl && !safeBgUrl) {
        showToast("Background URL must start with http://, https://, or data:image/");
        return;
      }

      if (id) {
        const idx = state.events.findIndex((item) => item.id === id);
        if (idx >= 0) {
          state.events[idx] = {
            ...state.events[idx],
            name,
            startDate,
            endDate,
            context: $("evt-context").value,
            category: $("evt-category").value.trim(),
            color: chosenColor,
            backdrop: $("evt-backdrop").value,
            bgImageUrl: safeBgUrl,
            pinned: $("evt-pinned").checked
          };
          showToast("Updated: " + name);
        }
      } else {
        state.events.unshift({
          id: genId("evt"),
          name,
          startDate,
          endDate,
          context: $("evt-context").value,
          category: $("evt-category").value.trim(),
          color: chosenColor,
          backdrop: $("evt-backdrop").value,
          bgImageUrl: safeBgUrl,
          completed: false,
          pinned: $("evt-pinned").checked,
          createdAt: new Date().toISOString(),
          completedAt: null,
          lastCompletedAt: null
        });
        activeTab = "active";
        updateTabButtons();
        showToast("Added: " + name);
      }

      closeEventModal();
      updateCategoryControls();
      renderEvents();
      persistState(true);
    });

    $("settings-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const rawDashBg = $("set-bg-url").value.trim();
      const safeDashBg = sanitizeUrl(rawDashBg);
      if (rawDashBg && !safeDashBg) {
        showToast("Dashboard image URL must be http(s):// or data:image/");
        return;
      }

      state.settings = sanitizeSettings({
        ...state.settings,
        dayLabel: $("set-day-label").value.trim() || "Today's Time Window",
        dayStart: $("set-day-start").value || "00:00",
        dayEnd: $("set-day-end").value || "23:59",
        theme: $("set-theme").value,
        gridDivisions: $("set-grid-div").value,
        precisionDecimals: $("set-precision").value,
        tickIntervalMs: $("set-tick").value,
        dashboardBgUrl: safeDashBg,
        showTodayBar: $("set-show-today").checked,
        showSeconds: $("set-show-seconds").checked,
        animationsEnabled: $("set-animations").checked,
        autoMoveCompleted: $("set-auto-complete").checked
      });

      closeSettingsModal();
      applyTheme(state.settings.theme, false);
      applyVisualSettings();
      renderEvents();
      startTickLoop();
      persistState(true);
      showToast("Settings saved");
    });

    $("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "time-progress-tracker-backup.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Exported JSON backup");
    });

    $("btn-import-json").addEventListener("click", () => $("import-file-input").click());
    $("import-file-input").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        if (file.size > MAX_IMPORT_BYTES) {
          showToast("Import file exceeds 512 KB limit");
          return;
        }
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.events)) {
          showToast("Invalid backup JSON format");
          return;
        }
        const sanitized = parsed.events
          .map((item) => sanitizeImportedEvent(item))
          .filter(Boolean);
        const seenIds = new Set();
        const importedEvents = sanitized
          .filter((evt) => {
            if (seenIds.has(evt.id)) return false;
            seenIds.add(evt.id);
            return true;
          })
          .slice(0, MAX_IMPORT_EVENTS);
        if (typeof window.confirm === "function"
          && !window.confirm("Replace all current events with " + importedEvents.length + " imported event(s)?")) {
          return;
        }
        state = {
          version: 1,
          settings: sanitizeSettings(parsed.settings),
          events: importedEvents
        };
        applyTheme(state.settings.theme, false);
        applyVisualSettings();
        updateCategoryControls();
        renderEvents();
        startTickLoop();
        persistState(true);
        closeSettingsModal();
        showToast("Imported " + state.events.length + " events");
      } catch (err) {
        console.warn("[TimeTracker] Import JSON failed:", err);
        showToast("Failed to parse JSON file");
      } finally {
        e.target.value = "";
      }
    });

    const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
    tabBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-tab") || "active";
        updateTabButtons();
        renderEvents();
      });
      btn.addEventListener("keydown", (e) => {
        let nextIdx = -1;
        if (e.key === "ArrowRight") nextIdx = (i + 1) % tabBtns.length;
        else if (e.key === "ArrowLeft") nextIdx = (i - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabBtns.length - 1;
        if (nextIdx < 0) return;
        e.preventDefault();
        const nextBtn = tabBtns[nextIdx];
        activeTab = nextBtn.getAttribute("data-tab") || "active";
        updateTabButtons();
        renderEvents();
        nextBtn.focus();
      });
    });

    $("search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(renderEvents, 120);
    });

    $("category-filter").addEventListener("change", (e) => {
      categoryFilter = e.target.value;
      renderEvents();
    });

    $("sort-select").addEventListener("change", (e) => {
      sortMode = e.target.value;
      state.settings.defaultSort = sortMode;
      renderEvents();
      persistState(false);
    });

    $("btn-clear-completed").addEventListener("click", () => {
      const btn = $("btn-clear-completed");
      if (btn.getAttribute("data-confirm") !== "1") {
        btn.setAttribute("data-confirm", "1");
        btn.textContent = "Confirm?";
        setTimeout(() => {
          btn.removeAttribute("data-confirm");
          btn.textContent = "Clear";
        }, 3000);
        return;
      }
      btn.removeAttribute("data-confirm");
      btn.textContent = "Clear";
      state.events = (state.events || []).filter((e) => !e.completed);
      updateCategoryControls();
      renderEvents();
      persistState(true);
      showToast("Cleared completed events");
    });

    $("events-container").addEventListener("click", (e) => {
      const emptyBtn = e.target.closest("[data-empty-action]");
      if (emptyBtn) {
        const act = emptyBtn.getAttribute("data-empty-action");
        if (act === "add") openEventModal(null);
        if (act === "presets") {
          addPreset("today");
          addPreset("month");
          addPreset("year");
        }
        return;
      }

      const btn = e.target.closest("[data-action]");
      const card = e.target.closest(".event-card[data-event-id]");
      if (!btn || !card) return;

      const action = btn.getAttribute("data-action");
      const id = card.getAttribute("data-event-id");
      const idx = (state.events || []).findIndex((item) => item.id === id);
      if (idx < 0) return;

      if (action === "toggle-info") {
        const wrap = btn.closest(".info-popover-wrap");
        const wasPinned = wrap.classList.contains("pinned");
        closePinnedPopovers();
        if (!wasPinned) {
          wrap.classList.add("pinned");
          btn.setAttribute("aria-expanded", "true");
        }
        return;
      }

      if (action === "edit") {
        openEventModal(state.events[idx]);
        return;
      }

      if (action === "pin") {
        state.events[idx].pinned = !state.events[idx].pinned;
        renderEvents();
        persistState(true);
        showToast(state.events[idx].pinned ? "Pinned to top" : "Unpinned");
        return;
      }

      if (action === "complete") {
        const nowIso = new Date().toISOString();
        state.events[idx].completed = true;
        state.events[idx].completedAt = nowIso;
        state.events[idx].lastCompletedAt = null;
        renderEvents();
        persistState(true);
        showToast("Done \u2713 \xB7 " + formatDisplayDate(Date.parse(nowIso)) + " \xB7 start/due kept in \u24D8 details");
        return;
      }

      if (action === "reopen") {
        state.events[idx].lastCompletedAt = state.events[idx].completedAt || state.events[idx].lastCompletedAt || null;
        state.events[idx].completed = false;
        state.events[idx].completedAt = null;
        renderEvents();
        persistState(true);
        showToast("Reopened to Active \xB7 last done date kept in \u24D8 details");
        return;
      }

      if (action === "delete") {
        if (btn.getAttribute("data-confirm") !== "1") {
          btn.setAttribute("data-confirm", "1");
          btn.textContent = "Confirm?";
          setTimeout(() => {
            if (btn.isConnected) {
              btn.removeAttribute("data-confirm");
              btn.replaceChildren(createSvgIcon("trash"));
            }
          }, 3000);
          return;
        }
        const removed = state.events.splice(idx, 1)[0];
        updateCategoryControls();
        renderEvents();
        persistState(true);
        showToast("Deleted: " + (removed?.name || "event"));
      }
    });

    const scrollRoot = $("app-scroll-root");
    const scrollTopBtn = $("scroll-top-btn");
    if (scrollRoot) {
      scrollRoot.addEventListener("scroll", () => {
        if (scrollTopBtn) scrollTopBtn.classList.toggle("visible", scrollRoot.scrollTop > 180);
      }, { passive: true });
    }
    if (scrollTopBtn && scrollRoot) {
      scrollTopBtn.addEventListener("click", () => {
        scrollRoot.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const openModalEl = document.querySelector(".modal-backdrop.open");
        if (openModalEl) {
          closeModal(openModalEl.id);
        } else {
          $("preset-menu").classList.remove("open");
          $("btn-presets").setAttribute("aria-expanded", "false");
        }
        closePinnedPopovers();
        return;
      }

      if (e.key === "Tab" && modalEl) {
        const focusables = Array.from(
          modalEl.querySelectorAll("button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])")
        ).filter((el) => !el.disabled && el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }

      const tag = document.activeElement?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (modalEl) return;
      if (e.key === "t" || e.key === "T") {
        cycleTheme();
      }
    });
  }

  try {
    const cachedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (cachedTheme && THEMES.some((t) => t.id === cachedTheme) && !BOOT.state?.settings?.theme) {
      state.settings.theme = cachedTheme;
    }
  } catch (err) {
    console.warn("[TimeTracker] Could not read cached theme:", err);
  }

  if ($("sort-select")) $("sort-select").value = sortMode;
  applyTheme(state.settings?.theme || "midnight", false);
  applyVisualSettings();
  updateCategoryControls();
  bindEvents();
  renderEvents();
  startTickLoop();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshFromHost();
  });
  window.addEventListener("focus", refreshFromHost);
})();
  `;
}

// anp-12-time-progress-bar/lib/ui/dashboardTemplate.js
function serializeForInlineScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
var ICONS = {
  clock: `<svg class="icon-svg brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  plus: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  zap: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  palette: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
  settings: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  layout: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  sun: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  arrowUp: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
  close: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
};
function buildDashboardHtml(initialState) {
  const bootstrapPayload = serializeForInlineScript({
    state: initialState,
    themes: THEMES,
    cardColors: CARD_COLORS,
    backdropPresets: BACKDROP_PRESETS
  });
  const requestedTheme = initialState?.settings?.theme;
  const theme = THEMES.some((t) => t.id === requestedTheme) ? requestedTheme : "midnight";
  const animAttr = initialState?.settings?.animationsEnabled === false ? "off" : "on";
  const colorSwatchesHtml = CARD_COLORS.map(
    (c) => `<button type="button" class="swatch-btn" data-color="${c.value}" title="${c.label}" aria-label="Color ${c.label}" style="background:${c.value}"></button>`
  ).join("");
  const backdropOptionsHtml = BACKDROP_PRESETS.map(
    (b) => `<option value="${b.id}">${b.label}</option>`
  ).join("");
  const themeOptionsHtml = THEMES.map(
    (t) => `<option value="${t.id}">${t.name} (${t.type})</option>`
  ).join("");
  return `<!DOCTYPE html>
<html lang="en" data-theme="${theme}" data-animations="${animAttr}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Time &amp; Goals Tracker</title>
  <style>${DASHBOARD_STYLES}</style>
</head>
<body>
<div class="custom-bg-layer" id="custom-bg-layer" aria-hidden="true"></div>
<div class="app-scroll-root" id="app-scroll-root">
  <div class="app-backdrop-overlay">
    <div class="app-shell">
      <header class="top-header">
        <div class="header-brand">
          <div class="brand-title-row">
            <h1 class="brand-title">${ICONS.clock} Time &amp; Goals</h1>
            <span class="live-clock" id="live-clock" aria-live="off">--:--:--</span>
          </div>
          <div class="today-meta">
            <span id="today-date-label">Loading...</span>
            <button type="button" class="meta-pill" id="window-pill" title="Edit Today's tracking window">
              <span id="window-range-label">--:-- \u2192 --:--</span>
            </button>
            <button type="button" class="meta-pill overdue-alert-pill" id="overdue-alert-pill" style="display:none;" title="Show overdue events">0 overdue</button>
          </div>
        </div>

        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="btn-add-event" title="Add Tracked Event">${ICONS.plus} Add</button>
          <div class="preset-wrap">
            <button type="button" class="btn" id="btn-presets" aria-expanded="false" aria-haspopup="true" title="Dynamic calendar presets &amp; prompter">${ICONS.zap}<span class="btn-label-wide"> Presets</span></button>
            <div class="preset-menu" id="preset-menu" role="menu">
              <button type="button" class="preset-item" data-preset="today" role="menuitem">Rest of Today <span class="sub">until 23:59</span></button>
              <button type="button" class="preset-item" data-preset="week" role="menuitem">This Week <span class="sub">Mon \u2192 Sun</span></button>
              <button type="button" class="preset-item" data-preset="month" role="menuitem">This Month <span class="sub">1st \u2192 End</span></button>
              <button type="button" class="preset-item" data-preset="quarter" role="menuitem">This Quarter <span class="sub">Q1\u2013Q4</span></button>
              <button type="button" class="preset-item" data-preset="year" role="menuitem">This Year <span class="sub">Jan \u2192 Dec</span></button>
              <button type="button" class="preset-item" id="btn-quick-prompt" role="menuitem" style="border-top:1px solid var(--border-color);margin-top:3px;padding-top:8px;">Amplenote Prompt <span class="sub">Quick input</span></button>
            </div>
          </div>
          <button type="button" class="btn" id="theme-cycler-btn" title="Cycle theme (Shortcut: T)" aria-label="Cycle theme">
            ${ICONS.palette}
            <span class="theme-label-wide" id="theme-name">Midnight Slate</span>
          </button>
          <button type="button" class="btn btn-icon" id="btn-settings" aria-label="Tracker Settings" title="Settings &amp; Backup">${ICONS.settings}</button>
        </div>
      </header>

      <section class="today-card" id="today-section" aria-label="Today's Time Window">
        <div class="today-card-top">
          <div class="today-title">
            ${ICONS.sun}
            <span id="today-bar-label">Today's Time Window</span>
          </div>
          <div class="today-stats-row">
            <span id="today-status-text">-- left</span>
            <span class="today-pct" id="today-pct">0%</span>
          </div>
        </div>
        <div class="progress-track" id="today-track">
          <div class="progress-fill" id="today-fill"></div>
          <div class="progress-grid" id="today-grid"></div>
        </div>
        <div class="grid-scale-labels" id="today-scale-labels"></div>
      </section>

      <section class="toolbar" aria-label="Filter and view controls">
        <div class="tab-group" role="tablist">
          <button type="button" class="tab-btn active" data-tab="active" role="tab" aria-selected="true" aria-controls="events-container">Active <span class="tab-count" id="tab-count-active">0</span></button>
          <button type="button" class="tab-btn" data-tab="overdue" role="tab" aria-selected="false" aria-controls="events-container">Overdue <span class="tab-count" id="tab-count-overdue">0</span></button>
          <button type="button" class="tab-btn" data-tab="completed" role="tab" aria-selected="false" aria-controls="events-container">Done <span class="tab-count" id="tab-count-completed">0</span></button>
          <button type="button" class="tab-btn" data-tab="all" role="tab" aria-selected="false" aria-controls="events-container">All <span class="tab-count" id="tab-count-all">0</span></button>
        </div>

        <div class="filter-group">
          <input type="search" class="input-control search-input" id="search-input" aria-label="Search events" placeholder="Search..." />
          <select class="select-control" id="category-filter" aria-label="Filter by category" style="display:none;">
            <option value="all">All Categories</option>
          </select>
          <select class="select-control" id="sort-select" aria-label="Sort events">
            <option value="soonest">Due Soonest</option>
            <option value="progressDesc">Highest %</option>
            <option value="progressAsc">Lowest %</option>
            <option value="name">Name (A\u2013Z)</option>
            <option value="newest">Newest</option>
          </select>
          <button type="button" class="btn btn-sm btn-icon" id="btn-view-mode" title="Toggle Grid / Compact layout" aria-label="Toggle layout density">${ICONS.layout}</button>
          <button type="button" class="btn btn-sm btn-danger" id="btn-clear-completed" style="display:none;">Clear</button>
        </div>
      </section>

      <main id="events-container" role="tabpanel"></main>
    </div>
  </div>
</div>

<button type="button" class="scroll-top-btn" id="scroll-top-btn" aria-label="Scroll to top" title="Back to top">${ICONS.arrowUp}</button>

<!-- Add / Edit Event Modal -->
<div class="modal-backdrop" id="event-modal">
  <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
    <div class="modal-header">
      <h2 id="event-modal-title">Add Tracked Event</h2>
      <button type="button" class="btn btn-sm btn-ghost" id="close-event-modal" aria-label="Close modal">${ICONS.close}</button>
    </div>
    <form id="event-form" class="form-grid">
      <input type="hidden" id="evt-id" />
      <div class="form-field full">
        <label for="evt-name">Event / Goal Name *</label>
        <input type="text" class="input-control" id="evt-name" required maxlength="120" placeholder="e.g. Launch v2.0, Marathon Prep, Study Block..." />
      </div>
      <div class="form-field">
        <label for="evt-start">Start Date &amp; Time *</label>
        <input type="datetime-local" class="input-control" id="evt-start" required />
      </div>
      <div class="form-field">
        <label for="evt-end">End / Due Date &amp; Time *</label>
        <input type="datetime-local" class="input-control" id="evt-end" required />
      </div>
      <div class="form-field full">
        <label for="evt-context">Context / Notes (shown on i hover)</label>
        <textarea class="textarea-control" id="evt-context" maxlength="2000" placeholder="Why this matters, milestones, links, or details..."></textarea>
      </div>
      <div class="form-field">
        <label for="evt-category">Category / Tag</label>
        <input type="text" class="input-control" id="evt-category" maxlength="40" placeholder="Work, Health, Study..." />
        <div class="chip-row" id="category-suggestions"></div>
      </div>
      <div class="form-field">
        <label for="evt-backdrop">Card Backdrop</label>
        <select class="select-control" id="evt-backdrop">${backdropOptionsHtml}</select>
        <div class="backdrop-preview" id="evt-backdrop-preview">Preview</div>
      </div>
      <div class="form-field full">
        <label>Accent Color</label>
        <div class="swatch-row" id="color-swatches">
          ${colorSwatchesHtml}
          <input type="color" id="evt-color-custom" aria-label="Custom accent color" title="Custom color" style="width:30px;height:26px;border:none;background:transparent;cursor:pointer;" />
        </div>
      </div>
      <div class="form-field full">
        <label for="evt-bg-url">Custom Background Image URL (optional)</label>
        <input type="url" class="input-control" id="evt-bg-url" placeholder="https://example.com/wallpaper.jpg" />
      </div>
      <div class="form-field full">
        <label class="checkbox-row">
          <input type="checkbox" id="evt-pinned" />
          Pin this event to the top
        </label>
      </div>
      <div class="modal-footer full">
        <button type="button" class="btn" id="cancel-event-modal">Cancel</button>
        <button type="submit" class="btn btn-primary" id="save-event-btn">Save Event</button>
      </div>
    </form>
  </div>
</div>

<!-- Settings Modal -->
<div class="modal-backdrop" id="settings-modal">
  <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
    <div class="modal-header">
      <h2 id="settings-modal-title">Tracker Settings</h2>
      <button type="button" class="btn btn-sm btn-ghost" id="close-settings-modal" aria-label="Close settings">${ICONS.close}</button>
    </div>
    <form id="settings-form" class="form-grid">
      <div class="form-field full">
        <label for="set-day-label">Today's Window Label</label>
        <input type="text" class="input-control" id="set-day-label" maxlength="80" />
      </div>
      <div class="form-field">
        <label for="set-day-start">Track From (HH:MM)</label>
        <input type="time" class="input-control" id="set-day-start" required />
      </div>
      <div class="form-field">
        <label for="set-day-end">Track Until (HH:MM)</label>
        <input type="time" class="input-control" id="set-day-end" required />
      </div>
      <div class="form-field">
        <label for="set-theme">Theme Palette</label>
        <select class="select-control" id="set-theme">${themeOptionsHtml}</select>
      </div>
      <div class="form-field">
        <label for="set-grid-div">Progress Grid Lines</label>
        <select class="select-control" id="set-grid-div">
          <option value="0">Off</option>
          <option value="2">2 Divisions (50%)</option>
          <option value="4">4 Divisions (25%)</option>
          <option value="5">5 Divisions (20%)</option>
          <option value="10">10 Divisions (10%)</option>
        </select>
      </div>
      <div class="form-field">
        <label for="set-precision">Percent Decimals</label>
        <select class="select-control" id="set-precision">
          <option value="0">0 decimals (42%)</option>
          <option value="1">1 decimal (42.5%)</option>
          <option value="2">2 decimals (42.53%)</option>
        </select>
      </div>
      <div class="form-field">
        <label for="set-tick">Countdown Refresh Rate</label>
        <select class="select-control" id="set-tick">
          <option value="1000">Live (1 second)</option>
          <option value="5000">Balanced (5 seconds)</option>
          <option value="60000">Battery Saver (1 minute)</option>
        </select>
      </div>
      <div class="form-field full">
        <label for="set-bg-url">Dashboard Background Image URL (optional)</label>
        <input type="url" class="input-control" id="set-bg-url" placeholder="https://example.com/background.jpg" />
      </div>
      <div class="form-field full">
        <label class="checkbox-row"><input type="checkbox" id="set-show-today" /> Show Today's Time Window bar</label>
        <label class="checkbox-row"><input type="checkbox" id="set-show-seconds" /> Show Seconds tile in countdowns</label>
        <label class="checkbox-row"><input type="checkbox" id="set-animations" /> Enable smooth bar &amp; card animations</label>
        <label class="checkbox-row"><input type="checkbox" id="set-auto-complete" /> Auto-move events to Completed when due date passes</label>
      </div>
      <div class="form-field full" style="display:flex;flex-wrap:wrap;gap:8px;padding-top:4px;">
        <button type="button" class="btn btn-sm" id="btn-export-json">Export JSON</button>
        <button type="button" class="btn btn-sm" id="btn-import-json">Import JSON</button>
        <input type="file" id="import-file-input" accept="application/json" style="display:none;" />
      </div>
      <div class="modal-footer full">
        <button type="button" class="btn" id="cancel-settings-modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Settings</button>
      </div>
    </form>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
window.__TIME_TRACKER_BOOTSTRAP__ = ${bootstrapPayload};
${buildDashboardScript()}
</script>
</body>
</html>`;
}

// anp-12-time-progress-bar/time-progress-bar.js
var ERROR_STYLES = {
  background: "#0b0f19",
  color: "#f8fafc",
  mutedColor: "#94a3b8",
  padding: "16px",
  fontFamily: "sans-serif"
};
function escapeErrorText(value) {
  return String(value ?? "Unknown error").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
var plugin = {
  appOption: {
    /**
     * Opens the Time & Goals Tracker in the Amplenote Peek Viewer sidebar.
     * @param {object} app - Amplenote App interface.
     * @returns {Promise<void>} Resolves once the sidebar embed request completes.
     */
    "Open Sidebar Tracker": async function(app) {
      await openSidebarView(app);
    },
    /**
     * Opens the Time & Goals Tracker as a dedicated fullscreen embed workspace tab.
     * @param {object} app - Amplenote App interface.
     * @returns {Promise<void>} Resolves once navigation completes.
     */
    "Open Fullscreen Tracker": async function(app) {
      await openFullscreenView(app);
    },
    /**
     * Launches Amplenote's native prompter to quickly create a tracked event.
     * @param {object} app - Amplenote App interface.
     * @returns {Promise<void>} Resolves after saving and alerting the user.
     */
    "Quick Add Event": async function(app) {
      try {
        const added = await promptQuickEvent(app);
        if (added?.event && typeof app?.alert === "function") {
          await app.alert(`Added "${added.event.name}" to Time & Goals Tracker.`);
        }
      } catch (err) {
        console.error("[TimeTracker] Quick Add Event failed:", err);
      }
    }
  },
  /**
   * Renders the self-contained interactive HTML dashboard for sidebar and fullscreen embeds.
   * @param {object} app - Amplenote App interface.
   * @returns {Promise<string>} Complete HTML document string (or styled error fallback).
   */
  async renderEmbed(app) {
    try {
      const state = await loadTrackerState(app);
      return buildDashboardHtml(state);
    } catch (err) {
      console.error("[TimeTracker] renderEmbed failed:", err);
      return `
        <!DOCTYPE html>
        <html lang="en">
          <body style="font-family:${ERROR_STYLES.fontFamily};padding:${ERROR_STYLES.padding};background:${ERROR_STYLES.background};color:${ERROR_STYLES.color};margin:0;">
            <h3 style="margin:0 0 8px;">Time &amp; Goals Tracker</h3>
            <p style="margin:0;color:${ERROR_STYLES.mutedColor};">Failed to load tracker: ${escapeErrorText(err?.message || err)}</p>
          </body>
        </html>
      `.trim();
    }
  },
  /**
   * Handles RPC calls from the embedded dashboard iframe (`saveState`, `loadState`, `promptAddEvent`).
   * @param {object} app - Amplenote App interface.
   * @param {string} action - Requested embed RPC action name.
   * @param {unknown} payload - Action-specific payload (e.g., full tracker state for `saveState`).
   * @returns {Promise<{ok: boolean, state?: object, event?: object, error?: string}>} Standardized RPC result envelope.
   */
  async onEmbedCall(app, action, payload) {
    try {
      switch (action) {
        case "saveState": {
          const saved = await saveTrackerState(app, payload);
          return { ok: true, state: saved };
        }
        case "loadState": {
          const state = await loadTrackerState(app);
          return { ok: true, state };
        }
        case "promptAddEvent": {
          const result = await promptQuickEvent(app);
          return result ? { ok: true, ...result } : { ok: false };
        }
        default:
          return { ok: false, error: `Unknown action: ${action}` };
      }
    } catch (err) {
      console.error(`[TimeTracker] onEmbedCall "${action}" failed:`, err);
      return { ok: false, error: err?.message || String(err) };
    }
  }
};
var time_progress_bar_default = plugin;


return time_progress_bar_default;
})()