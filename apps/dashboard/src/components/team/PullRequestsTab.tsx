import { useState } from "react";
import {
  PULL_REQUEST_STATE_LABELS,
  type PullRequest,
  type TeamMember,
  type TeamWorkspace,
} from "@techbridge/core";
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
} from "@techbridge/ui";

import { formatDateTime } from "../../lib/format";
import {
  avatarToneFor,
  checkTone,
  findingTone,
  formatFileSize,
  memberMap,
  memberName,
  pullRequestStateTone,
  reviewDecisionLabel,
  reviewDecisionTone,
} from "../../lib/team";

export interface PullRequestsTabProps {
  workspace: TeamWorkspace;
  onRunAiReview: (prNumber: number) => Promise<unknown>;
}

/** Pull requests, the mentor's review and the on-demand AI review (FR-022, FR-023, DEC-014). */
export function PullRequestsTab({ workspace, onRunAiReview }: PullRequestsTabProps) {
  const members = memberMap(workspace.members);
  const [running, setRunning] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { usedToday, limitPerDay } = workspace.aiReviewQuota;
  const remaining = Math.max(0, limitPerDay - usedToday);

  async function runAiReview(prNumber: number) {
    setRunning(prNumber);
    setError(null);
    try {
      await onRunAiReview(prNumber);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The review did not run.");
    } finally {
      setRunning(null);
    }
  }

  if (workspace.pullRequests.length === 0) {
    return (
      <Card>
        <CardTitle>No pull requests yet</CardTitle>
        <CardMeta>
          Open one from your own repository with a branch named after the task, for example{" "}
          <span className="tb-mono tb-ltr">feature/T-128</span>. TechBridge picks it up and moves the
          task to Code review. The pattern is a recommendation, not a rule.
        </CardMeta>
      </Card>
    );
  }

  return (
    <div className="tb-stack">
      <div className="tb-row tb-row--between">
        <div className="tb-row">
          <Badge tone="ink" dot>
            {workspace.github.repo}
          </Badge>
          <span className="tb-muted tb-text-sm">
            {workspace.github.connected
              ? `Synced ${formatDateTime(workspace.github.lastSyncedAt ?? "")}`
              : "GitHub is not connected"}
          </span>
        </div>
        <span className="tb-muted tb-text-sm">
          AI reviews today: {usedToday} of {limitPerDay}
        </span>
      </div>

      <Notice tone="info" icon={<Icon name="sparkles" size={16} />}>
        <strong>The mentor's review is the one that counts</strong>
        <span>
          AI review is advisory and runs only when you ask for it, on the diff, static analysis and
          CI results. Your code is never executed on our servers.
        </span>
      </Notice>

      {error ? (
        <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
          {error}
        </Notice>
      ) : null}

      <div className="tb-stack tb-stack--sm">
        {workspace.pullRequests.map((pullRequest) => (
          <PullRequestCard
            key={pullRequest.number}
            pullRequest={pullRequest}
            workspace={workspace}
            members={members}
            running={running === pullRequest.number}
            remaining={remaining}
            onRunAiReview={runAiReview}
          />
        ))}
      </div>

      <Card>
        <div className="tb-row tb-row--between">
          <CardTitle>Deliverables that are not on GitHub</CardTitle>
          <Button variant="secondary" size="sm" iconLeft={<Icon name="upload" size={16} />} disabled>
            Upload deliverable
          </Button>
        </div>
        <CardMeta>
          For work that does not live in a repository. Uploads switch on with the file storage
          service, so nothing here leaves your device yet.
        </CardMeta>

        {workspace.deliverables.length === 0 ? (
          <p className="tb-muted tb-text-sm">No deliverables uploaded.</p>
        ) : (
          <ul className="team-plain-list">
            {workspace.deliverables.map((deliverable) => (
              <li key={deliverable.id} className="tb-row">
                <Icon name="file" size={16} />
                <span className="tb-mono tb-ltr">{deliverable.fileName}</span>
                <span className="tb-muted tb-text-sm">{formatFileSize(deliverable.sizeBytes)}</span>
                <Badge tone={deliverable.status === "reviewed" ? "success" : "warning"} dot>
                  {deliverable.status === "reviewed" ? "Reviewed" : "Waiting for review"}
                </Badge>
                <span className="dash-list__meta">
                  {memberName(members, deliverable.uploadedById)} ·{" "}
                  {formatDateTime(deliverable.uploadedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function PullRequestCard({
  pullRequest,
  workspace,
  members,
  running,
  remaining,
  onRunAiReview,
}: {
  pullRequest: PullRequest;
  workspace: TeamWorkspace;
  members: Map<string, TeamMember>;
  running: boolean;
  remaining: number;
  onRunAiReview: (prNumber: number) => void;
}) {
  const review = pullRequest.review;
  const aiReview = pullRequest.aiReview;

  return (
    <article className="team-pr">
      <div className="tb-row tb-row--between">
        <div className="tb-row">
          <Icon name="github" size={18} />
          <span className="tb-mono tb-ltr team-pr__number">#{pullRequest.number}</span>
          <h3 className="team-pr__title">{pullRequest.title}</h3>
        </div>
        <Badge tone={pullRequestStateTone[pullRequest.state]} dot>
          {PULL_REQUEST_STATE_LABELS[pullRequest.state]}
        </Badge>
      </div>

      <div className="tb-row">
        <Badge outline>
          <span className="tb-mono tb-ltr">{pullRequest.branch}</span>
        </Badge>
        {pullRequest.taskId ? <Badge tone="lilac">{pullRequest.taskId}</Badge> : null}
        <Badge tone={checkTone[pullRequest.checks]} dot>
          CI {pullRequest.checks}
        </Badge>
        <span className="tb-mono tb-ltr tb-text-sm">{pullRequest.commitSha.slice(0, 7)}</span>
        <span className="tb-text-sm">
          <span className="team-diff-add">+{pullRequest.additions}</span>{" "}
          <span className="team-diff-del">-{pullRequest.deletions}</span>
        </span>
      </div>

      <div className="tb-row tb-row--between">
        <span className="tb-row">
          <Avatar
            name={memberName(members, pullRequest.authorId)}
            tone={avatarToneFor(workspace.members, pullRequest.authorId)}
            size="sm"
          />
          <span className="dash-list__meta">
            {memberName(members, pullRequest.authorId)} · updated{" "}
            {formatDateTime(pullRequest.updatedAt)}
          </span>
        </span>
        <ButtonLink
          variant="secondary"
          size="sm"
          href={pullRequest.diffUrl}
          target="_blank"
          rel="noreferrer"
          iconRight={<Icon name="arrowUpRight" size={14} />}
        >
          Open diff on GitHub
        </ButtonLink>
      </div>

      {review ? (
        <div className="team-review">
          <div className="tb-row tb-row--between">
            <span className="dash-list__title">Mentor review · {review.reviewer}</span>
            <Badge tone={reviewDecisionTone[review.decision]} dot>
              {reviewDecisionLabel[review.decision]}
            </Badge>
          </div>
          <p className="tb-text-sm">{review.summary}</p>
          {review.comments.length > 0 ? (
            <ul className="team-comments">
              {review.comments.map((comment) => (
                <li key={comment.id}>
                  <span className="tb-mono tb-ltr team-comment__path">
                    {comment.path}:{comment.line}
                  </span>
                  <p className="tb-text-sm">{comment.body}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <p className="tb-muted tb-text-sm">Waiting for a mentor review on this pull request.</p>
      )}

      {aiReview.status === "ready" ? (
        <div className="team-ai">
          <div className="tb-row tb-row--between">
            <span className="dash-list__title">AI review · advisory</span>
            {aiReview.generatedAt ? (
              <span className="dash-list__meta">{formatDateTime(aiReview.generatedAt)}</span>
            ) : null}
          </div>
          <ul className="team-findings">
            {aiReview.findings.map((finding) => (
              <li key={finding.id}>
                <Badge tone={findingTone[finding.severity]} dot>
                  {finding.severity}
                </Badge>
                <span className="tb-mono tb-ltr team-comment__path">
                  {finding.path}
                  {finding.line ? `:${finding.line}` : ""}
                </span>
                <p className="tb-text-sm">{finding.body}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="tb-row">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Icon name="sparkles" size={16} />}
            disabled={running || remaining === 0}
            onClick={() => onRunAiReview(pullRequest.number)}
          >
            {running ? "Reviewing..." : "Run AI code review"}
          </Button>
          <span className="tb-muted tb-text-sm">
            {remaining === 0
              ? "No reviews left today. The quota resets tomorrow."
              : `${remaining} of ${workspace.aiReviewQuota.limitPerDay} left today.`}
          </span>
        </div>
      )}
    </article>
  );
}
