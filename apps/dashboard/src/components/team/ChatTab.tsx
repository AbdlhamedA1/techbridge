import { useEffect, useRef, useState } from "react";
import type { MeetingKind, TeamWorkspace } from "@techbridge/core";
import {
  Avatar,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  Notice,
  Textarea,
} from "@techbridge/ui";

import { formatDateTime } from "../../lib/format";
import { avatarToneFor, memberMap, memberName } from "../../lib/team";

const meetingKindLabel: Record<MeetingKind, string> = {
  standup: "Standup",
  review: "Sprint review",
  retro: "Retrospective",
  mentor: "Mentor session",
  client: "Client session",
};

export interface ChatTabProps {
  workspace: TeamWorkspace;
  onSendMessage: (body: string) => Promise<void>;
}

/** Team chat and the meeting list (FR-030, FR-032). */
export function ChatTab({ workspace, onSendMessage }: ChatTabProps) {
  const members = memberMap(workspace.members);
  const currentMemberId = workspace.members[0]?.id;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [workspace.chat.length]);

  async function send() {
    const body = draft.trim();
    if (body.length === 0) return;

    setBusy(true);
    setError(null);
    try {
      await onSendMessage(body);
      setDraft("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That message did not send.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="team-split">
      <Card padding="sm" className="team-chat-card">
        <div className="team-chat-card__head">
          <CardTitle>Team channel</CardTitle>
          <CardMeta>Text, links and code. Attachments up to 10 MB once file storage is on.</CardMeta>
        </div>

        {workspace.chat.length === 0 ? (
          <p className="tb-muted tb-text-sm">No messages yet. Say hello to the team.</p>
        ) : (
          <ul className="team-chat">
            {workspace.chat.map((message) => (
              <li
                key={message.id}
                className={
                  message.authorId === currentMemberId
                    ? "team-chat__msg team-chat__msg--own"
                    : "team-chat__msg"
                }
              >
                <Avatar
                  name={memberName(members, message.authorId)}
                  tone={avatarToneFor(workspace.members, message.authorId)}
                  size="sm"
                />
                <div className="team-chat__body">
                  <div className="tb-row">
                    <span className="dash-list__title">{memberName(members, message.authorId)}</span>
                    <span className="dash-list__meta">{formatDateTime(message.createdAt)}</span>
                  </div>
                  {message.kind === "code" ? (
                    <pre className="team-code tb-ltr">{message.body}</pre>
                  ) : message.kind === "file" ? (
                    <span className="team-file">
                      <Icon name="file" size={16} />
                      {message.body}
                    </span>
                  ) : (
                    <p className="team-chat__text">{message.body}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <div ref={endRef} />

        {error ? (
          <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
            {error}
          </Notice>
        ) : null}

        <div className="team-composer">
          <Textarea
            id="chat-message"
            label="Message the team"
            rows={2}
            hint="Enter sends, Shift and Enter starts a new line. Type @ to mention a teammate."
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send();
              }
            }}
          />
          <Button onClick={send} disabled={busy || draft.trim().length === 0}>
            {busy ? "Sending..." : "Send"}
          </Button>
        </div>
      </Card>

      <Card padding="sm" className="team-meetings">
        <div className="team-chat-card__head">
          <CardTitle>Meetings</CardTitle>
          <CardMeta>Google Meet links are pasted by your mentor in V1.</CardMeta>
        </div>

        {workspace.meetings.length === 0 ? (
          <p className="tb-muted tb-text-sm">No meetings scheduled.</p>
        ) : (
          <ul className="team-meeting-list">
            {workspace.meetings.map((meeting) => (
              <li key={meeting.id} className="team-meeting">
                <div className="tb-row tb-row--between">
                  <span className="dash-list__title">{meeting.title}</span>
                  <Badge tone="lilac">{meetingKindLabel[meeting.kind]}</Badge>
                </div>
                <span className="dash-list__meta">
                  {formatDateTime(meeting.startsAt)} · {meeting.durationMinutes} min
                </span>
                {meeting.joinUrl ? (
                  <ButtonLink
                    variant="secondary"
                    size="sm"
                    href={meeting.joinUrl}
                    target="_blank"
                    rel="noreferrer"
                    iconRight={<Icon name="arrowUpRight" size={14} />}
                  >
                    Join
                  </ButtonLink>
                ) : null}
                {meeting.notes ? <p className="tb-text-sm">{meeting.notes}</p> : null}
                {meeting.decisions && meeting.decisions.length > 0 ? (
                  <ul className="team-plain-list">
                    {meeting.decisions.map((decision) => (
                      <li key={decision}>{decision}</li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
