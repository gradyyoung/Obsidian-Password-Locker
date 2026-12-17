import type { PasswordLockerSettings } from "./settings";

/**
 * Converts a vault-relative folder path to a canonical POSIX path.
 * Returns null for unsafe input (parent traversal) or non-strings.
 * An empty string means the vault root, which callers treat as invalid for locking.
 */
export function normalizeFolderPath(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const segments = input
    .trim()
    .replace(/\\/g, "/")
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".");
  if (segments.some((segment) => segment === "..")) return null;
  return segments.join("/");
}

export function normalizeFolderList(paths: unknown): string[] {
  if (!Array.isArray(paths)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const raw of paths) {
    const path = normalizeFolderPath(raw);
    if (!path || seen.has(path)) continue;
    seen.add(path);
    result.push(path);
  }
  return result;
}

/** True when filePath is folderPath itself or anything beneath it. */
export function isPathInFolder(filePath: unknown, folderPath: unknown): boolean {
  const file = normalizeFolderPath(filePath);
  const folder = normalizeFolderPath(folderPath);
  if (!file || !folder) return false;
  return file === folder || file.startsWith(folder + "/");
}

/**
 * Returns the most specific locked folder containing path (including the folder
 * itself), or null when path is not covered by any locked folder.
 */
export function getLockedRootForPath(path: unknown, lockedFolders: readonly string[]): string | null {
  const target = normalizeFolderPath(path);
  if (!target) return null;

  let match: string | null = null;
  for (const raw of lockedFolders) {
    const root = normalizeFolderPath(raw);
    if (!root) continue;
    if (target !== root && !target.startsWith(root + "/")) continue;
    if (match === null || root.length > match.length) match = root;
  }
  return match;
}

export function isPathUnderLockedFolder(path: unknown, lockedFolders: readonly string[]): boolean {
  return getLockedRootForPath(path, lockedFolders) !== null;
}

/** True once a password is set. Locked folders are optional and can be added later. */
export function hasLockProtection(settings: Pick<PasswordLockerSettings, "password">): boolean {
  return settings.password !== null;
}

/** The vault counts as locked whenever a password exists and this session is not unlocked. */
export function isVaultLocked(
  settings: Pick<PasswordLockerSettings, "password">,
  unlocked: boolean,
): boolean {
  return hasLockProtection(settings) && !unlocked;
}

/**
 * Global search visibility rule. Search follows the single global lock state,
 * there is no separate per-search toggle:
 * - no protection, or unlocked: every note is searchable
 * - locked: notes under locked folders are never searchable
 */
export function shouldExcludeFromSearch(
  path: unknown,
  settings: Pick<PasswordLockerSettings, "password" | "lockedFolders">,
  unlocked: boolean,
): boolean {
  return isBlockedForQuickAccess(path, settings, unlocked);
}

/** Quick switcher, link suggestions and bookmarks hide locked paths whenever the vault is locked. */
export function isBlockedForQuickAccess(
  path: unknown,
  settings: Pick<PasswordLockerSettings, "password" | "lockedFolders">,
  unlocked: boolean,
): boolean {
  if (!isVaultLocked(settings, unlocked)) return false;
  return isPathUnderLockedFolder(path, settings.lockedFolders);
}

export function isDirectLockedRoot(path: unknown, lockedFolders: readonly string[]): boolean {
  const normalized = normalizeFolderPath(path);
  return !!normalized && lockedFolders.includes(normalized);
}

export interface AddFolderResult {
  roots: string[];
  result: "added" | "exists" | "covered" | "invalid";
}

/**
 * Adds a folder to the lock list. A parent folder replaces any already-listed
 * descendants, since the parent already covers them.
 */
export function addFolderToLockList(lockedFolders: readonly string[], folderPath: unknown): AddFolderResult {
  const normalized = normalizeFolderPath(folderPath);
  const roots = normalizeFolderList(lockedFolders);
  if (!normalized) return { roots, result: "invalid" };
  if (roots.includes(normalized)) return { roots, result: "exists" };
  if (roots.some((root) => isPathInFolder(normalized, root))) return { roots, result: "covered" };

  const remaining = roots.filter((root) => !root.startsWith(normalized + "/"));
  return { roots: normalizeFolderList([...remaining, normalized]), result: "added" };
}

/**
 * Filters folder paths for the searchable folder picker. Matches are
 * case-insensitive substrings, with exact and prefix matches ranked first.
 */
export function filterFolderSuggestions(
  folders: readonly string[],
  query: unknown,
  limit = 50,
): string[] {
  const paths = folders
    .map((folder) => normalizeFolderPath(folder))
    .filter((path): path is string => !!path);
  const needle = typeof query === "string" ? query.trim().toLowerCase() : "";
  if (!needle) return paths.slice(0, limit);

  const score = (path: string): number => {
    const lower = path.toLowerCase();
    if (lower === needle) return 0;
    if (lower.startsWith(needle)) return 1;
    if (lower.split("/").some((segment) => segment.startsWith(needle))) return 2;
    return 3;
  };

  return paths
    .filter((path) => path.toLowerCase().includes(needle))
    .sort((a, b) => score(a) - score(b))
    .slice(0, limit);
}

export function getFolderDisplayName(path: string): string {
  const normalized = normalizeFolderPath(path) ?? "";
  if (!normalized) return path;
  const segments = normalized.split("/");
  return segments[segments.length - 1] || normalized;
}
