import {
  TEAM_HEALTH_LABELS,
  TRACK_LABELS,
  type MentorTeam,
} from "@techbridge/core";
import { Badge, ButtonLink, Card, CardMeta, CardTitle, Progress } from "@techbridge/ui";

import { healthTone } from "../../lib/mentor";

export interface TeamsCardProps {
  teams: readonly MentorTeam[];
}

/** Every team the mentor supervises, with the one number that needs attention. */
export function TeamsCard({ teams }: TeamsCardProps) {
  return (
    <section className="mentor-teams" aria-label="Teams you supervise">
      {teams.map((team) => (
        <Card key={team.id} className="mentor-team">
          <div className="tb-row tb-row--between">
            <CardTitle>{team.name}</CardTitle>
            <Badge tone={healthTone[team.health]} dot>
              {TEAM_HEALTH_LABELS[team.health]}
            </Badge>
          </div>
          <CardMeta>
            {team.programTitle} · {TRACK_LABELS[team.track]}
          </CardMeta>

          <p className="mentor-team__sprint">{team.sprintName}</p>
          <p className="mentor-team__goal">{team.sprintGoal}</p>

          <p className="mentor-team__day">
            Day {team.dayOfSprint} of {team.sprintLengthDays}
          </p>
          <Progress
            value={team.dayOfSprint}
            max={team.sprintLengthDays}
            label={`Day ${team.dayOfSprint} of ${team.sprintLengthDays}`}
          />

          <dl className="mentor-team__facts">
            <div>
              <dt>Members</dt>
              <dd>{team.memberCount}</dd>
            </div>
            <div>
              <dt>Blockers</dt>
              <dd>{team.openBlockers}</dd>
            </div>
            <div>
              <dt>PRs to review</dt>
              <dd>{team.prsAwaitingReview}</dd>
            </div>
          </dl>

          <ButtonLink variant="secondary" size="sm" href={`/student/workspace/${team.id}`}>
            Open team workspace
          </ButtonLink>
        </Card>
      ))}
    </section>
  );
}
