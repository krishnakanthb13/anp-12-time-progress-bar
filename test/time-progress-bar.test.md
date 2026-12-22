# Test Report — time-progress-bar (anp-12)

**Date**: 2026-12-22 (Overdue separation & completion-record update; previous report 2026-12-03 post-audit remediation)
**Raw Execution Log**: [time-progress-bar.test.log](./time-progress-bar.test.log)

| Metric | Result |
|:---|:---|
| Total test suites | 5 ✅ |
| Total tests | 56 |
| Passed | 56 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 10/10 |
| Regression Coverage | Yes |

## Test Suites

1. **[constants.test.js](./constants.test.js)** — `5/5` passed
   - Verifies only `TRACKER_DATA` exists in `SETTING_KEYS`, 4 light + 4 dark themes, valid hex colors/presets, empty `DEFAULT_STATE.events` (zero hardcoded goals), and unique ID generation.
2. **[progressMath.test.js](./progressMath.test.js)** — `21/21` passed
   - **Happy Path**: `normalizeTimeString`, `parseDateTimeMs`, `computeWindowProgress`, `computeEventMetrics`, `formatCountdownParts`, `toLocalDateTimeInput`.
   - **Edge Cases**: Overnight day windows (`22:00` → `06:00`) including the pre-open `upcoming` lookahead and equal start/end full-day windows, upcoming/ended windows, upcoming/overdue/**completed** events (completed countdown pinned to zero), negative duration clamping, duplicate ID deduplication.
   - **Overdue & Completion (new)**: `dueSoon` only inside the final 24h of an active event (`DUE_SOON_MS`); completion timing from `completedAt` (early vs late vs exactly on due via `completionDeltaMs` / `finishedEarly`); `getCompletionMs()` resolution; `lastCompletedAt` preserved across reopen; `createdAt`/`completedAt`/`lastCompletedAt` validated as real timestamps (garbled values fall back safely).
   - **Error Handling & Security Regression**: invalid settings/null state fallbacks, impossible calendar dates (`2026-02-30`, `2026-13-01`, `T24:00`), reversed/zero-length event ranges, boolean-string coercion (`"false"` no longer flips to `true`), CSS/XSS neutralization (`sanitizeColor`, `sanitizeImageUrl`, `normalizeEvent`).
3. **[noteApi.test.js](./noteApi.test.js)** — `16/16` passed
   - **Happy Path**: `loadTrackerState` first-run `app.settings` initialization, `saveTrackerState`, `openSidebarView` (no note creation), `openFullscreenView`, `promptQuickEvent`.
   - **Edge Cases**: Mobile `openEmbed` fallback when `openSidebarEmbed` returns `false`, legacy numeric `openSidebarEmbed` fallback, `Date`/Unix timestamp/string prompt inputs, prompt cancel (`null`), empty field alert, past due-date rejection.
   - **Error Handling**: `app.alert` fallbacks on view launch errors and `setSetting` error propagation.
   - **Persistence Integrity**: cache/mirror not written when persistence fails; settings changed outside the session (simulated cross-device sync) are re-parsed rather than masked.
4. **[time-progress-bar.test.js](./time-progress-bar.test.js)** — `5/5` passed
   - **Happy Path**: `appOption` commands (`Open Sidebar Tracker`, `Open Fullscreen Tracker`, `Quick Add Event`), `renderEmbed`, `onEmbedCall` (`saveState`, `loadState`, `promptAddEvent`).
   - **Error Handling**: Unknown action error payload and caught `setSetting` failure response.
5. **[ui.test.js](./ui.test.js)** — `9/9` passed (JSDOM)
   - **HTML/CSS/Script Integrity**: All 8 `[data-theme]` blocks, `overflow-anchor: none`, `@media (max-width: 600px)` / `@media (min-width: 1024px)`, `prefers-reduced-motion`, `:focus-visible`, backdrop presets, valid JS compilation via `vm.Script`, and zero `.innerHTML` usage.
   - **Interactive DOM & Regression**: Dynamic Presets, Add/Complete/Reopen/2-click Delete, `i` info popover toggle (titled *Event Details* with Start/Due rows), preset backdrop scrim gating (`.card-bg-scrim` omitted without custom image), theme cycling (`T` shortcut + button), compact density toggle, and `</script>` escaping in bootstrap JSON.
   - **Overdue & Completion (new)**: Active count excludes overdue; Overdue tab count + `has-overdue` state; header pill (`#overdue-alert-pill`) shows/hides and jumps to the Overdue tab; section headers separate Overdue / In Progress groups in the Active tab (order asserted); overdue card (`is-overdue`, `data-status`, badge, *Overdue by*, **Mark Done**); Done card single sub-meta (`Done … · Due was …`, no duplicate Completed line); info popover full record (Start/Due/Done/Finished-after-due); Reopen preserves *Last done* in info only; ArrowRight tab order is Active → Overdue → Done.
   - **Import Hardening**: a malformed backup (`precisionDecimals: -1`, `gridDivisions: 1e6`, non-string `dayStart`, `"false"` boolean strings) is clamped/sanitized instead of crashing, impossible-date events are dropped, and duplicate event IDs are de-duplicated.
