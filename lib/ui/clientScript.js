/**
 * Builds the client-side controller script for the Time & Goals Tracker embed.
 * Uses pure DOM node construction (zero innerHTML), cached element refs, and
 * O(1) Map lookups in the tick loop for XSS-safe, flicker-free rendering.
 * @returns {string} Self-contained client JavaScript source.
 */
export function buildDashboardScript() {
  return `
(function () {
  const BOOT = window.__TIME_TRACKER_BOOTSTRAP__ || {};
  const THEMES = BOOT.themes || [];
  const CARD_COLORS = BOOT.cardColors || [];
  const VALID_BACKDROP_IDS = new Set((BOOT.backdropPresets || []).map((b) => b.id));
  const THEME_STORAGE_KEY = "anp_time_tracker_theme";
  const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));
  const MAX_IMPORT_BYTES = 512 * 1024;
  const MAX_IMPORT_EVENTS = 500;
  const MAX_GRID_DIVISIONS = 20;
  const DUE_SOON_MS = 24 * 60 * 60 * 1000;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const SVG_SPECS = {
    check: { cls: "icon-svg sm", sw: "2.4", paths: [["polyline", { points: "20 6 9 17 4 12" }]] },
    undo: { cls: "icon-svg sm", sw: "2", paths: [["polyline", { points: "9 14 4 9 9 4" }], ["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }]] },
    pin: { cls: "icon-svg sm", sw: "2", paths: [["path", { d: "M12 17v5" }], ["path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" }]] },
    edit: { cls: "icon-svg sm", sw: "2", paths: [["path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }], ["path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" }]] },
    trash: { cls: "icon-svg sm", sw: "2", paths: [["polyline", { points: "3 6 5 6 21 6" }], ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]] },
    clock: { cls: "icon-svg", style: "width:26px;height:26px", sw: "1.8", paths: [["circle", { cx: "12", cy: "12", r: "10" }], ["polyline", { points: "12 6 12 12 16 14" }]] },
    grid: { cls: "icon-svg sm", sw: "2", paths: [["rect", { x: "3", y: "3", width: "7", height: "7" }], ["rect", { x: "14", y: "3", width: "7", height: "7" }], ["rect", { x: "14", y: "14", width: "7", height: "7" }], ["rect", { x: "3", y: "14", width: "7", height: "7" }]] },
    list: { cls: "icon-svg sm", sw: "2", paths: [["line", { x1: "8", y1: "6", x2: "21", y2: "6" }], ["line", { x1: "8", y1: "12", x2: "21", y2: "12" }], ["line", { x1: "8", y1: "18", x2: "21", y2: "18" }], ["line", { x1: "3", y1: "6", x2: "3.01", y2: "6" }], ["line", { x1: "3", y1: "12", x2: "3.01", y2: "12" }], ["line", { x1: "3", y1: "18", x2: "3.01", y2: "18" }]] }
  };

  let state = BOOT.state || { version: 1, settings: {}, events: [] };
  let activeTab = "active";
  let searchQuery = "";
  let categoryFilter = "all";
  let sortMode = state.settings?.defaultSort || "soonest";
  let tickTimer = null;
  let toastTimer = null;
  let syncTimer = null;
  let searchTimer = null;
  let lastDateKey = "";
  let modalEl = null;
  let lastFocusedEl = null;
  let renderedCardRefs = [];
  let eventMap = new Map();

  const $ = (id) => document.getElementById(id);

  function createEl(tag, props, children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [key, val] of Object.entries(props)) {
        if (val === undefined || val === null || val === false) continue;
        if (key === "className") node.className = val;
        else if (key === "textContent") node.textContent = val;
        else if (key === "style") node.style.cssText = val;
        else node.setAttribute(key, String(val));
      }
    }
    if (Array.isArray(children)) {
      for (const child of children) {
        if (child === null || child === undefined || child === false) continue;
        node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
      }
    }
    return node;
  }

  function createSvgIcon(kind) {
    const spec = SVG_SPECS[kind];
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", spec.cls);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", spec.sw);
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    if (spec.style) svg.setAttribute("style", spec.style);
    for (const [shape, attrs] of spec.paths) {
      const child = document.createElementNS(SVG_NS, shape);
      for (const [k, v] of Object.entries(attrs)) {
        child.setAttribute(k, v);
      }
      svg.appendChild(child);
    }
    return svg;
  }

  function rebuildEventMap() {
    eventMap = new Map((state.events || []).map((evt) => [evt.id, evt]));
  }

  function sanitizeUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (/^https?:\\/\\/[^\\s"'()<>\\\\]+$/i.test(trimmed)) return trimmed;
    if (/^data:image\\/(png|jpe?g|gif|webp|svg\\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return trimmed;
    return "";
  }

  function sanitizeColor(color) {
    if (typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color.trim())) {
      return color.trim();
    }
    return CARD_COLORS[0]?.value || "#38bdf8";
  }

  function genId(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toLocalInput(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      "T" + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function parseDateTimeMs(value, endOfDayIfDateOnly) {
    if (typeof value !== "string" || !value.trim()) return null;
    const t = value.trim();
    const validDate = (y, m, d) => {
      const probe = new Date(y, m - 1, d);
      return probe.getFullYear() === y && probe.getMonth() === m - 1 && probe.getDate() === d;
    };
    const dOnly = t.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
    if (dOnly) {
      const y = Number(dOnly[1]), m = Number(dOnly[2]), d = Number(dOnly[3]);
      if (!validDate(y, m, d)) return null;
      const dt = endOfDayIfDateOnly
        ? new Date(y, m - 1, d, 23, 59, 59, 999)
        : new Date(y, m - 1, d, 0, 0, 0, 0);
      return Number.isNaN(dt.getTime()) ? null : dt.getTime();
    }
    const dtMatch = t.match(/^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})(?::(\\d{2}))?$/);
    if (dtMatch) {
      const y = Number(dtMatch[1]), m = Number(dtMatch[2]), d = Number(dtMatch[3]);
      if (!validDate(y, m, d)) return null;
      if (Number(dtMatch[4]) > 23 || Number(dtMatch[5]) > 59 || Number(dtMatch[6] || 0) > 59) return null;
      const dt = new Date(y, m - 1, d, Number(dtMatch[4]), Number(dtMatch[5]), Number(dtMatch[6] || 0), 0);
      return Number.isNaN(dt.getTime()) ? null : dt.getTime();
    }
    if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d{1,3})?)?(?:Z|[+-]\\d{2}:\\d{2})$/i.test(t)) return null;
    if (Number(t.slice(11, 13)) > 23 || Number(t.slice(14, 16)) > 59) return null;
    const parsed = new Date(t);
    return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
  }

  function coerceBoolean(value, fallback) {
    if (typeof value === "boolean") return value;
    if (value === "true") return true;
    if (value === "false") return false;
    return fallback;
  }

  function normalizeTime(value, fallback) {
    return typeof value === "string" && /^([01]\\d|2[0-3]):([0-5]\\d)$/.test(value.trim())
      ? value.trim()
      : fallback;
  }

  function clampInteger(value, allowed, fallback) {
    const n = Number(value);
    return allowed.includes(n) ? n : fallback;
  }

  function sanitizeSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    return {
      dayStart: normalizeTime(src.dayStart, state.settings.dayStart),
      dayEnd: normalizeTime(src.dayEnd, state.settings.dayEnd),
      dayLabel: typeof src.dayLabel === "string" && src.dayLabel.trim()
        ? src.dayLabel.trim().slice(0, 80)
        : state.settings.dayLabel,
      showTodayBar: coerceBoolean(src.showTodayBar, state.settings.showTodayBar),
      theme: VALID_THEME_IDS.has(src.theme) ? src.theme : state.settings.theme,
      animationsEnabled: coerceBoolean(src.animationsEnabled, state.settings.animationsEnabled),
      gridDivisions: clampInteger(src.gridDivisions, [0, 2, 4, 5, 10], state.settings.gridDivisions),
      precisionDecimals: clampInteger(src.precisionDecimals, [0, 1, 2], state.settings.precisionDecimals),
      tickIntervalMs: clampInteger(src.tickIntervalMs, [1000, 5000, 60000], state.settings.tickIntervalMs),
      autoMoveCompleted: coerceBoolean(src.autoMoveCompleted, state.settings.autoMoveCompleted),
      showSeconds: coerceBoolean(src.showSeconds, state.settings.showSeconds),
      dashboardBgUrl: sanitizeUrl(src.dashboardBgUrl || ""),
      defaultSort: ["soonest", "progressDesc", "progressAsc", "name", "newest"].includes(src.defaultSort)
        ? src.defaultSort
        : state.settings.defaultSort,
      viewMode: src.viewMode === "compact" ? "compact" : "grid"
    };
  }

  function sanitizeImportedEvent(item) {
    if (!item || typeof item !== "object") return null;
    const endMs = parseDateTimeMs(item.endDate, true);
    if (endMs === null) return null;
    const startMs = parseDateTimeMs(item.startDate, false);
    if (startMs !== null && endMs <= startMs) return null;
    const isCompleted = coerceBoolean(item.completed, false);
    const validTs = (v) => typeof v === "string" && v.trim() && parseDateTimeMs(v, false) !== null;
    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : genId("evt"),
      name: typeof item.name === "string" && item.name.trim() ? item.name.trim().slice(0, 120) : "Untitled Event",
      startDate: startMs !== null ? item.startDate.trim() : toLocalInput(new Date()),
      endDate: item.endDate.trim(),
      context: typeof item.context === "string" ? item.context.slice(0, 2000) : "",
      category: typeof item.category === "string" ? item.category.trim().slice(0, 40) : "",
      color: sanitizeColor(item.color),
      backdrop: VALID_BACKDROP_IDS.has(item.backdrop) ? item.backdrop : "none",
      bgImageUrl: sanitizeUrl(item.bgImageUrl),
      completed: isCompleted,
      pinned: coerceBoolean(item.pinned, false),
      createdAt: validTs(item.createdAt) ? item.createdAt.trim() : new Date().toISOString(),
      completedAt: isCompleted
        ? (validTs(item.completedAt) ? item.completedAt.trim() : new Date().toISOString())
        : null,
      lastCompletedAt: !isCompleted && validTs(item.lastCompletedAt) ? item.lastCompletedAt.trim() : null
    };
  }

  function getCompletionMs(evt) {
    if (!evt || typeof evt !== "object") return null;
    return parseDateTimeMs(evt.completed ? evt.completedAt : evt.lastCompletedAt, false);
  }

  function formatDisplayDate(ms) {
    try {
      return new Date(ms).toLocaleString(undefined, {
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
    } catch (err) {
      console.warn("[TimeTracker] Date formatting fallback:", err);
      return "";
    }
  }

  function formatParts(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    return {
      days: Math.floor(sec / 86400),
      hours: Math.floor((sec % 86400) / 3600),
      minutes: Math.floor((sec % 3600) / 60),
      seconds: sec % 60
    };
  }

  function formatDurationLabel(ms) {
    const p = formatParts(ms);
    if (p.days > 0) return p.days + "d " + pad2(p.hours) + "h " + pad2(p.minutes) + "m";
    return pad2(p.hours) + "h " + pad2(p.minutes) + "m " + pad2(p.seconds) + "s";
  }

  function resolveWindowBounds(now, dayStart, dayEnd) {
    const [sh, sm] = normalizeTime(dayStart, "00:00").split(":").map(Number);
    const [eh, em] = normalizeTime(dayEnd, "23:59").split(":").map(Number);
    const nowMs = now.getTime();
    const DAY_MS = 86400000;

    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), sh, sm, 0, 0);
    let endToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), eh, em, 59, 999);
    if (eh * 60 + em <= sh * 60 + sm) {
      endToday = new Date(endToday.getTime() + DAY_MS);
    }

    const tonight = { startMs: startToday.getTime(), endMs: endToday.getTime() };
    const lastNight = { startMs: startToday.getTime() - DAY_MS, endMs: endToday.getTime() - DAY_MS };

    if (nowMs >= tonight.startMs && nowMs < tonight.endMs) return tonight;
    if (nowMs >= lastNight.startMs && nowMs < lastNight.endMs) return lastNight;
    return tonight;
  }

  function computeWindow(now, dayStart, dayEnd) {
    const bounds = resolveWindowBounds(now, dayStart, dayEnd);
    const total = Math.max(1, bounds.endMs - bounds.startMs);
    const nowMs = now.getTime();
    let status = "active";
    let targetMs = bounds.endMs - nowMs;
    if (nowMs < bounds.startMs) {
      status = "upcoming";
      targetMs = bounds.startMs - nowMs;
    } else if (nowMs >= bounds.endMs) {
      status = "ended";
      targetMs = 0;
    }
    const pct = Math.max(0, Math.min(100, ((nowMs - bounds.startMs) / total) * 100));
    return { status, pct, targetMs, parts: formatParts(targetMs) };
  }

  function computeEvent(evt, nowMs) {
    const startMs = parseDateTimeMs(evt.startDate, false) ?? nowMs;
    const endMs = parseDateTimeMs(evt.endDate, true) ?? nowMs;
    const totalMs = Math.max(1, endMs - startMs);
    let status = "active";
    let pct = 0;
    let deltaMs = 0;
    if (evt.completed) {
      status = "completed";
      pct = 100;
      deltaMs = 0;
    } else if (nowMs < startMs) {
      status = "upcoming";
      pct = 0;
      deltaMs = startMs - nowMs;
    } else if (nowMs >= endMs) {
      status = "overdue";
      pct = 100;
      deltaMs = nowMs - endMs;
    } else {
      status = "active";
      pct = Math.max(0, Math.min(100, ((nowMs - startMs) / totalMs) * 100));
      deltaMs = endMs - nowMs;
    }
    const completedMs = getCompletionMs(evt);
    const completionDeltaMs = completedMs !== null ? completedMs - endMs : null;
    return {
      status,
      pct,
      startMs,
      endMs,
      totalMs,
      deltaMs,
      parts: formatParts(deltaMs),
      dueSoon: status === "active" && deltaMs <= DUE_SOON_MS,
      completedMs,
      completionDeltaMs,
      finishedEarly: completionDeltaMs === null ? null : completionDeltaMs <= 0
    };
  }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function persistState(immediate) {
    rebuildEventMap();
    try {
      if (state.settings?.theme) {
        localStorage.setItem(THEME_STORAGE_KEY, state.settings.theme);
      }
    } catch (err) {
      console.warn("[TimeTracker] Could not cache theme in localStorage:", err);
    }

    const send = () => {
      if (typeof window.callAmplenotePlugin !== "function") return;
      window.callAmplenotePlugin("saveState", state)
        .then((res) => {
          if (res && res.ok === false) {
            throw new Error(res.error || "Host rejected saveState");
          }
        })
        .catch((err) => {
          console.warn("[TimeTracker] Host saveState failed:", err);
          showToast("Warning: could not sync changes to Amplenote settings");
        });
    };

    clearTimeout(syncTimer);
    if (immediate) {
      send();
    } else {
      syncTimer = setTimeout(send, 350);
    }
  }

  function refreshFromHost() {
    if (typeof window.callAmplenotePlugin !== "function" || syncTimer) return;
    window.callAmplenotePlugin("loadState").then((res) => {
      if (!res || res.ok === false || !res.state || !Array.isArray(res.state.events)) return;
      const incoming = JSON.stringify(res.state);
      if (incoming === JSON.stringify(state)) return;
      state = res.state;
      applyTheme(state.settings?.theme || "midnight", false);
      applyVisualSettings();
      updateCategoryControls();
      renderEvents();
      startTickLoop();
    }).catch((err) => {
      console.warn("[TimeTracker] Host loadState failed:", err);
    });
  }

  function createGridTickNodes(divisions) {
    const n = Math.min(MAX_GRID_DIVISIONS, Math.max(0, Number(divisions) || 0));
    const nodes = [];
    if (n <= 1) return nodes;
    for (let i = 1; i < n; i++) {
      const left = ((i / n) * 100).toFixed(4);
      nodes.push(createEl("span", { className: "grid-tick", style: "left:" + left + "%" }));
    }
    return nodes;
  }

  function createScaleLabelNodes(divisions) {
    const n = Math.min(MAX_GRID_DIVISIONS, Math.max(0, Number(divisions) || 0));
    const nodes = [];
    if (n <= 1) return nodes;
    for (let i = 0; i <= n; i++) {
      nodes.push(createEl("span", { textContent: Math.round((i / n) * 100) + "%" }));
    }
    return nodes;
  }

  function applyTheme(themeId, shouldPersist) {
    const matched = THEMES.find((t) => t.id === themeId) || THEMES[0];
    if (!matched) return;
    state.settings.theme = matched.id;
    document.documentElement.setAttribute("data-theme", matched.id);
    const nameEl = $("theme-name");
    if (nameEl) nameEl.textContent = matched.name;
    if (shouldPersist) persistState(false);
  }

  function cycleTheme() {
    const idx = THEMES.findIndex((t) => t.id === state.settings.theme);
    const next = THEMES[(idx + 1) % THEMES.length] || THEMES[0];
    applyTheme(next.id, true);
    showToast("Theme: " + next.name);
  }

  function updateViewModeButton() {
    const btn = $("btn-view-mode");
    if (!btn) return;
    const isCompact = state.settings.viewMode === "compact";
    btn.replaceChildren(createSvgIcon(isCompact ? "grid" : "list"));
    btn.title = isCompact ? "Switch to Grid cards" : "Switch to Compact list";
  }

  function applyVisualSettings() {
    const s = state.settings;
    document.documentElement.setAttribute("data-animations", s.animationsEnabled === false ? "off" : "on");

    const bgLayer = $("custom-bg-layer");
    const bgUrl = sanitizeUrl(s.dashboardBgUrl);
    if (bgLayer && bgUrl) {
      bgLayer.style.backgroundImage = 'url("' + bgUrl + '")';
      document.body.classList.add("has-custom-bg");
    } else {
      if (bgLayer) bgLayer.style.backgroundImage = "";
      document.body.classList.remove("has-custom-bg");
    }

    const todaySection = $("today-section");
    if (todaySection) todaySection.style.display = s.showTodayBar === false ? "none" : "flex";

    const barLabel = $("today-bar-label");
    if (barLabel) barLabel.textContent = s.dayLabel || "Today's Time Window";

    const rangeLabel = $("window-range-label");
    if (rangeLabel) rangeLabel.textContent = (s.dayStart || "00:00") + " → " + (s.dayEnd || "23:59");

    const gridEl = $("today-grid");
    const scaleEl = $("today-scale-labels");
    if (gridEl) gridEl.replaceChildren(...createGridTickNodes(s.gridDivisions));
    if (scaleEl) scaleEl.replaceChildren(...createScaleLabelNodes(s.gridDivisions));
    updateViewModeButton();
  }

  function updateCategoryControls() {
    const categories = Array.from(
      new Set((state.events || []).map((e) => (e.category || "").trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const filterSel = $("category-filter");
    if (filterSel) {
      const prev = categoryFilter;
      const optionNodes = [
        createEl("option", { value: "all", textContent: "All Categories" }),
        ...categories.map((c) => createEl("option", { value: c, textContent: c }))
      ];
      filterSel.replaceChildren(...optionNodes);
      categoryFilter = categories.includes(prev) ? prev : "all";
      filterSel.value = categoryFilter;
      filterSel.style.display = categories.length > 0 ? "" : "none";
    }

    const chipsEl = $("category-suggestions");
    if (chipsEl) {
      const defaults = ["Work", "Personal", "Health", "Study", "Project"];
      const all = Array.from(new Set([...categories, ...defaults])).slice(0, 8);
      chipsEl.replaceChildren(
        ...all.map((c) => createEl("button", { type: "button", className: "chip-btn", "data-cat": c, textContent: c }))
      );
    }
  }

  function getStatusMeta(status) {
    switch (status) {
      case "upcoming": return { label: "Upcoming", dotCls: "dot-upcoming" };
      case "overdue": return { label: "Overdue", dotCls: "dot-overdue" };
      case "completed": return { label: "Done", dotCls: "dot-completed" };
      default: return { label: "In Progress", dotCls: "dot-active" };
    }
  }

  function isOverdueEvent(evt, nowMs) {
    if (!evt || evt.completed) return false;
    const endMs = parseDateTimeMs(evt.endDate, true);
    return endMs !== null && nowMs >= endMs;
  }

  function getFilteredAndSortedEvents(nowMs) {
    const q = searchQuery.trim().toLowerCase();
    const list = (state.events || []).filter((evt) => {
      if (activeTab === "active" && evt.completed) return false;
      if (activeTab === "overdue" && !isOverdueEvent(evt, nowMs)) return false;
      if (activeTab === "completed" && !evt.completed) return false;
      if (categoryFilter !== "all" && (evt.category || "").trim() !== categoryFilter) return false;
      if (!q) return true;
      const hay = ((evt.name || "") + " " + (evt.context || "") + " " + (evt.category || "")).toLowerCase();
      return hay.includes(q);
    });

    const enriched = list.map((evt) => ({ evt, metrics: computeEvent(evt, nowMs) }));
    enriched.sort((a, b) => {
      if (a.evt.pinned !== b.evt.pinned) return a.evt.pinned ? -1 : 1;
      switch (sortMode) {
        case "progressDesc": return b.metrics.pct - a.metrics.pct;
        case "progressAsc": return a.metrics.pct - b.metrics.pct;
        case "name": return (a.evt.name || "").localeCompare(b.evt.name || "");
        case "newest": return (b.evt.createdAt || "").localeCompare(a.evt.createdAt || "");
        case "soonest":
        default:
          return a.metrics.endMs - b.metrics.endMs;
      }
    });

    return enriched;
  }

  function getTimingHint(metrics) {
    if (metrics.status === "completed") return "Completed";
    if (metrics.status === "upcoming") return "Starts in " + formatDurationLabel(metrics.deltaMs);
    if (metrics.status === "overdue") return "Ended " + formatDurationLabel(metrics.deltaMs) + " ago";
    return formatDurationLabel(metrics.deltaMs) + " left";
  }

  function createEmptyStateNode(hasAny) {
    const emptyTexts = {
      overdue: {
        title: "Nothing overdue — nice!",
        body: "No unfinished events have passed their due date."
      },
      completed: {
        title: "No completed events yet",
        body: "Mark an event Done and its full date record will appear here."
      }
    };
    const tabEmpty = emptyTexts[activeTab];
    return createEl("div", { className: "empty-state" }, [
      createEl("div", { className: "empty-icon" }, [createSvgIcon("clock")]),
      createEl("h3", { textContent: tabEmpty ? tabEmpty.title : hasAny ? "No matching events" : "No tracked events yet" }),
      createEl("p", {
        textContent: tabEmpty
          ? tabEmpty.body
          : hasAny
            ? "Clear your search or switch between Active and Done."
            : "Add a custom event with a due date and context, or load dynamic presets."
      }),
      createEl("div", { className: "empty-actions" }, [
        activeTab !== "completed"
          ? createEl("button", { type: "button", className: "btn btn-primary", "data-empty-action": "add", textContent: "+ Add Event" })
          : null,
        !hasAny
          ? createEl("button", { type: "button", className: "btn", "data-empty-action": "presets", textContent: "Load Presets" })
          : null
      ])
    ]);
  }

  function createCardNode(evt, metrics, opts) {
    const statusMeta = getStatusMeta(metrics.status);
    const pctText = metrics.pct.toFixed(opts.decimals) + "%";
    const safeColor = sanitizeColor(evt.color);
    const safeBackdrop = VALID_BACKDROP_IDS.has(evt.backdrop) ? evt.backdrop : "none";
    const backdropCls = safeBackdrop !== "none" ? "backdrop-" + safeBackdrop : "";
    const bgUrl = sanitizeUrl(evt.bgImageUrl);

    const bgLayer = createEl("div", { className: ("card-bg-layer " + backdropCls).trim() }, [
      bgUrl ? createEl("div", { className: "card-bg-image", style: "background-image:url('" + bgUrl + "')" }) : null,
      bgUrl ? createEl("div", { className: "card-bg-scrim" }) : null
    ]);

    const dotEl = createEl("span", { className: "status-dot " + statusMeta.dotCls, title: statusMeta.label });
    const statusEl = createEl("span", { textContent: statusMeta.label });
    const createdMs = parseDateTimeMs(evt.createdAt, false);
    const completionLabel =
      metrics.completedMs === null
        ? null
        : evt.completed
          ? "Done: " + formatDisplayDate(metrics.completedMs)
          : "Last done: " + formatDisplayDate(metrics.completedMs);
    const timingLabel =
      metrics.completionDeltaMs === null
        ? metrics.status === "overdue"
          ? "Overdue by: " + formatDurationLabel(metrics.deltaMs)
          : null
        : metrics.completionDeltaMs <= 0
          ? "Finished " + formatDurationLabel(Math.abs(metrics.completionDeltaMs)) + " before due"
          : "Finished " + formatDurationLabel(metrics.completionDeltaMs) + " after due";
    const infoDateRows = [
      createEl("span", { className: "info-date-row", textContent: "Start: " + formatDisplayDate(metrics.startMs) }),
      createEl("span", { className: "info-date-row", textContent: "Due: " + formatDisplayDate(metrics.endMs) }),
      createEl("span", { className: "info-date-row", textContent: "Span: " + formatDurationLabel(metrics.totalMs) })
    ];
    if (createdMs !== null) {
      infoDateRows.push(createEl("span", { className: "info-date-row", textContent: "Created: " + formatDisplayDate(createdMs) }));
    }
    if (completionLabel) {
      infoDateRows.push(createEl("span", { className: "info-date-row info-completed-row", textContent: completionLabel }));
    }
    if (timingLabel) {
      infoDateRows.push(
        createEl("span", {
          className: metrics.completionDeltaMs !== null && metrics.completionDeltaMs > 0 ? "info-date-row info-late-row" : "info-date-row",
          textContent: timingLabel
        })
      );
    }
    const contextText = evt.context || "No context added yet. Click Edit to add notes, links, or milestones.";

    const infoWrap = createEl("div", { className: "info-popover-wrap" }, [
      createEl("button", {
        type: "button",
        className: "info-btn",
        "data-action": "toggle-info",
        "aria-label": "Show event details",
        "aria-expanded": "false",
        title: "Hover or tap for details",
        textContent: "i"
      }),
      createEl("div", { className: "info-popover", role: "tooltip" }, [
        createEl("div", { className: "info-popover-title", textContent: "Event Details" }),
        createEl("div", { className: "info-popover-context", textContent: contextText }),
        createEl("div", { className: "info-popover-dates" }, infoDateRows)
      ])
    ]);

    const dEl = createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.days) });
    const hEl = createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.hours) });
    const mEl = createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.minutes) });
    const sEl = opts.showSeconds ? createEl("span", { className: "cd-num", textContent: pad2(metrics.parts.seconds) }) : null;

    const countdownTiles = createEl("div", { className: "countdown-tiles" + (opts.showSeconds ? "" : " no-seconds") }, [
      createEl("div", { className: "cd-tile" }, [dEl, createEl("span", { className: "cd-unit", textContent: "Days" })]),
      createEl("div", { className: "cd-tile" }, [hEl, createEl("span", { className: "cd-unit", textContent: "Hrs" })]),
      createEl("div", { className: "cd-tile" }, [mEl, createEl("span", { className: "cd-unit", textContent: "Min" })]),
      sEl ? createEl("div", { className: "cd-tile" }, [sEl, createEl("span", { className: "cd-unit", textContent: "Sec" })]) : null
    ]);

    const fillEl = createEl("div", {
      className: "progress-fill",
      style: "width:" + metrics.pct.toFixed(4) + "%;--bar-color:" + safeColor
    });
    const progressTrack = createEl("div", { className: "progress-track slim" }, [
      fillEl,
      createEl("div", { className: "progress-grid" }, createGridTickNodes(opts.gridDivisions))
    ]);

    const hintEl = createEl("span", { textContent: getTimingHint(metrics) });
    const pctEl = createEl("span", { className: "progress-pct-text", textContent: pctText });

    const isOverdue = metrics.status === "overdue";
    const primaryActionBtn = evt.completed
      ? createEl("button", { type: "button", className: "btn btn-sm", "data-action": "reopen" }, [createSvgIcon("undo"), " Reopen"])
      : createEl(
          "button",
          {
            type: "button",
            className: "btn btn-sm" + (isOverdue ? " btn-danger" : ""),
            "data-action": "complete",
            title: isOverdue ? "Mark overdue event as done" : "Mark as done"
          },
          [createSvgIcon("check"), isOverdue ? " Mark Done" : " Done"]
        );
    const cardCls =
      "event-card" +
      (evt.pinned ? " is-pinned" : "") +
      (evt.completed ? " is-completed" : "") +
      (isOverdue ? " is-overdue" : "") +
      (metrics.dueSoon ? " is-due-soon" : "");

    const card = createEl(
      "article",
      {
        className: cardCls,
        "data-event-id": evt.id,
        "data-status": metrics.status,
        style: "--card-accent:" + (isOverdue ? "var(--danger)" : safeColor)
      },
      [
        bgLayer,
        createEl("div", { className: "card-content" }, [
          createEl("div", { className: "card-header" }, [
            createEl("div", { className: "card-title-block" }, [
              createEl("div", { className: "card-name-row" }, [
                dotEl,
                createEl("h3", { className: "card-name", textContent: evt.name }),
                evt.category ? createEl("span", { className: "badge", textContent: evt.category }) : null,
                evt.pinned ? createEl("span", { className: "badge", textContent: "Pinned" }) : null,
                isOverdue ? createEl("span", { className: "badge badge-overdue", textContent: "Overdue" }) : null,
                metrics.dueSoon ? createEl("span", { className: "badge badge-due-soon", textContent: "Due soon" }) : null
              ]),
              createEl("div", { className: "card-sub-meta" }, evt.completed
                ? [
                    statusEl,
                    createEl("span", { textContent: " · Done " + formatDisplayDate(metrics.completedMs) + " · Due was " + formatDisplayDate(metrics.endMs) })
                  ]
                : [
                    statusEl,
                    " · ",
                    createEl("span", { textContent: "Due " + formatDisplayDate(metrics.endMs) })
                  ])
            ]),
            infoWrap
          ]),
          countdownTiles,
          progressTrack,
          createEl("div", { className: "progress-meta-row" }, [hintEl, pctEl]),
          createEl("div", { className: "card-actions" }, [
            createEl("div", { className: "card-actions-left" }, [
              primaryActionBtn,
              createEl(
                "button",
                {
                  type: "button",
                  className: "btn btn-sm btn-ghost" + (evt.pinned ? " is-active" : ""),
                  "data-action": "pin",
                  "aria-label": evt.pinned ? "Unpin event" : "Pin event",
                  "aria-pressed": evt.pinned ? "true" : "false",
                  title: evt.pinned ? "Unpin" : "Pin to top"
                },
                [createSvgIcon("pin")]
              )
            ]),
            createEl("div", { className: "card-actions-right" }, [
              createEl("button", { type: "button", className: "btn btn-sm btn-ghost", "data-action": "edit", "aria-label": "Edit event" }, [
                createSvgIcon("edit"),
                " Edit"
              ]),
              createEl("button", { type: "button", className: "btn btn-sm btn-ghost btn-danger", "data-action": "delete", "aria-label": "Delete event" }, [
                createSvgIcon("trash")
              ])
            ])
          ])
        ])
      ]
    );

    return {
      card,
      ref: { id: evt.id, cardEl: card, lastStatus: metrics.status, fillEl, pctEl, statusEl, dotEl, hintEl, dEl, hEl, mEl, sEl }
    };
  }

  function getEventGroup(metrics) {
    if (metrics.status === "completed") return "completed";
    if (metrics.status === "overdue") return "overdue";
    return "active";
  }

  function createSectionHeaderNode(groupKey, count) {
    const meta = {
      overdue: { cls: "is-overdue", title: "Overdue", sub: "Past due date — not marked Done yet" },
      active: { cls: "is-active", title: "In Progress & Upcoming", sub: "Still within their start → due window" },
      completed: { cls: "is-completed", title: "Done", sub: "Completed — full date record kept on each card" }
    }[groupKey] || { cls: "", title: groupKey, sub: "" };
    return createEl("div", { className: "events-section-header " + meta.cls, role: "heading", "aria-level": "2" }, [
      createEl("span", { className: "events-section-title", textContent: meta.title }),
      createEl("span", { className: "events-section-count", textContent: String(count) }),
      meta.sub ? createEl("span", { className: "events-section-sub", textContent: meta.sub }) : null
    ]);
  }

  function updateOverdueAlert(overdueCount) {
    const alertEl = $("overdue-alert-pill");
    if (!alertEl) return;
    alertEl.style.display = overdueCount > 0 ? "inline-flex" : "none";
    alertEl.textContent = overdueCount + " overdue";
    const tabBtn = document.querySelector('[data-tab="overdue"]');
    if (tabBtn) tabBtn.classList.toggle("has-overdue", overdueCount > 0);
  }

  function renderEvents() {
    rebuildEventMap();
    const nowMs = Date.now();
    const events = state.events || [];
    let activeCount = 0;
    let overdueCount = 0;
    let completedCount = 0;
    for (const e of events) {
      if (e.completed) completedCount++;
      else if (isOverdueEvent(e, nowMs)) overdueCount++;
      else activeCount++;
    }

    if ($("tab-count-active")) $("tab-count-active").textContent = String(activeCount);
    if ($("tab-count-overdue")) $("tab-count-overdue").textContent = String(overdueCount);
    if ($("tab-count-completed")) $("tab-count-completed").textContent = String(completedCount);
    if ($("tab-count-all")) $("tab-count-all").textContent = String(events.length);
    updateOverdueAlert(overdueCount);

    const clearBtn = $("btn-clear-completed");
    if (clearBtn) {
      clearBtn.style.display = activeTab === "completed" && completedCount > 0 ? "inline-flex" : "none";
    }

    const container = $("events-container");
    if (!container) return;

    const items = getFilteredAndSortedEvents(nowMs);
    if (items.length === 0) {
      renderedCardRefs = [];
      container.replaceChildren(createEmptyStateNode(events.length > 0));
      updateTick(nowMs);
      return;
    }

    const opts = {
      decimals: Math.max(0, Math.min(2, Number(state.settings.precisionDecimals) || 0)),
      gridDivisions: state.settings.gridDivisions,
      showSeconds: state.settings.showSeconds !== false
    };
    const isCompact = state.settings.viewMode === "compact";
    const groups = new Map();
    for (const item of items) {
      const key = getEventGroup(item.metrics);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    const groupOrder = activeTab === "all" ? ["overdue", "active", "completed"] : [...groups.keys()];
    const nextRefs = [];
    const sectionNodes = [];

    const visibleGroupCount = groupOrder.filter((k) => (groups.get(k) || []).length > 0).length;
    for (const groupKey of groupOrder) {
      const groupItems = groups.get(groupKey);
      if (!groupItems || groupItems.length === 0) continue;
      if (visibleGroupCount > 1) {
        sectionNodes.push(createSectionHeaderNode(groupKey, groupItems.length));
      }
      const gridNode = createEl("div", { className: "events-grid" + (isCompact ? " compact-mode" : "") });
      for (const { evt, metrics } of groupItems) {
        const { card, ref } = createCardNode(evt, metrics, opts);
        gridNode.appendChild(card);
        nextRefs.push(ref);
      }
      sectionNodes.push(gridNode);
    }

    renderedCardRefs = nextRefs;
    container.replaceChildren(...sectionNodes);
    updateTick(nowMs);
  }

  function updateTick(explicitNowMs) {
    const now = explicitNowMs ? new Date(explicitNowMs) : new Date();
    const nowMs = now.getTime();
    const s = state.settings;
    const decimals = Math.max(0, Math.min(2, Number(s.precisionDecimals) || 0));

    const clockEl = $("live-clock");
    if (clockEl) clockEl.textContent = pad2(now.getHours()) + ":" + pad2(now.getMinutes()) + ":" + pad2(now.getSeconds());

    const dateKey = now.getFullYear() + "-" + now.getMonth() + "-" + now.getDate();
    if (dateKey !== lastDateKey) {
      lastDateKey = dateKey;
      const dateEl = $("today-date-label");
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString(undefined, {
          weekday: "short", month: "short", day: "numeric"
        });
      }
    }

    const win = computeWindow(now, s.dayStart, s.dayEnd);
    const pctText = win.pct.toFixed(decimals) + "%";
    const todayFill = $("today-fill");
    const todayPct = $("today-pct");
    const todayStatus = $("today-status-text");
    if (todayFill) todayFill.style.width = win.pct.toFixed(4) + "%";
    if (todayPct) todayPct.textContent = pctText;
    if (todayStatus) {
      if (win.status === "upcoming") {
        todayStatus.textContent = "Starts in " + formatDurationLabel(win.targetMs);
      } else if (win.status === "ended") {
        todayStatus.textContent = "Complete";
      } else {
        todayStatus.textContent = formatDurationLabel(win.targetMs) + " left";
      }
    }

    let autoMoved = false;
    if (s.autoMoveCompleted) {
      for (const evt of state.events || []) {
        if (!evt.completed) {
          const endMs = parseDateTimeMs(evt.endDate, true);
          if (endMs !== null && nowMs >= endMs) {
            evt.completed = true;
            evt.completedAt = new Date(nowMs).toISOString();
            autoMoved = true;
          }
        }
      }
    }

    if (autoMoved) {
      persistState(true);
      renderEvents();
      return;
    }

    let becameOverdue = false;
    for (const ref of renderedCardRefs) {
      const evt = eventMap.get(ref.id);
      if (!evt) continue;
      const m = computeEvent(evt, nowMs);
      if (ref.lastStatus && ref.lastStatus !== m.status && (ref.lastStatus === "overdue" || m.status === "overdue")) {
        becameOverdue = true;
      }
      ref.lastStatus = m.status;
      const statusMeta = getStatusMeta(m.status);
      const cardPct = m.pct.toFixed(decimals) + "%";

      if (ref.fillEl) ref.fillEl.style.width = m.pct.toFixed(4) + "%";
      if (ref.pctEl) ref.pctEl.textContent = cardPct;
      if (ref.statusEl) ref.statusEl.textContent = statusMeta.label;
      if (ref.dotEl) ref.dotEl.className = "status-dot " + statusMeta.dotCls;
      if (ref.hintEl) ref.hintEl.textContent = getTimingHint(m);
      if (ref.dEl) ref.dEl.textContent = pad2(m.parts.days);
      if (ref.hEl) ref.hEl.textContent = pad2(m.parts.hours);
      if (ref.mEl) ref.mEl.textContent = pad2(m.parts.minutes);
      if (ref.sEl) ref.sEl.textContent = pad2(m.parts.seconds);
      if (ref.cardEl) {
        ref.cardEl.classList.toggle("is-overdue", m.status === "overdue");
        ref.cardEl.classList.toggle("is-due-soon", m.dueSoon);
        ref.cardEl.setAttribute("data-status", m.status);
      }
    }

    if (becameOverdue) {
      const wasPinned = document.querySelector(".info-popover-wrap.pinned");
      renderEvents();
      if (wasPinned) showToast("An event just became overdue");
    }
  }

  function startTickLoop() {
    clearInterval(tickTimer);
    const interval = Number(state.settings?.tickIntervalMs) || 1000;
    updateTick();
    tickTimer = setInterval(() => updateTick(), interval);
  }

  function setActiveColorSwatch(color) {
    document.querySelectorAll("#color-swatches .swatch-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-color")?.toLowerCase() === String(color).toLowerCase());
    });
    const customInput = $("evt-color-custom");
    if (customInput && /^#[0-9a-fA-F]{6}$/.test(color || "")) {
      customInput.value = color;
    }
  }

  function updateBackdropPreview() {
    const preview = $("evt-backdrop-preview");
    if (!preview) return;
    const preset = $("evt-backdrop")?.value || "none";
    const bgUrl = sanitizeUrl($("evt-bg-url")?.value || "");
    preview.className = "backdrop-preview" + (preset !== "none" ? " backdrop-" + preset : "");
    preview.style.backgroundImage = bgUrl ? 'url("' + bgUrl + '")' : "";
  }

  function openModal(modalId, focusId) {
    const modal = $(modalId);
    if (!modal) return;
    if (!modalEl || !modalEl.contains(document.activeElement)) {
      lastFocusedEl = document.activeElement;
    }
    modalEl = modal;
    modal.classList.add("open");
    const target = focusId ? $(focusId) : modal.querySelector("input, textarea, select, button");
    if (target) target.focus();
  }

  function closeModal(modalId) {
    const modal = $(modalId);
    if (modal) modal.classList.remove("open");
    if (modalEl === modal) modalEl = null;
    if (lastFocusedEl && lastFocusedEl.isConnected) {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  function openEventModal(evt) {
    const isEdit = Boolean(evt);
    $("event-modal-title").textContent = isEdit ? "Edit Event" : "Add Tracked Event";
    $("evt-id").value = isEdit ? evt.id : "";
    $("evt-name").value = isEdit ? evt.name : "";

    const now = new Date();
    const defaultStart = toLocalInput(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0));
    const defaultEnd = toLocalInput(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 23, 59));
    $("evt-start").value = isEdit ? (evt.startDate.length === 10 ? evt.startDate + "T00:00" : evt.startDate.slice(0, 16)) : defaultStart;
    $("evt-end").value = isEdit ? (evt.endDate.length === 10 ? evt.endDate + "T23:59" : evt.endDate.slice(0, 16)) : defaultEnd;
    $("evt-context").value = isEdit ? (evt.context || "") : "";
    $("evt-category").value = isEdit ? (evt.category || "") : "";
    $("evt-backdrop").value = isEdit ? (evt.backdrop || "none") : "none";
    $("evt-bg-url").value = isEdit ? (evt.bgImageUrl || "") : "";
    $("evt-pinned").checked = isEdit ? Boolean(evt.pinned) : false;

    const chosenColor = isEdit ? (evt.color || CARD_COLORS[0].value) : CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)].value;
    setActiveColorSwatch(chosenColor);
    updateBackdropPreview();

    openModal("event-modal", "evt-name");
  }

  function closeEventModal() {
    closeModal("event-modal");
  }

  function openSettingsModal() {
    const s = state.settings;
    $("set-day-label").value = s.dayLabel || "Today's Time Window";
    $("set-day-start").value = s.dayStart || "00:00";
    $("set-day-end").value = s.dayEnd || "23:59";
    $("set-theme").value = s.theme || "midnight";
    $("set-grid-div").value = String(s.gridDivisions ?? 4);
    $("set-precision").value = String(s.precisionDecimals ?? 2);
    $("set-tick").value = String(s.tickIntervalMs ?? 1000);
    $("set-bg-url").value = s.dashboardBgUrl || "";
    $("set-show-today").checked = s.showTodayBar !== false;
    $("set-show-seconds").checked = s.showSeconds !== false;
    $("set-animations").checked = s.animationsEnabled !== false;
    $("set-auto-complete").checked = Boolean(s.autoMoveCompleted);
    openModal("settings-modal", "set-day-label");
  }

  function closeSettingsModal() {
    closeModal("settings-modal");
  }

  function buildPresetEvent(presetKey) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    if (presetKey === "today") {
      return {
        name: "Rest of Today",
        startDate: toLocalInput(now),
        endDate: toLocalInput(new Date(y, m, d, 23, 59)),
        context: "Remaining hours for today's calendar date.",
        category: "Daily",
        color: "#38bdf8",
        backdrop: "ocean"
      };
    }
    if (presetKey === "week") {
      const day = (now.getDay() + 6) % 7;
      const mon = new Date(y, m, d - day, 0, 0);
      const sun = new Date(y, m, d - day + 6, 23, 59);
      return {
        name: "This Week",
        startDate: toLocalInput(mon),
        endDate: toLocalInput(sun),
        context: "Monday through Sunday of the current week.",
        category: "Weekly",
        color: "#6366f1",
        backdrop: "aurora"
      };
    }
    if (presetKey === "month") {
      const monthName = now.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      const first = new Date(y, m, 1, 0, 0);
      const last = new Date(y, m + 1, 0, 23, 59);
      return {
        name: monthName,
        startDate: toLocalInput(first),
        endDate: toLocalInput(last),
        context: "Full month progress for " + monthName + ".",
        category: "Monthly",
        color: "#10b981",
        backdrop: "forest"
      };
    }
    if (presetKey === "quarter") {
      const q = Math.floor(m / 3);
      const first = new Date(y, q * 3, 1, 0, 0);
      const last = new Date(y, q * 3 + 3, 0, 23, 59);
      return {
        name: "Q" + (q + 1) + " " + y,
        startDate: toLocalInput(first),
        endDate: toLocalInput(last),
        context: "Quarter " + (q + 1) + " milestone horizon for " + y + ".",
        category: "Quarterly",
        color: "#a855f7",
        backdrop: "cosmic"
      };
    }
    return {
      name: "Year " + y,
      startDate: toLocalInput(new Date(y, 0, 1, 0, 0)),
      endDate: toLocalInput(new Date(y, 11, 31, 23, 59)),
      context: "Annual progress bar for " + y + ".",
      category: "Yearly",
      color: "#f59e0b",
      backdrop: "sunset"
    };
  }

  function addPreset(presetKey) {
    const spec = buildPresetEvent(presetKey);
    const evt = {
      id: genId("evt"),
      name: spec.name,
      startDate: spec.startDate,
      endDate: spec.endDate,
      context: spec.context,
      category: spec.category,
      color: spec.color,
      backdrop: spec.backdrop,
      bgImageUrl: "",
      completed: false,
      pinned: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
      lastCompletedAt: null
    };
    state.events.unshift(evt);
    activeTab = "active";
    updateTabButtons();
    updateCategoryControls();
    renderEvents();
    persistState(true);
    showToast("Added: " + evt.name);
  }

  function closePinnedPopovers() {
    document.querySelectorAll(".info-popover-wrap.pinned").forEach((w) => {
      w.classList.remove("pinned");
      const infoBtn = w.querySelector(".info-btn");
      if (infoBtn) infoBtn.setAttribute("aria-expanded", "false");
    });
  }

  function updateTabButtons() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isSelected = btn.getAttribute("data-tab") === activeTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
    });
  }

  function bindEvents() {
    $("btn-add-event").addEventListener("click", () => openEventModal(null));
    const overdueAlert = $("overdue-alert-pill");
    if (overdueAlert) {
      overdueAlert.addEventListener("click", () => {
        activeTab = "overdue";
        updateTabButtons();
        renderEvents();
      });
    }
    $("window-pill").addEventListener("click", openSettingsModal);
    $("btn-settings").addEventListener("click", openSettingsModal);
    $("theme-cycler-btn").addEventListener("click", cycleTheme);

    $("btn-view-mode").addEventListener("click", () => {
      state.settings.viewMode = state.settings.viewMode === "compact" ? "grid" : "compact";
      updateViewModeButton();
      renderEvents();
      persistState(false);
    });

    $("close-event-modal").addEventListener("click", closeEventModal);
    $("cancel-event-modal").addEventListener("click", closeEventModal);
    $("close-settings-modal").addEventListener("click", closeSettingsModal);
    $("cancel-settings-modal").addEventListener("click", closeSettingsModal);

    $("event-modal").addEventListener("click", (e) => {
      if (e.target === $("event-modal")) closeEventModal();
    });
    $("settings-modal").addEventListener("click", (e) => {
      if (e.target === $("settings-modal")) closeSettingsModal();
    });

    $("btn-presets").addEventListener("click", (e) => {
      e.stopPropagation();
      const menu = $("preset-menu");
      const isOpen = menu.classList.toggle("open");
      $("btn-presets").setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    $("preset-menu").addEventListener("click", async (e) => {
      if (e.target.closest("#btn-quick-prompt")) {
        $("preset-menu").classList.remove("open");
        $("btn-presets").setAttribute("aria-expanded", "false");
        if (typeof window.callAmplenotePlugin !== "function") {
          openEventModal(null);
          return;
        }
        try {
          const res = await window.callAmplenotePlugin("promptAddEvent");
          if (res && res.state) {
            state = res.state;
            activeTab = "active";
            updateTabButtons();
            updateCategoryControls();
            renderEvents();
            showToast("Added via Prompt: " + (res.event?.name || "Event"));
          }
        } catch (err) {
          console.warn("[TimeTracker] Prompt cancelled or failed:", err);
          showToast("Prompt cancelled or unavailable");
        }
        return;
      }

      const item = e.target.closest("[data-preset]");
      if (!item) return;
      $("preset-menu").classList.remove("open");
      $("btn-presets").setAttribute("aria-expanded", "false");
      addPreset(item.getAttribute("data-preset"));
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".preset-wrap")) {
        $("preset-menu").classList.remove("open");
        $("btn-presets").setAttribute("aria-expanded", "false");
      }
      if (!e.target.closest(".info-popover-wrap")) {
        closePinnedPopovers();
      }
    });

    $("color-swatches").addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch-btn");
      if (!btn) return;
      setActiveColorSwatch(btn.getAttribute("data-color"));
    });
    $("evt-color-custom").addEventListener("input", (e) => setActiveColorSwatch(e.target.value));
    $("evt-backdrop").addEventListener("change", updateBackdropPreview);
    $("evt-bg-url").addEventListener("input", updateBackdropPreview);

    $("category-suggestions").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-cat]");
      if (!chip) return;
      $("evt-category").value = chip.getAttribute("data-cat");
    });

    $("event-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("evt-id").value.trim();
      const name = $("evt-name").value.trim();
      const startDate = $("evt-start").value;
      const endDate = $("evt-end").value;
      const startMs = parseDateTimeMs(startDate, false);
      const endMs = parseDateTimeMs(endDate, true);

      if (!name || startMs === null || endMs === null) {
        showToast("Please enter a valid name and dates");
        return;
      }
      if (endMs <= startMs) {
        showToast("End date/time must be after start date/time");
        return;
      }

      const activeSwatch = document.querySelector("#color-swatches .swatch-btn.active");
      const rawColor = activeSwatch ? activeSwatch.getAttribute("data-color") : $("evt-color-custom").value;
      const chosenColor = sanitizeColor(rawColor);
      const rawBgUrl = $("evt-bg-url").value.trim();
      const safeBgUrl = sanitizeUrl(rawBgUrl);
      if (rawBgUrl && !safeBgUrl) {
        showToast("Background URL must start with http://, https://, or data:image/");
        return;
      }

      if (id) {
        const idx = state.events.findIndex((item) => item.id === id);
        if (idx >= 0) {
          state.events[idx] = {
            ...state.events[idx],
            name,
            startDate,
            endDate,
            context: $("evt-context").value,
            category: $("evt-category").value.trim(),
            color: chosenColor,
            backdrop: $("evt-backdrop").value,
            bgImageUrl: safeBgUrl,
            pinned: $("evt-pinned").checked
          };
          showToast("Updated: " + name);
        }
      } else {
        state.events.unshift({
          id: genId("evt"),
          name,
          startDate,
          endDate,
          context: $("evt-context").value,
          category: $("evt-category").value.trim(),
          color: chosenColor,
          backdrop: $("evt-backdrop").value,
          bgImageUrl: safeBgUrl,
          completed: false,
          pinned: $("evt-pinned").checked,
          createdAt: new Date().toISOString(),
          completedAt: null,
          lastCompletedAt: null
        });
        activeTab = "active";
        updateTabButtons();
        showToast("Added: " + name);
      }

      closeEventModal();
      updateCategoryControls();
      renderEvents();
      persistState(true);
    });

    $("settings-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const rawDashBg = $("set-bg-url").value.trim();
      const safeDashBg = sanitizeUrl(rawDashBg);
      if (rawDashBg && !safeDashBg) {
        showToast("Dashboard image URL must be http(s):// or data:image/");
        return;
      }

      state.settings = sanitizeSettings({
        ...state.settings,
        dayLabel: $("set-day-label").value.trim() || "Today's Time Window",
        dayStart: $("set-day-start").value || "00:00",
        dayEnd: $("set-day-end").value || "23:59",
        theme: $("set-theme").value,
        gridDivisions: $("set-grid-div").value,
        precisionDecimals: $("set-precision").value,
        tickIntervalMs: $("set-tick").value,
        dashboardBgUrl: safeDashBg,
        showTodayBar: $("set-show-today").checked,
        showSeconds: $("set-show-seconds").checked,
        animationsEnabled: $("set-animations").checked,
        autoMoveCompleted: $("set-auto-complete").checked
      });

      closeSettingsModal();
      applyTheme(state.settings.theme, false);
      applyVisualSettings();
      renderEvents();
      startTickLoop();
      persistState(true);
      showToast("Settings saved");
    });

    $("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "time-progress-tracker-backup.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Exported JSON backup");
    });

    $("btn-import-json").addEventListener("click", () => $("import-file-input").click());
    $("import-file-input").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        if (file.size > MAX_IMPORT_BYTES) {
          showToast("Import file exceeds 512 KB limit");
          return;
        }
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.events)) {
          showToast("Invalid backup JSON format");
          return;
        }
        const sanitized = parsed.events
          .map((item) => sanitizeImportedEvent(item))
          .filter(Boolean);
        const seenIds = new Set();
        const importedEvents = sanitized
          .filter((evt) => {
            if (seenIds.has(evt.id)) return false;
            seenIds.add(evt.id);
            return true;
          })
          .slice(0, MAX_IMPORT_EVENTS);
        if (typeof window.confirm === "function"
          && !window.confirm("Replace all current events with " + importedEvents.length + " imported event(s)?")) {
          return;
        }
        state = {
          version: 1,
          settings: sanitizeSettings(parsed.settings),
          events: importedEvents
        };
        applyTheme(state.settings.theme, false);
        applyVisualSettings();
        updateCategoryControls();
        renderEvents();
        startTickLoop();
        persistState(true);
        closeSettingsModal();
        showToast("Imported " + state.events.length + " events");
      } catch (err) {
        console.warn("[TimeTracker] Import JSON failed:", err);
        showToast("Failed to parse JSON file");
      } finally {
        e.target.value = "";
      }
    });

    const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
    tabBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-tab") || "active";
        updateTabButtons();
        renderEvents();
      });
      btn.addEventListener("keydown", (e) => {
        let nextIdx = -1;
        if (e.key === "ArrowRight") nextIdx = (i + 1) % tabBtns.length;
        else if (e.key === "ArrowLeft") nextIdx = (i - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabBtns.length - 1;
        if (nextIdx < 0) return;
        e.preventDefault();
        const nextBtn = tabBtns[nextIdx];
        activeTab = nextBtn.getAttribute("data-tab") || "active";
        updateTabButtons();
        renderEvents();
        nextBtn.focus();
      });
    });

    $("search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(renderEvents, 120);
    });

    $("category-filter").addEventListener("change", (e) => {
      categoryFilter = e.target.value;
      renderEvents();
    });

    $("sort-select").addEventListener("change", (e) => {
      sortMode = e.target.value;
      state.settings.defaultSort = sortMode;
      renderEvents();
      persistState(false);
    });

    $("btn-clear-completed").addEventListener("click", () => {
      const btn = $("btn-clear-completed");
      if (btn.getAttribute("data-confirm") !== "1") {
        btn.setAttribute("data-confirm", "1");
        btn.textContent = "Confirm?";
        setTimeout(() => {
          btn.removeAttribute("data-confirm");
          btn.textContent = "Clear";
        }, 3000);
        return;
      }
      btn.removeAttribute("data-confirm");
      btn.textContent = "Clear";
      state.events = (state.events || []).filter((e) => !e.completed);
      updateCategoryControls();
      renderEvents();
      persistState(true);
      showToast("Cleared completed events");
    });

    $("events-container").addEventListener("click", (e) => {
      const emptyBtn = e.target.closest("[data-empty-action]");
      if (emptyBtn) {
        const act = emptyBtn.getAttribute("data-empty-action");
        if (act === "add") openEventModal(null);
        if (act === "presets") {
          addPreset("today");
          addPreset("month");
          addPreset("year");
        }
        return;
      }

      const btn = e.target.closest("[data-action]");
      const card = e.target.closest(".event-card[data-event-id]");
      if (!btn || !card) return;

      const action = btn.getAttribute("data-action");
      const id = card.getAttribute("data-event-id");
      const idx = (state.events || []).findIndex((item) => item.id === id);
      if (idx < 0) return;

      if (action === "toggle-info") {
        const wrap = btn.closest(".info-popover-wrap");
        const wasPinned = wrap.classList.contains("pinned");
        closePinnedPopovers();
        if (!wasPinned) {
          wrap.classList.add("pinned");
          btn.setAttribute("aria-expanded", "true");
        }
        return;
      }

      if (action === "edit") {
        openEventModal(state.events[idx]);
        return;
      }

      if (action === "pin") {
        state.events[idx].pinned = !state.events[idx].pinned;
        renderEvents();
        persistState(true);
        showToast(state.events[idx].pinned ? "Pinned to top" : "Unpinned");
        return;
      }

      if (action === "complete") {
        const nowIso = new Date().toISOString();
        state.events[idx].completed = true;
        state.events[idx].completedAt = nowIso;
        state.events[idx].lastCompletedAt = null;
        renderEvents();
        persistState(true);
        showToast("Done ✓ · " + formatDisplayDate(Date.parse(nowIso)) + " · start/due kept in ⓘ details");
        return;
      }

      if (action === "reopen") {
        state.events[idx].lastCompletedAt = state.events[idx].completedAt || state.events[idx].lastCompletedAt || null;
        state.events[idx].completed = false;
        state.events[idx].completedAt = null;
        renderEvents();
        persistState(true);
        showToast("Reopened to Active · last done date kept in ⓘ details");
        return;
      }

      if (action === "delete") {
        if (btn.getAttribute("data-confirm") !== "1") {
          btn.setAttribute("data-confirm", "1");
          btn.textContent = "Confirm?";
          setTimeout(() => {
            if (btn.isConnected) {
              btn.removeAttribute("data-confirm");
              btn.replaceChildren(createSvgIcon("trash"));
            }
          }, 3000);
          return;
        }
        const removed = state.events.splice(idx, 1)[0];
        updateCategoryControls();
        renderEvents();
        persistState(true);
        showToast("Deleted: " + (removed?.name || "event"));
      }
    });

    const scrollRoot = $("app-scroll-root");
    const scrollTopBtn = $("scroll-top-btn");
    if (scrollRoot) {
      scrollRoot.addEventListener("scroll", () => {
        if (scrollTopBtn) scrollTopBtn.classList.toggle("visible", scrollRoot.scrollTop > 180);
      }, { passive: true });
    }
    if (scrollTopBtn && scrollRoot) {
      scrollTopBtn.addEventListener("click", () => {
        scrollRoot.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const openModalEl = document.querySelector(".modal-backdrop.open");
        if (openModalEl) {
          closeModal(openModalEl.id);
        } else {
          $("preset-menu").classList.remove("open");
          $("btn-presets").setAttribute("aria-expanded", "false");
        }
        closePinnedPopovers();
        return;
      }

      if (e.key === "Tab" && modalEl) {
        const focusables = Array.from(
          modalEl.querySelectorAll("button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])")
        ).filter((el) => !el.disabled && el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }

      const tag = document.activeElement?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (modalEl) return;
      if (e.key === "t" || e.key === "T") {
        cycleTheme();
      }
    });
  }

  try {
    const cachedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (cachedTheme && THEMES.some((t) => t.id === cachedTheme) && !BOOT.state?.settings?.theme) {
      state.settings.theme = cachedTheme;
    }
  } catch (err) {
    console.warn("[TimeTracker] Could not read cached theme:", err);
  }

  if ($("sort-select")) $("sort-select").value = sortMode;
  applyTheme(state.settings?.theme || "midnight", false);
  applyVisualSettings();
  updateCategoryControls();
  bindEvents();
  renderEvents();
  startTickLoop();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshFromHost();
  });
  window.addEventListener("focus", refreshFromHost);
})();
  `;
}
