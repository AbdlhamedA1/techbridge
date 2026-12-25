import { createApiLayer, resolveApiConfig, type ApiLayer } from "@techbridge/core";

import { scenario } from "./mock/scenario";

/**
 * The app's single API layer. `VITE_API_MODE` decides fixtures vs the real
 * service; `VITE_API_BASE_URL` points at it (defaults to
 * `http://localhost:3000/api/v1`). Nothing else in the app reads env.
 */
export const apiConfig = resolveApiConfig(import.meta.env as unknown as Record<string, string>);

export const api: ApiLayer = createApiLayer({
  config: apiConfig,
  scenario,
  locale: () => document.documentElement.lang || "en",
  onAuthLost: () => {
    // The session is gone: let the shell fall back to the login screen.
    window.dispatchEvent(new Event("techbridge:auth-lost"));
  },
});
