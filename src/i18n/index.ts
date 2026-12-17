import type { TranslationDictionary, TranslationKey } from "./en";
import { en } from "./en";
import { zhCN } from "./zh-CN";
import { zhTW } from "./zh-TW";
import { ja } from "./ja";
import { ko } from "./ko";
import { de } from "./de";
import { fr } from "./fr";
import { es } from "./es";
import { ptBR } from "./pt-BR";
import { ru } from "./ru";

export type { TranslationDictionary, TranslationKey };

export const LOCALES = [
  { code: "en", label: "English" },
  { code: "zh-CN", label: "简体中文" },
  { code: "zh-TW", label: "繁體中文" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "de", label: "Deutsch" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "pt-BR", label: "Português (Brasil)" },
  { code: "ru", label: "Русский" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export type LanguagePreference = "auto" | Locale;

export const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  ja,
  ko,
  de,
  fr,
  es,
  "pt-BR": ptBR,
  ru,
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && LOCALES.some((locale) => locale.code === value);
}

export function isLanguagePreference(value: unknown): value is LanguagePreference {
  return value === "auto" || isLocale(value);
}

/**
 * Resolves the plugin language. An explicit choice always wins; "auto" maps the
 * language reported by Obsidian to one of the bundled dictionaries.
 */
export function resolveLocale(preference: LanguagePreference, obsidianLanguage?: string | null): Locale {
  if (preference !== "auto" && isLocale(preference)) {
    return preference;
  }

  const raw = (obsidianLanguage || "en").trim().toLowerCase().replace(/_/g, "-");

  if (raw.startsWith("zh")) {
    return /(?:^|-)(tw|hk|mo|hant)(?:-|$)/.test(raw) ? "zh-TW" : "zh-CN";
  }
  if (raw.startsWith("ja")) return "ja";
  if (raw.startsWith("ko")) return "ko";
  if (raw.startsWith("de")) return "de";
  if (raw.startsWith("fr")) return "fr";
  if (raw.startsWith("es")) return "es";
  if (raw.startsWith("pt")) return "pt-BR";
  if (raw.startsWith("ru")) return "ru";
  return "en";
}

export type Translator = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export function translate(
  locale: Locale,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  const dictionary = DICTIONARIES[locale] ?? DICTIONARIES.en;
  const template = dictionary[key] ?? DICTIONARIES.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

export function createTranslator(locale: Locale): Translator {
  return (key, vars) => translate(locale, key, vars);
}
