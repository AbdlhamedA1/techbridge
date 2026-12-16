import type { ReactNode } from "react";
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
  if (state.status === "loading") return <>{skeleton}</>;

  if (state.status === "error") {
    return (
      <Card>
        <div className="tb-row tb-row--between">
          <CardTitle>We could not load this</CardTitle>
          <Icon name="bell" size={18} />
        </div>
        <CardMeta>{state.error.message}</CardMeta>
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
