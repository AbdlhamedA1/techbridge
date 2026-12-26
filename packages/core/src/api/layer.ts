import type { ApiConfig } from "../config";
import { HttpClient } from "../http/client";
import type { ApiLayer } from "./ports";
import {
  createHttpAdminApi,
  createHttpAiChatApi,
  createHttpMonitorApi,
  createHttpSessionApi,
} from "./http-apis";
import { createMockApiLayer, type MockOptions } from "./mocks";

export interface CreateApiLayerOptions extends MockOptions {
  config: ApiConfig;
  /** Sent as `Accept-Language` so server-side fallbacks match the UI. */
  locale?: () => string;
  /** Called when a refresh fails: the session is over. */
  onAuthLost?: () => void;
  fetchImpl?: typeof fetch;
}

export function createHttpClient(options: CreateApiLayerOptions): HttpClient {
  return new HttpClient({
    baseUrl: options.config.baseUrl,
    locale: options.locale,
    onAuthLost: options.onAuthLost,
    fetchImpl: options.fetchImpl,
  });
}

/**
 * The one place the app decides between fixtures and the real service. Nothing
 * downstream knows which one it got, so `VITE_API_MODE=http` is the whole
 * switch — no component, hook or route changes.
 */
export function createApiLayer(options: CreateApiLayerOptions): ApiLayer {
  if (options.config.mode === "mock") {
    return createMockApiLayer({ scenario: options.scenario, latencyMs: options.latencyMs });
  }

  const client = createHttpClient(options);
  return {
    mode: "http",
    session: createHttpSessionApi(client),
    admin: createHttpAdminApi(client),
    monitor: createHttpMonitorApi(client),
    chat: createHttpAiChatApi(client),
  };
}
