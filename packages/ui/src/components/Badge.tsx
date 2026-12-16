import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type BadgeTone =
  | "neutral"
  | "ink"
  | "lilac"
  | "pink"
  | "blue"
  | "yellow"
  | "success"
  | "warning"
  | "danger"
  | "info";

export interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  outline?: boolean;
  className?: string;
  children: ReactNode;
}

/** Status pill. Always pairs colour with a label, never colour alone. */
export function Badge({ tone = "neutral", dot = false, outline = false, className, children }: BadgeProps) {
  return (
    <span
      className={cx(
        "tb-badge",
        tone !== "neutral" && `tb-badge--${tone}`,
        outline && "tb-badge--outline",
        className,
      )}
    >
      {dot ? <span className="tb-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
