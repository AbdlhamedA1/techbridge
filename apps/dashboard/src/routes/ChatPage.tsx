import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  hasMessage,
  type AiChatConversation,
  type AiChatMessage,
  type AiChatSuggestion,
} from "@techbridge/core";
import { AssistantOrb, Button, Card, Icon, Notice, PageHeader } from "@techbridge/ui";

import { AsyncView, SkeletonCard, SkeletonLine } from "../components/AsyncView";
import { Composer } from "../components/chat/Composer";
import { ConversationRail } from "../components/chat/ConversationRail";
import { MessageList } from "../components/chat/MessageList";
import { useAsync } from "../hooks/useAsync";
import { useLocale } from "../i18n/LocaleProvider";
import { useApi } from "../session/ApiProvider";

/**
 * One loaded thread, keyed by the conversation it belongs to. Keeping the key
 * next to the messages means a conversation switch reads as loading without a
 * state write inside an effect, and a thread we just wrote never blanks.
 */
interface ThreadState {
  key: string;
  messages: AiChatMessage[];
  error: string | null;
}

/**
 * The platform assistant. It is a shared element rather than one workspace's
 * screen: every space links here, and the thread, the history and the starter
 * prompts are the same for all of them.
 *
 * The page owns the four states the PRD asks of every screen: the empty first
 * run with starter prompts, a thread with its history, a pending reply (typing
 * indicator, sending disabled) and a failed reply that keeps the message and
 * offers to send it again.
 */
