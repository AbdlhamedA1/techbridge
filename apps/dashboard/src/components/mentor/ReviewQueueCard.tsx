import { REVIEW_QUEUE_KIND_LABELS, type ReviewQueueItem } from "@techbridge/core";
import { Badge, ButtonLink, Card, CardMeta, CardTitle, Icon } from "@techbridge/ui";

import { relativeDays } from "../../lib/format";
import { queueKindTone } from "../../lib/mentor";

export interface ReviewQueueCardProps {
  items: readonly ReviewQueueItem[];
}

/** What is waiting on the mentor right now, oldest first. */
export function ReviewQueueCard({ items }: ReviewQueueCardProps) {
  const sorted = [...items].sort(
    (a, b) => new Date(a.waitingSince).getTime() - new Date(b.waitingSince).getTime(),
  );

  return (
    <Card className="mentor-queue">
      <div className="tb-row tb-row--between">
        <CardTitle>Waiting on you</CardTitle>
        <Badge tone={sorted.length > 0 ? "warning" : "success"}>{sorted.length}</Badge>
      </div>

      {sorted.length === 0 ? (
        <CardMeta>Nothing in the queue. Reviews you owe will land here.</CardMeta>
      ) : (
        <ul className="mentor-queue__list">
          {sorted.map((item) => (
            <li key={item.id}>
              <div className="mentor-queue__head">
                <Badge tone={queueKindTone[item.kind]} outline>
                  {REVIEW_QUEUE_KIND_LABELS[item.kind]}
                </Badge>
                <span className="mentor-queue__age">{relativeDays(item.waitingSince)}</span>
              </div>
              <p className="mentor-queue__title">
                {item.prNumber ? `#${item.prNumber} · ` : ""}
                {item.title}
              </p>
              <p className="mentor-queue__team">{item.teamName}</p>
            </li>
          ))}
        </ul>
      )}

      <ButtonLink variant="secondary" size="sm" href="/mentor/tasks">
        Open the review queue
        <Icon name="chart" size={14} />
      </ButtonLink>
    </Card>
  );
}
