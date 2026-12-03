import {
  AMPLENOTE_PLUGIN_URL,
  CARD_COLORS,
  DEFAULT_STATE,
  SETTING_KEYS,
  SIDEBAR_ASPECT_RATIO,
  SIDEBAR_EMBED_ID,
  generateUniqueId,
} from "../constants.js";
import {
  normalizeEvent,
  normalizeState,
  parseDateTimeMs,
  toLocalDateTimeInput,
} from "../core/progressMath.js";

let cachedState = null;
let cachedSignature = null;
let mutationQueue = Promise.resolve();

/**
 * Normalizes a date value returned by Amplenote's `app.prompt` date input
 * into a local `YYYY-MM-DDTHH:MM` end-of-day string.
 * @param {Date|number|string} dueDateRaw - Raw prompt date input value.
 * @returns {string|null} Normalized datetime-local string or null if empty.
 */
function normalizePromptDueDate(dueDateRaw) {
  if (!dueDateRaw) return null;

  if (dueDateRaw instanceof Date) {
    return toLocalDateTimeInput(
      new Date(dueDateRaw.getFullYear(), dueDateRaw.getMonth(), dueDateRaw.getDate(), 23, 59)
    );
  }

  if (typeof dueDateRaw === "number") {
    const ms = dueDateRaw < 1e12 ? dueDateRaw * 1000 : dueDateRaw;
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

/**
 * Loads normalized tracker state from `app.settings` (initializing the setting on first use).
 * The in-memory cache is keyed by the raw persisted string so that settings synchronized
 * from another device (or edited outside this session) are picked up rather than masked.
 * @param {object} app - Amplenote App interface.
 * @returns {Promise<{version: number, settings: object, events: Array<object>}>} Normalized tracker state.
 */
export async function loadTrackerState(app) {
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

/**
 * Serializes and persists the normalized tracker state into `app.settings`.
 * @param {object} app - Amplenote App interface.
 * @param {unknown} rawState - Candidate tracker state payload.
 * @returns {Promise<{version: number, settings: object, events: Array<object>}>} Saved normalized state.
 */
export async function saveTrackerState(app, rawState) {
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

/**
 * Opens the progress tracker in Peek Viewer sidebar (with mobile `openEmbed` fallback).
 * @param {object} app - Amplenote App interface.
 * @returns {Promise<void>}
 */
export async function openSidebarView(app) {
  if (!app) return;

  try {
    if (typeof app.openSidebarEmbed === "function") {
      let opened = false;
      try {
        opened = await app.openSidebarEmbed({
          id: SIDEBAR_EMBED_ID,
          aspectRatio: SIDEBAR_ASPECT_RATIO,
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

/**
 * Opens the progress tracker in dedicated fullscreen embed mode.
 * @param {object} app - Amplenote App interface.
 * @returns {Promise<void>}
 */
export async function openFullscreenView(app) {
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

/**
 * Launches an Amplenote native prompter dialog to quickly add a tracked event.
 * @param {object} app - Amplenote App interface.
 * @returns {Promise<{event: object, state: object}|null>} Created event and updated state, or null if cancelled.
 */
export async function promptQuickEvent(app) {
  if (typeof app?.prompt !== "function") return null;

  try {
    const result = await app.prompt("Add a New Tracked Event / Goal", {
      inputs: [
        { label: "Event / Goal Name", type: "string", placeholder: "e.g. Launch Beta" },
        { label: "Due / End Date", type: "date" },
        { label: "Context / Notes (shown on info hover)", type: "text", placeholder: "Optional details, links, milestones..." },
        { label: "Category (optional)", type: "string", placeholder: "Work, Personal, Study..." },
      ],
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

    const startDateStr = toLocalDateTimeInput(new Date());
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
      pinned: false,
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
