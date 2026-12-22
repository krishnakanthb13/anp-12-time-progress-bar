# YouTube Video Preparation (PREP.md)

This document contains packaging metadata, a Gemini 3.8 Flash TTS Director Prompt, and synchronized walkthrough scripts for the **Time & Goals Progress Tracker Plugin** (`v0.0.13`) in Amplenote.

---

## 1. Packaging Metadata

### Title Options
* **Option A (Clear & Direct):** How to Use the Time & Goals Progress Tracker Plugin in Amplenote
* **Option B (Benefit-driven):** Track Daily Windows & Live Event Countdowns in Amplenote (Sidebar & Fullscreen)!

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (`#1E1E1E`) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (`#007AFF`), aligned to the center.
  - **TIME & GOALS PROGRESS TRACKER** should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description

```text
⏳ COMPLETE GUIDE TO THE TIME & GOALS PROGRESS TRACKER PLUGIN FOR AMPLENOTE

A straightforward, fact-based walkthrough of the Time & Goals Progress Tracker plugin (v0.0.13) for Amplenote. In this video, we walk through how to launch your live time dashboard in either the Peek Viewer sidebar or a dedicated fullscreen workspace tab, customize your daily tracking window, spawn calendar presets in one click, and track live Days, Hours, Minutes, and Seconds countdowns for every goal and deadline.

We also cover customizing your workspace with 8 curated light and dark themes, 6 card backdrops, custom background images, Grid and Compact views, context popovers, and portable JSON backups—all without cluttering your vault with extra notes.

🔗 ESSENTIAL LINKS & RESOURCES
* Install Plugin (Amplenote Directory): https://www.amplenote.com/plugins/JQCyGhYkx3iGkm3Fwb25phT8
* GitHub Repo: https://github.com/krishnakanthb13/anp-12-time-progress-bar
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

🕒 VIDEO TIMESTAMPS
0:00 - Introduction & Launching the Tracker
0:45 - Live Header & Today's Time Window
1:30 - Settings, Grid Options, Refresh Rate & JSON Backups
3:06 - Adding Events, Colors, Backdrops & Dynamic Presets
4:28 - Managing Event Cards, Tabs, Filters, Themes & Shortcuts
5:49 - Wrap-Up & Resources

📋 FEATURE BREAKDOWN

LAUNCHER COMMANDS & VIEWS
* Open Sidebar Tracker: Opens the dashboard inside Amplenote's Peek Viewer sidebar (automatically opening fullscreen on mobile).
* Open Fullscreen Tracker: Launches the dashboard in a dedicated full-screen workspace tab.
* Quick Add Event: Opens Amplenote's native prompt from anywhere to create a goal by Name, Due Date, Context, and Category.

LIVE HEADER & TODAY'S TIME WINDOW
* Live Clock & Window Pill: Displays the current clock, date, and a clickable start-to-end pill that opens Settings.
* Custom Schedules: Supports standard daytime hours, overnight shifts (showing Upcoming before opening), and equal start/end bounds for a full 24-hour day.

SETTINGS, THEMES & BACKUPS
* 8 Light & Dark Themes: Midnight Slate, Obsidian Violet, Emerald Forest, Dracula Neo, Clean Daylight, Sepia Parchment, Frost Slate, and Lavender Blossom (cycle with the button or press T).
* Display Controls: Adjust Today's Window Label, Grid Lines (Off, 2, 4, 5, 10), Percent Decimals (0, 1, 2), Refresh Rate (1s, 5s, 1m), Dashboard Background Image URL, and toggles for Today's bar, Seconds tile, animations, and auto-completing expired events.
* JSON Backups: Export all events and settings to JSON or import backups (up to 512 KB and 500 events) with validation and confirmation.

EVENT CARDS, PRESETS & ORGANIZATION
* Full Event Modal: Configure Name, Start/End Date & Time, Context notes, Category tag (with suggestions), 6 Card Backdrops + live preview, 8 accent swatches + custom picker, optional background URL, and Top pinning.
* Dynamic Calendar Presets: Instant menu options for Rest of Today, This Week, This Month, This Quarter, This Year, plus Amplenote Prompt.
* Organization & Safety: Active, Overdue, Done, and All tabs with live counters (plus a subtle overdue header pill), Search box, Category filter, 5 Sort modes, Grid/Compact view toggle, hover/tap "i" details popovers, and two-click Confirm safeguards for Clear and Delete.

#Amplenote #Productivity #TimeManagement #GoalTracking #PKM #NoteTaking #OpenSource
```

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this complete prompt block directly in **Google AI Studio** (Speech / Audio generation workspace) or via the **Gemini API** using `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts`:

