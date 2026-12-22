# Release Notes: Time & Goals Progress Tracker Plugin

## Unreleased — next (v0.0.14 draft)

**Overdue Separation & Completion Record**

### 🚀 New Features
- **Dedicated Overdue tab + header**: Unfinished events past their due date now get their own **Overdue** tab (with live count) and a subtle tinted `N overdue` pill in the header that jumps straight to them.
- **Section headers**: In **Active**/**All**, overdue cards sit under a muted-tinted **Overdue** section header, separate from in-progress/upcoming and Done groups.
- **Distinct card states (subtle)**: Overdue cards get a soft red-tinted border, `Overdue` badge, and a **Mark Done** shortcut; events due within 24 hours get a muted **Due soon** badge/border. The live tick now re-renders when an event crosses its due date so it moves sections immediately (with a toast). Card grid spacing increased (16px grid / 12px compact) with roomier section headers.
- **Completion record on Done**: Marking **Done** stamps `completedAt` while keeping the original start/due dates untouched. The Done card shows one unambiguous sub-meta — `Done · Done <when> · Due was <due>` — and the `i` details popover shows the full record (**Start · Due · Span · Created · Done**) plus *Finished X before/after due*; **Reopen** preserves the instant as *Last done* (popover only).

### ⚡ Improvements
- Status label fixed from `Due Reached` to `Overdue`; `i` button renamed to *Event Details* with full date rows (incl. *Overdue by* for unfinished past-due events).
- `createdAt`/`completedAt`/`lastCompletedAt` are now validated as real timestamps during normalization/import (garbled values fall back safely); new `getCompletionMs()` / `dueSoon` / `completionDeltaMs` metrics in core + client.
- **56 Jest tests** (5 suites) — added due-soon/completion-timing/timestamp-validation core tests and a JSDOM overdue-tab/section/completion-record scenario; fixed date-sensitive UI tests to use far-future dates.

### 📚 Known follow-ups (documented, not yet implemented)
- No undo after **Delete**/**Clear completed**; no “mark overdue Done” bulk action.
- With **Auto-move completed when due passes** ON, events never appear as overdue (they auto-complete) — intentional, now documented in README.
- Editing a Done event’s dates recalculates *Finished before/after due* live against the new due date (the stored `completedAt` itself is unchanged).

## v0.0.13 (2026-12-03)

**Live Daily Window & Event Countdown Dashboard, Pure-DOM Security Hardening, Time Math Fixes & Open-Source Release Prep**

### 🚀 New Features
- **Official Plugin Marketplace Launch**: 1-click installation available directly in the Amplenote Plugin Directory at https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8.
- **Live Today's Time Window**: Real-time header clock, calendar date, and clickable `From → To` tracking window (`00:00 → 23:59` default, editable for daytime, overnight, or full 24-hour schedules) driving a configurable grid-lined progress bar.
- **Windows-Style Live Event Countdowns**: Full add/edit/pin/complete/reopen/delete event cards displaying live `Days / Hrs / Min / Sec` countdown tiles, slim grid-lined progress bars, percentage readouts, and an `i` context popover on hover (desktop) or tap (mobile/touch).
- **Dynamic Calendar Presets & Native Prompt**: One-click `Presets` menu (*Rest of Today*, *This Week*, *This Month*, *This Quarter*, *This Year*) plus global `appOption` commands (`Open Sidebar Tracker`, `Open Fullscreen Tracker`, `Quick Add Event`) backed by Amplenote's native `app.prompt`.
- **8 Curated Themes, Card Backdrops & Adaptive Views**: Cycle across 4 dark (*Midnight Slate*, *Obsidian Violet*, *Emerald Forest*, *Dracula Neo*) and 4 light (*Clean Daylight*, *Sepia Parchment*, *Frost Slate*, *Lavender Blossom*) themes via the header button or keyboard shortcut **`T`**. Customize cards with 6 built-in backdrops, 8 color swatches + custom picker, or image URLs, and switch between **Grid** and **Compact** density across narrow Peek Viewer panes and fullscreen tabs.
- **Zero-Note `app.settings` Storage & JSON Backups**: Persists state strictly inside `app.settings["Time Progress Tracker Data [Do not Edit!]"]` without creating data notes, paired with **Export JSON** and size/schema-bounded **Import JSON** (`512 KB` / `500` events max) inside Settings.

