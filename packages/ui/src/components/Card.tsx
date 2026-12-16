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

export function CardTitle({ children }: { children: ReactNode }) {
  return <h3 className="tb-card__title">{children}</h3>;
}

export function CardMeta({ children }: { children: ReactNode }) {
  return <p className="tb-card__meta">{children}</p>;
}
