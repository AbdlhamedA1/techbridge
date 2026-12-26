/**
 * Demo scaffolding, not product code. `?state=empty` or `?state=error` forces a
 * screen into that UI state so the four reliability states can be reviewed
 * without a backend; `?state=reply` loads the screen normally and fails only the
 * assistant's reply, which is the chat's own failure mode. Remove once the real
 * services are connected.
 */
export type Scenario = "success" | "empty" | "error" | "reply";

export function scenario(): Scenario {
  if (typeof window === "undefined") return "success";
  const value = new URLSearchParams(window.location.search).get("state");
  return value === "empty" || value === "error" || value === "reply" ? value : "success";
}

export function delay(ms = 450): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
