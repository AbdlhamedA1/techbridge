import { useState } from "react";
import {
  BOARD_COLUMNS,
  BOARD_COLUMN_LABELS,
  PRIORITY_LABELS,
  type BoardColumn,
  type TeamWorkspace,
} from "@techbridge/core";
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  Drawer,
  Icon,
  Notice,
  Textarea,
} from "@techbridge/ui";

import { formatDate } from "../../lib/format";
import { priorityTone } from "../../lib/board";
import { avatarToneFor, memberMap, memberName } from "../../lib/team";

export interface TaskDrawerProps {
  taskId: string | null;
  workspace: TeamWorkspace;
  onClose: () => void;
  onMove: (taskId: string, column: BoardColumn) => Promise<void>;
  onReportBlocker: (taskId: string, description: string, impact?: string) => Promise<void>;
}

/**
 * Task detail on top of the board: what the card is, what it depends on, where
 * it can move, and how to report a blocker. The Done rule is shown, not hidden.
 */
export function TaskDrawer({ taskId, workspace, onClose, onMove, onReportBlocker }: TaskDrawerProps) {
  const task = workspace.board.find((item) => item.id === taskId) ?? null;
  const members = memberMap(workspace.members);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blockerOpen, setBlockerOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [impact, setImpact] = useState("");
  const [blockerError, setBlockerError] = useState<string | null>(null);
  const [blockerSent, setBlockerSent] = useState(false);

  function close() {
    setError(null);
    setBlockerOpen(false);
    setDescription("");
    setImpact("");
    setBlockerError(null);
    setBlockerSent(false);
    onClose();
  }

  async function move(column: BoardColumn) {
    if (!task) return;
    setBusy(true);
    setError(null);
    try {
      await onMove(task.id, column);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That move did not go through.");
    } finally {
      setBusy(false);
    }
  }

  async function submitBlocker() {
    if (!task) return;
    if (description.trim().length < 5) {
      setBlockerError("Describe what is blocking you in a sentence or two.");
      return;
    }

    setBusy(true);
    setBlockerError(null);
    try {
      await onReportBlocker(task.id, description.trim(), impact.trim());
      setBlockerSent(true);
      setBlockerOpen(false);
      setDescription("");
      setImpact("");
    } catch (cause) {
      setBlockerError(cause instanceof Error ? cause.message : "That report did not send.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Drawer
        open={task !== null}
        eyebrow={task ? <span className="tb-mono tb-ltr">{task.id}</span> : undefined}
        title={task?.title ?? ""}
        onClose={close}
        footer={
          task ? (
            <>
              <Button variant="secondary" onClick={close}>
                Close
              </Button>
              <Button
                variant="secondary"
                iconLeft={<Icon name="flag" size={16} />}
                onClick={() => {
                  setBlockerSent(false);
                  setBlockerOpen(true);
                }}
              >
                Report a blocker
              </Button>
            </>
          ) : null
        }
      >
        {task ? (
          <>
            {error ? (
              <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
                {error}
              </Notice>
            ) : null}

            {blockerSent ? (
              <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
                Blocker reported. The card is marked blocked and your mentor has been notified.
              </Notice>
            ) : null}

            <dl className="team-facts">
              <div>
                <dt>Assignee</dt>
                <dd className="tb-row">
                  <Avatar
                    name={memberName(members, task.assigneeId)}
                    tone={avatarToneFor(workspace.members, task.assigneeId)}
                    size="sm"
                  />
                  {memberName(members, task.assigneeId)}
                </dd>
              </div>
              <div>
                <dt>Priority</dt>
                <dd>
                  <Badge tone={priorityTone[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
                </dd>
              </div>
              <div>
                <dt>Story points</dt>
                <dd>{task.points}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd>{task.dueAt ? formatDate(task.dueAt) : "No date"}</dd>
              </div>
            </dl>

            {task.blocked ? (
              <Notice tone="danger" icon={<Icon name="flag" size={16} />}>
                <strong>Blocked</strong>
                <span>{task.blockedBy ?? "A dependency is still open."}</span>
              </Notice>
            ) : null}

            {task.prNumber ? (
              <p className="tb-muted tb-text-sm">
                Pull request #{task.prNumber} carries this task. Open the Pull requests tab for the
                review thread.
              </p>
            ) : null}

            <div>
              <p className="tb-eyebrow">Move this task</p>
              <div className="tb-row tb-mt-2">
                {BOARD_COLUMNS.filter((column) => column !== task.column).map((column) => {
                  const blockedByRule = column === "done";
                  return (
                    <Button
                      key={column}
                      size="sm"
                      variant="secondary"
                      disabled={busy || blockedByRule}
                      title={
                        blockedByRule
                          ? "Only a merged pull request or a mentor override moves a task to Done."
                          : undefined
                      }
                      onClick={() => move(column)}
                    >
                      {BOARD_COLUMN_LABELS[column]}
                    </Button>
                  );
                })}
              </div>
              <p className="tb-muted tb-text-sm tb-mt-2">
                Done is set by a merged pull request or by your mentor, never by dragging (FR-015).
              </p>
            </div>
          </>
        ) : null}
      </Drawer>

      <Dialog
        open={blockerOpen}
        title="Report a blocker"
        description="Your mentor is notified as soon as you send this, and the card is marked blocked until it is resolved."
        onClose={() => setBlockerOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setBlockerOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={submitBlocker} disabled={busy}>
              {busy ? "Sending..." : "Send blocker report"}
            </Button>
          </>
        }
      >
        <Textarea
          id="blocker-description"
          label="What is blocking you?"
          rows={3}
          value={description}
          error={blockerError ?? undefined}
          onChange={(event) => setDescription(event.target.value)}
        />
        <Textarea
          id="blocker-impact"
          label="Impact (optional)"
          hint="Which tasks or stories this holds up."
          rows={2}
          value={impact}
          onChange={(event) => setImpact(event.target.value)}
        />
      </Dialog>
    </>
  );
}
