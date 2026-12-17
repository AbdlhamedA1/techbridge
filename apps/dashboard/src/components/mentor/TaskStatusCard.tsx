import {
  BOARD_COLUMNS,
  BOARD_COLUMN_LABELS,
  type BoardColumn,
} from "@techbridge/core";
import { Card, CardMeta, CardTitle, DonutChart } from "@techbridge/ui";

import { statusSegments } from "../../lib/mentor";

export interface TaskStatusCardProps {
  counts: Record<BoardColumn, number>;
  /** `strip` adds a count per column, for the full tasks screen. */
  variant?: "card" | "strip";
}

/** Share of work by board column: the breakdown half of the tasks screen. */
export function TaskStatusCard({ counts, variant = "card" }: TaskStatusCardProps) {
  const segments = statusSegments(counts);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  return (
    <Card className={variant === "strip" ? "mentor-status-card mentor-status-card--strip" : "mentor-status-card"}>
      <div className="tb-row tb-row--between">
        <CardTitle>Task status</CardTitle>
        <CardMeta>{total} cards</CardMeta>
      </div>

      <div className="mentor-status-card__body">
        <DonutChart segments={segments} centerValue={String(total)} centerLabel="Tasks" />

        {variant === "strip" ? (
          <ul className="mentor-tiles">
            {BOARD_COLUMNS.map((column) => (
              <li key={column}>
                <span className="mentor-tiles__label">{BOARD_COLUMN_LABELS[column]}</span>
                <span className="mentor-tiles__value">{counts[column]}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Card>
  );
}
