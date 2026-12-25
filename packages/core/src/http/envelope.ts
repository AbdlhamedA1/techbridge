/**
 * The backend's error envelope (PRD-09 §28.1), mirrored exactly so the UI can
 * show a translated message and a correlation id instead of a raw status.
 */

export interface ApiFieldIssue {
  path: string;
  message: string;
}

export interface ApiErrorEnvelope {
  errorCode: string;
  messageLocaleKey: string;
  /** Untranslated fallback the server also sends; never shown when a locale key resolves. */
  message?: string;
  details?: unknown;
  correlationId?: string | null;
  retryAfterSeconds?: number;
}

export function isApiErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<ApiErrorEnvelope>;
  return typeof candidate.errorCode === "string" && typeof candidate.messageLocaleKey === "string";
}

/** `details` is `[{ path, message }]` for validation failures and free-form otherwise. */
export function fieldIssues(details: unknown): ApiFieldIssue[] {
  if (!Array.isArray(details)) return [];
  const issues: ApiFieldIssue[] = [];
  for (const entry of details) {
    if (typeof entry !== "object" || entry === null) continue;
    const { path, message } = entry as { path?: unknown; message?: unknown };
    if (typeof path === "string" && typeof message === "string") {
      issues.push({ path, message });
    }
  }
  return issues;
}

const DEFAULT_KEY_BY_STATUS: Record<number, string> = {
  400: "errors.http.badRequest",
  401: "errors.auth.unauthorized",
  403: "errors.auth.forbidden",
  404: "errors.http.notFound",
  409: "errors.http.conflict",
  422: "errors.validation.failed",
  429: "errors.rateLimit.exceeded",
  503: "errors.service.unavailable",
};

export function defaultLocaleKey(status: number): string {
  return DEFAULT_KEY_BY_STATUS[status] ?? "errors.http.unexpected";
}
