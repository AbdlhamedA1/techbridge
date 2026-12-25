import { createContext, useContext, type ReactNode } from "react";
import type { ApiLayer } from "@techbridge/core";

import { api } from "../api/layer";

const ApiContext = createContext<ApiLayer | null>(null);

export function ApiProvider({ children, layer = api }: { children: ReactNode; layer?: ApiLayer }) {
  return <ApiContext.Provider value={layer}>{children}</ApiContext.Provider>;
}

export function useApi(): ApiLayer {
  const layer = useContext(ApiContext);
  if (!layer) throw new Error("useApi must be used inside ApiProvider");
  return layer;
}

/** True when the app runs on fixtures; the demo says so in the top bar. */
export function useIsDemo(): boolean {
  return useApi().mode === "mock";
}
