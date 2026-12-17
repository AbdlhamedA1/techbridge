import type { ReactNode } from "react";
import { BOARD_COLUMNS, PRIORITY_LABELS, type MentorTask, type MentorTeam } from "@techbridge/core";
import { Card, CardMeta, CardTitle, cx } from "@techbridge/ui";

import { Board, BoardColumnShell } from "../board/Board";
import { BoardCard } from "../board/BoardCard";
import { priorityTone } from "../../lib/board";
import { avatarToneForIndex } from "../../lib/mentor";

export interface MentorBoardProps {
  tasks: readonly MentorTask[];
  teams: readonly MentorTeam[];
  teamFilter: string;
  onTeamFilterChange: (value: string) => void;
  actions?: ReactNode;
  emptyMessage?: string;
}

/**
 * Every card the mentor supervises on one board, filterable by team. The same
 * component backs the dashboard board and the tasks screen.
 */
export function MentorBoard({
  tasks,
  teams,
  teamFilter,
  onTeamFilterChange,
  actions,
  emptyMessage = "No cards here for this team.",
}: MentorBoardProps) {
  const assigneeTone = new Map(
    tasks.map((task, index) => [task.id, avatarToneForIndex(index)] as const),
  );

  return (
    <Card className="mentor-board">
      <div className="tb-row tb-row--between mentor-board__head">
        <div>
          <CardTitle>Board</CardTitle>
          <CardMeta>{tasks.length} cards across {teamFilter === "all" ? `${teams.length} teams` : "one team"}</CardMeta>
        </div>
        {actions}
      </div>

      <div className="mentor-filters" role="group" aria-label="Filter the board by team">
        <button
          type="button"
          className={cx("mentor-filter", teamFilter === "all" && "mentor-filter--active")}
          aria-pressed={teamFilter === "all"}
          onClick={() => onTeamFilterChange("all")}
        >
          All teams
        </button>
        {teams.map((team) => (
          <button
            key={team.id}
            type="button"
            className={cx("mentor-filter", teamFilter === team.id && "mentor-filter--active")}
            aria-pressed={teamFilter === team.id}
            onClick={() => onTeamFilterChange(team.id)}
          >
            {team.name}
          </button>
        ))}
      </div>

      <Board label="Board across the teams you supervise">
        {BOARD_COLUMNS.map((column) => {
          const items = tasks.filter((task) => task.column === column);
          return (
            <BoardColumnShell
              key={column}
              column={column}
              count={items.length}
              isEmpty={items.length === 0}
              emptyLabel={emptyMessage}
            >
              {items.map((task) => (
                <BoardCard
                  key={task.id}
                  title={task.title}
                  label={task.teamName}
                  badges={[
                    { label: PRIORITY_LABELS[task.priority], tone: priorityTone[task.priority] },
                    ...(task.blocked ? [{ label: "Blocked", tone: "danger" as const, dot: true }] : []),
                    ...(task.prNumber ? [{ label: `PR #${task.prNumber}`, tone: "info" as const }] : []),
                  ]}
                  meta={`${task.id} · ${task.points} pts`}
                  assigneeName={task.assigneeName}
                  assigneeTone={assigneeTone.get(task.id)}
                />
              ))}
            </BoardColumnShell>
          );
        })}
      </Board>
    </Card>
  );
}
