import { ApiProblem, NetworkError, isAbortError } from "../errors";
import { defaultLocaleKey, isApiErrorEnvelope } from "./envelope";

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  /** Cancels the request; the caller sees an abort, never a failed screen. */
  signal?: AbortSignal;
  query?: Record<string, QueryValue>;
  body?: unknown;
  /** Multipart body, used by the CV upload route. Takes precedence over `body`. */
  form?: FormData;
  headers?: Record<string, string>;
  /** Internal: a request that already survived one refresh is not retried twice. */
  retried?: boolean;
}

export interface HttpClientOptions {
  /** Absolute base including `/api/v1`. */
  baseUrl: string;
  fetchImpl?: typeof fetch;
  /**
   * The backend authenticates with httpOnly cookies, so every call carries
   * credentials. There is no Authorization header path.
   */
  credentials?: RequestCredentials;
  /** Sent as `Accept-Language` so the server's fallback message is localised. */
  locale?: () => string;
  /** Called when a refresh fails: the session is over. */
  onAuthLost?: () => void;
}

const REFRESH_PATH = "/auth/refresh";

/**
 * One HTTP client for the whole API.
 *
 * Contract notes from the backend:
 * - Auth is a pair of httpOnly cookies plus a CSRF origin guard, so requests
 *   are sent with `credentials: "include"` and no bearer token.
 * - An expired access token answers 401. The client refreshes once via
 *   `POST /api/v1/auth/refresh` and replays the request. Concurrent 401s share
 *   a single in-flight refresh and each queued request is replayed once it
 *   resolves, so a screen that loads five calls does not start five refreshes.
 * - Every failure is the `{ errorCode, messageLocaleKey, details,
 *   correlationId }` envelope; nothing else is parsed as an error.
 */
export class HttpClient {
  readonly baseUrl: string;

  private readonly fetchImpl: typeof fetch;
  private readonly credentials: RequestCredentials;
  private readonly locale: () => string;
  private readonly onAuthLost: (() => void) | undefined;
  private refreshInFlight: Promise<boolean> | null = null;

  constructor(options: HttpClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.credentials = options.credentials ?? "include";
    this.locale = options.locale ?? (() => "en");
    this.onAuthLost = options.onAuthLost;
  }

  get<T>(path: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>("GET", path, options);
  }

  post<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>("POST", path, { ...options, body });
  }

  patch<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>("PATCH", path, { ...options, body });
  }

  put<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return this.request<T>("PUT", path, { ...options, body });
  }

  delete<T>(path: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>("DELETE", path, options);
  }

  /** True while a refresh is in flight; useful for tests and debug output. */
  get refreshing(): boolean {
    return this.refreshInFlight !== null;
  }

  async request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const response = await this.send(method, path, options);

    if (response.status === 401 && !options.retried) {
      const refreshed = await this.refreshSession();
      if (refreshed) {
        return this.request<T>(method, path, { ...options, retried: true });
      }
      this.onAuthLost?.();
    }

    if (!response.ok) {
      throw await this.toProblem(response);
    }

    return this.readBody<T>(response);
  }

  /**
   * One refresh for the whole client. Every caller that hit a 401 awaits the
   * same promise, so the queue drains in a single round trip.
   */
  refreshSession(): Promise<boolean> {
    if (this.refreshInFlight) return this.refreshInFlight;

    const promise = this.performRefresh();
    this.refreshInFlight = promise;
    void promise.finally(() => {
      if (this.refreshInFlight === promise) this.refreshInFlight = null;
    });
    return promise;
  }

  private async performRefresh(): Promise<boolean> {
    try {
      const response = await this.send("POST", REFRESH_PATH, { retried: true });
      return response.ok;
    } catch {
      return false;
    }
  }

  private buildUrl(path: string, query: Record<string, QueryValue> | undefined): string {
    const suffix = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${suffix}`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
    return url.toString();
  }

  private async send(method: string, path: string, options: RequestOptions): Promise<Response> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "Accept-Language": this.locale(),
      ...options.headers,
    };

    let body: BodyInit | undefined;
    if (options.form) {
      body = options.form;
    } else if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }

    try {
      return await this.fetchImpl(this.buildUrl(path, options.query), {
        method,
        headers,
        body,
        credentials: this.credentials,
        signal: options.signal,
      });
    } catch (error) {
      if (isAbortError(error)) {
        throw new NetworkError("The request was cancelled.", true);
      }
      throw new NetworkError(
        error instanceof Error ? error.message : "The request could not be sent.",
      );
    }
  }

  private async toProblem(response: Response): Promise<ApiProblem> {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (isApiErrorEnvelope(payload)) {
      return new ApiProblem(response.status, payload);
    }

    return new ApiProblem(response.status, {
      errorCode: `HTTP_${response.status}`,
      messageLocaleKey: defaultLocaleKey(response.status),
      message: response.statusText || `Request failed with status ${response.status}`,
    });
  }

  private async readBody<T>(response: Response): Promise<T> {
    if (response.status === 204 || response.status === 205) return undefined as T;
    const text = await response.text();
    if (text.length === 0) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }
}
