import { describe, expect, it } from "vitest";
import {
  addFolderToLockList,
  filterFolderSuggestions,
  getFolderDisplayName,
  getLockedRootForPath,
  hasLockProtection,
  isBlockedForQuickAccess,
  isDirectLockedRoot,
  isPathInFolder,
  isPathUnderLockedFolder,
  isVaultLocked,
  normalizeFolderList,
  normalizeFolderPath,
  shouldExcludeFromSearch,
} from "../src/core";
import type { PasswordRecord } from "../src/crypto";
import type { PasswordLockerSettings } from "../src/settings";

const password: PasswordRecord = {
  algorithm: "PBKDF2-SHA256",
  iterations: 1000,
  salt: "c2FsdHNhbHRzYWx0c2FsdA==",
  hash: "aGFzaGhhc2hoYXNoaGFzaGhhc2hoYXNoaGFzaA==",
};

function settings(lockedFolders: string[], withPassword = true): PasswordLockerSettings {
  return {
    version: 1,
    password: withPassword ? password : null,
    passwordHint: "",
    lockedFolders,
    autoLockMinutes: 5,
    language: "auto",
  };
}

describe("normalizeFolderPath", () => {
  it("canonicalizes slashes, dots and whitespace", () => {
    expect(normalizeFolderPath("  Private\\Secrets/2026// ")).toBe("Private/Secrets/2026");
    expect(normalizeFolderPath("/Private/./Sub/")).toBe("Private/Sub");
    expect(normalizeFolderPath("Private")).toBe("Private");
  });

  it("maps root-like inputs to the empty string", () => {
    expect(normalizeFolderPath("/")).toBe("");
    expect(normalizeFolderPath("")).toBe("");
    expect(normalizeFolderPath("   ")).toBe("");
    expect(normalizeFolderPath(".")).toBe("");
  });

  it("rejects parent traversal and non-strings", () => {
    expect(normalizeFolderPath("Private/../Public")).toBeNull();
    expect(normalizeFolderPath("..\\Windows")).toBeNull();
    expect(normalizeFolderPath(null)).toBeNull();
    expect(normalizeFolderPath(42)).toBeNull();
  });
});

describe("normalizeFolderList", () => {
  it("removes blanks, duplicates and invalid paths while preserving order", () => {
    expect(
      normalizeFolderList(["B", "A/", "B", "/", "", "A\\Sub", "A/../C", 7, "A/Sub", "C"]),
    ).toEqual(["B", "A", "A/Sub", "C"]);
  });

  it("returns an empty list for non-arrays", () => {
    expect(normalizeFolderList("Private")).toEqual([]);
    expect(normalizeFolderList(undefined)).toEqual([]);
  });
});

describe("path membership", () => {
  it("matches folders exactly and by segment prefix, never by partial name", () => {
    expect(isPathInFolder("Private", "Private")).toBe(true);
    expect(isPathInFolder("Private/Note.md", "Private")).toBe(true);
    expect(isPathInFolder("Private/Deep/Note.md", "Private")).toBe(true);
    expect(isPathInFolder("Privateer/Note.md", "Private")).toBe(false);
    expect(isPathInFolder("Public/Private/Note.md", "Private")).toBe(false);
    expect(isPathInFolder("Private", "Private/Sub")).toBe(false);
  });

  it("uses the most specific nested locked root", () => {
    const roots = ["Private", "Private/Work", "Private/Work/Deep"];
    expect(getLockedRootForPath("Private/Work/Deep/Note.md", roots)).toBe("Private/Work/Deep");
    expect(getLockedRootForPath("Private/Work/Note.md", roots)).toBe("Private/Work");
    expect(getLockedRootForPath("Private/Other.md", roots)).toBe("Private");
    expect(getLockedRootForPath("Public/Note.md", roots)).toBeNull();
    expect(getLockedRootForPath("Privateer/Note.md", roots)).toBeNull();
  });

  it("normalizes paths on both sides", () => {
    expect(isPathUnderLockedFolder("Private\\Work\\Note.md", ["Private/Work/"])).toBe(true);
    expect(isDirectLockedRoot("Private/Secret/", ["Private/Secret"])).toBe(true);
    expect(isDirectLockedRoot("Private", ["Private/Secret"])).toBe(false);
  });
});

describe("lock state helpers", () => {
  it("is enabled as soon as a password is set, even with no locked folders", () => {
    expect(hasLockProtection(settings([], true))).toBe(true);
    expect(hasLockProtection(settings(["Private"], true))).toBe(true);
    expect(hasLockProtection(settings(["Private"], false))).toBe(false);
    expect(hasLockProtection(settings([], false))).toBe(false);
  });

  it("is locked while enabled and the session is not unlocked", () => {
    expect(isVaultLocked(settings(["Private"]), false)).toBe(true);
    expect(isVaultLocked(settings(["Private"]), true)).toBe(false);
    expect(isVaultLocked(settings([]), false)).toBe(true);
    expect(isVaultLocked(settings([]), true)).toBe(false);
    expect(isVaultLocked(settings(["Private"], false), false)).toBe(false);
  });
});

