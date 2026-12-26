import { useEffect, useState, type ReactNode } from "react";
import { ApiProblem, NetworkError } from "@techbridge/core";
import { Button, Card, CardMeta, CardTitle, Icon } from "@techbridge/ui";

import type { AsyncState } from "../hooks/useAsync";

export interface AsyncViewProps<T> {
  state: AsyncState<T>;
  onRetry?: () => void;
  skeleton: ReactNode;
  isEmpty?: (data: T) => boolean;
  emptyTitle?: string;
  emptyBody?: string;
  emptyAction?: ReactNode;
  children: (data: T) => ReactNode;
}

/**
 * A request that never reached the service is not the same failure as a service
 * that answered with a refusal: on a free-tier back end the first request of
 * the day wakes it, and that takes seconds. Those get their own copy and retry
 * themselves, so nobody sees "Failed to fetch" on a screen about to work.
 */
const WAKE_RETRY_LIMIT = 4;
const WAKE_RETRY_SECONDS = 6;

function isColdStart(error: Error): boolean {
  if (error instanceof NetworkError) return true;
  // A gateway in front of a sleeping service answers 502/503/504 rather than
  // dropping the connection, which is the common shape on a free tier.
  if (error instanceof ApiProblem && [502, 503, 504].includes(error.status)) return true;
  return /failed to fetch|networkerror|load failed|timed? ?out|econnrefused/i.test(error.message);
}

/**
 * The four reliability states the PRD requires of every screen:
 * loading skeleton, informative empty state, recoverable error, success.
 */
export function AsyncView<T>({
  state,
  onRetry,
  skeleton,
  isEmpty,
  emptyTitle = "Nothing here yet",
  emptyBody = "When there is something to show, it will appear here.",
  emptyAction,
  children,
}: AsyncViewProps<T>) {
  const coldStart = state.status === "error" && isColdStart(state.error);
  const [attempts, setAttempts] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(WAKE_RETRY_SECONDS);

  useEffect(() => {
    if (!coldStart || !onRetry || attempts >= WAKE_RETRY_LIMIT) return;

    setSecondsLeft(WAKE_RETRY_SECONDS);
    const tick = window.setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    const fire = window.setTimeout(() => {
      setAttempts((current) => current + 1);
      onRetry();
    }, WAKE_RETRY_SECONDS * 1000);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(fire);
    };
  }, [coldStart, attempts, onRetry]);

  if (state.status === "loading") return <>{skeleton}</>;

  if (state.status === "error") {
    const exhausted = attempts >= WAKE_RETRY_LIMIT;
    return (
      <Card>
        <div className="tb-row tb-row--between">
          <CardTitle>{coldStart ? "The server is waking up" : "We could not load this"}</CardTitle>
          <Icon name="bell" size={18} />
        </div>
        <CardMeta>
          {coldStart
            ? exhausted
              ? "The service still has not answered. It may be down rather than asleep, so this needs another look."
              : "The service did not answer yet. It sleeps when it is idle and takes a few seconds to wake, so this is retrying by itself."
            : state.error.message}
        </CardMeta>
        {coldStart && !exhausted ? (
          <CardMeta>
            Retrying in {secondsLeft}s · attempt {attempts + 1} of {WAKE_RETRY_LIMIT}
          </CardMeta>
        ) : null}
        {onRetry ? (
          <div className="tb-row tb-mt-2">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : null}
      </Card>
    );
  }

  if (isEmpty?.(state.data)) {
    return (
      <Card>
        <CardTitle>{emptyTitle}</CardTitle>
        <CardMeta>{emptyBody}</CardMeta>
        {emptyAction ? <div className="tb-row tb-mt-2">{emptyAction}</div> : null}
      </Card>
    );
  }

  return <>{children(state.data)}</>;
}

export function SkeletonLine({ width = "100%" }: { width?: string }) {
  return <span className="dash-skeleton" style={{ width }} aria-hidden="true" />;
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <Card>
      <SkeletonLine width="40%" />
      {Array.from({ length: lines }, (_, index) => (
        <SkeletonLine key={index} width={index === lines - 1 ? "70%" : "100%"} />
      ))}
      <span className="tb-visually-hidden">Loading</span>
    </Card>
  );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="tb-grid tb-grid--4">
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={index} lines={2} />
      ))}
    </div>
  );
}
