import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type NoticeTone = "info" | "success" | "warning" | "danger";

export interface NoticeProps {
  tone?: NoticeTone;
  icon?: ReactNode;
  /** `status` for confirmations, `alert` when the user has to act on it. */
  live?: "status" | "alert";
  className?: string;
  children: ReactNode;
}

/** Inline message strip: rules, refusals, confirmations and warnings. */
export function Notice({ tone = "info", icon, live, className, children }: NoticeProps) {
  return (
    <div className={cx("tb-notice", `tb-notice--${tone}`, className)} role={live}>
      {icon ? <span className="tb-notice__icon">{icon}</span> : null}
      <div className="tb-notice__body">{children}</div>
    </div>
  );
}
