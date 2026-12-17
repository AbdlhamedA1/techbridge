import { cx } from "../lib/cx";

export type AvatarTone = "ink" | "lilac" | "pink" | "blue" | "yellow";
export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  /** Full name; the initials and the accessible label both come from it. */
  name: string;
  tone?: AvatarTone;
  size?: AvatarSize;
  className?: string;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/**
 * Initials avatar. The name is in the accessible label, so colour never
 * carries the identity on its own.
 */
export function Avatar({ name, tone = "ink", size = "md", className }: AvatarProps) {
  return (
    <span
      className={cx("tb-avatar", `tb-avatar--${tone}`, size !== "md" && `tb-avatar--${size}`, className)}
      role="img"
      aria-label={name}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