```text
AUDIO PROFILE:
Voice: Professional, friendly software developer and educator.
Accent: Clear, neutral American accent.
Pacing: Calm, articulate, conversational cadence with natural breathing room between sections.

SCENE:
Setting: Quiet recording studio, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Keep delivery conversational and strictly factual without hype or exaggeration.
Respect angle-bracket pause tags naturally (<short pause> for ~0.5 to 1.0 second, <long pause> for ~1.5 to 2.0 seconds).
Spell out acronyms cleanly when spoken, such as J-S-O-N and H-T-T-P-S.
Say full unit words like "second", "seconds", "minute", and "twenty-four-hour" clearly.
Do not read punctuation or formatting symbols aloud.

TRANSCRIPT:
[warmly] Hello everyone! In this video, we are doing a complete walkthrough of the Time and Goals Progress Tracker plugin for Amplenote. If you want a visual, real-time way to watch how much of your day remains -- and track deadlines across days, weeks, months, or the whole year without creating extra clutter notes in your vault -- this plugin puts everything cleanly into one dashboard. Once you grab it from the Amplenote Plugin Marketplace, you get three global commands from Quick Search: Open Sidebar Tracker, Open Fullscreen Tracker, and Quick Add Event. Sidebar mode opens in the Peek Viewer pane, or fullscreen automatically on mobile, while Fullscreen Tracker gives you a wide multi-column workspace tab.

<long pause>

[clear enunciate] Let's start right at the top with the header and Today's Time Window. At the top left, you see the live clock ticking in hours, minutes, and seconds, the current calendar date, and a clickable window pill showing your active tracking hours -- midnight to eleven fifty-nine P-M by default. Clicking that pill opens your settings right away. Directly underneath, Today's Time Window renders a grid-lined progress bar with your percentage and time remaining. Notice it handles any schedule cleanly: if you track an overnight shift like ten P-M to six A-M, the evening hours before it starts show as Upcoming with a countdown until opening instead of claiming complete; and if you set the exact same start and end time, it tracks a full twenty-four-hour day.

<long pause>

[confident] Next, let's open Settings using the gear button -- or by clicking the time-window pill -- so you can tailor the dashboard before adding goals. Here you can rename Today's Window Label, adjust Track From and Track Until times, and pick your Theme Palette across eight curated themes -- four dark themes: Midnight Slate, Obsidian Violet, Emerald Forest, and Dracula Neo; and four light themes: Clean Daylight, Sepia Parchment, Frost Slate, and Lavender Blossom. You can also cycle themes anytime from the header palette button or by pressing the T key on your keyboard.

<short pause>

Right below themes in Settings, you can configure Progress Grid Lines to Off, two, four, five, or ten divisions; set Percent Decimals to zero, one, or two places; and choose your Countdown Refresh Rate between Live every one second, Balanced every five seconds, or Battery Saver every one minute. You can paste an optional Dashboard Background Image U-R-L starting with H-T-T-P, H-T-T-P-S, or a data image address, and toggle four checkboxes: show Today's Time Window bar, show the Seconds tile on countdowns, enable smooth animations, and auto-move events to Completed once their due date passes. Finally, at the bottom of Settings, Export J-S-O-N downloads a portable backup file, while Import J-S-O-N restores up to five hundred valid events within a five hundred and twelve kilobyte limit, automatically cleans out bad dates or duplicate entries, and asks for your confirmation before replacing your current list.

<long pause>

[clear enunciate] Now let's add tracked events and presets. Click the Add button in the header to open the Add Tracked Event form. Enter an Event Name, pick a Start Date and Time and a Due Date and Time -- making sure the end comes after the start -- and add optional Context Notes that will appear inside the card's info popover. You can assign a Category tag or click one of your existing category chips right below the box, select from six built-in Card Backdrops like Aurora Borealis, Warm Sunset, Deep Ocean, Emerald Mist, Cosmic Grid, or Ember Glow with a live preview box, choose one of eight Accent Color swatches or the custom color picker, optionally link a card background image U-R-L, and check Pin to keep priority events at the top.

<short pause>

If you want instant calendar milestones without typing dates manually, open the Presets menu in the header. One click creates Rest of Today, This Week from Monday to Sunday, This Month, This Quarter, or This Year. And at the bottom of Presets -- or directly from Amplenote's global Quick Search as Quick Add Event -- Amplenote Prompt asks for your Event Name, Due Date, optional Context, and optional Category, checking that your due date is in the future before saving it straight to your dashboard.

<long pause>

[confident] Finally, let's walk through managing your event cards and toolbar controls. Use the Active, Overdue, Done, and All tabs with live item counts to separate current milestones from overdue and finished ones -- and notice the subtle overdue pill in the header that jumps you straight to anything past its due date. To narrow down a busy list, use the debounced Search box, the Category dropdown, or the Sort menu to order by Due Soonest, Highest Percentage, Lowest Percentage, Name A to Z, or Newest. Next to Sort, the layout button toggles between Grid cards and Compact rows, and whenever Done items exist, a Clear button lets you wipe completed cards safely with a two-click Confirm check.

<short pause>

On each event card, you see live Days, Hours, Minutes, and Seconds countdown tiles, a slim grid-lined progress bar, percentage readout, and status label such as Upcoming, In Progress, Overdue, or Done. When you mark an event Done, its countdown freezes at zero, the card shows a single line with the done instant and the original due date, and you can Reopen it anytime -- its last done date stays recorded in the details. Click the lowercase i button -- or hover over it on desktop -- to open the details popover showing your full notes, start and due times, total duration, and created and done timestamps. You can also Pin, Edit, or remove a card with the same two-click Delete Confirm safeguard. And for quick navigation, a floating scroll-to-top button appears when you scroll down, while pressing Escape closes open modals, menus, or pinned popovers.

<long pause>

[warmly] That covers every feature and setting inside the Time and Goals Progress Tracker plugin for Amplenote. You can check out the source code, documentation, and links in the description below, and explore more plugins on the Amplenote Plugin Marketplace. Thanks for watching!
```

