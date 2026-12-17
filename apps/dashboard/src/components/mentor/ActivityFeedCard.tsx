import { MENTOR_ACTIVITY_LABELS, type MentorActivity } from "@techbridge/core";
import { Card, CardMeta, CardTitle, Icon } from "@techbridge/ui";

import { formatDateTime } from "../../lib/format";
import { activityIcon } from "../../lib/mentor";

export interface ActivityFeedCardProps {
  items: readonly MentorActivity[];
}

/** What happened across the teams since the mentor last looked. */
export function ActivityFeedCard({ items }: ActivityFeedCardProps) {
  return (
    <Card className="mentor-activity">
      <div className="tb-row tb-row--between">
        <CardTitle>Recent activity</CardTitle>
        <CardMeta>{items.length} events</CardMeta>
      </div>

      <ol className="mentor-activity__list">
        {items.map((item) => (
          <li key={item.id}>
            <span className="mentor-activity__icon" aria-hidden="true">
              <Icon name={activityIcon[item.kind]} size={14} />
            </span>
            <div className="mentor-activity__body">
              <p className="mentor-activity__text">
                <strong>{item.actorName}</strong> {item.body}
              </p>
              <p className="mentor-activity__meta">
                {MENTOR_ACTIVITY_LABELS[item.kind]} · {item.teamName} · {formatDateTime(item.at)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
