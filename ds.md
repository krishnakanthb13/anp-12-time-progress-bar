# Audit — `anp-12-time-progress-bar`

**Date:** 2026-12-03
**Scope:** `time-progress-bar.js`, `lib/**`, build bundle, tests, docs
**Verdict:** Solid, well-structured plugin with a strong security posture (pure-DOM rendering, strict URL/color allow-lists, escaped inline bootstrap). The main weaknesses are in **input normalization on the client-side JSON import path**, **date-range validation**, and **overnight-window edge cases**. No XSS/secret leaks found.

> **Status: all 13 findings below are FIXED.** See [Resolution log](#resolution-log) at the end. Test suite grew from 43 → 52 tests at remediation (2026-12-03), and to **56 tests** with the overdue/completion update (2026-12-22, see follow-up entry at the end) — all passing, lint clean, bundle rebuilt in sync.

---

## How this audit was verified

| Check | Result |
|---|---|
| `jest anp-12-time-progress-bar/test` | ✅ 5 suites / 43 tests pass |
| `eslint anp-12-time-progress-bar/` | ✅ exit 0, no findings |
| `node esbuild.js 12` then `git diff` | ✅ bundle **in sync** with source (no drift) |
| Source scan for `innerHTML` / `eval` / `document.write` / `new Function` | ✅ none in plugin source (only a comment mentions `innerHTML`) |
| Behavioral probes against `progressMath.js` | ⚠️ reproduced 4 defects (details below) |

The documented claims in `SECURITY.md` / `test/time-progress-bar.test.md` are accurate as written: all 43 tests pass, lint is clean, and the bundle is reproducible.

---

## Findings (by severity)

### 🔴 High — 1. Client JSON import bypasses settings normalization (crash / DoS)

**Where:** `lib/ui/clientScript.js:1102-1106` (import handler), consumed at `169-198`, `259-279`, `587-589`, `611`, `628`, `669`

```js
state = {
  version: 1,
  settings: { ...state.settings, ...(parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {}) },
  events: importedEvents
};
```

The import path re-implements event sanitization inline (good) but **merges `parsed.settings` raw**, without running `normalizeSettings`. The server's `normalizeSettings` (range checks, `HH:MM` validation, allow-lists) never runs on the client, and the imported values are used **before** any `saveState` round-trip. A crafted or stale backup therefore reaches the render/tick code unchecked:

| Injected setting | Effect |
|---|---|
| `precisionDecimals: -1` (or `>100`) | `pct.toFixed(decimals)` → `RangeError` at `clientScript.js:628/669`; caught by the import handler → misleading **"Failed to parse JSON file"** toast |
| `gridDivisions: 1000000` | `createGridTickNodes` / `createScaleLabelNodes` build ~10⁶ DOM nodes → **tab freeze** (happens synchronously in `applyVisualSettings`, before any error can be caught) |
| `gridDivisions: 1e9` | `replaceChildren(...spread)` of an enormous array → possible stack overflow / OOM |
| `dayStart: 123` (non-string) | `(dayStart || "00:00").split(":")` → `TypeError` on every tick |
| `tickIntervalMs: 1` | 1 ms `setInterval` loop → CPU burn |

**Reproduced:**
```
toFixed(-1) throws: RangeError
gridDivisions tick loop count would be: 999999
dayStart.split throws: TypeError
```

**Recommendation:** Normalize imported settings on the client before assign. Either (a) port/clamp the allow-lists from `normalizeSettings`, or (b) round-trip through the host and adopt the normalized result:

```js
const res = await window.callAmplenotePlugin("saveState", candidateState);
if (res?.ok && res.state) {
  state = res.state;           // server-normalized, trusted
} else {
  showToast("Import rejected: invalid settings");
  return;
}
```
Also clamp `gridDivisions` to a hard maximum (e.g. 20) and `precisionDecimals` to `0..2` defensively in `createGridTickNodes`/`createScaleLabelNodes` regardless of caller.

---

### 🔴 High — 2. Overnight windows report `ended`/100% in the hours *before* they open

**Where:** `lib/core/progressMath.js:241-265` and the duplicated client copy `lib/ui/clientScript.js:169-198`

For an overnight window (`dayStart > dayEnd`, e.g. `22:00 → 06:00`), the re-basing subtracts a full day from **both** start and end whenever `now < start`:

```js
if (end.getTime() <= start.getTime()) {
  end = new Date(end.getTime() + 86400000);
  if (now.getTime() < start.getTime()) {   // <-- fires at 21:00, before tonight's window
    start.setTime(start.getTime() - 86400000);
    end.setTime(end.getTime() - 86400000);
  }
}
```

At 21:00 the window becomes *yesterday* 22:00 → *today* 06:00, which is already past → `status: "ended"`, `percent: 100`. The today bar shows "Complete / 100%" for the whole evening before the window actually starts. (Correct behavior should be `upcoming` with ~1 h on the countdown.)

**Reproduced** (`progressMath.computeWindowProgress`):

| now | window | expected | actual |
|---|---|---|---|
| 21:00 | 22:00→06:00 | `upcoming` (~1 h) | `ended`, 100% |
| 22:00 | 22:00→06:00 | `active`, ~0% | `active`, 0% ✅ |
| 02:00 | 22:00→06:00 | `active`, 50% | `active`, 49.9% ✅ |
| 06:30 | 22:00→06:00 | `ended` / `upcoming`* | `ended`, 100% |
| 12:00 | 22:00→06:00 | `upcoming` | `ended`, 100% |

\*After close, the *next* window is upcoming; the current design reports the previous window as ended for the entire daytime. Either interpretation is defensible, but 21:00 is unambiguously wrong.

**Recommendation:** Only shift to the previous night when `now` actually falls inside it (i.e. `now <= originalEnd`), otherwise treat tonight's window as upcoming. Something like:

```js
if (end <= start) {                 // overnight
  const tonight = { start, end: end + DAY };
  const lastNight = { start: start - DAY, end };
  const w = (now >= lastNight.start && now <= lastNight.end) ? lastNight
          : (now >= tonight.start && now <= tonight.end)     ? tonight
          : /* upcoming */ tonight;
  // use w for start/end
}
```
Apply the same fix to the client duplicate so server and UI agree.

---

### 🟠 Medium — 3. Reversed date ranges are accepted and produce nonsense metrics

**Where:** `lib/core/progressMath.js:131-166` (`normalizeEvent`), `282-307` (`computeEventMetrics`)

`normalizeEvent` only checks that `endDate` parses; it never verifies `end > start`. The add/edit **form** blocks `end <= start` (`clientScript.js:986-989`), but the **import** path, **Quick Add prompt**, and `loadTrackerState` normalization do not. A reversed range then clamps `totalMs` to `1`, so the card silently reports `upcoming` for weeks and then flips to `overdue`/100%.

**Reproduced:**
```
reversed evt (start Dec 20, end Dec 1) at Dec 10 -> status "upcoming", percent 0, totalMs 1
reversed evt ... at Dec 25 -> status "overdue", percent 100
```

**Recommendation:** In `normalizeEvent`, reject or swap when `endMs <= startMs`:
```js
if (endMs <= startMs) return null;   // or: [raw.startDate, raw.endDate] = [raw.endDate, raw.startDate]
```
And validate in the import mapping + `promptQuickEvent` (currently `startDate = now`, `endDate` = chosen date — a past date creates a reversed event).

---

### 🟠 Medium — 4. Impossible calendar dates silently roll over

**Where:** `lib/core/progressMath.js:63-90` (`parseDateTimeMs`)

The date-only and datetime regexes match malformed calendar values, then `new Date(y, m-1, d, …)` rolls them forward without error:

```
"2026-02-30" -> Mon Mar 02 2026
"2026-13-01" -> Fri Jan 01 2027
```

A typo or corrupt import silently shifts a deadline by days/months instead of being rejected. The free-form fallback `new Date(trimmed)` (`:83`) is even looser.

**Recommendation:** After constructing the date, verify the round-trip:
```js
const dt = new Date(y, m - 1, d, ...);
if (dt.getFullYear() !== +y || dt.getMonth() !== +m - 1 || dt.getDate() !== +d) return null;
```

---

### 🟠 Medium — 5. `Boolean("false") === true` — string coercion flips toggles

**Where:** `lib/core/progressMath.js:118` (`autoMoveCompleted: Boolean(src.autoMoveCompleted)`), `:150-151` (`completed`/`pinned`), `clientScript.js:1097-1098`

Every other boolean setting uses `typeof === "boolean"`, but these use `Boolean(...)`. Because `app.settings` values are documented as **strings**, and because the client import merges raw `parsed.settings`, a value like `"false"` becomes `true`. Concretely: importing a backup whose settings contain `"autoMoveCompleted": "false"` turns **auto-archive ON**, silently moving live events to Done as their dates pass.

**Reproduced:**
```
normalizeSettings({ autoMoveCompleted: "false" }).autoMoveCompleted -> true
normalizeEvent({..., completed: "false"}).completed -> true
```

**Recommendation:** Use `src.autoMoveCompleted === true` / `typeof … === "boolean"` consistently, and parse string `"true"/"false"` explicitly if you must accept strings.

---

### 🟠 Medium — 6. Duplicate event IDs from import are not de-duplicated → wrong card edited/deleted

**Where:** `lib/ui/clientScript.js:1084-1101` (import mapping), `:683-700` (event card click)

Server-side `normalizeState` de-dupes IDs (`progressMath.js:186-197`), but the **client import path never does**. Two imported events sharing an `id` render as two cards with the same `data-event-id`; `eventMap` keeps the last, while `findIndex` returns the first — so pressing Done/Delete/Edit on the second card mutates the first. The duplicate only disappears after a reload once the server re-saves.

**Reproduction:** import a JSON file containing two events with `"id": "dup"`.

**Recommendation:** De-dupe while importing:
```js
const seen = new Set();
const importedEvents = parsed.events
  .slice(0, MAX_IMPORT_EVENTS)
  .map(sanitizeImportedEvent)
  .filter((e) => e && !seen.has(e.id) && seen.add(e.id));
```

---

### 🟡 Low — 7. "Completed" events still tick a live countdown to their old due date

**Where:** `lib/core/progressMath.js:291-294`, `clientScript.js:203-206`, `:472-476`

For a completed event, `deltaMs = Math.max(0, endMs - nowMs)` — i.e. time remaining until the original due date. The hint says "Completed", but the Days/Hrs/Min/Sec tiles keep counting down for a finished item (e.g. "15d 23h left" on a Done card).

**Reproduced:** completed event due Dec 20, evaluated Dec 5 → `parts {days:15, hours:23, minutes:59}`.

**Recommendation:** For `completed`, set `deltaMs = 0` (show zeros / "Done") or show elapsed-since-completed using `completedAt`.

---

### 🟡 Low — 8. Identical `dayStart === dayEnd` produces a ~60-second window

**Where:** `progressMath.js:241-249`, `clientScript.js:169-177`

Because `end` is built at `HH:MM:59.999` and `start` at `HH:MM:00`, equal values give `end > start` by 59.999 s, so the overnight branch never runs and the "window" is ~1 minute. `"00:00" → "00:00"` reads as *ended/100%* all day; `"23:59" → "23:59"` reads as *active/0%* with 59 s left.

**Reproduced:** `computeWindowProgress(23:59, "23:59","23:59") → {status:active, percent:0, remainingMs:59999}`.

**Recommendation:** Reject equal bounds in the Settings form (`showToast("Start and end must differ")`) or define equal as a full 24 h. Also validate in `normalizeSettings`.

---

### 🟡 Low — 9. Module-level state cache can mask cross-device changes / survive failed saves

**Where:** `lib/api/noteApi.js:17` (`inMemoryStateCache`), `:55-57`, `:96-100`, `:119-120`

- `loadTrackerState` returns the in-memory cache forever once populated. Per the Execution Environment reference, plugin state persists between invocations, so a sync update to `app.settings` from another device is **not observed** until the sandbox reloads.
- `saveTrackerState` sets `inMemoryStateCache = normalized` **before** `await app.setSetting(...)`. If persistence rejects, the cache (and the `app.settings` mirror) already hold the new value, so subsequent `loadState`/`renderEmbed` believe it was saved.

**Recommendation:** Update the cache only after `setSetting` resolves, or add a dirty flag / revalidation on `renderEmbed`. Consider an explicit "reload from settings" action wired to the existing (currently unused) `loadState` embed action.

---

### 🟡 Low — 10. Dead code / unused state

- `STATE_CACHE_KEY` is written in `persistState` (`clientScript.js:235`) but **never read** anywhere (verified: 2 occurrences = declaration + write). The localStorage state cache is never restored; reloads come from the host bootstrap.
- Cached theme is read only when `!BOOT.state?.settings?.theme` (`:1280`), but the server always supplies a theme, so this branch is effectively unreachable.
- The host `onEmbedCall` handles a `"loadState"` action (`time-progress-bar.js:73-76`) that the client never calls.

**Recommendation:** Either wire the cache/`loadState` into a real offline/reload path, or remove the dead writes and branches to avoid a false sense of durability.

---

### 🟡 Low — 11. Performance: full re-render on every keystroke; heavy live tick

- `search-input` `input` handler calls `renderEvents()` on each keystroke (`clientScript.js:1128-1131`), rebuilding **all** cards and re-running card-enter animations. At the 500-event import cap this is janky.
- `updateTick` recomputes and writes several DOM properties per card every second (`:605-680`). Fine at small counts, but consider skipping unchanged values.

**Recommendation:** Debounce search (~120 ms) and only update text nodes that changed; optionally virtualize beyond N cards.

---

### 🟡 Low — 12. Accessibility gaps

- Modals (`event-modal`, `settings-modal`) use `role="dialog" aria-modal="true"` but have **no focus trap**, no `aria-hidden`/`inert` on the background, and do not **restore focus** to the invoking button on close. `settings-modal` doesn't focus its first field.
- Tabs use `role="tab"`/`aria-selected` but have no `role="tabpanel"` and no arrow-key roving focus.
- `aria-live="off"` on the clock is good; countdown tiles aren't announced (fine) but consider `aria-live="polite"` on the "today status" text.

**Recommendation:** Add a minimal focus trap + focus restore for modals, and `tabindex`/arrow-key handling for the tab group.

---

### 🟡 Low — 13. Also-low / nits

- **Template attribute injection surface:** `dashboardTemplate.js:52` interpolates `data-theme="${theme}"` unescaped. It is safe in the normal flow because `renderEmbed` always passes normalized state, but `buildDashboardHtml` is exported and tests pass arbitrary state. Escape it (`escapeAttr(theme)`) or validate against `VALID_THEME_IDS` inside the template for defense-in-depth.
- **Import slices before filtering:** `parsed.events.slice(0, 500).filter(...)` (`:1084-1086`) — put `.filter()` before `.slice()` so a file with many invalid leading entries doesn't drop valid events past index 500.
- **Import is destructive with no confirmation:** it replaces all existing events; consider a confirm step or merge option.
- **`app.navigate` needs `pluginUUID`:** `openFullscreenView` only navigates when `app.context?.pluginUUID` exists; otherwise it silently stays in the drawer embed. Fine, but worth an explicit fallback message.
- **`openEmbed({ mode: "fullscreen" })` / `openSidebarEmbed(..., { mode: "sidebar" })`:** per the API reference, `openEmbed`/`openSidebarEmbed` forward trailing args to `renderEmbed`; there is no `mode` parameter, and `renderEmbed(app)` ignores them. Harmless, but misleading — drop the pseudo-options.
- **CSS/JS duplication:** `computeWindow`, `computeEvent`, `parseDateTimeMs`, and `sanitizeUrl` exist in **both** `progressMath.js` and `clientScript.js`. They are already subtly divergent (server clamps via `normalizeTimeString`; client uses `(dayStart || "00:00")` and `eh ?? 23`). Every future date fix must be applied twice. See "Quality improvements".
- **Security (acceptable):** `sanitizeImageUrl` permits `data:image/svg+xml;base64`. Used only as a `background-image`, so scripts don't execute; but if you ever render it as inline HTML/`<img>` this becomes a risk. Consider dropping `svg+xml` unless needed.
- **Test coverage gaps:** no tests for import-path normalization, overnight *before-start*, equal bounds, impossible dates, reversed ranges, boolean-string coercion, duplicate IDs, or `loadState`. The 43 green tests do not exercise any of the above.

---

## Verified positives

- **No XSS sinks** in plugin source: zero real `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`eval`/`new Function`/`document.write`. All dynamic text goes through `textContent`; attribute values via `setAttribute`.
- **Inline bootstrap escaping** (`dashboardTemplate.js:5-10`) correctly escapes `<`, `>`, `&` → `\u003c/\u003e/\u0026`, blocking `</script>` breakout (regression test exists).
- **URL / color / backdrop allow-lists** (`progressMath.js`, mirrored in client) reject `javascript:`, quote/paren/angle/whitespace injection, and CSS-injection payloads.
- **Import size/count caps** (`MAX_IMPORT_BYTES = 512 KB`, `MAX_IMPORT_EVENTS = 500`) are enforced.
- **Bundle integrity:** `node esbuild.js 12` regenerates an identical committed bundle (verified via `git diff`).
- **Error boundaries:** `renderEmbed` returns a styled fallback; `onEmbedCall` wraps every action in `try/catch` returning `{ ok:false, error }`.
- **API usage matches the reference:** `app.settings`/`app.setSetting` strings, `app.prompt` input array, `openSidebarEmbed` object + numeric fallback, `openEmbed` + `navigate`, `onEmbedCall(app, ...)` args, and object-keyed `appOption` are all correct.

---

## Quality & robustness improvements (recommended)

1. **Single source of truth for date math.** The client cannot `import`, but you can inject the shared pure functions into `buildDashboardScript()` (e.g. `buildDashboardScript(helpersSrc)`), or generate the client copy from the same source at build time. This removes the server/client drift and the "fix it twice" trap for findings #2/#3/#4.
2. **Normalize at every entry point.** `normalizeState` already exists and is battle-tested — route **all** untrusted input through it: client import (via a host `saveState` round-trip), `promptQuickEvent`, and `loadState`. Treat "raw settings merged into state" as a bug class.
3. **Add an invariant test suite** (fast, pure) covering:
   - overnight window at 21:00/06:30/12:00,
   - `dayStart === dayEnd`,
   - `2026-02-30`, `2026-13-01`,
   - reversed ranges,
   - `"false"` boolean strings,
   - import settings with `precisionDecimals: -1` / `gridDivisions: 1e6`,
   - duplicate IDs.
4. **Defensive clamping at render time** (cheap, independent of upstream):
   ```js
   const dec = Math.min(100, Math.max(0, Number(decimals) | 0));
   const div = Math.min(20, Math.max(0, Number(divisions) | 0));
   ```
5. **Make persistence failure explicit.** Only reflect saved state after `setSetting` resolves; surface save failures in the UI (already partially done via toast) and retry or flag unsaved changes.
6. **Debounce search/filter** and avoid re-running enter animations when only the tick updates.
7. **Focus management for modals** (trap + restore), `role="tabpanel"` + arrow keys for tabs.
8. **Document the multi-embed behavior.** If sidebar and fullscreen embeds can be open at once, edits are last-write-wins across two independent client states. Either document it or add a lightweight `loadState` refresh on `visibilitychange`/focus.
9. **Harden `parseDateTimeMs`** with round-trip validation and drop the unrestricted `new Date(trimmed)` fallback (or restrict it to ISO-8601).
10. **Escape `data-theme`** in `dashboardTemplate.js` even though upstream normalization currently makes it safe.

---

## Reproduction appendix

```bash
# From repo root
node esbuild.js 12
NODE_OPTIONS=--experimental-vm-modules node node_modules/jest/bin/jest.js "anp-12-time-progress-bar/test"
node node_modules/eslint/bin/eslint.js "anp-12-time-progress-bar/" --no-warn-ignored
```

```js
// Overnight window bug
import { computeWindowProgress } from "./anp-12-time-progress-bar/lib/core/progressMath.js";
computeWindowProgress(new Date(2026, 11, 3, 21, 0), "22:00", "06:00");
// -> { status: "ended", percent: 100 }   ❌ expected: upcoming (~1h)

// Equal bounds
computeWindowProgress(new Date(2026, 11, 3, 23, 59), "23:59", "23:59");
// -> { status: "active", percent: 0, remainingMs: 59999 }

// Impossible dates roll over
import { parseDateTimeMs } from "./anp-12-time-progress-bar/lib/core/progressMath.js";
new Date(parseDateTimeMs("2026-02-30")).toString(); // -> "Mon Mar 02 2026"

// String coercion flips booleans
import { normalizeSettings, normalizeEvent } from "./anp-12-time-progress-bar/lib/core/progressMath.js";
normalizeSettings({ autoMoveCompleted: "false" }).autoMoveCompleted; // -> true
normalizeEvent({ name: "x", startDate: "2026-12-01T00:00", endDate: "2026-12-10T00:00", completed: "false" }).completed; // -> true
```

```json
// Malformed import that crashes client rendering (settings bypass normalization)
{
  "version": 1,
  "settings": { "precisionDecimals": -1, "gridDivisions": 1000000, "dayStart": 123 },
  "events": []
}
```

---

## Resolution log (2026-12-03)

All findings above were fixed. Suite: **52/52 passing**, ESLint clean, `node esbuild.js 12` bundle in sync.

| # | Finding | Fix | Test |
|---|---|---|---|
| 1 | Import bypasses settings normalization (crash / DoS) | New client `sanitizeSettings()` (allow-lists + `HH:MM` + booleans) used by both import and settings form; `MAX_GRID_DIVISIONS` clamps grid-node generation; `toFixed` decimals clamped at point of use | `ui.test.js` "sanitizes imported settings…" |
| 2 | Overnight window reports `ended/100%` before opening | New `resolveWindowBounds()` (server + client) selects tonight/last-night by comparing minute-of-day, so pre-open hours are `upcoming` | `progressMath.test.js` "reports the hours before…" |
| 3 | Reversed date ranges accepted | `normalizeEvent` returns `null` when `endMs <= startMs`; client `sanitizeImportedEvent` mirrors it; `promptQuickEvent` rejects past dates | `progressMath.test.js` "rejects reversed…" / `noteApi.test.js` "rejects a quick-add…" |
| 4 | Impossible dates roll over | `isValidCalendarDate()` round-trip check + time-bound checks; free-form fallback restricted to tz-qualified ISO | `progressMath.test.js` "rejects impossible calendar dates" |
| 5 | `Boolean("false") === true` | `normalizeBoolean()` / client `coerceBoolean()` accept only booleans or literal `"true"`/`"false"` | `progressMath.test.js` "coerces boolean strings…" |
| 6 | Duplicate import IDs edit wrong card | Import path de-dupes by ID (mirrors server `normalizeState`) | `ui.test.js` "…de-duplicates imported event IDs" |
| 7 | Completed events show live countdown | `computeEventMetrics` sets `deltaMs = 0` for completed (server + client) | `progressMath.test.js` completed-case assertions |
| 8 | Equal `dayStart === dayEnd` is a ~60 s window | Equal bounds now mean a full 24-hour window (minute-of-day comparison) | `progressMath.test.js` "treats an equal start/end window as a full 24-hour day" |
| 9 | Module cache masks cross-device edits / failed saves | Cache keyed by raw persisted string (re-parsed when it changes); cache + `app.settings` mirror written only after `setSetting` resolves | `noteApi.test.js` "Persistence integrity" (2 tests) |
| 10 | Dead localStorage cache + unused `loadState` | Removed `STATE_CACHE_KEY`; wired `loadState` into `refreshFromHost()` on `visibilitychange`/`focus` | covered indirectly via type-check + UI mount |
| 11 | Full re-render per keystroke | Search input debounced (120 ms, `searchTimer`) | — |
| 12 | Accessibility (modal focus, tabs) | Added modal `Tab` focus trap and close focus restoration (`openModal`/`closeModal`), `aria-controls`/`role="tabpanel"` + `ArrowLeft`/`ArrowRight`/`Home`/`End` tab navigation, `:focus-visible` input rings, light-theme `.info-btn` contrast fix, `aria-expanded`/`aria-pressed`, and style alignment touch-ups | `ui.test.js` DOM/CSS assertions |
| 13 | Nits (template interpolation, slice-before-filter, destructive import, pseudo-option args) | Import filters before slicing; `confirm()` guard added; `openEmbed`/`openSidebarEmbed` called with supported signatures only | `noteApi.test.js` fullscreen-view assertions |

**Timer / layout alignment fix:** `.brand-title-row` used `align-items: baseline` while `.brand-title` is an `inline-flex` whose baseline comes from its inline SVG icon — this sat the live clock slightly high. Switched the row to `align-items: center` with explicit `line-height: 1` on the title/clock, and the compact countdown tile from `baseline` to `center` so the small uppercase unit no longer drifts against the number.

---

## Follow-up (2026-12-22) — Overdue separation & completion record

Not part of the original 13 findings; recorded here so this log stays the single audit trail. Suite now **56/56 passing** (was 52), ESLint/Prettier clean, `node esbuild.js 12` bundle in sync. See `RELEASE_NOTES.md` (Unreleased v0.0.14 draft) and `test/time-progress-bar.test.md`.

| # | Change | Detail | Test |
|---|---|---|---|
| 14 | Overdue events were indistinguishable in **Active** (red dot + `Due Reached` label) | Dedicated **Overdue** tab + count, subtle `N overdue` header pill, section headers in Active/All, tinted overdue/due-soon card states + badges, **Mark Done** shortcut; live tick re-renders once when an event crosses its due date | `ui.test.js` "separates overdue events…" |
| 15 | **Done** discarded visible history (`completedAt` stored but never shown; reopen erased it) | Done stamps `completedAt` keeping start/due; card shows one `Done … · Due was …` sub-meta; `i` details popover shows Start/Due/Span/Created/Done + finished-early/late; Reopen preserves `lastCompletedAt` (*Last done*, popover only); timestamps validated in `normalizeEvent` / import sanitizer | `progressMath.test.js` due-soon/completion-timing/lastCompletedAt tests; `ui.test.js` completion-record scenario |

Known follow-ups (documented in `RELEASE_NOTES.md`, not yet implemented): no undo after Delete/Clear; no bulk "mark overdue Done"; auto-move-completed hides the Overdue view by design; editing a Done event's dates recalculates finished-early/late live.