---

## 3. Walkthrough Script (Fact-Based & User-Focused)

### **Introduction & Launching the Tracker**
> **Speaker**: "Hello everyone! In this video, we are doing a complete walkthrough of the **Time & Goals Progress Tracker** plugin for Amplenote. If you want a visual, real-time way to watch how much of your day remains—and track deadlines across days, weeks, months, or the whole year without creating extra clutter notes in your vault—this plugin puts everything cleanly into one dashboard.
>
> Once you grab it from the Amplenote Plugin Marketplace, you get three global commands from Quick Search:
> - **Open Sidebar Tracker** — opens inside Amplenote's Peek Viewer pane (or fullscreen automatically on mobile).
> - **Open Fullscreen Tracker** — opens in a wide multi-column workspace tab.
> - **Quick Add Event** — opens Amplenote's native prompter to add a goal from anywhere."

---

### **Section 1: Live Header & Today's Time Window**
> **Speaker**: "Let's start right at the top with the header and **Today's Time Window**. At the top left, you see the live clock ticking in hours, minutes, and seconds, the current calendar date, and a clickable window pill showing your active tracking hours (`00:00 → 23:59` by default). Clicking that pill opens your settings right away.
>
> Directly underneath, **Today's Time Window** renders a grid-lined progress bar with your percentage and time remaining. Notice it handles any schedule cleanly:
> - **Overnight schedules** (for example `22:00 → 06:00`) show the evening hours before opening as **Upcoming** with a countdown until start instead of reading complete.
> - **Equal start and end times** (for example `00:00 → 00:00`) track a full 24-hour day.
>
> **TL;DR — Today's Window:**
> - Live clock, date, and clickable `From → To` pill in the header.
> - Grid-lined progress bar accurately handles daytime, overnight, and 24-hour windows."

