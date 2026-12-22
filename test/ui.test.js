/**
 * @jest-environment jsdom
 */
import vm from "node:vm";
import { jest } from "@jest/globals";
import { DEFAULT_STATE, THEMES } from "../lib/constants.js";
import { DASHBOARD_STYLES, buildDashboardHtml, buildDashboardScript } from "../lib/ui/index.js";

describe("UI & Template — Happy Path", () => {
  it("builds valid HTML containing styles, controls, and bootstrap state", () => {
    const html = buildDashboardHtml(DEFAULT_STATE);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain('id="app-scroll-root"');
    expect(html).toContain('id="btn-add-event"');
    expect(html).toContain('id="event-modal"');
    expect(html).toContain('id="settings-modal"');
    expect(html).toContain('id="scroll-top-btn"');
    expect(html).toContain('id="overdue-alert-pill"');
    expect(html).toContain('data-tab="overdue"');
    expect(html).toContain('id="tab-count-overdue"');
  });

  it("includes all 8 themes, responsive breakpoints, scroll-anchor protection, and backdrop presets in CSS", () => {
    for (const t of THEMES) {
      expect(DASHBOARD_STYLES).toContain(`[data-theme="${t.id}"]`);
    }
    expect(DASHBOARD_STYLES).toContain("overflow-anchor: none");
    expect(DASHBOARD_STYLES).toContain("@media (max-width: 600px)");
    expect(DASHBOARD_STYLES).toContain("@media (min-width: 1024px)");
    expect(DASHBOARD_STYLES).toContain("@media (prefers-reduced-motion: reduce)");
    expect(DASHBOARD_STYLES).toContain(":focus-visible");
    expect(DASHBOARD_STYLES).toContain('[data-theme="light"] .info-btn:hover');
    expect(DASHBOARD_STYLES).toContain("flex-wrap: wrap;");
    expect(DASHBOARD_STYLES).toContain(".backdrop-aurora");
    expect(DASHBOARD_STYLES).toContain(".backdrop-cosmic");
  });

  it("compiles clientScript cleanly with zero syntax errors and zero .innerHTML usage", () => {
    const script = buildDashboardScript();
    expect(() => new vm.Script(script)).not.toThrow();
    expect(/\.innerHTML\b/.test(script)).toBe(false);
  });
});