describe("shouldExcludeFromSearch", () => {
  const protectedSettings = settings(["Private", "Private/Deep"]);

  it("never excludes anything without protection", () => {
    expect(shouldExcludeFromSearch("Private/Secret.md", settings([]), false)).toBe(false);
    expect(shouldExcludeFromSearch("Private/Secret.md", settings(["Private"], false), false)).toBe(false);
  });

  it("excludes locked notes while the global lock is locked", () => {
    expect(shouldExcludeFromSearch("Private/Secret.md", protectedSettings, false)).toBe(true);
    expect(shouldExcludeFromSearch("Private/Deep/Secret.md", protectedSettings, false)).toBe(true);
    expect(shouldExcludeFromSearch("Public/Note.md", protectedSettings, false)).toBe(false);
  });

  it("includes every note once the global lock is unlocked (no separate search toggle)", () => {
    expect(shouldExcludeFromSearch("Private/Secret.md", protectedSettings, true)).toBe(false);
    expect(shouldExcludeFromSearch("Private/Deep/Secret.md", protectedSettings, true)).toBe(false);
    expect(shouldExcludeFromSearch("Public/Note.md", protectedSettings, true)).toBe(false);
  });

  it("does not match sibling folders with a shared name prefix", () => {
    expect(shouldExcludeFromSearch("Privateer/Note.md", protectedSettings, false)).toBe(false);
    expect(shouldExcludeFromSearch("Privateer/Note.md", protectedSettings, true)).toBe(false);
  });
});

describe("quick access blocking", () => {
  it("blocks locked paths only while the vault is locked", () => {
    const s = settings(["Private"]);
    expect(isBlockedForQuickAccess("Private/Secret.md", s, false)).toBe(true);
    expect(isBlockedForQuickAccess("Private", s, false)).toBe(true);
    expect(isBlockedForQuickAccess("Private/Secret.md", s, true)).toBe(false);
    expect(isBlockedForQuickAccess("Public/Note.md", s, false)).toBe(false);
  });
});

describe("filterFolderSuggestions", () => {
  const folders = ["Archive", "Projects/2026", "Projects/Alpha", "Work/Archive/Old"];

  it("returns all folders for an empty query, honoring the limit", () => {
    expect(filterFolderSuggestions(folders, "")).toEqual(folders);
    expect(filterFolderSuggestions(folders, "   ")).toEqual(folders);
    expect(filterFolderSuggestions(folders, "", 2)).toEqual(["Archive", "Projects/2026"]);
  });

  it("matches case-insensitively and ranks exact, prefix and segment matches first", () => {
    expect(filterFolderSuggestions(folders, "archive")).toEqual(["Archive", "Work/Archive/Old"]);
    expect(filterFolderSuggestions(folders, "proj")).toEqual(["Projects/2026", "Projects/Alpha"]);
    expect(
      filterFolderSuggestions(["Work/Notes", "Notes", "Notes/Sub", "MyNotes"], "notes"),
    ).toEqual(["Notes", "Notes/Sub", "Work/Notes", "MyNotes"]);
  });

  it("normalizes folder paths and ignores non-string queries", () => {
    expect(filterFolderSuggestions(["Work\\2026/", "/"], null)).toEqual(["Work/2026"]);
    expect(filterFolderSuggestions(folders, "zzz")).toEqual([]);
  });
});

describe("addFolderToLockList", () => {
  it("adds a new folder", () => {
    expect(addFolderToLockList(["Private"], "Work/2026")).toEqual({
      roots: ["Private", "Work/2026"],
      result: "added",
    });
  });

  it("detects duplicates and folders already covered by a parent", () => {
    expect(addFolderToLockList(["Private"], "Private/")).toMatchObject({ result: "exists" });
    expect(addFolderToLockList(["Private"], "Private/Sub")).toMatchObject({
      result: "covered",
      roots: ["Private"],
    });
  });

  it("collapses listed descendants when a parent is added", () => {
    const result = addFolderToLockList(["Work/A", "Private", "Work/A/Deep", "Work/B"], "Work");
    expect(result.result).toBe("added");
    expect(result.roots).toEqual(["Private", "Work"]);
  });

  it("rejects empty or invalid paths without changing the list", () => {
    expect(addFolderToLockList(["Private"], "/")).toEqual({ roots: ["Private"], result: "invalid" });
    expect(addFolderToLockList(["Private"], "A/../B")).toEqual({ roots: ["Private"], result: "invalid" });
  });
});

describe("getFolderDisplayName", () => {
  it("returns the last path segment", () => {
    expect(getFolderDisplayName("Private/Work/2026")).toBe("2026");
    expect(getFolderDisplayName("Private\\Work\\")).toBe("Work");
  });
});
