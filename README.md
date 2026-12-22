# Time & Goals Progress Tracker (`anp-12-time-progress-bar`)

> A lightweight, fully UI-driven Amplenote time tracker and Windows-style live event countdown dashboard with customizable daily tracking windows, grid progress lines, hoverable event context popovers, 8 light/dark themes, card backdrops, and zero hardcoded goals.

- **Install from Amplenote Plugin Directory:** [Time & Goals Progress Tracker](https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8)
- **Video Walkthrough:** [Watch on YouTube](https://youtu.be/q26tYAgUpzY)

---

## Quick Start

### Option 1: One-Click Install (Recommended)

Install directly from the official Amplenote Plugin Directory: [Time & Goals Progress Tracker](https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8).

### Option 2: Manual Installation

1. **Create a Plugin Note** in Amplenote (e.g., `Time & Goals Tracker`).
2. **Add the Metadata Table** at the top of the note:

| Field | Value |
| :--- | :--- |
| `name` | Time & Goals Tracker |
| `description` | Live daily time window tracker and Windows-style event countdown dashboard. |
| `icon` | `hourglass_bottom` |
| `setting` | `Time Progress Tracker Data [Do not Edit!]` |

3. **Add a JavaScript Code Block** below the table (` ```javascript `) and paste the compiled bundle from [`./build/time-progress-bar.compiled.js`](./build/time-progress-bar.compiled.js).
4. **Activate & Launch**: Enable the plugin note under **Account Settings → Plugins** (if not auto-enabled), then open Amplenote's **Jump to Note** (`Ctrl+O` / Quick Search) and run one of the global `appOption` commands:
   - **Open Sidebar Tracker** — opens in Peek Viewer (automatically falls back to fullscreen on mobile).
   - **Open Fullscreen Tracker** — opens as a dedicated full-screen workspace tab.
   - **Quick Add Event** — opens Amplenote's native prompter to add a new event from anywhere.

---

## Features

- **Live Today's Time Window**: Header displays the live clock, current date, and clickable `From → To` window pill (`00:00 → 23:59` by default, editable in UI), paired with a grid-lined progress bar.
- **Windows-Style Event Countdowns**: Live `Days / Hrs / Min / Sec` countdown tiles alongside a slim grid-lined progress bar and percentage readout.
- **Full Event Lifecycle (Add / Edit / Pin / Done / Reopen / Delete)**:
  - Add or edit events directly inside the UI modal (name, start/end date & time, context notes, category tag, accent color, card backdrop, custom image URL, pin to top).
  - Manage **Active**, **Overdue**, **Done**, and **All** progress bars separately, with search, category filter, sorting (*Due Soonest*, *Highest %*, *Lowest %*, *Name*, *Newest*), and **Grid / Compact** layout toggle.
- **Overdue, Visually Separate (Subtle)**: Events past their due date (and not marked Done) get a dedicated **Overdue** tab with count, a muted `N overdue` header pill (click to jump there), tinted section headers in the Active/All views, softly red-tinted bordered cards with an `Overdue` badge and **Mark Done** shortcut. Events due within the next 24 hours get a similarly muted **Due soon** badge + border. If **Auto-move completed when due passes** is enabled, overdue events are auto-completed instead of appearing here.
- **Completion Record Kept on Done**: Clicking **Done** stamps `completedAt` while preserving the original start/due dates, context, and category — nothing is overwritten. The Done card's single sub-meta reads `Done · Done <when> · Due was <due>` (no duplicate dates), and the `i` details popover shows the full record — **Start · Due · Span · Created · Done** plus whether it *Finished X before due* or *Finished X after due*. Reopening keeps the instant as **Last done** in the popover only.
- **Hover & Tap `i` Details Popover**: Every card includes an `i` button showing full event context, start/due/total-span timestamps, created/completed instants, and overdue-by duration on hover (desktop) or tap (mobile/touch).
- **Dynamic Calendar Presets & Native Prompt**: One-click `Presets` menu creates dynamic bars from the current date (*Rest of Today*, *This Week*, *This Month*, *This Quarter*, *This Year*) or launches **Amplenote Prompt**.
- **8 Curated Themes & Card Backdrops**: Cycle between 4 dark themes (*Midnight Slate*, *Obsidian Violet*, *Emerald Forest*, *Dracula Neo*) and 4 light themes (*Clean Daylight*, *Sepia Parchment*, *Frost Slate*, *Lavender Blossom*) via the header button or keyboard shortcut **`T`**. Customize individual cards with 6 built-in backdrops or a custom image URL with live modal preview.
- **Adaptive Narrow & Wide Layouts**: Automatically adapts between narrow Peek Viewer / mobile panes and wide fullscreen desktops, with dedicated mouse-wheel scrolling and a floating scroll-to-top button.
- **Zero-Note Persistence & Backups**: All events and UI preferences persist in `app.settings["Time Progress Tracker Data [Do not Edit!]"]`, plus JSON **Export / Import** (bounded at 512 KB / 500 events) inside Settings. Imported settings and events are re-sanitized (allow-listed ranges, `HH:MM`, boolean coercion), impossible/reversed dates are dropped, duplicate IDs are de-duplicated, and a confirmation precedes the destructive replace.
- **Correct Time Math**: Overnight windows report `upcoming` during the evening before they open (they don't falsely read "Complete / 100%"), equal start/end is treated as a full 24-hour day, and completed events freeze their countdown at zero.

---

## Configuration

All settings are managed from the in-UI **Settings (`⚙️`)** modal—no code edits required:

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Today's Window Label** | `Today's Time Window` | Custom title for the daily progress bar. |
| **Track From / Track Until** | `00:00` → `23:59` | Start and end `HH:MM` (supports overnight ranges). |
| **Theme Palette** | `midnight` | 8 instant-switching light/dark themes. |
| **Progress Grid Lines** | `4` (25%) | Vertical tick divisions (`0`, `2`, `4`, `5`, `10`). |
| **Percent Decimals** | `2` | Decimal places shown (`0`, `1`, or `2`). |
| **Countdown Refresh Rate** | `1000` ms | Live (`1s`), Balanced (`5s`), or Battery Saver (`1m`). |
| **Show Today's Bar / Seconds / Animations / Auto-Complete** | `true / true / true / false` | Toggle daily bar, seconds tile, bar animations, and auto-archiving expired events. |
| **Dashboard Background URL** | `""` | Optional `http(s)` or `data:image` wallpaper with readability scrim. |

---

## Technical Details & Documentation

- **Modular Structure**: Entry point [`./time-progress-bar.js`](./time-progress-bar.js) wires [`./lib/constants.js`](./lib/constants.js) (themes, swatches, presets, setting keys), [`./lib/core/progressMath.js`](./lib/core/progressMath.js) (pure window/event calculations & schema normalization), [`./lib/api/noteApi.js`](./lib/api/noteApi.js) (`app.settings` storage, view launchers, `app.prompt`), and [`./lib/ui/`](./lib/ui/index.js) (responsive CSS, escaped HTML shell, pure-DOM live tick controller).
- **Bundle**: `node esbuild.js 12` bundles [`./time-progress-bar.js`](./time-progress-bar.js) via `esbuild` into the single-file Amplenote IIFE artifact [`./build/time-progress-bar.compiled.js`](./build/time-progress-bar.compiled.js).
- **Test**: `npx jest "anp-12-time-progress-bar/test" --verbose` (with `NODE_OPTIONS=--experimental-vm-modules`)
- **Lint & Format**: `npx eslint "anp-12-time-progress-bar/"` and `npx prettier --check "anp-12-time-progress-bar/time-progress-bar.js" "anp-12-time-progress-bar/lib/**/*.js"`
- **Further Docs**:
  - [Release Notes (v0.0.13)](./RELEASE_NOTES.md)
  - [Code Documentation](./CODE_DOCUMENTATION.md)
  - [Design Philosophy](./DESIGN_PHILOSOPHY.md)
  - [Security Audit](./SECURITY.md)
  - [Audit & Remediation Log](./ds.md)
  - [Test Report](./test/time-progress-bar.test.md)
  - [YouTube Walkthrough Prep](./youtube/PREP.md)
  - [Social Media Launch Drafts](./SOCIAL_MEDIA.md)

---

## License

Released under the [GNU General Public License v3.0](./LICENSE) — Copyright (C) 2026 Krishna Kanth B.
