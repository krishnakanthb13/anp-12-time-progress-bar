import { BACKDROP_PRESETS, CARD_COLORS, THEMES } from "../constants.js";
import { DASHBOARD_STYLES } from "./styles.js";
import { buildDashboardScript } from "./clientScript.js";

/**
 * Serializes a value into JSON while escaping `<`, `>`, and `&` so an inline
 * `<script>` bootstrap tag cannot be broken out of by `</script>` sequences.
 * @param {unknown} value - Data structure to embed in the HTML script tag.
 * @returns {string} Escaped JSON string safe for inline `<script>` interpolation.
 */
function serializeForInlineScript(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

const ICONS = {
  clock: `<svg class="icon-svg brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  plus: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  zap: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  palette: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
  settings: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  layout: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  sun: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  arrowUp: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
  close: `<svg class="icon-svg sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
};

/**
 * Builds the complete HTML document for the Time & Goal Progress Tracker embed.
 * @param {object} initialState - Normalized tracker state (`version`, `settings`, `events`).
 * @returns {string} Complete HTML document string with inlined CSS, DOM markup, and script.
 */
export function buildDashboardHtml(initialState) {
  const bootstrapPayload = serializeForInlineScript({
    state: initialState,
    themes: THEMES,
    cardColors: CARD_COLORS,
    backdropPresets: BACKDROP_PRESETS,
  });

  const requestedTheme = initialState?.settings?.theme;
  const theme = THEMES.some((t) => t.id === requestedTheme) ? requestedTheme : "midnight";
  const animAttr = initialState?.settings?.animationsEnabled === false ? "off" : "on";

  const colorSwatchesHtml = CARD_COLORS.map(
    (c) =>
      `<button type="button" class="swatch-btn" data-color="${c.value}" title="${c.label}" aria-label="Color ${c.label}" style="background:${c.value}"></button>`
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
              <span id="window-range-label">--:-- → --:--</span>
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
              <button type="button" class="preset-item" data-preset="week" role="menuitem">This Week <span class="sub">Mon → Sun</span></button>
              <button type="button" class="preset-item" data-preset="month" role="menuitem">This Month <span class="sub">1st → End</span></button>
              <button type="button" class="preset-item" data-preset="quarter" role="menuitem">This Quarter <span class="sub">Q1–Q4</span></button>
              <button type="button" class="preset-item" data-preset="year" role="menuitem">This Year <span class="sub">Jan → Dec</span></button>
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
            <option value="name">Name (A–Z)</option>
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
