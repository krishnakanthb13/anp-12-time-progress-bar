import {
  AMPLENOTE_PLUGIN_URL,
  BACKDROP_PRESETS,
  CARD_COLORS,
  DEFAULT_SETTINGS,
  DEFAULT_STATE,
  SETTING_KEYS,
  SIDEBAR_ASPECT_RATIO,
  SIDEBAR_EMBED_ID,
  THEMES,
  generateUniqueId,
} from "../lib/constants.js";

describe("constants — Configuration & Tokens", () => {
  it("defines only the required TRACKER_DATA setting key", () => {
    expect(Object.keys(SETTING_KEYS)).toEqual(["TRACKER_DATA"]);
    expect(SETTING_KEYS.TRACKER_DATA).toBe("Time Progress Tracker Data [Do not Edit!]");
  });

  it("provides balanced light/dark themes and valid color/backdrop presets", () => {
    const darkCount = THEMES.filter((t) => t.type === "dark").length;
    const lightCount = THEMES.filter((t) => t.type === "light").length;
    expect(darkCount).toBe(4);
    expect(lightCount).toBe(4);
    expect(THEMES.every((t) => !("icon" in t))).toBe(true);

    expect(CARD_COLORS.every((c) => /^#[0-9a-fA-F]{6}$/.test(c.value))).toBe(true);
    expect(BACKDROP_PRESETS.some((b) => b.id === "none")).toBe(true);
    expect(SIDEBAR_ASPECT_RATIO).toBeGreaterThan(0);
    expect(SIDEBAR_EMBED_ID).toBe("time-progress-tracker");
    expect(AMPLENOTE_PLUGIN_URL).toBe("https://www.amplenote.com/notes/plugins/");
  });

  it("initializes DEFAULT_STATE with empty events array (no hardcoded goals)", () => {
    expect(DEFAULT_STATE.version).toBe(1);
    expect(Array.isArray(DEFAULT_STATE.events)).toBe(true);
    expect(DEFAULT_STATE.events).toHaveLength(0);
    expect(DEFAULT_STATE.settings).toEqual(DEFAULT_SETTINGS);
  });
});

describe("generateUniqueId — Happy Path & Edge Cases", () => {
  it("generates unique IDs with the default prefix", () => {
    const a = generateUniqueId();
    const b = generateUniqueId();
    expect(a.startsWith("evt_")).toBe(true);
    expect(b.startsWith("evt_")).toBe(true);
    expect(a).not.toBe(b);
  });

  it("uses a custom prefix when provided", () => {
    const id = generateUniqueId("goal");
    expect(id.startsWith("goal_")).toBe(true);
  });
});
