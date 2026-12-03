import { jest } from "@jest/globals";
import { SETTING_KEYS } from "../lib/constants.js";
import {
  loadTrackerState,
  openFullscreenView,
  openSidebarView,
  promptQuickEvent,
  saveTrackerState,
} from "../lib/api/noteApi.js";

function createMockApp(overrides = {}) {
  const settings = {};
  return {
    settings,
    context: { pluginUUID: "plugin-uuid-12" },
    setSetting: jest.fn(async (key, val) => {
      settings[key] = String(val);
    }),
    openSidebarEmbed: jest.fn().mockResolvedValue(true),
    openEmbed: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(true),
    prompt: jest.fn().mockResolvedValue(["Quarterly Review", "2026-12-31", "Prep slides", "Work"]),
    alert: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe("noteApi — Happy Path", () => {
  it("loads initial state and initializes tracker setting on first run", async () => {
    const app = createMockApp();
    const state = await loadTrackerState(app);

    expect(state.version).toBe(1);
    expect(state.events).toEqual([]);
    expect(app.setSetting).toHaveBeenCalledTimes(1);
    expect(app.settings[SETTING_KEYS.TRACKER_DATA]).toBeDefined();
  });

  it("saves normalized state into app.settings", async () => {
    const app = createMockApp();
    const saved = await saveTrackerState(app, {
      settings: { theme: "dracula", gridDivisions: 5 },
      events: [
        {
          id: "e1",
          name: "Sprint End",
          startDate: "2026-12-01T00:00",
          endDate: "2026-12-15T23:59",
          context: "Demo ready",
        },
      ],
    });

    expect(saved.settings.theme).toBe("dracula");
    expect(saved.events).toHaveLength(1);
    expect(app.setSetting).toHaveBeenCalledWith(SETTING_KEYS.TRACKER_DATA, expect.any(String));
  });

  it("opens sidebar view without creating any note", async () => {
    const app = createMockApp();
    await openSidebarView(app);
    expect(app.openSidebarEmbed).toHaveBeenCalled();
  });

  it("opens fullscreen view and navigates to plugin URL", async () => {
    const app = createMockApp();
    await openFullscreenView(app);
    expect(app.openEmbed).toHaveBeenCalled();
    expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/plugins/plugin-uuid-12");
  });

  it("adds an event via native promptQuickEvent", async () => {
    const app = createMockApp();
    const res = await promptQuickEvent(app);
    expect(res).not.toBeNull();
    expect(res.event.name).toBe("Quarterly Review");
    expect(res.event.context).toBe("Prep slides");
    expect(res.event.category).toBe("Work");
  });
});

describe("noteApi — Edge Cases", () => {
  it("falls back to openEmbed when openSidebarEmbed returns false (mobile)", async () => {
    const app = createMockApp({
      openSidebarEmbed: jest.fn().mockResolvedValue(false),
    });
    await openSidebarView(app);
    expect(app.openEmbed).toHaveBeenCalled();
  });

  it("falls back to numeric openSidebarEmbed signature if object options throw", async () => {
    const openSidebarEmbed = jest
      .fn()
      .mockRejectedValueOnce(new Error("legacy client"))
      .mockResolvedValueOnce(true);
    const app = createMockApp({ openSidebarEmbed });
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    await openSidebarView(app);
    expect(openSidebarEmbed).toHaveBeenCalledTimes(2);
    warnSpy.mockRestore();
  });

  it("handles Date and numeric timestamps from app.prompt date input", async () => {
    const appDate = createMockApp({
      prompt: jest.fn().mockResolvedValue(["Date Obj Goal", new Date(2026, 11, 25), "", ""]),
    });
    const res1 = await promptQuickEvent(appDate);
    expect(res1.event.endDate).toBe("2026-12-25T23:59");

    const unixSec = Math.floor(new Date(2026, 11, 30, 12, 0).getTime() / 1000);
    const appNum = createMockApp({
      prompt: jest.fn().mockResolvedValue(["Epoch Goal", unixSec, "", ""]),
    });
    const res2 = await promptQuickEvent(appNum);
    expect(res2.event.endDate).toBe("2026-12-30T23:59");
  });

  it("returns null silently when user cancels app.prompt", async () => {
    const app = createMockApp({ prompt: jest.fn().mockResolvedValue(null) });
    const res = await promptQuickEvent(app);
    expect(res).toBeNull();
    expect(app.alert).not.toHaveBeenCalled();
  });

  it("alerts when promptQuickEvent is submitted without a name or due date", async () => {
    const app = createMockApp({ prompt: jest.fn().mockResolvedValue(["  ", "", "", ""]) });
    const res = await promptQuickEvent(app);
    expect(res).toBeNull();
    expect(app.alert).toHaveBeenCalled();
  });
});

describe("noteApi — Error Handling", () => {
  it("alerts user when openSidebarView fails completely", async () => {
    const app = createMockApp({
      openSidebarEmbed: jest.fn().mockRejectedValue(new Error("sidebar crash")),
    });
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    await openSidebarView(app);
    expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("Could not open Time & Goals Tracker"));

    errSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("alerts user when openFullscreenView fails", async () => {
    const app = createMockApp({
      openEmbed: jest.fn().mockRejectedValue(new Error("embed crash")),
    });
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await openFullscreenView(app);
    expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("Could not open fullscreen tracker"));
    errSpy.mockRestore();
  });

  it("propagates setSetting errors in saveTrackerState", async () => {
    const app = createMockApp({
      setSetting: jest.fn().mockRejectedValue(new Error("quota exceeded")),
    });
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(saveTrackerState(app, { events: [] })).rejects.toThrow("quota exceeded");
    errSpy.mockRestore();
  });
});

describe("noteApi — Persistence integrity", () => {
  it("does not pre-write the cache/mirror when persistence fails", async () => {
    const settings = {};
    const app = createMockApp({
      setSetting: jest.fn().mockRejectedValue(new Error("offline")),
    });
    app.settings = settings;
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      saveTrackerState(app, { events: [{ id: "x1", name: "Offline", startDate: "2026-12-01T00:00", endDate: "2026-12-10T00:00" }] })
    ).rejects.toThrow("offline");

    expect(settings[SETTING_KEYS.TRACKER_DATA]).toBeUndefined();
    errSpy.mockRestore();
  });

  it("reflects settings changed outside the session by re-parsing the raw value", async () => {
    const app = createMockApp();
    const first = await loadTrackerState(app);
    expect(first.events).toEqual([]);

    app.settings[SETTING_KEYS.TRACKER_DATA] = JSON.stringify({
      version: 1,
      settings: {},
      events: [{ id: "remote", name: "From another device", startDate: "2026-12-01T00:00", endDate: "2026-12-10T00:00" }],
    });

    const second = await loadTrackerState(app);
    expect(second.events).toHaveLength(1);
    expect(second.events[0].name).toBe("From another device");
  });

  it("rejects a quick-add whose due date is in the past", async () => {
    const app = createMockApp({ prompt: jest.fn().mockResolvedValue(["Old Goal", "2000-01-01", "", ""]) });
    const res = await promptQuickEvent(app);
    expect(res).toBeNull();
    expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("future"));
  });
});
