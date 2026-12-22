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
Live countdowns (`Days / Hrs / Min / Sec`) tick every second. Rebuilding card DOM trees on every tick would close hover popovers (`i`), steal focus, and cause layout jumps. Instead, `renderEvents()` builds cards once and stores direct element references (`renderedCardRefs`), while `updateTick()` updates only numeric text and bar widths in-place—paired with `tabular-nums` and `overflow-anchor: none` to eliminate horizontal jitter and browser scroll-anchoring jumps. The one deliberate exception: when a tick detects an event crossing into/out of **overdue**, it re-renders once so the card moves under the correct section/tab (with a toast) instead of silently flipping its label in place—the structural change is worth a single rebuild.

### 4. Simplicity Across Narrow & Wide Viewports
Peek Viewer panes (~360px wide) leave very little vertical room. Heavy multi-row headers and redundant KPI summary tiles push actual event cards off-screen. By collapsing header controls into a single compact bar, placing percentage readouts inline with timing hints on slim `8px–10px` grid-lined tracks, and bounding `i` details popovers to viewport width, events remain front-and-center on narrow panes while expanding smoothly into a multi-column grid on wide desktops. Status signaling follows the same restraint: overdue is communicated with muted `color-mix` tints (section header, badge, card border, header pill) rather than solid fills, so urgency stays legible without shouting across the dashboard.

### 5. Defense-in-Depth DOM Construction
Even in a sandboxed iframe, user-provided strings (`name`, `context`, `category`), custom colors, backdrop classes, image URLs, and imported JSON backups must never introduce XSS or CSS injection risks. All dynamic DOM elements are built purely via `document.createElement` + `textContent` (zero `.innerHTML`), URLs and hex colors are strictly validated, JSON imports are size- and schema-bounded, and all inline bootstrap payloads escape HTML delimiters (`\u003c`).

### 6. Normalize at Every Boundary
Data can enter the app from three places—the in-app form, the settings modal, and an imported JSON backup—and only the host round-trip was previously normalized. The client now mirrors the server with `sanitizeSettings()` / `sanitizeImportedEvent()` (allow-lists for themes, divisions, decimals, tick intervals; `HH:MM` and boolean coercion), and render-time code clamps again at the point of use (`MAX_GRID_DIVISIONS`, `toFixed` decimals) so a malformed value can never reach the DOM. Impossible calendar dates, reversed ranges, and duplicate IDs are rejected/deduplicated rather than silently rolling over. This is the same "trust nothing that crosses a boundary" stance applied to non-security inputs.

### 7. Honest Time Math
A tracker that claims "22:00 → 06:00" must agree with the clock. `resolveWindowBounds()` picks the concrete window instance (last night vs. tonight) from the current minute-of-day, so the evening before an overnight window reads `upcoming` instead of `ended`, and equal start/end is defined as a full 24-hour day rather than a one-minute sliver. Completed events freeze their countdown at zero instead of ticking toward a stale due date.

### 8. Separate Overdue, Preserve the Record
An event past its due date is a different *state*, not just a different label—so overdue items get their own tab, section headers, and subtly tinted cards instead of blending into Active with a red dot. Symmetrically, marking **Done** is treated as an event in the record, not a deletion of history: `completedAt` is stamped while the original start/due dates are kept, the card shows one unambiguous `Done … · Due was …` line (never two competing "Completed" dates), and reopening preserves the instant as *Last done* in the details popover.

### 9. Optical Alignment Over Mechanical Alignment
The header clock sits beside an SVG-bearing `inline-flex` title; `align-items: baseline` then aligns the clock to the icon's synthesized baseline instead of the text, nudging it a pixel or two high. Rows that mix an icon/inline-flex with plain text use `align-items: center` with an explicit `line-height: 1`. The same correction applies to the compact countdown tile, where a 12.5px number and a 9px uppercase unit otherwise drift against a shared baseline.
