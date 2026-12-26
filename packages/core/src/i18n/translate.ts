import { MESSAGES } from "./messages";
import { DEFAULT_LOCALE, type Locale } from "./locales";

export type MessageVars = Record<string, string | number>;

function interpolate(template: string, vars: MessageVars | undefined): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : String(value);
  });
}

/** `errors.auth.tokenExpired` → "Token expired" — the last resort, never a blank. */
function humanise(key: string): string {
  const tail = key.split(".").pop() ?? key;
  const spaced = tail
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  if (spaced.length === 0) return key;
  return spaced.charAt(0).toUpperCase() + spaced.slice(1) + ".";
}

/**
 * Resolve a backend locale key. Order: requested locale → English → a readable
 * form of the key itself. Never returns an empty string.
 */
export function translate(locale: Locale, key: string, vars?: MessageVars): string {
  const table = MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
  const text = table[key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? humanise(key);
  return interpolate(text, vars);
}

/**
 * True when a key has a string for this locale (or the default one). Used where
 * server-supplied copy may be localised by the UI, and the server's own text is
 * the fallback for anything the table does not know.
 */
export function hasMessage(locale: Locale, key: string): boolean {
  return key in (MESSAGES[locale] ?? {}) || key in MESSAGES[DEFAULT_LOCALE];
}

export function createTranslator(locale: Locale): (key: string, vars?: MessageVars) => string {
  return (key, vars) => translate(locale, key, vars);
}

export interface ProblemLike {
  messageLocaleKey: string;
  message?: string;
  retryAfterSeconds?: number;
}

/**
 * The text to show for a failed call: the translated key when we know it, the
 * server's own message when the key is one we have never seen, and only then
 * the generic line.
 */
export function translateProblem(locale: Locale, problem: ProblemLike): string {
  const table = MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
  const known = problem.messageLocaleKey in table || problem.messageLocaleKey in MESSAGES[DEFAULT_LOCALE];
  if (!known && problem.message && problem.message.length > 0) {
    return problem.message;
  }
  return translate(locale, problem.messageLocaleKey, {
    minutes: problem.retryAfterSeconds ? Math.ceil(problem.retryAfterSeconds / 60) : 15,
  });
}
