/**
 * Locales the platform ships. The backend stores `preferredLocale` on the user
 * and sends `messageLocaleKey` on every error, so the client owns the words and
 * the server owns the key: adding a language is a dictionary, not a migration.
 */

export const SUPPORTED_LOCALES = ["en", "ar"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export type Direction = "ltr" | "rtl";

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function direction(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}

/** The attributes to put on `<html>` when the locale changes. */
export function htmlLocaleAttributes(locale: Locale): { lang: Locale; dir: Direction } {
  return { lang: locale, dir: direction(locale) };
}

/** Best-effort match of a browser language tag ("ar-EG") to a supported locale. */
export function detectLocale(candidates: readonly string[]): Locale {
  for (const candidate of candidates) {
    const base = candidate.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}
