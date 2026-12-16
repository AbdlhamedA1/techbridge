import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";

export type CardTone = "white" | "cream" | "lilac" | "pink" | "blue" | "yellow" | "ink";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "className"> {
  tone?: CardTone;
  padding?: CardPadding;
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
}

/** Soft pastel surface with a large radius. `tone` carries meaning, not decoration. */
export function Card({
  tone = "white",
  padding = "md",
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cx(
        "tb-card",
        tone !== "white" && `tb-card--${tone}`,
        padding !== "md" && `tb-card--pad-${padding}`,
        interactive && "tb-card--interactive",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cx("tb-card__title", className)}>{children}</h3>;
}

export function CardMeta({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("tb-card__meta", className)}>{children}</p>;
}