### ⚡ Improvements
- **Modular ES Architecture & Single-File Bundle**: Cleanly organized into [time-progress-bar.js](./time-progress-bar.js), [constants.js](./lib/constants.js), [progressMath.js](./lib/core/progressMath.js), [noteApi.js](./lib/api/noteApi.js), and [lib/ui/](./lib/ui/index.js), bundled via `node esbuild.js 12` into [time-progress-bar.compiled.js](./build/time-progress-bar.compiled.js).
- **Zero-`innerHTML` Pure-DOM Engine & O(1) Tick Updates**: Builds all dynamic cards via `document.createElement` + `textContent` and caches element refs (`renderedCardRefs` / `eventMap`) so 1-second ticks update countdowns and bars in-place without closing popovers or resetting scroll (`overflow-anchor: none`).
- **Session & Cross-Embed Reliability**: Signature-keyed settings cache picks up external `app.settings` updates via `refreshFromHost()` on `visibilitychange`/`focus`, defers cache/mirror writes until `app.setSetting` succeeds, and serializes writes through `mutationQueue`.
- **Accessibility, Performance & Optical Alignment**: Added `Tab` focus trapping and close focus restoration in modals (`openModal()`/`closeModal()`), `aria-controls`/`role="tabpanel"` and `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation on tabs, `:focus-visible` input rings, light-theme `.info-btn` contrast fix, narrow-pane `.filter-group` wrapping, active pin toggle feedback (`aria-pressed` / `.is-active`), `120 ms` search debouncing, and center-aligned `line-height: 1` optical alignment on `.brand-title-row` and compact `.cd-tile` labels.

### 🐛 Bug Fixes
- **Client JSON Import Sanitization**: Added `sanitizeSettings()`, `sanitizeImportedEvent()`, and point-of-use clamping (`MAX_GRID_DIVISIONS = 20`, decimals `0..2`) so stale or malformed JSON backups cannot crash `toFixed()` or freeze the tab with excessive grid DOM nodes, plus ID deduplication and destructive-replace confirmation.
- **Overnight & Full-Day Window Math**: Added `resolveWindowBounds()` on server and client so overnight windows (`dayStart > dayEnd`) report `upcoming` during pre-open evening hours instead of `ended / 100%`, and equal `dayStart === dayEnd` is treated as a full 24-hour window.
- **Calendar Date, Range & Boolean Hardening**: Added `isValidCalendarDate()` calendar round-trip verification (rejecting `2026-02-30`, `2026-13-01`, and `T24:00`), rejected reversed/zero-length ranges (`endMs <= startMs`) and past quick-add due dates, replaced `Boolean("false") === true` traps with explicit boolean string coercion, pinned completed event countdowns to `0`, and verified zero XSS sinks or unescaped template interpolations.

### 📚 Documentation
- **Complete Plugin Documentation**: Authored and synchronized [README.md](./README.md), [CODE_DOCUMENTATION.md](./CODE_DOCUMENTATION.md), [DESIGN_PHILOSOPHY.md](./DESIGN_PHILOSOPHY.md), [SECURITY.md](./SECURITY.md) (`0` Critical, `0` Warnings), [ds.md](./ds.md), [LICENSE](./LICENSE) (GNU GPL v3), [SOCIAL_MEDIA.md](./SOCIAL_MEDIA.md), and [youtube/PREP.md](./youtube/PREP.md).
- **Walkthrough & Directory Links**: Published [YouTube Walkthrough](https://youtu.be/q26tYAgUpzY) and [Amplenote Plugin Directory](https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8) listing.
- **Full Function-Level JSDoc**: Added plugin headers and complete `@param` / `@returns` JSDoc coverage across [time-progress-bar.js](./time-progress-bar.js) and `lib/**/*.js`.

### 🏗️ Infrastructure & Maintenance
- **52 Passing Jest Tests Across 5 Suites**: Full Happy Path, Edge Case, Error Handling, Persistence Integrity, JSDOM Interaction, Import Hardening, and XSS regression coverage logged in [test/time-progress-bar.test.md](./test/time-progress-bar.test.md), [test/time-progress-bar.test.txt](./test/time-progress-bar.test.txt), and [test/time-progress-bar.test.log](./test/time-progress-bar.test.log).
- **Clean Tooling Verification**: Passed ESLint (`0` findings), Prettier formatting checks, `npm audit` (`0` vulnerabilities), and `node esbuild.js 12` bundle verification.
