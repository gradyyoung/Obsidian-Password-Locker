import { describe, expect, it } from "vitest";
import {
  DICTIONARIES,
  LOCALES,
  createTranslator,
  isLanguagePreference,
  isLocale,
  resolveLocale,
  translate,
} from "../src/i18n";
import { en } from "../src/i18n/en";

const placeholders = (value: string): string[] =>
  Array.from(value.matchAll(/\{(\w+)\}/g), (match) => match[1]).sort();

describe("translations", () => {
  const englishKeys = Object.keys(en).sort();

  it("ships every advertised locale", () => {
    expect(LOCALES.map((locale) => locale.code)).toEqual(Object.keys(DICTIONARIES));
    expect(LOCALES.length).toBeGreaterThanOrEqual(10);
  });

  it.each(LOCALES.map((locale) => locale.code))("%s has the complete key set with no empty strings", (code) => {
    const dictionary = DICTIONARIES[code] as Record<string, string>;
    expect(Object.keys(dictionary).sort()).toEqual(englishKeys);
    for (const key of englishKeys) {
      expect(dictionary[key], `${code}:${key}`).toBeTruthy();
      expect(dictionary[key].trim().length, `${code}:${key}`).toBeGreaterThan(0);
    }
  });

  it.each(LOCALES.map((locale) => locale.code))("%s preserves interpolation placeholders", (code) => {
    const dictionary = DICTIONARIES[code] as Record<string, string>;
    for (const key of englishKeys as Array<keyof typeof en>) {
      expect(placeholders(dictionary[key]), `${code}:${key}`).toEqual(placeholders(en[key]));
    }
  });

  it.each(LOCALES.map((locale) => locale.code))("%s fills the password length hint", (code) => {
    const text = translate(code, "settings.password.newDesc", { min: 3 });
    expect(text).not.toContain("{min}");
    expect(text).toContain("3");
  });

  it("does not leak untranslated English values outside English", () => {
    const allowedIdentical = new Set<string>(["common.unlock"]);
    for (const locale of LOCALES) {
      if (locale.code === "en") continue;
      const dictionary = DICTIONARIES[locale.code] as Record<string, string>;
      for (const key of englishKeys as Array<keyof typeof en>) {
        if (allowedIdentical.has(key)) continue;
        // Very short tokens like "Password" may legitimately match; only flag full sentences.
        if (en[key].length > 30 && en[key].includes(" ")) {
          expect(dictionary[key], `${locale.code}:${key}`).not.toBe(en[key]);
        }
      }
    }
  });
});

describe("resolveLocale", () => {
  it("honours explicit choices over the Obsidian language", () => {
    expect(resolveLocale("ja", "zh")).toBe("ja");
    expect(resolveLocale("ru", "en")).toBe("ru");
  });

  it("maps Obsidian language codes to bundled locales", () => {
    expect(resolveLocale("auto", "zh")).toBe("zh-CN");
    expect(resolveLocale("auto", "zh-CN")).toBe("zh-CN");
    expect(resolveLocale("auto", "zh_CN")).toBe("zh-CN");
    expect(resolveLocale("auto", "zh-TW")).toBe("zh-TW");
    expect(resolveLocale("auto", "zh-HK")).toBe("zh-TW");
    expect(resolveLocale("auto", "zh-Hant")).toBe("zh-TW");
    expect(resolveLocale("auto", "ja")).toBe("ja");
    expect(resolveLocale("auto", "ko")).toBe("ko");
    expect(resolveLocale("auto", "de")).toBe("de");
    expect(resolveLocale("auto", "fr")).toBe("fr");
    expect(resolveLocale("auto", "es-419")).toBe("es");
    expect(resolveLocale("auto", "pt")).toBe("pt-BR");
    expect(resolveLocale("auto", "pt-BR")).toBe("pt-BR");
    expect(resolveLocale("auto", "ru")).toBe("ru");
  });

  it("falls back to English for unsupported or missing languages", () => {
    expect(resolveLocale("auto", "fi")).toBe("en");
    expect(resolveLocale("auto", "")).toBe("en");
    expect(resolveLocale("auto", null)).toBe("en");
    expect(resolveLocale("auto", undefined)).toBe("en");
  });

  it("falls back to auto-detection when given an unknown preference", () => {
    expect(resolveLocale("klingon" as never, "ja")).toBe("ja");
  });
});

describe("translate", () => {
  it("interpolates named variables and leaves unknown placeholders intact", () => {
    expect(translate("en", "notice.folderAdded", { path: "Private/Journal" })).toBe(
      "Folder locked: Private/Journal",
    );
    expect(translate("zh-CN", "notice.passwordTooShort", { min: 4 })).toContain("4");
    expect(translate("en", "notice.passwordTooShort", {})).toContain("{min}");
  });

  it("creates a reusable translator", () => {
    const t = createTranslator("de");
    expect(t("common.cancel")).toBe("Abbrechen");
    expect(t("notice.folderAdded", { path: "A/B" })).toContain("A/B");
  });

  it("recognizes valid locales and preferences", () => {
    expect(isLocale("zh-CN")).toBe(true);
    expect(isLocale("zh-cn")).toBe(false);
    expect(isLocale("auto")).toBe(false);
    expect(isLanguagePreference("auto")).toBe(true);
    expect(isLanguagePreference("pt-BR")).toBe(true);
    expect(isLanguagePreference("xx")).toBe(false);
  });
});
