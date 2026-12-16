import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "success"; data: T };

interface Entry<T> {
  key: string;
  state: AsyncState<T>;
}

/**
 * Minimal async state machine: loading, error, success, plus a reload.
 *
 * The loading state is derived from the request key rather than set inside the
 * effect, so a dependency change renders as loading immediately without a
 * cascading second render. Deliberately small: the app has one dependency-free
 * data layer, not a framework's worth of caching it does not need yet.
 */
export function useAsync<T>(load: () => Promise<T>, deps: readonly unknown[] = []) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([...deps, attempt]);
  const [entry, setEntry] = useState<Entry<T> | null>(null);

  const state: AsyncState<T> = entry?.key === key ? entry.state : { status: "loading" };

  const reload = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;

    load().then(
      (data) => {
        if (active) setEntry({ key, state: { status: "success", data } });
      },
      (error: unknown) => {
        if (!active) return;
        setEntry({
          key,
          state: {
            status: "error",
            error: error instanceof Error ? error : new Error("Something went wrong"),
          },
        });
      },
    );

    return () => {
      active = false;
    };
    // `key` encodes deps and attempt; `load` is recreated each render by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { state, reload };
}
