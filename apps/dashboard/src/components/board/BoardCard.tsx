import type { AvatarTone, BadgeTone } from "@techbridge/ui";
import { Avatar, Badge } from "@techbridge/ui";

export interface BoardCardBadge {
  label: string;
  tone: BadgeTone;
  dot?: boolean;
}

export interface BoardCardProps {
  title: string;
  /** Category chip under the title: the epic on a team board, the team on the mentor board. */
  label?: string;
  badges?: readonly BoardCardBadge[];
  /** Monospace line at the foot: id, points, anything factual. */
  meta?: string;
  assigneeName?: string;
  assigneeTone?: AvatarTone;
  onClick?: () => void;
}

/**
 * One card on any status board. The team board and the mentor board render the
 * same shape, so a card only has to be built once.
 */
export function BoardCard({
  title,
  label,
  badges,
  meta,
  assigneeName,
  assigneeTone,
  onClick,
}: BoardCardProps) {
  return (
    <button type="button" className="board-card" onClick={onClick}>
      <span className="board-card__title">{title}</span>
      {label ? <span className="board-card__label">{label}</span> : null}
      {badges && badges.length > 0 ? (
        <span className="board-card__pills">
          {badges.map((badge) => (
            <Badge key={badge.label} tone={badge.tone} dot={badge.dot}>
              {badge.label}
            </Badge>
          ))}
        </span>
      ) : null}
      <span className="board-card__top">
        <span className="tb-mono tb-ltr board-card__id">{meta}</span>
        <Avatar name={assigneeName ?? "Unassigned"} tone={assigneeTone} size="sm" />
      </span>
    </button>
  );
}
