/**
 * Shared configuration constants, theme tokens, color swatches, backdrop presets,
 * and default empty state for the Time & Goals Progress Tracker plugin.
 */
export const SETTING_KEYS = {
  TRACKER_DATA: "Time Progress Tracker Data [Do not Edit!]",
};

export const SIDEBAR_ASPECT_RATIO = 1.25;
export const SIDEBAR_EMBED_ID = "time-progress-tracker";
export const AMPLENOTE_PLUGIN_URL = "https://www.amplenote.com/notes/plugins/";

export const THEMES = [
  { id: "midnight", name: "Midnight Slate", type: "dark" },
  { id: "obsidian", name: "Obsidian Violet", type: "dark" },
  { id: "emerald", name: "Emerald Forest", type: "dark" },
  { id: "dracula", name: "Dracula Neo", type: "dark" },
  { id: "light", name: "Clean Daylight", type: "light" },
  { id: "sepia", name: "Sepia Parchment", type: "light" },
  { id: "frost", name: "Frost Slate", type: "light" },
  { id: "lavender", name: "Lavender Blossom", type: "light" },
];

export const CARD_COLORS = [
  { id: "sky", label: "Sky", value: "#38bdf8" },
  { id: "indigo", label: "Indigo", value: "#6366f1" },
  { id: "emerald", label: "Emerald", value: "#10b981" },
  { id: "amber", label: "Amber", value: "#f59e0b" },
  { id: "rose", label: "Rose", value: "#f43f5e" },
  { id: "violet", label: "Violet", value: "#a855f7" },
  { id: "teal", label: "Teal", value: "#14b8a6" },
  { id: "orange", label: "Orange", value: "#f97316" },
];

export const BACKDROP_PRESETS = [
  { id: "none", label: "None (Clean Card)" },
  { id: "aurora", label: "Aurora Borealis" },
  { id: "sunset", label: "Warm Sunset" },
  { id: "ocean", label: "Deep Ocean" },
  { id: "forest", label: "Emerald Mist" },
  { id: "cosmic", label: "Cosmic Grid" },
  { id: "ember", label: "Ember Glow" },
];

export const DEFAULT_SETTINGS = {
  dayStart: "00:00",
  dayEnd: "23:59",
  dayLabel: "Today's Time Window",
  showTodayBar: true,
  theme: "midnight",
  animationsEnabled: true,
  gridDivisions: 4,
  precisionDecimals: 2,
  tickIntervalMs: 1000,
  autoMoveCompleted: false,
  showSeconds: true,
  dashboardBgUrl: "",
  defaultSort: "soonest",
  viewMode: "grid",
};

export const DEFAULT_STATE = {
  version: 1,
  settings: { ...DEFAULT_SETTINGS },
  events: [],
};

/**
 * Generates a collision-resistant unique identifier with an optional prefix.
 * @param {string} [prefix="evt"] - Identifier prefix.
 * @returns {string} Unique ID string.
 */
export function generateUniqueId(prefix = "evt") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
