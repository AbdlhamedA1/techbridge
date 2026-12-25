/**
 * Where the app talks to, and how. One place decides it, so switching a build
 * between fixtures and the real service is an environment variable rather than
 * a code change.
 *
 * The backend serves every route under `/api/v1` (health probes aside), so the
 * base URL is normalised to include that prefix once, here.
 */

export type ApiMode = "mock" | "http";

export interface ApiConfig {
  /** `mock` runs the app on fixtures; `http` talks to the real service. */
  mode: ApiMode;
  /** Absolute base including the `/api/v1` prefix, no trailing slash. */
  baseUrl: string;
}

export const API_PREFIX = "/api/v1";
export const DEFAULT_API_ORIGIN = "http://localhost:3000";

export function normalizeBaseUrl(raw: string | undefined): string {
  const value = (raw ?? "").trim();
  const origin = value.length > 0 ? value : DEFAULT_API_ORIGIN;
  const trimmed = origin.replace(/\/+$/, "");
  return trimmed.endsWith(API_PREFIX) ? trimmed : `${trimmed}${API_PREFIX}`;
}

export function resolveApiConfig(env: Record<string, string | undefined>): ApiConfig {
  const mode = (env.VITE_API_MODE ?? env.NEXT_PUBLIC_API_MODE ?? "mock").toLowerCase();
  return {
    mode: mode === "http" ? "http" : "mock",
    baseUrl: normalizeBaseUrl(env.VITE_API_BASE_URL ?? env.NEXT_PUBLIC_API_BASE_URL),
  };
}
