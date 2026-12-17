import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type StatTone = "lilac" | "pink" | "blue" | "yellow";

export interface StatCardProps {
  label: string;
  value: string;
  /** Change against the previous period, already formatted ("+2 this sprint"). */
  delta?: string;
  direction?: "up" | "down" | "flat";
  footnote?: string;
  tone?: StatTone;
  icon?: ReactNode;
  className?: string;
}

/**
 * The top-of-dashboard counter: an icon tile, the number, and one line of
 * context under it. Used by the mentor dashboard and the tasks summary.
 */
export function StatCard({
  label,
  value,
  delta,
  direction = "flat",
  footnote,
  tone = "lilac",
  icon,
  className,
}: StatCardProps) {
  return (
    <div className={cx("tb-stat", `tb-stat--${tone}`, className)}>
      <div className="tb-stat__head">
        {icon ? <span className="tb-stat__icon">{icon}</span> : null}
        <span className="tb-stat__label">{label}</span>
      </div>
      <div className="tb-stat__value-row">
        <span className="tb-stat__value">{value}</span>
        {delta ? (
          <span className={cx("tb-stat__delta", `tb-stat__delta--${direction}`)}>{delta}</span>
        ) : null}
      </div>
      {footnote ? <p className="tb-stat__footnote">{footnote}</p> : null}
    </div>
  );
}