---

### **Section 2: Settings, Themes & JSON Backups**
> **Speaker**: "Next, let's open **Settings (`⚙️`)**—or click the time-window pill—so you can tailor the dashboard before adding goals. Here you can configure:
> - **Today's Window Label** and **Track From / Track Until (`HH:MM`)** hours.
> - **Theme Palette**: Choose from **8 curated themes**—4 dark (*Midnight Slate*, *Obsidian Violet*, *Emerald Forest*, *Dracula Neo*) and 4 light (*Clean Daylight*, *Sepia Parchment*, *Frost Slate*, *Lavender Blossom*). You can also cycle themes anytime with the header **Theme** button or shortcut **`T`**.
> - **Progress Grid Lines**: `Off`, `2 Divisions (50%)`, `4 Divisions (25%)`, `5 Divisions (20%)`, or `10 Divisions (10%)`.
> - **Percent Decimals**: `0`, `1`, or `2` decimal places.
> - **Countdown Refresh Rate**: `Live (1 second)`, `Balanced (5 seconds)`, or `Battery Saver (1 minute)`.
> - **Dashboard Background Image URL**: Optional `http://`, `https://`, or `data:image/` wallpaper behind a readability overlay.
> - **Preferences Checkboxes**: Toggle *Show Today's Time Window bar*, *Show Seconds tile in countdowns*, *Enable smooth bar & card animations*, and *Auto-move events to Completed when due date passes*.
>
> Finally, at the bottom of Settings, **Export JSON** downloads a portable backup file, while **Import JSON** restores up to 500 valid events within a 512 KB file limit, filters out invalid dates or duplicate entries, and asks for your confirmation before replacing your current list.
>
> **TL;DR — Settings & Themes:**
> - Configure window schedule, grid marks, decimals, refresh rate, wallpaper, and 4 toggles.
> - Cycle 8 themes via header button or `T`, and back up or restore via Export/Import JSON."

---

### **Section 3: Adding Events, Backdrops & Dynamic Presets**
> **Speaker**: "Now let's add tracked events and presets. Click **+ Add** in the header to open the event modal:
> - Enter an **Event / Goal Name**, pick a **Start Date & Time** and **End / Due Date & Time** (end must be after start), and add optional **Context / Notes** for the info popover.
> - Add a **Category / Tag** (or tap existing category suggestion chips).
> - Choose from 6 built-in **Card Backdrops** (*Aurora Borealis*, *Warm Sunset*, *Deep Ocean*, *Emerald Mist*, *Cosmic Grid*, *Ember Glow*) or *None* with a live preview box.
> - Pick one of **8 Accent Color swatches** or use the custom color picker, optionally paste a **Custom Background Image URL**, and check **Pin this event to the top** if needed.
>
> If you want instant calendar milestones without entering dates manually, open the **Presets** menu in the header:
> - **Rest of Today** (now until `23:59`)
> - **This Week** (`Mon → Sun`)
> - **This Month** (`1st → End`)
> - **This Quarter** (`Q1–Q4`)
> - **This Year** (`Jan → Dec`)
> - **Amplenote Prompt**: Also available anywhere via **Quick Add Event** in Quick Search—prompts for Name, Due Date, Context, and Category while checking that the due date is in the future.
>
> **TL;DR — Creating Events:**
> - Use `+ Add` for custom dates, categories, notes, colors, card backdrops, background URLs, and pinning.
> - Use `Presets` for 1-click dynamic calendar bars or `Amplenote Prompt` / `Quick Add Event`."

---

