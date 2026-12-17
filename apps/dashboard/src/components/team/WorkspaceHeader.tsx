import { TEAM_ROLE_LABELS, type TeamWorkspace } from "@techbridge/core";
import { Avatar, Badge, Button, Icon, PageHeader, Progress } from "@techbridge/ui";

import { formatDate } from "../../lib/format";
import { avatarToneFor } from "../../lib/team";

export interface WorkspaceHeaderProps {
  workspace: TeamWorkspace;
  onOpenBrief: () => void;
}

/**
 * The persistent header every tab sits under: program, team, the locked sprint
 * goal, the roster with roles, the repository state and the client brief.
 */
export function WorkspaceHeader({ workspace, onOpenBrief }: WorkspaceHeaderProps) {
  const { sprint, github } = workspace;

  return (
    <div className="team-header-wrap">
      <PageHeader
        eyebrow={workspace.programTitle}
        title={workspace.name}
        description={`Sprint goal · ${sprint.goal}`}
        actions={
          <>
            <Badge tone={github.connected ? "success" : "warning"} dot>
              {github.connected ? github.repo : "GitHub not connected"}
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<Icon name="book" size={16} />}
              onClick={onOpenBrief}
            >
              Client brief
            </Button>
          </>
        }
      />

      <div className="team-header">
        <div className="team-header__sprint">
          <div className="tb-row">
            <Badge tone="lilac" dot>
              {sprint.name}
            </Badge>
            <Badge tone="neutral">Goal locked</Badge>
            <span className="dash-list__meta">
              Day {sprint.dayOfSprint} of {sprint.sprintLengthDays} · ends{" "}
              {formatDate(sprint.endsAt)}
            </span>
          </div>
          <Progress
            value={sprint.dayOfSprint}
            max={sprint.sprintLengthDays}
            label={`Day ${sprint.dayOfSprint} of ${sprint.sprintLengthDays} of the sprint`}
          />
        </div>

        <ul className="team-roster" aria-label="Team roster">
          {workspace.members.map((member) => (
            <li key={member.id} className="team-roster__member">
              <Avatar name={member.name} tone={avatarToneFor(workspace.members, member.id)} />
              <span className="team-roster__text">
                <span className="dash-list__title">{member.name}</span>
                <span className="dash-list__meta">{TEAM_ROLE_LABELS[member.role]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
