import { useState } from "react";
import {
  EVALUATION_STATE_LABELS,
  TEAM_ROLE_LABELS,
  type EvaluationState,
  type MentorStudent,
} from "@techbridge/core";
import { Avatar, Badge, Button, Card, CardMeta, CardTitle, Progress } from "@techbridge/ui";

import { avatarToneForIndex, evaluationTone } from "../../lib/mentor";

export interface StudentsCardProps {
  students: readonly MentorStudent[];
  onEvaluate: (student: MentorStudent) => void;
}

/**
 * One row per student, with the evaluation state where the mentor can act on
 * it: this list is the reason the dashboard exists (FR-024, AIR-008).
 */
const urgency: Record<EvaluationState, number> = { not_started: 0, draft: 1, signed_off: 2 };
const COLLAPSED_ROWS = 5;

export function StudentsCard({ students, onEvaluate }: StudentsCardProps) {
  const [expanded, setExpanded] = useState(false);
  const waiting = students.filter((student) => student.evaluation !== "signed_off");

  // Least finished and least evaluated first: the rows that need the mentor most
  // sit at the top, and the card stays a dashboard card rather than a full table.
  const ordered = [...students].sort((a, b) => {
    const byState = urgency[a.evaluation] - urgency[b.evaluation];
    if (byState !== 0) return byState;
    return a.tasksDone / Math.max(a.tasksTotal, 1) - b.tasksDone / Math.max(b.tasksTotal, 1);
  });
  const visible = expanded ? ordered : ordered.slice(0, COLLAPSED_ROWS);

  return (
    <Card className="mentor-students">
      <div className="tb-row tb-row--between">
        <CardTitle>Students to evaluate</CardTitle>
        <CardMeta>{waiting.length} open</CardMeta>
      </div>

      <ul className="mentor-students__list">
        {visible.map((student, index) => (
          <li key={student.id}>
            <Avatar name={student.name} tone={avatarToneForIndex(index)} size="sm" />
            <div className="mentor-students__who">
              <p className="mentor-students__name">{student.name}</p>
              <p className="mentor-students__meta">
                {TEAM_ROLE_LABELS[student.role]} · {student.teamName}
              </p>
              <Progress
                value={student.tasksDone}
                max={Math.max(student.tasksTotal, 1)}
                label={`${student.tasksDone} of ${student.tasksTotal} tasks done`}
              />
            </div>
            <div className="mentor-students__action">
              <Badge tone={evaluationTone[student.evaluation]} dot>
                {EVALUATION_STATE_LABELS[student.evaluation]}
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => onEvaluate(student)}>
                {student.evaluation === "signed_off" ? "Review" : "Evaluate"}
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {ordered.length > COLLAPSED_ROWS ? (
        <button
          type="button"
          className="mentor-students__more"
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? "Show fewer" : `Show all ${ordered.length} students`}
        </button>
      ) : null}
    </Card>
  );
}
