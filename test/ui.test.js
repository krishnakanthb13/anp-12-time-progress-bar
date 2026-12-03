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
    document.getElementById("evt-start").value = "2026-12-01T00:00";
    document.getElementById("evt-end").value = "2026-12-20T23:59";
    document.getElementById("evt-context").value = "Chapters 1 to 5";
    document.getElementById("evt-category").value = "Study";
    document.getElementById("evt-backdrop").value = "ocean";
    document.getElementById("event-form").dispatchEvent(new window.Event("submit", { cancelable: true }));

    expect(document.getElementById("tab-count-active").textContent).toBe("1");
    expect(document.querySelector(".card-name").textContent).toBe("Exam Prep");
    expect(document.querySelector(".info-popover-context").textContent).toBe("Chapters 1 to 5");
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

    // ArrowRight roving keyboard navigation switches tabs
    const activeTabBtn = document.querySelector('[data-tab="active"]');
    activeTabBtn.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.querySelector('[data-tab="completed"]').getAttribute("aria-selected")).toBe("true");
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
        { id: "dup", name: "First", startDate: "2026-12-01T00:00", endDate: "2026-12-10T23:59" },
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