export function ChatPage() {
  const api = useApi();
  const { locale, t } = useLocale();
  const navigate = useNavigate();
  const params = useParams<{ conversationId?: string }>();
  const activeId = params.conversationId ?? null;
  const threadKey = activeId ?? "new";

  const bootstrap = useAsync(() => api.chat.bootstrap(), []);
  const [createdConversations, setCreatedConversations] = useState<AiChatConversation[] | null>(
    null,
  );
  const [thread, setThread] = useState<ThreadState | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [failedBody, setFailedBody] = useState<string | null>(null);
  const [threadAttempt, setThreadAttempt] = useState(0);
  /** Set right before we show a thread we already hold, so it is not re-fetched. */
  const skipLoad = useRef<string | null>(null);

  const bootstrapConversations = useMemo(
    () => (bootstrap.state.status === "success" ? bootstrap.state.data.conversations : []),
    [bootstrap.state],
  );
  const conversations = createdConversations ?? bootstrapConversations;

  const current = thread && thread.key === threadKey ? thread : null;
  const messages = useMemo(() => current?.messages ?? [], [current]);
  const threadError = current?.error ?? null;
  const threadLoading = activeId !== null && current === null;

  // Load the selected conversation. Nothing is written here synchronously: the
  // thread appears when the call answers, and a thread we already hold is
  // skipped because its key is already in state.
  useEffect(() => {
    if (!activeId) return;
    if (skipLoad.current === activeId) {
      skipLoad.current = null;
      return;
    }

    let active = true;
    api.chat.conversation(activeId).then(
      (detail) => {
        if (!active) return;
        setThread({ key: activeId, messages: detail.messages, error: null });
      },
      (cause: unknown) => {
        if (!active) return;
        setThread({
          key: activeId,
          messages: [],
          error: cause instanceof Error ? cause.message : t("chat.errorLoad"),
        });
      },
    );

    return () => {
      active = false;
    };
  }, [activeId, api, threadAttempt, t]);

  const send = useCallback(
    async (raw: string) => {
      const body = raw.trim();
      if (body.length === 0 || sending) return;

      const optimistic: AiChatMessage = {
        id: `local-${Date.now()}`,
        conversationId: activeId ?? "new",
        author: "user",
        body,
        createdAt: new Date().toISOString(),
        status: "pending",
      };

      setSending(true);
      setSendError(null);
      setFailedBody(null);
      setDraft("");
      setThread({ key: threadKey, messages: [...messages, optimistic], error: null });

      try {
        const turn = await api.chat.send({ body, conversationId: activeId ?? undefined });
        setThread({
          key: turn.conversation.id,
          messages: [...messages, turn.userMessage, turn.assistantMessage],
          error: null,
        });
        setCreatedConversations((state) => [
          turn.conversation,
          ...(state ?? bootstrapConversations).filter((item) => item.id !== turn.conversation.id),
        ]);

        if (activeId !== turn.conversation.id) {
          skipLoad.current = turn.conversation.id;
          navigate(`/chat/${turn.conversation.id}`, { replace: true });
        }
      } catch (cause) {
        // Keep the turn on screen and mark it failed: the text is not lost, and
        // the notice above the composer offers to send it again.
        setThread((currentThread) => {
          const shown =
            currentThread && currentThread.key === threadKey ? currentThread.messages : messages;
          return {
            key: threadKey,
            messages: shown.map((message) =>
              message.id === optimistic.id ? { ...message, status: "failed" } : message,
            ),
            error: null,
          };
        });
        setSendError(cause instanceof Error ? cause.message : t("chat.errorReply"));
        setFailedBody(body);
      } finally {
        setSending(false);
      }
    },
    [activeId, api, bootstrapConversations, messages, navigate, sending, t, threadKey],
  );

  function startNew(): void {
    skipLoad.current = null;
    setSendError(null);
    setFailedBody(null);
    setDraft("");
    navigate("/chat");
  }

  const assistantName =
    bootstrap.state.status === "success" ? bootstrap.state.data.assistantName : "Bridge";
  const tagline =
    bootstrap.state.status === "success" ? bootstrap.state.data.assistantTagline : undefined;
  const suggestions = bootstrap.state.status === "success" ? bootstrap.state.data.suggestions : [];

  /**
   * Starter prompts come from the server, but the UI knows how to say them: a
   * known suggestion is read from the i18n table in the reader's language, and
   * anything the table does not know keeps the server's text.
   */
  const suggestionCopy = (suggestion: AiChatSuggestion, field: "prompt" | "hint"): string => {
    const key = `chat.suggestion.${suggestion.id}.${field}`;
    return hasMessage(locale, key) ? t(key) : suggestion[field];
  };

  return (
    <div className="tb-stack tb-stack--lg">
      <PageHeader
        eyebrow="Assistant"
        title={assistantName}
        description={tagline ?? "Answers from your board, your reviews and the programme handbook."}
      />

      <AsyncView
        state={bootstrap.state}
        onRetry={bootstrap.reload}
        skeleton={<SkeletonCard lines={6} />}
      >
        {() => (
          <div className="chat-layout">
            <ConversationRail
              conversations={conversations}
              activeId={activeId}
              onSelect={(conversationId) => navigate(`/chat/${conversationId}`)}
              onNew={startNew}
              labels={{
                title: t("chat.history"),
                newConversation: t("chat.newConversation"),
                empty: t("chat.historyEmpty"),
              }}
            />

            <Card padding="sm" className="chat-panel">
              {threadLoading ? (
                <div className="chat-panel__loading">
                  <SkeletonLine width="35%" />
                  <SkeletonLine width="80%" />
                  <SkeletonLine width="60%" />
                </div>
              ) : threadError ? (
                <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
                  <div className="tb-row tb-row--between">
                    <span>{threadError}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setThreadAttempt((current) => current + 1)}
                    >
                      {t("chat.retry")}
                    </Button>
                  </div>
                </Notice>
              ) : messages.length === 0 ? (
                <div className="chat-empty">
                  <AssistantOrb size="xl" halo />
                  <h2 className="chat-empty__title">{t("chat.emptyTitle")}</h2>
                  <p className="chat-empty__body">{t("chat.emptyBody")}</p>

                  <div className="chat-suggestions">
                    <p className="tb-eyebrow">{t("chat.suggestions")}</p>
                    <div className="chat-suggestions__grid">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion.id}
                          type="button"
                          className="chat-suggestion"
                          onClick={() => void send(suggestionCopy(suggestion, "prompt"))}
                          disabled={sending}
                        >
                          <span className="chat-suggestion__prompt" dir="auto">
                            {suggestionCopy(suggestion, "prompt")}
                          </span>
                          <span className="chat-suggestion__hint" dir="auto">
                            {suggestionCopy(suggestion, "hint")}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <MessageList
                  messages={messages}
                  assistantName={assistantName}
                  pending={sending}
                  labels={{
                    typing: t("chat.typing"),
                    you: t("chat.you"),
                    sources: t("chat.sources"),
                    notSent: t("chat.notSent"),
                    phrasing: {
                      title: t("chat.phrasingTitle"),
                      use: t("chat.phrasingUse"),
                      dismiss: t("chat.phrasingDismiss"),
                    },
                  }}
                  onUsePhrasing={setDraft}
                />
              )}

              {messages.length > 0 && !sending ? (
                <div className="chat-followups">
                  <span className="tb-eyebrow chat-followups__label">{t("chat.followUps")}</span>
                  {suggestions.slice(0, 3).map((suggestion) => (
                    <button
                      key={suggestion.id}
                      type="button"
                      className="chat-followup"
                      onClick={() => void send(suggestionCopy(suggestion, "prompt"))}
                    >
                      <span dir="auto">{suggestionCopy(suggestion, "prompt")}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {sendError ? (
                <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
                  <div className="tb-row tb-row--between">
                    <span>{sendError}</span>
                    {failedBody ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void send(failedBody)}
                        disabled={sending}
                      >
                        {t("chat.retry")}
                      </Button>
                    ) : null}
                  </div>
                </Notice>
              ) : null}

              <Composer
                value={draft}
                onChange={setDraft}
                onSend={() => void send(draft)}
                busy={sending}
                labels={{
                  placeholder: t("chat.placeholder"),
                  hint: t("chat.hint"),
                  send: t("chat.send"),
                  sending: t("chat.sending"),
                }}
              />
            </Card>
          </div>
        )}
      </AsyncView>
    </div>
  );
}
