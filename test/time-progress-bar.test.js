import { jest } from "@jest/globals";
import plugin from "../time-progress-bar.js";
import { SETTING_KEYS } from "../lib/constants.js";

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
    prompt: jest.fn().mockResolvedValue(["Release v2", "2026-12-31", "Final release", "Work"]),
    alert: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe("time-progress-bar plugin — Happy Path", () => {
  it("exposes appOption commands for sidebar, fullscreen, and quick add", async () => {
    expect(Object.keys(plugin.appOption)).toEqual([
      "Open Sidebar Tracker",
      "Open Fullscreen Tracker",
      "Quick Add Event",
    ]);

    const app = createMockApp();
    await plugin.appOption["Open Sidebar Tracker"](app);
    expect(app.openSidebarEmbed).toHaveBeenCalled();

    await plugin.appOption["Open Fullscreen Tracker"](app);
    expect(app.openEmbed).toHaveBeenCalled();

    await plugin.appOption["Quick Add Event"](app);
    expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Added "Release v2"'));
  });

  it("renders a full HTML embed document", async () => {
    const app = createMockApp();
    const html = await plugin.renderEmbed(app);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Time &amp; Goals Tracker");
  });

  it("handles saveState, loadState, and promptAddEvent via onEmbedCall", async () => {
    const app = createMockApp();
    const saveRes = await plugin.onEmbedCall(app, "saveState", {
      settings: { theme: "emerald" },
      events: [{ name: "Exam", startDate: "2026-12-01T00:00", endDate: "2026-12-10T23:59" }],
    });
    expect(saveRes.ok).toBe(true);
    expect(saveRes.state.settings.theme).toBe("emerald");

    const loadRes = await plugin.onEmbedCall(app, "loadState");
    expect(loadRes.ok).toBe(true);
    expect(loadRes.state.events[0].name).toBe("Exam");

    const promptRes = await plugin.onEmbedCall(app, "promptAddEvent");
    expect(promptRes.ok).toBe(true);
    expect(promptRes.event.name).toBe("Release v2");
    expect(app.settings[SETTING_KEYS.TRACKER_DATA]).toBeDefined();
  });
});

describe("time-progress-bar plugin — Error Handling", () => {
  it("returns error object for unknown onEmbedCall actions", async () => {
    const app = createMockApp();
    const res = await plugin.onEmbedCall(app, "nonExistentAction");
    expect(res).toEqual({ ok: false, error: "Unknown action: nonExistentAction" });
  });

  it("catches storage errors inside onEmbedCall without throwing unhandled rejections", async () => {
    const app = createMockApp({
      setSetting: jest.fn().mockRejectedValue(new Error("disk full")),
    });
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    const res = await plugin.onEmbedCall(app, "saveState", { events: [] });
    expect(res.ok).toBe(false);
    expect(res.error).toContain("disk full");
    errSpy.mockRestore();
  });
});
