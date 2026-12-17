import { isPasswordRecord, type PasswordRecord } from "./crypto";
import { isLanguagePreference, type LanguagePreference } from "./i18n";
import { normalizeFolderList } from "./core";

export const SETTINGS_VERSION = 1;
export const PASSWORD_MIN_LENGTH = 3;
export const PASSWORD_MAX_LENGTH = 128;
export const HINT_MAX_LENGTH = 200;
export const DEFAULT_AUTO_LOCK_MINUTES = 5;
export const AUTO_LOCK_OPTIONS = [0, 1, 5, 15, 30, 60] as const;

export interface PasswordLockerSettings {
  version: typeof SETTINGS_VERSION;
  password: PasswordRecord | null;
  passwordHint: string;
  /** Vault-relative POSIX paths, without leading or trailing slashes. */
  lockedFolders: string[];
  /** Idle minutes before auto-lock. 0 disables auto-lock. */
  autoLockMinutes: number;
  language: LanguagePreference;
}

export const DEFAULT_SETTINGS: PasswordLockerSettings = {
  version: SETTINGS_VERSION,
  password: null,
  passwordHint: "",
  lockedFolders: [],
  autoLockMinutes: DEFAULT_AUTO_LOCK_MINUTES,
  language: "auto",
};

export function normalizeHint(hint: unknown): string {
  if (typeof hint !== "string") return "";
  return hint.trim().slice(0, HINT_MAX_LENGTH);
}

export function normalizeAutoLockMinutes(value: unknown): number {
  if (typeof value === "number" && (AUTO_LOCK_OPTIONS as readonly number[]).includes(value)) {
    return value;
  }
  return DEFAULT_AUTO_LOCK_MINUTES;
}

/** Coerces untrusted data.json content into a valid settings object. */
export function normalizeSettings(raw: unknown): PasswordLockerSettings {
  const source = raw !== null && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const password = isPasswordRecord(source.password) ? source.password : null;
  const folders = password && Array.isArray(source.lockedFolders) ? normalizeFolderList(source.lockedFolders) : [];

  return {
    version: SETTINGS_VERSION,
    password,
    passwordHint: normalizeHint(source.passwordHint),
    lockedFolders: folders,
    autoLockMinutes: normalizeAutoLockMinutes(source.autoLockMinutes),
    language: isLanguagePreference(source.language) ? source.language : "auto",
  };
}
