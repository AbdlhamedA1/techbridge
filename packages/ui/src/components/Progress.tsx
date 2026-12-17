export interface ProgressProps {
  value: number;
  max?: number;
  /** Accessible description, for example "6 of 14 days". */
  label: string;
  className?: string;
}

/** Thin progress bar. Always carries a text label, never a bare colour band. */
export function Progress({ value, max = 100, label, className }: ProgressProps) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div
      className={className ? `tb-progress ${className}` : "tb-progress"}
      role="img"
      aria-label={label}
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}
