import type { AiChatConversation } from "@techbridge/core";
import { Button, Card, Icon, cx } from "@techbridge/ui";

import { formatDateTime } from "../../lib/format";

export interface ConversationRailProps {
  conversations: AiChatConversation[];
  activeId: string | null;
  onSelect: (conversationId: string) => void;
  onNew: () => void;
  labels: { title: string; newConversation: string; empty: string };
}

/**
 * The history rail: every conversation the user has had, newest first, plus the
 * way back to a fresh one. Selecting a row continues that thread where it
 * stopped instead of starting over.
 */
export function ConversationRail({
  conversations,
  activeId,
  onSelect,
  onNew,
  labels,
}: ConversationRailProps) {
  return (
    <Card padding="sm" className="chat-rail">
      <div className="chat-rail__head">
        <span className="tb-eyebrow">{labels.title}</span>
        <Button
          size="sm"
          variant="secondary"
          iconLeft={<Icon name="plus" size={14} />}
          onClick={onNew}
        >
          {labels.newConversation}
        </Button>
      </div>

      {conversations.length === 0 ? (
        <p className="tb-muted tb-text-sm chat-rail__empty">{labels.empty}</p>
      ) : (
        <ul className="chat-rail__list">
          {conversations.map((conversation) => {
            const active = conversation.id === activeId;
            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  className={cx("chat-rail__item", active && "chat-rail__item--active")}
                  aria-current={active ? "true" : undefined}
                  onClick={() => onSelect(conversation.id)}
                >
                  <span className="chat-rail__title" dir="auto">
                    {conversation.title}
                  </span>
                  <span className="chat-rail__preview" dir="auto">
                    {conversation.preview}
                  </span>
                  <span className="chat-rail__meta">
                    {formatDateTime(conversation.updatedAt)} · {conversation.messageCount}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
