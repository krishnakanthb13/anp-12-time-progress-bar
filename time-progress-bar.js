/**
 * Time & Goals Progress Tracker (`anp-12-time-progress-bar`)
 * Amplenote plugin providing a live daily tracking-window progress bar and
 * Windows-style event countdown dashboard across sidebar and fullscreen embeds.
 * Persists all events and settings strictly in `app.settings` without creating data notes.
 */
import {
  loadTrackerState,
  openFullscreenView,
  openSidebarView,
  promptQuickEvent,
  saveTrackerState,
} from "./lib/api/noteApi.js";
import { buildDashboardHtml } from "./lib/ui/index.js";

const ERROR_STYLES = {
  background: "#0b0f19",
  color: "#f8fafc",
  mutedColor: "#94a3b8",
  padding: "16px",
  fontFamily: "sans-serif",
};

/**
 * Escapes HTML special characters for safe error fallback rendering.
 * @param {unknown} value - Error message or object to serialize safely.
 * @returns {string} HTML-escaped text string.
 */
function escapeErrorText(value) {
  return String(value ?? "Unknown error")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const plugin = {
  appOption: {
    /**
     * Opens the Time & Goals Tracker in the Amplenote Peek Viewer sidebar.
     * @param {object} app - Amplenote App interface.
     * @returns {Promise<void>} Resolves once the sidebar embed request completes.
     */
    "Open Sidebar Tracker": async function (app) {
      await openSidebarView(app);
    },

    /**
     * Opens the Time & Goals Tracker as a dedicated fullscreen embed workspace tab.
     * @param {object} app - Amplenote App interface.
     * @returns {Promise<void>} Resolves once navigation completes.
     */
    "Open Fullscreen Tracker": async function (app) {
      await openFullscreenView(app);
    },

    /**
     * Launches Amplenote's native prompter to quickly create a tracked event.
     * @param {object} app - Amplenote App interface.
     * @returns {Promise<void>} Resolves after saving and alerting the user.
     */
    "Quick Add Event": async function (app) {
      try {
        const added = await promptQuickEvent(app);
        if (added?.event && typeof app?.alert === "function") {
          await app.alert(`Added "${added.event.name}" to Time & Goals Tracker.`);
        }
      } catch (err) {
        console.error("[TimeTracker] Quick Add Event failed:", err);
      }
    },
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
  },
};

export default plugin;
