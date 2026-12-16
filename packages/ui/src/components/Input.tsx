import type { InputHTMLAttributes } from "react";
import { cx } from "../lib/cx";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  /** Required: the label is bound to this id. */
  id: string;
  label?: string;
  hint?: string;
  error?: string;
  rounded?: boolean;
  className?: string;
}

export function Input({ id, label, hint, error, rounded = true, className, ...rest }: InputProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cx("tb-field", className)}>
      {label ? (
        <label className="tb-field__label" htmlFor={id}>
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={cx("tb-input", !rounded && "tb-input--rect")}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...rest}
      />
      {hint && !error ? (
        <p className="tb-field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="tb-field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
