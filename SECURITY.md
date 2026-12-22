# Security Audit — time-progress-bar (Updated)
**Date**: 2026-12-22 (overdue/completion update; previous remediation 2026-12-03)
**Auditor**: Agent

## Update addendum — overdue separation & completion record (2026-12-22)
The Overdue tab/sections, due-soon badges, and completion-record display were
reviewed against the same rules with no new sinks or findings (0 Critical /
0 Warnings unchanged):

- **No new DOM sinks**: new section headers, badges, and popover date rows are
  built with `createEl()` + `textContent` like every other card element; the
  suite still asserts zero `.innerHTML` in the client script.
- **Timestamp validation**: `createdAt` / `completedAt` / `lastCompletedAt` are
  now validated via `parseDateTimeMs()` in `normalizeEvent` (server) and
  `sanitizeImportedEvent` (client import) — garbled values fall back to now /
  `null` instead of reaching `formatDisplayDate()` as arbitrary strings.
- **Coverage**: 56 Jest tests (5 suites) pass, including new due-soon /
  completion-timing / timestamp-validation core tests and a JSDOM
  overdue-tab/section/completion-record scenario; ESLint and Prettier clean;
  bundle rebuilt via `node esbuild.js 12`.

## Remediation addendum — input normalization (2026-12-03)
The `ds.md` audit found that the client-side JSON import merged `parsed.settings`
raw, so a crafted/stale backup could inject out-of-range settings that reach the
render/tick code before any host round-trip (`precisionDecimals: -1` → `toFixed`
`RangeError`, `gridDivisions: 1e6` → ~10⁶ DOM nodes / tab freeze, non-string
`dayStart` → `TypeError`). Fixes applied:

- **Client `sanitizeSettings()`** ([clientScript.js](./lib/ui/clientScript.js)) now clamps
  `gridDivisions` to `[0,2,4,5,10]`, `precisionDecimals` to `[0,1,2]`, `tickIntervalMs` to
  `[1000,5000,60000]`, validates `dayStart/dayEnd` as `HH:MM`, and only accepts known themes,
  sorts and view modes. The import path and the settings form both route through it.
- **Render-time defense-in-depth**: `toFixed` decimal counts and grid-node counts are clamped
  again at the point of use (`Math.min(MAX_GRID_DIVISIONS, …)`), so a bad value can never
  reach the DOM even if a caller bypasses `sanitizeSettings`.
- **Event normalization**: impossible calendar dates (`2026-02-30`), reversed ranges
  (`end <= start`) and `T24:00` now parse to `null`/are rejected instead of silently rolling over.
- **Boolean coercion**: `Boolean("false") === true` bug removed; `normalizeBoolean` accepts only
  real booleans or the exact strings `"true"`/`"false"`.
- **Import dedupe + confirm**: duplicate event IDs are dropped and a `confirm()` guard precedes
  the destructive replace.
- No new DOM sinks introduced; all dynamic text still flows through `textContent`.

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 |
| 🟡 Warning | 0 (both prior warnings resolved) |
| 🟢 Passed | 8 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- None.
- **Resolved since previous audit**:
  1. **Eliminated `innerHTML` DOM template rendering** ([clientScript.js](./lib/ui/clientScript.js)): Replaced all `innerHTML` assignments with pure DOM construction (`createEl`, `createSvgIcon`, `createCardNode`, `textContent`, `replaceChildren`). Zero `innerHTML` calls remain anywhere in the plugin.
  2. **Bounded JSON backup import size & count** ([clientScript.js](./lib/ui/clientScript.js)): Enforced `MAX_IMPORT_BYTES = 512 * 1024` (512 KB) and `MAX_IMPORT_EVENTS = 500` before reading or parsing imported JSON files.

### 🟢 Passed
- No hardcoded secrets, API keys, passwords, or long literal tokens found in `time-progress-bar.js` or `lib/**/*.js`.
- No `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval()`, `document.write()`, or `new Function()` usage anywhere in plugin source.
- All user-entered strings render via `textContent` (client DOM) or `escapeErrorText()` (server error fallback).
- `sanitizeColor()`, `VALID_BACKDROP_IDS`, `sanitizeUrl()`, and `sanitizeImageUrl()` strictly validate style and URL fields.
- Inline bootstrap JSON in [dashboardTemplate.js](./lib/ui/dashboardTemplate.js#L5-L10) escapes `<`, `>`, and `&` (`\u003c`, `\u003e`, `\u0026`).
- `MAX_IMPORT_BYTES` (512 KB) and `MAX_IMPORT_EVENTS` (500) cap JSON backup imports.
- `npm audit` reported `0` vulnerabilities (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).
- Prettier, ESLint, and `node esbuild.js 12` passed cleanly after all fixes.

---

# Security Audit — time-progress-bar
**Date**: 2026-12-03
**Auditor**: Agent

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 (1 found and resolved) |
| 🟡 Warning | 2 |
| 🟢 Passed | 6 |

## Findings

### 🔴 Critical
- None remaining.
- **Resolved during audit**:
  1. **Unvalidated `evt.color`, `evt.backdrop`, and `bgImageUrl` on JSON import / style interpolation** ([clientScript.js](./lib/ui/clientScript.js), [progressMath.js](./lib/core/progressMath.js)): Added strict `sanitizeColor()` (`^#[0-9a-fA-F]{6}$`), `VALID_BACKDROP_IDS` allow-list enforcement, tighter `sanitizeUrl()` / `sanitizeImageUrl()` disallowing quotes/parentheses/angle-brackets/whitespace in HTTP(S) URLs, and full field normalization on JSON backup import before rendering.

### 🟡 Warning
- **`innerHTML` DOM template rendering** ([clientScript.js](./lib/ui/clientScript.js#L257-L505)): Dynamic HTML blocks (`renderEvents`, `updateCategoryControls`, `buildGridMarkup`, `buildScaleLabels`, `updateViewModeButton`) assign `innerHTML`. All user-controlled text flows through `escapeHtml()`, colors through `sanitizeColor()`, backdrops through `VALID_BACKDROP_IDS`, and URLs through `sanitizeUrl()`; flagged for periodic review.
- **Unbounded JSON backup file size on import** ([clientScript.js](./lib/ui/clientScript.js#L972-L1001)): `#import-file-input` reads and parses selected JSON files without a file size cap (consider adding a client-side size limit if importing large files).

### 🟢 Passed
- No hardcoded secrets, API keys, passwords, or long literal tokens found in `time-progress-bar.js` or `lib/**/*.js`.
- No `eval()`, `document.write()`, `new Function()`, `outerHTML`, or `insertAdjacentHTML` usage anywhere in plugin source.
- Inline bootstrap JSON in [dashboardTemplate.js](./lib/ui/dashboardTemplate.js#L5-L10) escapes `<`, `>`, and `&` as Unicode escapes (`\u003c`, `\u003e`, `\u0026`) to prevent `</script>` breakout.
- All user-entered text (`name`, `category`, `context`, `id`, error messages) is HTML-escaped via `escapeHtml()` / `escapeErrorText()`.
- `npm audit` reported `0` vulnerabilities (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).
- Bundle verification (`node esbuild.js 12`) and ESLint (`eslint anp-12-time-progress-bar/`) passed cleanly after security fixes.
