# Social Media Release Drafts: Time & Goals Progress Tracker

## Released: Time & Goals Progress Tracker v0.0.13 (2026-12-03)

### LinkedIn

Excited to release Time & Goals Progress Tracker v0.0.13 for Amplenote!

Whether you want to see how much of your workday or deep-work block remains at a glance, or track multi-week deadlines alongside daily goals without cluttering your note graph, Time & Goals Progress Tracker brings a live, zero-note dashboard directly into Amplenote's Peek Viewer sidebar and fullscreen workspace.

What makes v0.0.13 stand out:

1. Zero Hardcoded Goals & Zero Clutter:
Starts completely clean and persists all events and preferences inside a single app.settings key—no extra report notes or sync race conditions in your vault. Launch instantly via Open Sidebar Tracker, Open Fullscreen Tracker, or Quick Add Event.

2. Live Daily Tracking Window & Dynamic Presets:
Configure your daily tracking window (including overnight shifts like 22:00 to 06:00 or full 24-hour schedules), watch the grid-lined progress bar tick live, or spawn dynamic calendar bars for Rest of Today, This Week, This Month, This Quarter, and This Year in one click.

3. Windows-Style Event Countdowns with Rich Context:
Track active deadlines with live Days, Hrs, Min, and Sec tiles, priority pinning, search/category filters, Grid and Compact views, and hover-or-tap "i" popovers showing full notes and timeframes.

4. 8 Curated Themes, Custom Backdrops & JSON Backups:
Switch instantly between 4 dark and 4 light themes (or press T), style individual cards with 6 backdrops and accent colors, and export or restore size-bounded JSON backups with full validation.

5. Security & Correctness First:
Built with zero innerHTML DOM construction, strict URL/color allow-lists, strict calendar date/range checks, in-place O(1) DOM tick updates, and 56 passing Jest unit and JSDOM regression tests.

1-Click Install in Amplenote:
https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8

Watch the full video walkthrough:
https://youtu.be/q26tYAgUpzY

Explore the full open-source repository, documentation, security audit, and test suite on GitHub:
https://github.com/krishnakanthb13/anp-12-time-progress-bar

#OpenSource #Dev #Update #Amplenote #Productivity #PKM #JavaScript #WebDev

---

### Twitter / X

Time & Goals Tracker v0.0.13 for @amplenote! ⏳
Live windows, D/H/M/S countdowns, presets & 8 themes.

Install: https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8
Video: https://youtu.be/q26tYAgUpzY
Code: https://github.com/krishnakanthb13/anp-12-time-progress-bar

---

### Bluesky

Time & Goals Tracker v0.0.13 for Amplenote ⏳

• Live daily windows & countdowns
• Presets, 8 themes & JSON backups

Install: https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8
Video: https://youtu.be/q26tYAgUpzY
Code: https://github.com/krishnakanthb13/anp-12-time-progress-bar

---

### Mastodon

Time & Goals Tracker v0.0.13 for #Amplenote is out! ⏳🚀

Live daily windows & D/H/M/S countdowns in Peek Viewer or fullscreen with zero extra notes:
• Overnight/24h windows, presets, 8 themes & backdrops
• Pure-DOM UI, JSON backups & 56 tests

Install: https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8
Video: https://youtu.be/q26tYAgUpzY
Code: https://github.com/krishnakanthb13/anp-12-time-progress-bar

#PKM #Productivity #OpenSource #JavaScript

---

### Reddit

**Suggested Subreddits:** `r/Amplenote`, `r/PKM`, `r/NoteTaking`, `r/Productivity`, `r/javascript`, `r/webdev`, `r/programming`, `r/SideProject`  
**Suggested Title:** [Plugin Release] Time & Goals Progress Tracker v0.0.13 for Amplenote: Live daily windows, D/H/M/S event countdowns, 8 themes, pure-DOM UI & zero-note persistence

Hey everyone!

I just released **v0.0.13** of **Time & Goals Progress Tracker** (`anp-12-time-progress-bar`), an open-source plugin for Amplenote that embeds a live daily progress bar and Windows-style event countdown dashboard in either Peek Viewer sidebar mode or a dedicated fullscreen workspace tab.

### Why I Built It
Static countdown snippets hardcoded sample events, locked daily bounds in source code, and cluttered vaults with extra markdown notes. I wanted an interactive tracker that lives cleanly in Amplenote's sidebar or fullscreen pane, keeps your note graph untouched, and holds up cleanly at both ~360px narrow panes and wide desktop screens.

### Key Highlights
- **Configurable Today's Time Window**: Set any `HH:MM → HH:MM` schedule (including overnight windows like `22:00 → 06:00` or full `00:00 → 00:00` 24-hour windows) with customizable vertical grid divisions (`0`, `2`, `4`, `5`, `10`), decimal precision (`0–2`), and tick interval (`1s`, `5s`, `1m`).
- **Windows-Style Event Cards**: Live `Days / Hrs / Min / Sec` countdown tiles, slim grid-lined progress bars, `Active` / `Overdue` / `Done` / `All` tabs (overdue events get their own subtle-tinted section + header pill), live debounced search, category filters, sorting (*Due Soonest*, *Highest %*, *Lowest %*, *Name*, *Newest*), **Grid / Compact** layout toggle, and hover/tap `i` details popovers showing the full start/due/completed record.
- **Dynamic Calendar Presets & Native Prompt**: Spawn dynamic bars (*Rest of Today*, *This Week*, *This Month*, *This Quarter*, *This Year*) in one click or invoke `Quick Add Event` via Amplenote's native `app.prompt`.
- **8 Themes, Backdrops & JSON Backups**: Cycle 4 dark and 4 light themes with `T`, style cards with 6 CSS backdrops or custom image URLs, and export/import bounded JSON backups (`512 KB` / `500` events max) with strict validation.

### Engineering & Reliability Under the Hood
- **Zero `innerHTML` Rendering**: Every card, SVG icon, popover, and grid scale label is built via `document.createElement` + `textContent`, with O(1) in-place live tick updates (`renderedCardRefs`) so hover popovers and scroll position stay stable.
- **Defense-in-Depth Normalization**: Both server (`progressMath.js`) and client (`clientScript.js`) enforce `HH:MM` formats, allow-listed colors/URLs/backdrops/themes, strict calendar round-trip validation (rejecting impossible dates like `2026-02-30` and reversed ranges), explicit `"true"`/`"false"` coercion, and signature-keyed session caching.
- **Test & Audit Coverage**: Verified with **56 passing Jest tests** across 5 suites (unit + JSDOM DOM/import/XSS regression), ESLint clean, Prettier clean, and `SECURITY.md` (`0` Critical, `0` Warnings).

Install the plugin directly:
https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8

Watch the video walkthrough:
https://youtu.be/q26tYAgUpzY

Check out the full code, documentation, and GPL v3 release on GitHub:
https://github.com/krishnakanthb13/anp-12-time-progress-bar

Feedback, bug reports, and PRs are welcome!
