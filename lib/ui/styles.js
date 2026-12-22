export const DASHBOARD_STYLES = `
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