### **Section 4: Event Cards, Tabs, Filters & Keyboard Shortcuts**
> **Speaker**: "Finally, let's walk through organizing and interacting with your event cards:
> - **Tabs**: Switch between **Active**, **Overdue**, **Done**, and **All** tabs with live event counts — overdue items also surface via a subtle `N overdue` header pill (click to jump there) and their own section header in Active/All.
> - **Filter & View Toolbar**: Type in **Search**, filter by **Category**, sort by *Due Soonest*, *Highest %*, *Lowest %*, *Name (A–Z)*, or *Newest*, toggle between **Grid** and **Compact** layouts, and use two-click **Clear** (`Clear` → `Confirm?`) when finished cards are present.
> - **Interactive Cards**: Each card renders live `Days / Hrs / Min / Sec` countdown tiles, a slim grid-lined progress bar, percentage, and status hint (`Upcoming`, `In Progress` / time left, `Overdue`, or `Done`). Overdue cards get a soft red tint + badge and a **Mark Done** shortcut; events due within 24 hours get a muted **Due soon** badge. Marking **Done** freezes the countdown at zero and stamps the completion instant while keeping the original due date (`Done · Due was …` on the card); you can **Reopen** anytime from **Done** or **All**, with the last done date preserved in details.
> - **Info Popover (`i`), Actions & Navigation**: Hover (desktop) or tap (mobile) **`i`** to inspect context notes, start/due timestamps, total duration, created/done instants, and finished-early/late (or overdue-by) timing. Toggle **Pin**, **Edit**, or remove with two-click **Delete** (`Confirm?`). A floating scroll-to-top button appears when scrolling long lists, and pressing **`Escape`** closes any open modal, preset menu, or pinned popover.
>
> **TL;DR — Managing Your Dashboard:**
> - Filter cleanly with tabs, search, categories, 5 sort options, and Grid/Compact layouts.
> - Inspect notes via `i`, pin priorities, reopen completed goals, and rely on two-click delete confirmation."

---

### **Conclusion**
> **Speaker**: "That covers every feature and setting inside the Time & Goals Progress Tracker plugin for Amplenote. You can check out the source code, documentation, and links in the description below, and explore more plugins on the Amplenote Plugin Marketplace. Thanks for watching!"

---

## 4. Maintainer Code Walkthrough (Separate Developer Video)

*(Dedicated strictly to contributors and maintainers working on `anp-12-time-progress-bar`.)*

1. **Modular Architecture (`time-progress-bar.js` & `lib/`)**:
   - `time-progress-bar.js` exposes `appOption`, `renderEmbed(app)`, and `onEmbedCall(app, action, payload)` (`saveState`, `loadState`, `promptAddEvent`) inside styled/JSON `try/catch` boundaries.
   - `lib/constants.js` holds the single `SETTING_KEYS.TRACKER_DATA` key, 8 `THEMES`, 8 `CARD_COLORS`, 7 `BACKDROP_PRESETS`, and `DEFAULT_SETTINGS`.
   - `lib/core/progressMath.js` isolates pure window/event calculations (`resolveWindowBounds()`, `computeWindowProgress()`, `computeEventMetrics()`), `isValidCalendarDate()`, `normalizeBoolean()`, and `normalizeState()`.
   - `lib/api/noteApi.js` wraps `app.settings` / `app.setSetting` with a signature-keyed session cache (`cachedSignature`) updated only after persistence succeeds, serialized `mutationQueue`, mobile/legacy fallbacks on `openSidebarEmbed`, `openEmbed`, and `promptQuickEvent()`.
   - `lib/ui/` builds responsive CSS (`styles.js`), an escaped JSON-bootstrapped HTML document (`dashboardTemplate.js`), and a zero-`innerHTML` client controller (`clientScript.js`) with O(1) `renderedCardRefs` tick updates, `sanitizeSettings()`, `refreshFromHost()` on `visibilitychange`/`focus`, and modal `Tab` focus trapping.
2. **Build & Verification Workflow**:
   - Bundle to single-file Amplenote IIFE via `node esbuild.js 12` → `build/time-progress-bar.compiled.js`.
   - Validate across 5 Jest suites (`56/56` unit, API, JSDOM interactive, import-hardening, and XSS tests), ESLint, and Prettier (`test/time-progress-bar.test.md`, `.txt`, `.log`, plus `SECURITY.md` and `ds.md`).
