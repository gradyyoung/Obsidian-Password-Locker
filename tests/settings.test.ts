import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  HINT_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  normalizeAutoLockMinutes,
  normalizeHint,
  normalizeSettings,
} from "../src/settings";

const validRecord = {
  algorithm: "PBKDF2-SHA256",
  iterations: 210_000,
  salt: "c2FsdHNhbHRzYWx0c2FsdA==",
  hash: "aGFzaGhhc2hoYXNoaGFzaGhhc2hoYXNoaGFzaA==",
};

describe("normalizeSettings", () => {
  it("returns defaults for missing or non-object data", () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings("broken")).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({})).toEqual(DEFAULT_SETTINGS);
  });

  it("keeps valid stored settings", () => {
    const stored = {
      version: 1,
      password: validRecord,
      passwordHint: "  first pet  ",
      lockedFolders: ["Private/", "Work\\2026", "Private"],
      autoLockMinutes: 15,
      language: "zh-CN",
    };
    expect(normalizeSettings(stored)).toEqual({
      version: 1,
      password: validRecord,
      passwordHint: "first pet",
      lockedFolders: ["Private", "Work/2026"],
      autoLockMinutes: 15,
      language: "zh-CN",
    });
  });

  it("drops locked folders when no valid password exists", () => {
    const result = normalizeSettings({ lockedFolders: ["Private"], password: { algorithm: "nope" } });
    expect(result.password).toBeNull();
    expect(result.lockedFolders).toEqual([]);
  });

  it("drops invalid folder entries but keeps valid ones", () => {
    const result = normalizeSettings({
      password: validRecord,
      lockedFolders: ["Private", "A/../B", "/", 7, null, "Work/Sub/"],
    });
    expect(result.lockedFolders).toEqual(["Private", "Work/Sub"]);
  });

  it("normalizes unsupported auto-lock values to the default", () => {
    expect(normalizeAutoLockMinutes(30)).toBe(30);
    expect(normalizeAutoLockMinutes(0)).toBe(0);
    expect(normalizeAutoLockMinutes(7)).toBe(DEFAULT_SETTINGS.autoLockMinutes);
    expect(normalizeAutoLockMinutes("15")).toBe(DEFAULT_SETTINGS.autoLockMinutes);
    expect(normalizeAutoLockMinutes(Infinity)).toBe(DEFAULT_SETTINGS.autoLockMinutes);
  });

  it("rejects unknown language preferences", () => {
    expect(normalizeSettings({ language: "klingon" }).language).toBe("auto");
    expect(normalizeSettings({ language: "pt-BR" }).language).toBe("pt-BR");
  });

  it("never shares mutable defaults between calls", () => {
    const a = normalizeSettings(null);
    a.lockedFolders.push("Private");
    expect(normalizeSettings(null).lockedFolders).toEqual([]);
    expect(DEFAULT_SETTINGS.lockedFolders).toEqual([]);
  });
});

describe("password length limit", () => {
  it("requires at least 3 characters", () => {
    expect(PASSWORD_MIN_LENGTH).toBe(3);
  });
});

describe("normalizeHint", () => {
  it("trims, truncates and ignores non-strings", () => {
    expect(normalizeHint("  my hint  ")).toBe("my hint");
    expect(normalizeHint("x".repeat(HINT_MAX_LENGTH + 20))).toHaveLength(HINT_MAX_LENGTH);
    expect(normalizeHint(undefined)).toBe("");
    expect(normalizeHint(123)).toBe("");
  });
});