describe("UI Interactive DOM (JSDOM) — Happy Path & Regression", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.localStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
    delete window.__TIME_TRACKER_BOOTSTRAP__;
    delete window.callAmplenotePlugin;
  });

  function mountDashboard(customState = DEFAULT_STATE) {
    const html = buildDashboardHtml(customState);
    document.open();
    document.write(html);
    document.close();
    window.callAmplenotePlugin = jest.fn().mockResolvedValue({ ok: true });
    // Note: jsdom does not auto-run scripts written via document.write unless evaluated
    const scriptContent = document.querySelector("script").textContent;
    new Function(scriptContent)();
  }

  it("renders empty state initially and lets user load dynamic Presets", () => {
    mountDashboard();
    expect(document.getElementById("tab-count-active").textContent).toBe("0");
    expect(document.querySelector(".empty-state")).not.toBeNull();

    document.querySelector('[data-empty-action="presets"]').click();
    expect(document.getElementById("tab-count-active").textContent).toBe("3");
    expect(document.querySelectorAll(".event-card")).toHaveLength(3);
  });

  it("supports adding, editing, completing, reopening, pinning, and deleting events", () => {
    mountDashboard();

    // Open Add Modal and submit event
    document.getElementById("btn-add-event").click();
    document.getElementById("evt-name").value = "Exam Prep";
    document.getElementById("evt-start").value = "2030-12-01T00:00";
    document.getElementById("evt-end").value = "2030-12-20T23:59";
    document.getElementById("evt-context").value = "Chapters 1 to 5";
    document.getElementById("evt-category").value = "Study";
    document.getElementById("evt-backdrop").value = "ocean";
    document.getElementById("event-form").dispatchEvent(new window.Event("submit", { cancelable: true }));

    expect(document.getElementById("tab-count-active").textContent).toBe("1");
    expect(document.querySelector(".card-name").textContent).toBe("Exam Prep");
    expect(document.querySelector(".info-popover-context").textContent).toBe("Chapters 1 to 5");
    expect(document.querySelector(".info-popover-title").textContent).toBe("Event Details");
    expect(document.querySelector(".info-popover-dates").textContent).toContain("Start:");
    expect(document.querySelector(".info-popover-dates").textContent).toContain("Due:");
    expect(document.querySelector(".card-bg-layer.backdrop-ocean")).not.toBeNull();
    // Regression: preset backdrops must NOT render .card-bg-scrim unless custom bgImageUrl is present
    expect(document.querySelector(".card-bg-scrim")).toBeNull();

    // Toggle info popover on click (touch support) and dismiss with Escape
    const infoBtn = document.querySelector('[data-action="toggle-info"]');
    infoBtn.click();
    expect(document.querySelector(".info-popover-wrap").classList.contains("pinned")).toBe(true);
    expect(infoBtn.getAttribute("aria-expanded")).toBe("true");
    window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
    expect(document.querySelector(".info-popover-wrap").classList.contains("pinned")).toBe(false);
    expect(infoBtn.getAttribute("aria-expanded")).toBe("false");

    // Pin toggles active state and aria-pressed
    document.querySelector('[data-action="pin"]').click();
    const pinBtn = document.querySelector('[data-action="pin"]');
    expect(pinBtn.getAttribute("aria-pressed")).toBe("true");
    expect(pinBtn.classList.contains("is-active")).toBe(true);

    // ArrowRight roving keyboard navigation switches tabs (Active → Overdue → Done)
    const activeTabBtn = document.querySelector('[data-tab="active"]');
    activeTabBtn.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.querySelector('[data-tab="overdue"]').getAttribute("aria-selected")).toBe("true");
    document.querySelector('[data-tab="active"]').click();

    // Move to Done tab
    document.querySelector('[data-action="complete"]').click();
    expect(document.getElementById("tab-count-active").textContent).toBe("0");
    expect(document.getElementById("tab-count-completed").textContent).toBe("1");

    // Switch to Completed tab and Reopen
    document.querySelector('[data-tab="completed"]').click();
    expect(document.querySelectorAll(".event-card")).toHaveLength(1);
    document.querySelector('[data-action="reopen"]').click();
    expect(document.getElementById("tab-count-active").textContent).toBe("1");

    // Switch back to Active and 2-click Delete
    document.querySelector('[data-tab="active"]').click();
    const delBtn = document.querySelector('[data-action="delete"]');
    delBtn.click();
    expect(delBtn.getAttribute("data-confirm")).toBe("1");
    delBtn.click();
    expect(document.getElementById("tab-count-active").textContent).toBe("0");
  });

  it("separates overdue events, shows section headers, and keeps the full completion record in info", () => {
    const overdueState = {
      ...DEFAULT_STATE,
      settings: { ...DEFAULT_STATE.settings, showTodayBar: false },
      events: [
        {
          id: "evt_overdue",
          name: "Past Due Task",
          startDate: "2000-01-01T00:00",
          endDate: "2000-01-02T00:00",
          context: "Missed deadline",
          category: "Work",
          color: "#38bdf8",
          backdrop: "none",
          bgImageUrl: "",
          completed: false,
          pinned: false,
          createdAt: "2000-01-01T00:00:00.000Z",
          completedAt: null,
          lastCompletedAt: null,
        },
        {
          id: "evt_done",
          name: "Finished Task",
          startDate: "2000-01-01T00:00",
          endDate: "2000-01-10T00:00",
          context: "Shipped",
          category: "Work",
          color: "#10b981",
          backdrop: "none",
          bgImageUrl: "",
          completed: true,
          pinned: false,
          createdAt: "2000-01-01T00:00:00.000Z",
          completedAt: "2000-01-09T00:00:00.000Z",
          lastCompletedAt: null,
        },
        {
          id: "evt_active",
          name: "Ongoing Task",
          startDate: "2000-01-01T00:00",
          endDate: "2999-01-01T00:00",
          context: "In progress",
          category: "Work",
          color: "#6366f1",
          backdrop: "none",
          bgImageUrl: "",
          completed: false,
          pinned: false,
          createdAt: "2000-01-01T00:00:00.000Z",
          completedAt: null,
          lastCompletedAt: null,
        },
      ],
    };
    mountDashboard(overdueState);

    // Active count excludes the overdue event; pill + Overdue tab surface it
    expect(document.getElementById("tab-count-active").textContent).toBe("1");
    expect(document.getElementById("tab-count-overdue").textContent).toBe("1");
    expect(document.getElementById("tab-count-completed").textContent).toBe("1");
    const pill = document.getElementById("overdue-alert-pill");
    expect(pill.style.display).toBe("inline-flex");
    expect(pill.textContent).toContain("1 overdue");
    expect(document.querySelector('[data-tab="overdue"]').classList.contains("has-overdue")).toBe(true);

    // Active tab groups overdue and in-progress cards under separate headers,
    // with the In Progress header (and its margins) separating the two groups
    const sectionHeaders = Array.from(document.querySelectorAll(".events-section-header"));
    expect(sectionHeaders.map((h) => h.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining("Overdue"), expect.stringContaining("In Progress")])
    );
    const overdueHeader = document.querySelector(".events-section-header.is-overdue");
    expect(overdueHeader).not.toBeNull();
    expect(overdueHeader.textContent).toContain("Overdue");
    const activeHeader = document.querySelector(".events-section-header.is-active");
    expect(activeHeader).not.toBeNull();
    expect(overdueHeader.compareDocumentPosition(activeHeader) & 4).toBeTruthy();
    expect(document.querySelector('.event-card[data-event-id="evt_active"]')).not.toBeNull();
    const overdueCard = document.querySelector('.event-card[data-event-id="evt_overdue"]');
    expect(overdueCard.classList.contains("is-overdue")).toBe(true);
    expect(overdueCard.getAttribute("data-status")).toBe("overdue");
    expect(overdueCard.querySelector(".badge-overdue").textContent).toBe("Overdue");
    expect(overdueCard.querySelector('[data-action="toggle-info"]').getAttribute("aria-label")).toBe("Show event details");
    expect(overdueCard.querySelector(".info-popover-dates").textContent).toContain("Overdue by:");
    expect(overdueCard.querySelector('[data-action="complete"]').textContent).toContain("Mark Done");

    // Header pill jumps to the dedicated Overdue tab
    pill.click();
    expect(document.querySelector('[data-tab="overdue"]').getAttribute("aria-selected")).toBe("true");
    expect(document.querySelectorAll(".event-card")).toHaveLength(1);

    // Marking Done from Overdue keeps start/due/completed visible in info + card meta
    document.querySelector('[data-action="complete"]').click();
    expect(document.getElementById("tab-count-overdue").textContent).toBe("0");
    expect(document.getElementById("tab-count-completed").textContent).toBe("2");
    expect(pill.style.display).toBe("none");

    document.querySelector('[data-tab="completed"]').click();
    const doneCard = document.querySelector('.event-card[data-event-id="evt_overdue"]');
    expect(doneCard).not.toBeNull();
    // Card face: single unambiguous sub-meta (Done <when> · Due was <due>), no duplicate Completed line
    expect(doneCard.querySelector(".card-completed-meta")).toBeNull();
    const doneSubMeta = doneCard.querySelector(".card-sub-meta").textContent;
    expect(doneSubMeta).toContain("Done");
    expect(doneSubMeta).toContain("Due was");
    expect(doneSubMeta).not.toContain("Completed");
    const doneDates = doneCard.querySelector(".info-popover-dates").textContent;
    expect(doneDates).toContain("Start:");
    expect(doneDates).toContain("Due:");
    expect(doneDates).toContain("Done:");
    expect(doneDates).toContain("Finished");
    expect(doneDates).toContain("after due");

    // Reopen preserves the completion instant as "Last done" in info only
    // (the reopened event is past due again, so it reappears under Overdue)
    doneCard.querySelector('[data-action="reopen"]').click();
    document.querySelector('[data-tab="overdue"]').click();
    const reopenedCard = document.querySelector('.event-card[data-event-id="evt_overdue"]');
    expect(reopenedCard).not.toBeNull();
    expect(reopenedCard.querySelector(".info-popover-dates").textContent).toContain("Last done:");
    expect(reopenedCard.querySelector(".card-sub-meta").textContent).not.toContain("Last done");
  });

  it("cycles themes via button and T shortcut, and toggles compact view mode", () => {
    mountDashboard();
    expect(document.documentElement.getAttribute("data-theme")).toBe("midnight");

    document.getElementById("theme-cycler-btn").click();
    expect(document.documentElement.getAttribute("data-theme")).toBe("obsidian");

    window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "t" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("emerald");

    document.getElementById("btn-view-mode").click();
    expect(document.getElementById("btn-view-mode").title).toContain("Grid");
  });

  it("sanitizes imported settings and de-duplicates imported event IDs", async () => {
    mountDashboard();
    const badBackup = {
      version: 1,
      settings: { precisionDecimals: -1, gridDivisions: 1000000, dayStart: 123, autoMoveCompleted: "false" },
      events: [
        { id: "dup", name: "First", startDate: "2030-12-01T00:00", endDate: "2030-12-10T23:59" },
        { id: "dup", name: "Second", startDate: "2026-12-02T00:00", endDate: "2026-12-11T23:59" },
        { id: "bad", name: "Impossible", startDate: "2026-03-01T00:00", endDate: "2026-02-30" },
      ],
    };
    const payload = JSON.stringify(badBackup);
    const file = { name: "backup.json", size: payload.length, text: async () => payload };
    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
    const input = document.getElementById("import-file-input");
    Object.defineProperty(input, "files", { value: [file], configurable: true });
    input.dispatchEvent(new window.Event("change"));

    await jest.runOnlyPendingTimersAsync();
    confirmSpy.mockRestore();

    expect(document.querySelectorAll(".event-card")).toHaveLength(1);
    expect(document.querySelector(".card-name").textContent).toBe("First");
    // gridDivisions was clamped back to the default (4 → 3 tick lines), not 1,000,000
    expect(document.querySelectorAll("#today-grid .grid-tick")).toHaveLength(3);
    expect(document.getElementById("today-pct").textContent).not.toBe("NaN%");
  });
});

describe("UI Security — XSS Escaping Regression", () => {
  it("safely escapes </script> in inline bootstrap JSON", () => {
    const html = buildDashboardHtml({
      ...DEFAULT_STATE,
      events: [
        {
          id: "x1",
          name: "</script><script>alert(1)</script>",
          startDate: "2026-12-01T00:00",
          endDate: "2026-12-10T23:59",
          context: "<b>raw</b>",
        },
      ],
    });
    expect(html).not.toContain("</script><script>alert(1)</script>");
    expect(html).toContain("\\u003c/script\\u003e");
  });
});
