import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  detectLocale,
  direction,
  htmlLocaleAttributes,
  translate,
  type Locale,
  type MessageVars,
} from "@techbridge/core";

interface LocaleValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: MessageVars) => string;
}

const LocaleContext = createContext<LocaleValue | null>(null);

const STORAGE_KEY = "techbridge.locale";

function initialLocale(): Locale {
  const stored = typeof window === "undefined" ? null : window.localStorage.getItem(STORAGE_KEY);
  if (stored === "en" || stored === "ar") return stored;
  const candidates = typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language];
  return detectLocale(candidates);
}

/**
 * Locale and direction. Direction is applied to `<html>`, and the design system
 * uses logical properties only, so the whole frame mirrors with no per-page CSS.
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const attributes = htmlLocaleAttributes(locale);
    document.documentElement.lang = attributes.lang;
    document.documentElement.dir = attributes.dir;
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const value = useMemo<LocaleValue>(
    () => ({
      locale,
      dir: direction(locale),
      setLocale,
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}
