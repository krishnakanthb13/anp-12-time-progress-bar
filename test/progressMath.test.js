import {
  DUE_SOON_MS,
  computeEventMetrics,
  computeWindowProgress,
  formatCountdownParts,
  getCompletionMs,
  normalizeBoolean,
  normalizeEvent,
  normalizeSettings,
  normalizeState,
  normalizeTimeString,
  parseDateTimeMs,
  sanitizeColor,
  sanitizeImageUrl,
  toLocalDateTimeInput,
} from "../lib/core/progressMath.js";

function createMockEvent(overrides = {}) {
  return {
    id: "evt_test_1",
    name: "Launch Milestone",
    startDate: "2026-12-01T00:00",
    endDate: "2026-12-11T00:00",
    context: "Important delivery",
    category: "Work",
    color: "#38bdf8",
    backdrop: "aurora",
    bgImageUrl: "",
    completed: false,
    pinned: false,
    ...overrides,
  };
}

describe("progressMath — Happy Path", () => {
  it("normalizes valid 24-hour HH:MM strings", () => {
    expect(normalizeTimeString("09:30", "00:00")).toBe("09:30");
    expect(normalizeTimeString(" 23:59 ", "00:00")).toBe("23:59");
  });

  it("parses date-only and datetime-local strings cleanly", () => {
    const startMs = parseDateTimeMs("2026-12-03", false);
    const endMs = parseDateTimeMs("2026-12-03", true);
    expect(new Date(startMs).getHours()).toBe(0);
    expect(new Date(endMs).getHours()).toBe(23);
    expect(new Date(endMs).getMinutes()).toBe(59);

    const localMs = parseDateTimeMs("2026-12-03T14:45", false);
    expect(new Date(localMs).getHours()).toBe(14);
    expect(new Date(localMs).getMinutes()).toBe(45);
  });

  it("computes window progress at midpoint accurately", () => {
    const now = new Date(2026, 11, 3, 13, 0, 0, 0);
    const res = computeWindowProgress(now, "08:00", "18:00");
    expect(res.status).toBe("active");
    expect(res.percent).toBeCloseTo(50, 0);
    expect(res.parts.hours).toBe(5);
  });

  it("computes event metrics for active events", () => {
    const evt = createMockEvent();
    const midMs = new Date(2026, 11, 6, 0, 0, 0, 0).getTime();
    const res = computeEventMetrics(evt, midMs);
    expect(res.status).toBe("active");
    expect(res.percent).toBeCloseTo(50, 1);
    expect(res.parts.days).toBe(5);
  });

  it("breaks durations into days, hours, minutes, and seconds", () => {
    const ms = ((2 * 86400) + (3 * 3600) + (4 * 60) + 5) * 1000;
    expect(formatCountdownParts(ms)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
  });

  it("formats Date instances into YYYY-MM-DDTHH:MM", () => {
    const str = toLocalDateTimeInput(new Date(2026, 11, 3, 7, 5));
    expect(str).toBe("2026-12-03T07:05");
  });
});

describe("progressMath — Edge Cases", () => {
  it("handles overnight day windows (e.g., 22:00 to 06:00)", () => {
    const lateNight = new Date(2026, 11, 3, 2, 0, 0, 0);
    const res = computeWindowProgress(lateNight, "22:00", "06:00");
    expect(res.status).toBe("active");
    expect(res.percent).toBeCloseTo(50, 0);
  });

  it("handles upcoming and ended daily windows", () => {
    const before = new Date(2026, 11, 3, 5, 0, 0, 0);
    expect(computeWindowProgress(before, "09:00", "17:00").status).toBe("upcoming");

    const after = new Date(2026, 11, 3, 20, 0, 0, 0);
    const ended = computeWindowProgress(after, "09:00", "17:00");
    expect(ended.status).toBe("ended");
    expect(ended.percent).toBe(100);
  });

  it("handles upcoming, overdue, and completed event states", () => {
    const evt = createMockEvent();
    expect(computeEventMetrics(evt, new Date(2026, 10, 28).getTime()).status).toBe("upcoming");
    expect(computeEventMetrics(evt, new Date(2026, 11, 20).getTime()).status).toBe("overdue");

    const done = createMockEvent({ completed: true });
    const doneMetrics = computeEventMetrics(done, new Date(2026, 11, 5).getTime());
    expect(doneMetrics.status).toBe("completed");
    expect(doneMetrics.percent).toBe(100);
    expect(doneMetrics.deltaMs).toBe(0);
    expect(doneMetrics.parts).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it("flags due-soon only inside the final 24h of an active event", () => {
    const evt = createMockEvent({ startDate: "2026-12-01T00:00", endDate: "2026-12-11T00:00" });
    const inside = computeEventMetrics(evt, new Date(2026, 11, 10, 12, 0).getTime());
    expect(inside.status).toBe("active");
    expect(inside.dueSoon).toBe(true);

    const outside = computeEventMetrics(evt, new Date(2026, 11, 9, 0, 0).getTime());
    expect(outside.dueSoon).toBe(false);

    const overdue = computeEventMetrics(evt, new Date(2026, 11, 12).getTime());
    expect(overdue.dueSoon).toBe(false);
    expect(DUE_SOON_MS).toBe(24 * 60 * 60 * 1000);
  });

  it("resolves completion timing from completedAt (early vs late vs exactly on due)", () => {
    const base = { startDate: "2026-12-01T00:00", endDate: "2026-12-11T00:00", completed: true };
    const early = computeEventMetrics(
      createMockEvent({ ...base, completedAt: "2026-12-10T00:00:00.000Z" }),
      new Date(2026, 11, 20).getTime()
    );
    expect(early.finishedEarly).toBe(true);
    expect(early.completionDeltaMs).toBeLessThan(0);

    const late = computeEventMetrics(
      createMockEvent({ ...base, completedAt: "2026-12-13T00:00:00.000Z" }),
      new Date(2026, 11, 20).getTime()
    );
    expect(late.finishedEarly).toBe(false);
    expect(late.completionDeltaMs).toBeGreaterThan(0);

    const never = computeEventMetrics(createMockEvent(base), new Date(2026, 11, 20).getTime());
    expect(never.completedMs).toBeNull();
    expect(never.completionDeltaMs).toBeNull();
    expect(never.finishedEarly).toBeNull();
  });

  it("preserves lastCompletedAt across reopen and validates stored timestamps", () => {
    const reopened = normalizeEvent({
      name: "Again",
      startDate: "2026-12-01T00:00",
      endDate: "2026-12-11T00:00",
      completed: false,
      completedAt: "2026-12-10T00:00:00.000Z",
      lastCompletedAt: "2026-12-09T12:00:00.000Z",
      createdAt: "2026-11-01T00:00:00.000Z",
    });
    expect(reopened.completedAt).toBeNull();
    expect(reopened.lastCompletedAt).toBe("2026-12-09T12:00:00.000Z");
    expect(reopened.createdAt).toBe("2026-11-01T00:00:00.000Z");
    expect(getCompletionMs(reopened)).toBe(parseDateTimeMs("2026-12-09T12:00:00.000Z", false));

    const garbled = normalizeEvent({
      name: "Garbled",
      startDate: "2026-12-01T00:00",
      endDate: "2026-12-11T00:00",
      completed: true,
      completedAt: "not-a-date",
      lastCompletedAt: "2026-12-09T12:00:00.000Z",
      createdAt: "Trash",
    });
    expect(parseDateTimeMs(garbled.completedAt, false)).not.toBeNull();
    expect(garbled.lastCompletedAt).toBeNull();
    expect(parseDateTimeMs(garbled.createdAt, false)).not.toBeNull();
  });

  it("reports the hours before an overnight window opens as upcoming", () => {
    const eve = new Date(2026, 11, 3, 21, 0, 0, 0);
    const res = computeWindowProgress(eve, "22:00", "06:00");
    expect(res.status).toBe("upcoming");
    expect(res.percent).toBe(0);
    expect(res.parts.hours).toBe(1);
  });

  it("treats an equal start/end window as a full 24-hour day", () => {
    const now = new Date(2026, 11, 3, 12, 0, 0, 0);
    const res = computeWindowProgress(now, "00:00", "00:00");
    expect(res.status).toBe("active");
    expect(res.percent).toBeCloseTo(50, 0);
  });

  it("rejects impossible calendar dates", () => {
    expect(parseDateTimeMs("2026-02-30", false)).toBeNull();
    expect(parseDateTimeMs("2026-13-01", false)).toBeNull();
    expect(parseDateTimeMs("2026-12-03T24:00", false)).toBeNull();
    expect(parseDateTimeMs("2026-02-28", false)).not.toBeNull();
  });

  it("rejects reversed and zero-length event ranges", () => {
    expect(normalizeEvent({ name: "Backwards", startDate: "2026-12-20T00:00", endDate: "2026-12-01T00:00" })).toBeNull();
    expect(normalizeEvent({ name: "Same", startDate: "2026-12-01T00:00", endDate: "2026-12-01T00:00" })).toBeNull();
  });

  it("coerces boolean strings instead of flipping 'false' to true", () => {
    expect(normalizeBoolean("false", true)).toBe(false);
    expect(normalizeBoolean("true", false)).toBe(true);
    expect(normalizeBoolean("yes", true)).toBe(true);
    expect(normalizeBoolean(1, false)).toBe(false);
    expect(normalizeBoolean(undefined, true)).toBe(true);

    expect(normalizeSettings({ autoMoveCompleted: "false" }).autoMoveCompleted).toBe(false);
    expect(normalizeSettings({ autoMoveCompleted: "true" }).autoMoveCompleted).toBe(true);
    expect(normalizeSettings({ autoMoveCompleted: 1 }).autoMoveCompleted).toBe(false);

    const evt = normalizeEvent({
      name: "x",
      startDate: "2026-12-01T00:00",
      endDate: "2026-12-10T00:00",
      completed: "false",
      pinned: "true",
    });
    expect(evt.completed).toBe(false);
    expect(evt.pinned).toBe(true);
  });

  it("clamps negative durations to zero in formatCountdownParts", () => {
    expect(formatCountdownParts(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it("deduplicates event IDs and drops invalid events in normalizeState", () => {
    const state = normalizeState({
      events: [
        createMockEvent({ id: "dup" }),
        createMockEvent({ id: "dup", name: "Second" }),
        { name: "Missing End Date" },
        null,
      ],
    });
    expect(state.events).toHaveLength(1);
    expect(state.events[0].name).toBe("Launch Milestone");
  });
});

describe("progressMath — Error Handling & Security Regression", () => {
  it("falls back cleanly for invalid times, dates, settings, and null state", () => {
    expect(normalizeTimeString("99:99", "00:00")).toBe("00:00");
    expect(normalizeTimeString(null, "08:00")).toBe("08:00");
    expect(parseDateTimeMs("not-a-date", false)).toBeNull();
    expect(normalizeEvent(null)).toBeNull();
    expect(normalizeEvent({ name: "No end" })).toBeNull();

    const safeSettings = normalizeSettings({
      gridDivisions: 99,
      precisionDecimals: 9,
      tickIntervalMs: 123,
      theme: "unknown",
      viewMode: "weird",
    });
    expect(safeSettings.gridDivisions).toBe(4);
    expect(safeSettings.precisionDecimals).toBe(2);
    expect(safeSettings.tickIntervalMs).toBe(1000);
    expect(safeSettings.theme).toBe("midnight");
    expect(safeSettings.viewMode).toBe("grid");

    expect(normalizeState(null).events).toEqual([]);
  });

  it("neutralizes XSS and CSS injection payloads in colors, URLs, and backdrops", () => {
    expect(sanitizeColor("red;background:url(x)")).toBe("#38bdf8");
    expect(sanitizeColor("#abcdef")).toBe("#abcdef");

    expect(sanitizeImageUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeImageUrl("https://evil.com/x.png);background:red")).toBe("");
    expect(sanitizeImageUrl("https://evil.com/x.png' onerror='alert(1)")).toBe("");
    expect(sanitizeImageUrl("https://example.com/bg.jpg")).toBe("https://example.com/bg.jpg");

    const sanitized = normalizeEvent(
      createMockEvent({
        color: "red;expression(1)",
        backdrop: 'aurora" onclick="alert(1)',
        bgImageUrl: "https://x.test/img.png?q=1'\"",
      })
    );
    expect(sanitized.color).toBe("#38bdf8");
    expect(sanitized.backdrop).toBe("none");
    expect(sanitized.bgImageUrl).toBe("");
  });
});
