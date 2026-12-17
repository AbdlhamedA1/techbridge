import { useState } from "react";
import { RETRO_COLUMN_LABELS, type RetroColumn, type TeamWorkspace } from "@techbridge/core";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  Notice,
  Textarea,
} from "@techbridge/ui";

import { formatDate, formatDateTime } from "../../lib/format";
import {
  avatarToneFor,
  clientVerdictLabel,
  clientVerdictTone,
  memberMap,
  memberName,
} from "../../lib/team";

const retroColumns: readonly RetroColumn[] = ["went_well", "went_wrong", "improvement"];

export interface StandupTabProps {
  workspace: TeamWorkspace;
  onSubmitStandup: (input: { yesterday: string; today: string; blockers: string }) => Promise<void>;
}

/** Async standup, sprint review and retrospective (FR-018, FR-019, FR-020). */
export function StandupTab({ workspace, onSubmitStandup }: StandupTabProps) {
  const members = memberMap(workspace.members);
  const currentMemberId = workspace.members[0]?.id;

  const [yesterday, setYesterday] = useState("");
  const [today, setToday] = useState("");
  const [blockers, setBlockers] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const alreadyPosted = workspace.standups.some((entry) => entry.memberId === currentMemberId);
  const feed = [...workspace.standups].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  async function submit() {
    if (yesterday.trim().length === 0 || today.trim().length === 0) {
      setError("Yesterday and today are both required. Blockers can say None.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await onSubmitStandup({
        yesterday: yesterday.trim(),
        today: today.trim(),
        blockers: blockers.trim() || "None.",
      });
      setSent(true);
      setYesterday("");
      setToday("");
      setBlockers("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That standup did not send.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tb-stack">
      <div className="dash-columns">
        <Card>
          <CardTitle>{alreadyPosted ? "Update today's standup" : "Today's standup"}</CardTitle>
          <CardMeta>
            Standup is optional. Posting here means you do not have to repeat it on the call, and
            your mentor can see it either way.
          </CardMeta>

          {sent ? (
            <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
              Standup posted. Your team and your mentor can see it now.
            </Notice>
          ) : null}

          {error ? (
            <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
              {error}
            </Notice>
          ) : null}

          <Textarea
            id="standup-yesterday"
            label="Yesterday"
            rows={2}
            value={yesterday}
            onChange={(event) => setYesterday(event.target.value)}
          />
          <Textarea
            id="standup-today"
            label="Today"
            rows={2}
            value={today}
            onChange={(event) => setToday(event.target.value)}
          />
          <Textarea
            id="standup-blockers"
            label="Blockers"
            hint="Anything you cannot move past on your own. Write None if there is nothing."
            rows={2}
            value={blockers}
            onChange={(event) => setBlockers(event.target.value)}
          />
          <div className="tb-row">
            <Button onClick={submit} disabled={busy}>
              {busy ? "Posting..." : alreadyPosted ? "Update standup" : "Post standup"}
            </Button>
            <span className="tb-muted tb-text-sm">Cut-off is 10:00. Later posts are marked late.</span>
          </div>
        </Card>

        <Card tone="cream">
          <p className="tb-eyebrow">Sprint review · last sprint</p>
          <CardTitle>Sprint 03 review</CardTitle>
          <CardMeta>Reviewed {formatDate(workspace.sprintReview.reviewedAt)}</CardMeta>
          <p className="team-brief__body">{workspace.sprintReview.summary}</p>

          <div className="team-feedback">
            {workspace.sprintReview.feedback.map((item) => (
              <div key={item.id} className="team-feedback__item">
                <div className="tb-row tb-row--between">
                  <span className="dash-list__title">{item.author}</span>
                  <Badge tone={clientVerdictTone[item.verdict]} dot>
                    {clientVerdictLabel[item.verdict]}
                  </Badge>
                </div>
                <p className="tb-text-sm">{item.body}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="tb-eyebrow">New requests pushed into the backlog</p>
            <ul className="team-plain-list">
              {workspace.sprintReview.newRequests.map((request) => (
                <li key={request}>{request}</li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <Card>
        <CardTitle>Today's standup feed</CardTitle>
        <CardMeta>
          {feed.length} {feed.length === 1 ? "person has" : "people have"} posted. Late posts stay
          visible and are flagged for your mentor, never blocked.
        </CardMeta>

        {feed.length === 0 ? (
          <p className="tb-muted tb-text-sm">Nobody has posted yet today.</p>
        ) : (
          <ul className="team-feed">
            {feed.map((entry) => (
              <li key={entry.id} className="team-feed__item">
                <Avatar
                  name={memberName(members, entry.memberId)}
                  tone={avatarToneFor(workspace.members, entry.memberId)}
                />
                <div className="team-feed__body">
                  <div className="tb-row tb-row--between">
                    <span className="dash-list__title">{memberName(members, entry.memberId)}</span>
                    <span className="tb-row">
                      {entry.late ? <Badge tone="warning">Late</Badge> : null}
                      <span className="dash-list__meta">{formatDateTime(entry.submittedAt)}</span>
                    </span>
                  </div>
                  <dl className="team-standup">
                    <div>
                      <dt>Yesterday</dt>
                      <dd>{entry.yesterday}</dd>
                    </div>
                    <div>
                      <dt>Today</dt>
                      <dd>{entry.today}</dd>
                    </div>
                    <div>
                      <dt>Blockers</dt>
                      <dd>{entry.blockers}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardTitle>Retrospective</CardTitle>
        <CardMeta>
          Team and mentor share this board. Improvement actions carry an owner and resurface in the
          next sprint planning.
        </CardMeta>

        <div className="team-retro">
          {retroColumns.map((column) => (
            <section key={column} className={`team-retro__column team-retro__column--${column}`}>
              <h3 className="team-retro__title">{RETRO_COLUMN_LABELS[column]}</h3>
              <ul>
                {workspace.retro
                  .filter((item) => item.column === column)
                  .map((item) => (
                    <li key={item.id} className="team-retro__item">
                      <p>{item.body}</p>
                      <div className="tb-row">
                        <Avatar
                          name={memberName(members, item.authorId)}
                          tone={avatarToneFor(workspace.members, item.authorId)}
                          size="sm"
                        />
                        <span className="dash-list__meta">
                          {memberName(members, item.authorId)}
                          {item.ownerId ? ` · owner ${memberName(members, item.ownerId)}` : ""}
                        </span>
                        {item.carriedOver ? <Badge tone="warning">Carried over</Badge> : null}
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </Card>
    </div>
  );
}
