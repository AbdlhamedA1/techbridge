import type { TextareaHTMLAttributes } from "react";
import { cx } from "../lib/cx";

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  /** Required: the label is bound to this id. */
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
}

export function Textarea({ id, label, hint, error, className, rows = 3, ...rest }: TextareaProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cx("tb-field", className)}>
      <label className="tb-field__label" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className="tb-textarea"
        rows={rows}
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
