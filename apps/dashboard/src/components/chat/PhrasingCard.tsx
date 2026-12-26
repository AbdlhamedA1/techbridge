import type { AiChatRefinement } from "@techbridge/core";
import { Button, Icon } from "@techbridge/ui";

export interface PhrasingCardProps {
  refinement: AiChatRefinement;
  labels: { title: string; use: string; dismiss: string };
  /** Drops the sharper version into the composer. */
  onUse?: (text: string) => void;
  onDismiss?: () => void;
}

/**
 * The assistant's offer to sharpen the question, not the answer.
 *
 * It sits under the reply it belongs to, quotes what was asked, and gives the
 * version that names the specifics — sprint, task, dependency — plus one line
 * on why that one gets further. Acting on it writes the better question into
 * the composer instead of sending it, so the person still decides.
 */
export function PhrasingCard({ refinement, labels, onUse, onDismiss }: PhrasingCardProps) {
  return (
    <aside className="chat-phrasing">
      <p className="chat-phrasing__head">
        <span className="chat-phrasing__icon" aria-hidden="true">
          <Icon name="sparkles" size={12} />
        </span>
        {labels.title}
      </p>

      <p className="chat-phrasing__original" dir="auto">
        {refinement.original}
      </p>
      <p className="chat-phrasing__improved" dir="auto">
        {refinement.improved}
      </p>
      <p className="chat-phrasing__note" dir="auto">
        {refinement.note}
      </p>

      <div className="chat-phrasing__actions">
        {onUse ? (
          <Button size="sm" variant="secondary" onClick={() => onUse(refinement.improved)}>
            {labels.use}
          </Button>
        ) : null}
        {onDismiss ? (
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            {labels.dismiss}
          </Button>
        ) : null}
      </div>
    </aside>
  );
}
