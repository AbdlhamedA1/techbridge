import { cx } from "../lib/cx";

export type OrbSize = "xs" | "sm" | "lg" | "xl";

export interface AssistantOrbProps {
  size?: OrbSize;
  /** A soft halo behind the mark. For the hero on the empty screen only. */
  halo?: boolean;
  className?: string;
}

/**
 * The assistant's mark: a soft lilac-to-pink orb with a warm centre and a
 * highlight in the top-left, so it reads as a lit sphere rather than a badge.
 *
 * It is the only place in the product where pastels blend, and it carries the
 * assistant's identity the same way in the rail, the thread and the empty
 * screen. Decorative on purpose: the assistant's name is always next to it in
 * text, so the mark never carries meaning on its own.
 */
export function AssistantOrb({ size = "sm", halo = false, className }: AssistantOrbProps) {
  return (
    <span
      className={cx("tb-orb", `tb-orb--${size}`, halo && "tb-orb--halo", className)}
      aria-hidden="true"
    >
      <span className="tb-orb__shine" />
    </span>
  );
}
