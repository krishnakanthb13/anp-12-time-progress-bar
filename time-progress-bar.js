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

function escapeErrorText(value) {
  return String(value ?? "Unknown error")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const plugin = {
  appOption: {
    "Open Sidebar Tracker": async function (app) {
      await openSidebarView(app);
    },

    "Open Fullscreen Tracker": async function (app) {
      await openFullscreenView(app);
    },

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
