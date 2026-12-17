import type { SprintVelocityPoint } from "@techbridge/core";
import { Card, CardMeta, CardTitle, TrendChart } from "@techbridge/ui";

export interface VelocityCardProps {
  velocity: readonly SprintVelocityPoint[];
}

/** Planned against completed, sprint by sprint: the chart half of the top row. */
export function VelocityCard({ velocity }: VelocityCardProps) {
  const labels = velocity.map((point) => point.label.replace("Sprint ", "S"));
  const planned = velocity.map((point) => point.planned);
  const completed = velocity.map((point) => point.completed);

  return (
    <Card className="mentor-velocity">
      <div className="tb-row tb-row--between">
        <div>
          <CardTitle>Sprint velocity</CardTitle>
          <CardMeta>Story points planned against points completed, all teams</CardMeta>
        </div>
        <ul className="mentor-legend">
          <li>
            <span className="mentor-legend__dot mentor-legend__dot--lilac" aria-hidden="true" />
            Planned
          </li>
          <li>
            <span className="mentor-legend__dot mentor-legend__dot--ink" aria-hidden="true" />
            Completed
          </li>
        </ul>
      </div>

      <TrendChart
        labels={labels}
        series={[
          { label: "Planned", tone: "lilac", values: planned, dashed: true },
          { label: "Completed", tone: "ink", values: completed },
        ]}
        summary={`Story points planned and completed across the last ${velocity.length} sprints.`}
      />
    </Card>
  );
}
