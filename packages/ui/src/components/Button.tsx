import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "ghost-on-dark" | "on-dark";
export type ButtonSize = "sm" | "md" | "lg";

interface SharedProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  block?: boolean;
}

function classes({ variant = "primary", size = "md", block }: SharedProps, extra?: string) {
  return cx(
    "tb-btn",
    variant !== "primary" && `tb-btn--${variant}`,
    size !== "md" && `tb-btn--${size}`,
    block && "tb-btn--block",
    extra,
  );
}

export interface ButtonProps
  extends SharedProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  className?: string;
}

/** Pill button. Primary is the only near-black fill on a page. */
export function Button({
  variant,
  size,
  iconLeft,
  iconRight,
  block,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={classes({ variant, size, block }, className)} {...rest}>
      {iconLeft ? <span className="tb-btn__icon">{iconLeft}</span> : null}
      {children}
      {iconRight ? <span className="tb-btn__icon">{iconRight}</span> : null}
    </button>
  );
}

export interface ButtonLinkProps
  extends SharedProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> {
  className?: string;
}

/** Same visual as Button, rendered as an anchor for real navigation. */
export function ButtonLink({
  variant,
  size,
  iconLeft,
  iconRight,
  block,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a className={classes({ variant, size, block }, className)} {...rest}>
      {iconLeft ? <span className="tb-btn__icon">{iconLeft}</span> : null}
      {children}
      {iconRight ? <span className="tb-btn__icon">{iconRight}</span> : null}
    </a>
  );
}
