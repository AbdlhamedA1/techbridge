import type { ApiErrorEnvelope, ApiFieldIssue } from "./http/envelope";
import { fieldIssues } from "./http/envelope";

/** A service the UI is ready for, but the backend has not wired yet. */
export class ServiceNotConnectedError extends Error {
  readonly service: string;

  constructor(service: string) {
    super(`${service} is not connected yet`);
    this.name = "ServiceNotConnectedError";
    this.service = service;
  }
}

/** Any other failed call the UI should surface with a retry. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * A failure the backend described in its own envelope. Everything the UI needs
 * to translate the message and to quote a support reference lives here; the
 * `message` is a readable English fallback for logs and tests.
 */
export class ApiProblem extends ApiError {
  readonly errorCode: string;
  readonly messageLocaleKey: string;
  readonly details: unknown;
  readonly correlationId: string | null;
  readonly retryAfterSeconds: number | undefined;

  constructor(status: number, envelope: ApiErrorEnvelope) {
    super(envelope.message ?? envelope.errorCode, status);
    this.name = "ApiProblem";
    this.errorCode = envelope.errorCode;
    this.messageLocaleKey = envelope.messageLocaleKey;
    this.details = envelope.details;
    this.correlationId = envelope.correlationId ?? null;
    this.retryAfterSeconds = envelope.retryAfterSeconds;
  }

  /** Field-level issues for form errors; empty for non-validation failures. */
  get issues(): ApiFieldIssue[] {
    return fieldIssues(this.details);
  }

  isUnauthorized(): boolean {
    return this.status === 401;
  }
}

/** A request that never reached the server: offline, DNS, CORS, aborted. */
export class NetworkError extends ApiError {
  readonly aborted: boolean;

  constructor(message: string, aborted = false) {
    super(message, 0);
    this.name = "NetworkError";
    this.aborted = aborted;
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}
