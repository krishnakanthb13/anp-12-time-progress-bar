# Design Philosophy — `time-progress-bar`

## Core Ideology

The **Time & Goals Progress Tracker** turns a simple static progress bar snippet into a self-contained, zero-hardcode personal time dashboard that feels equally natural in Amplenote's narrow Peek Viewer sidebar and in a wide fullscreen workspace.

---

## Key Architectural Decisions

### 1. Zero Hardcoded Goals or Locked Numbers
The original script hardcoded sample goals (`Jan 2025`, `Year 2024`) and fixed `06:00–21:00` day bounds in source code. Every parameter—daily tracking window, grid divisions, decimal precision, tick interval, themes, card backdrops, and events—is now **100% UI-configurable**. Fresh installs start clean, while one-click **Dynamic Presets** compute ranges relative to the current calendar date.

### 2. Zero-Note-Clutter Persistence via `app.settings`
Instead of creating extra report or data notes in the user's Amplenote workspace and managing `local-` UUID sync transitions, the plugin stores all state inside a single dedicated `app.settings` key (`Time Progress Tracker Data [Do not Edit!]`) and launches directly via `appOption` (`Open Sidebar Tracker`, `Open Fullscreen Tracker`, `Quick Add Event`). This keeps the user's note graph uncluttered and eliminates duplicate-note race conditions.

### 3. In-Place Live Updates for Zero-Flicker UX
Live countdowns (`Days / Hrs / Min / Sec`) tick every second. Rebuilding card DOM trees on every tick would close hover popovers (`i`), steal focus, and cause layout jumps. Instead, `renderEvents()` builds cards once and stores direct element references (`renderedCardRefs`), while `updateTick()` updates only numeric text and bar widths in-place—paired with `tabular-nums` and `overflow-anchor: none` to eliminate horizontal jitter and browser scroll-anchoring jumps.

### 4. Simplicity Across Narrow & Wide Viewports
Peek Viewer panes (~360px wide) leave very little vertical room. Heavy multi-row headers and redundant KPI summary tiles push actual event cards off-screen. By collapsing header controls into a single compact bar, placing percentage readouts inline with timing hints on slim `8px–10px` grid-lined tracks, and bounding `i` context popovers to viewport width, events remain front-and-center on narrow panes while expanding smoothly into a multi-column grid on wide desktops.

### 5. Defense-in-Depth DOM Construction
Even in a sandboxed iframe, user-provided strings (`name`, `context`, `category`), custom colors, backdrop classes, image URLs, and imported JSON backups must never introduce XSS or CSS injection risks. All dynamic DOM elements are built purely via `document.createElement` + `textContent` (zero `.innerHTML`), URLs and hex colors are strictly validated, JSON imports are size- and schema-bounded, and all inline bootstrap payloads escape HTML delimiters (`\u003c`).
