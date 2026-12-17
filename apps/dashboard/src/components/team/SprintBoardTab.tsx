import { useState } from "react";
import {
  BOARD_COLUMN_LABELS,
  PRIORITY_LABELS,
  type BoardColumn,
  type WorkItemPriority,
  type TeamWorkspace,
} from "@techbridge/core";
import { Button, Dialog, Icon, Input, Notice } from "@techbridge/ui";

import { Board, BoardColumnShell } from "../board/Board";
import { BoardCard } from "../board/BoardCard";
import { priorityTone } from "../../lib/board";
import { avatarToneFor, memberMap, memberName } from "../../lib/team";
import { TaskDrawer } from "./TaskDrawer";

const priorities: readonly WorkItemPriority[] = ["low", "medium", "high", "urgent"];

export interface SprintBoardTabProps {
  workspace: TeamWorkspace;
  onAddTask: (input: { title: string; column: BoardColumn; priority: WorkItemPriority }) => Promise<void>;
  onMove: (taskId: string, column: BoardColumn) => Promise<void>;
  onReportBlocker: (taskId: string, description: string, impact?: string) => Promise<void>;
}

/**
 * The five-column sprint board (FR-015): a column per status, a card per task,
 * and an add-card control at the foot of every column.
 */
export function SprintBoardTab({ workspace, onAddTask, onMove, onReportBlocker }: SprintBoardTabProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addingTo, setAddingTo] = useState<BoardColumn | null>(null);
  const members = memberMap(workspace.members);

  const epicTitles = new Map(
    workspace.backlog.flatMap((epic) =>
      epic.stories.map((story) => [story.id, epic.title] as const),
    ),
  );

  const isEmpty = workspace.board.length === 0;

  const blockedCount = workspace.board.filter((item) => item.blocked).length;

  return (
    <div className="tb-stack">
      {isEmpty ? (
        <Notice tone="info" icon={<Icon name="clock" size={16} />}>
          <strong>Waiting for sprint setup</strong>
          <span>
            Your mentor has not moved anything into this sprint yet. You can still add a task
            yourself, and the backlog tab shows what is ready to plan.
          </span>
        </Notice>
      ) : null}

      {blockedCount > 0 ? (
        <Notice tone="warning" icon={<Icon name="flag" size={16} />}>
          <strong>
            {blockedCount} {blockedCount === 1 ? "card is" : "cards are"} blocked
          </strong>
          <span>
            Blocked cards cannot move until the dependency or the blocker is resolved. Open a card
            to see what holds it.
          </span>
        </Notice>
      ) : null}

      <Board label="Sprint board">
        {(["todo", "in_progress", "code_review", "testing", "done"] as const).map((column) => {
          const items = workspace.board.filter((item) => item.column === column);
          return (
            <BoardColumnShell
              key={column}
              column={column}
              count={items.length}
              isEmpty={items.length === 0}
              footer={<AddCardButton column={column} onClick={() => setAddingTo(column)} />}
            >
              {items.map((item) => (
                <BoardCard
                  key={item.id}
                  title={item.title}
                  label={item.storyId ? epicTitles.get(item.storyId) : undefined}
                  badges={[
                    { label: PRIORITY_LABELS[item.priority], tone: priorityTone[item.priority] },
                    ...(item.blocked ? [{ label: "Blocked", tone: "danger" as const, dot: true }] : []),
                    ...(item.prNumber ? [{ label: `PR #${item.prNumber}`, tone: "info" as const }] : []),
                  ]}
                  meta={`${item.id} · ${item.points} pts`}
                  assigneeName={memberName(members, item.assigneeId)}
                  assigneeTone={avatarToneFor(workspace.members, item.assigneeId)}
                  onClick={() => setSelectedId(item.id)}
                />
              ))}
            </BoardColumnShell>
          );
        })}
      </Board>

      <TaskDrawer
        taskId={selectedId}
        workspace={workspace}
        onClose={() => setSelectedId(null)}
        onMove={onMove}
        onReportBlocker={onReportBlocker}
      />

      <AddTaskDialog
        column={addingTo}
        onClose={() => setAddingTo(null)}
        onCreate={async (input) => {
          await onAddTask(input);
          setAddingTo(null);
        }}
      />
    </div>
  );
}

function AddCardButton({ column, onClick }: { column: BoardColumn; onClick: () => void }) {
  return (
    <button type="button" className="board__add" onClick={onClick}>
      <Icon name="plus" size={14} />
      Add a task to {BOARD_COLUMN_LABELS[column].toLowerCase()}
    </button>
  );
}

function AddTaskDialog({
  column,
  onClose,
  onCreate,
}: {
  column: BoardColumn | null;
  onClose: () => void;
  onCreate: (input: { title: string; column: BoardColumn; priority: WorkItemPriority }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<WorkItemPriority>("medium");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!column) return;
    if (title.trim().length < 3) {
      setError("Give the task a title of at least three characters.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await onCreate({ title: title.trim(), column, priority });
      setTitle("");
      setPriority("medium");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That task did not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={column !== null}
      title={column ? `New task in ${BOARD_COLUMN_LABELS[column]}` : "New task"}
      description="You are the assignee. Your mentor can reassign it, and it lands in the backlog story you attach later."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Saving..." : "Add task"}
          </Button>
        </>
      }
    >
      <Input
        id="new-task-title"
        label="Task title"
        value={title}
        error={error ?? undefined}
        onChange={(event) => setTitle(event.target.value)}
      />
      <div>
        <p className="tb-field__label">Priority</p>
        <div className="dash-chips">
          {priorities.map((value) => (
            <button
              key={value}
              type="button"
              className="dash-chip"
              aria-pressed={priority === value}
              onClick={() => setPriority(value)}
            >
              {PRIORITY_LABELS[value]}
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
