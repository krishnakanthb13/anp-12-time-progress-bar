# Test Report — time-progress-bar (anp-12)

**Date**: 2026-12-03
**Execution Time**: `5.51 s`
**Raw Execution Log**: [time-progress-bar.test.log](./time-progress-bar.test.log)

| Metric | Result |
|:---|:---|
| Total test suites | 5 ✅ |
| Total tests | 43 |
| Passed | 43 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 10/10 |
| Regression Coverage | Yes |

## Test Suites

1. **[constants.test.js](./constants.test.js)** — `5/5` passed
   - Verifies only `TRACKER_DATA` exists in `SETTING_KEYS`, 4 light + 4 dark themes, valid hex colors/presets, empty `DEFAULT_STATE.events` (zero hardcoded goals), and unique ID generation.
2. **[progressMath.test.js](./progressMath.test.js)** — `13/13` passed
   - **Happy Path**: `normalizeTimeString`, `parseDateTimeMs`, `computeWindowProgress`, `computeEventMetrics`, `formatCountdownParts`, `toLocalDateTimeInput`.
   - **Edge Cases**: Overnight day windows (`22:00` → `06:00`), upcoming/ended windows, upcoming/overdue/completed events, negative duration clamping, duplicate ID deduplication.
   - **Error Handling & Security Regression**: Invalid settings/null state fallbacks, CSS/XSS neutralization (`sanitizeColor`, `sanitizeImageUrl`, `normalizeEvent`).
3. **[noteApi.test.js](./noteApi.test.js)** — `13/13` passed
   - **Happy Path**: `loadTrackerState` first-run `app.settings` initialization, `saveTrackerState`, `openSidebarView` (no note creation), `openFullscreenView`, `promptQuickEvent`.
   - **Edge Cases**: Mobile `openEmbed` fallback when `openSidebarEmbed` returns `false`, legacy numeric `openSidebarEmbed` fallback, `Date`/Unix timestamp/string prompt inputs, prompt cancel (`null`), empty field alert.
   - **Error Handling**: `app.alert` fallbacks on view launch errors and `setSetting` error propagation.
4. **[time-progress-bar.test.js](./time-progress-bar.test.js)** — `5/5` passed
   - **Happy Path**: `appOption` commands (`Open Sidebar Tracker`, `Open Fullscreen Tracker`, `Quick Add Event`), `renderEmbed`, `onEmbedCall` (`saveState`, `loadState`, `promptAddEvent`).
   - **Error Handling**: Unknown action error payload and caught `setSetting` failure response.
5. **[ui.test.js](./ui.test.js)** — `7/7` passed (JSDOM)
   - **HTML/CSS/Script Integrity**: All 8 `[data-theme]` blocks, `overflow-anchor: none`, `@media (max-width: 600px)` / `@media (min-width: 1024px)`, `prefers-reduced-motion`, `:focus-visible`, backdrop presets, valid JS compilation via `vm.Script`, and zero `.innerHTML` usage.
   - **Interactive DOM & Regression**: Dynamic Presets, Add/Complete/Reopen/2-click Delete, `i` info popover toggle, preset backdrop scrim gating (`.card-bg-scrim` omitted without custom image), theme cycling (`T` shortcut + button), compact density toggle, and `</script>` escaping in bootstrap JSON.
