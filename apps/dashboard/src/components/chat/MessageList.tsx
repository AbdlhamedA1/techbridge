import { useEffect, useRef, useState } from "react";
import type { AiChatMessage } from "@techbridge/core";
import { AssistantOrb, Avatar, Badge, Icon, cx } from "@techbridge/ui";

import { PhrasingCard } from "./PhrasingCard";

import { formatDateTime } from "../../lib/format";

export interface MessageListProps {
  messages: AiChatMessage[];
  assistantName: string;
  /** A reply is in flight: show the typing indicator at the end of the thread. */
  pending: boolean;
  /** The newest assistant turn streams in, the way the real endpoint does. */
  streamLastReply?: boolean;
  labels: {
    typing: string;
    you: string;
    sources: string;
    notSent: string;
    phrasing: { title: string; use: string; dismiss: string };
  };
  /** Writes a sharper question into the composer; the person still sends it. */
  onUsePhrasing?: (text: string) => void;
}

/**
 * Reveals an answer at a readable pace, the way a streamed reply arrives.
 *
 * The visible slice is derived from a counter keyed by the text, so a new
 * message starts from zero without a state write inside the effect. Anyone who
 * asked their system for less motion gets the whole answer at once.
 */
function useStreamedText(text: string, enabled: boolean): { shown: string; streaming: boolean } {
  const [revealed, setRevealed] = useState<{ text: string; count: number } | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      const skip = window.setTimeout(() => setRevealed({ text, count: text.length }), 0);
      return () => window.clearTimeout(skip);
    }

    const step = Math.max(2, Math.ceil(text.length / 90));
    const timer = window.setInterval(() => {
      setRevealed((current) => {
        const base = current && current.text === text ? current.count : 0;
        const next = base + step;
        return { text, count: next >= text.length ? text.length : next };
      });
    }, 16);

    return () => window.clearInterval(timer);
  }, [text, enabled]);

  const count = enabled ? (revealed && revealed.text === text ? revealed.count : 0) : text.length;

  return { shown: text.slice(0, count), streaming: count < text.length };
}

function Bubble({
  message,
  assistantName,
  stream,
  labels,
  onUsePhrasing,
}: {
  message: AiChatMessage;
  assistantName: string;
  stream: boolean;
  labels: MessageListProps["labels"];
  onUsePhrasing?: (text: string) => void;
}) {
  const fromUser = message.author === "user";
  const { shown, streaming } = useStreamedText(message.body, stream);
  const failed = message.status === "failed";

  return (
    <li
      className={cx(
        "chat-msg",
        fromUser ? "chat-msg--user" : "chat-msg--assistant",
        failed && "chat-msg--failed",
      )}
    >
      {fromUser ? (
        <Avatar name={labels.you} tone="blue" size="sm" />
      ) : (
        <AssistantOrb size="sm" />
      )}
      <div className="chat-msg__body">
        <div className="chat-msg__head">
          <span className="chat-msg__who">{fromUser ? labels.you : assistantName}</span>
          <span className="chat-msg__time">{formatDateTime(message.createdAt)}</span>
          {failed ? (
            <Badge tone="danger" dot>
              {labels.notSent}
            </Badge>
          ) : null}
        </div>

        <div className="chat-msg__bubble">
          {/* `dir="auto"` keeps punctuation on the right side of an English
              answer inside an Arabic page, instead of flipping it to the left. */}
          <p className="chat-msg__text" dir="auto">
            {shown}
          </p>
          {streaming ? <span className="chat-msg__caret" aria-hidden="true" /> : null}
        </div>

        {message.sources && message.sources.length > 0 && !streaming ? (
          <p className="chat-msg__sources">
            <Icon name="book" size={13} />
            <span>
              {labels.sources}: {message.sources.join(" · ")}
            </span>
          </p>
        ) : null}

        {message.refinement && !streaming ? (
          <PhrasingCard
            refinement={message.refinement}
            labels={labels.phrasing}
            onUse={onUsePhrasing}
          />
        ) : null}
      </div>
    </li>
  );
}

/** The thread: user turns on one side, assistant turns on the other. */
export function MessageList({
  messages,
  assistantName,
  pending,
  streamLastReply = true,
  labels,
  onUsePhrasing,
}: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const lastAssistantId = [...messages].reverse().find((item) => item.author === "assistant")?.id;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, pending]);

  return (
    <div className="chat-thread" role="log" aria-live="polite" aria-label="Conversation">
      <ul className="chat-thread__list">
        {messages.map((message) => (
          <Bubble
            key={message.id}
            message={message}
            assistantName={assistantName}
            stream={streamLastReply && message.id === lastAssistantId}
            labels={labels}
            onUsePhrasing={onUsePhrasing}
          />
        ))}

        {pending ? (
          <li className="chat-msg chat-msg--assistant chat-msg--typing">
            <AssistantOrb size="sm" />
            <div className="chat-msg__body">
              <div className="chat-msg__bubble chat-typing">
                <span className="chat-typing__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="chat-typing__label">{labels.typing}</span>
              </div>
            </div>
          </li>
        ) : null}
      </ul>
      <div ref={endRef} />
    </div>
  );
}
