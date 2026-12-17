import { useState } from "react";
import { countByColumn } from "@techbridge/core";
import { ButtonLink, Icon, Notice, PageHeader, StatCard } from "@techbridge/ui";

import { AsyncView, SkeletonCard, SkeletonGrid } from "../components/AsyncView";
import { MentorBoard } from "../components/mentor/MentorBoard";
import { TaskStatusCard } from "../components/mentor/TaskStatusCard";
import { mentorApi } from "../api";
import { useAsync } from "../hooks/useAsync";

/**
 * The tasks screen: every card the mentor supervises on one board, with the
 * status breakdown above it and the same team filter as the dashboard.
 */
export function MentorTasksPage() {
  const { state, reload } = useAsync(() => mentorApi.tasks(), []);
  const [teamFilter, setTeamFilter] = useState("all");

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={
        <div className="tb-stack tb-stack--lg">
          <SkeletonCard lines={2} />
          <SkeletonGrid />
          <SkeletonCard lines={5} />
        </div>
      }
    >
      {(data) => {
        const tasks = teamFilter === "all" ? data.tasks : data.tasks.filter((task) => task.teamId === teamFilter);
        const counts = countByColumn(tasks);
        const blocked = tasks.filter((task) => task.blocked).length;
        const inReview = counts.code_review;
        const done = counts.done;

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Mentor workspace"
              title="Tasks"
              description="Every card across the teams you supervise, and where the work is sitting right now."
              actions={
                <ButtonLink variant="secondary" size="sm" href="/mentor/dashboard">
                  Back to dashboard
                </ButtonLink>
              }
            />

            <div className="tb-grid tb-grid--4">
              <StatCard
                label="Cards in play"
                value={String(tasks.length)}
                footnote="Across the teams you filter to"
                tone="lilac"
                icon={<Icon name="grid" size={16} />}
              />
              <StatCard
                label="In code review"
                value={String(inReview)}
                footnote="Waiting on a mentor decision"
                tone="pink"
                icon={<Icon name="code" size={16} />}
              />
              <StatCard
                label="Blocked"
                value={String(blocked)}
                footnote="Cards that cannot move yet"
                tone="yellow"
                icon={<Icon name="flag" size={16} />}
              />
              <StatCard
                label="Done this sprint"
                value={String(done)}
                delta={`${tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0}% of the board`}
                direction="up"
                footnote="Merged or signed off by a mentor"
                tone="blue"
                icon={<Icon name="check" size={16} />}
              />
            </div>

            <TaskStatusCard counts={counts} variant="strip" />

            {blocked > 0 ? (
              <Notice tone="warning" icon={<Icon name="flag" size={16} />}>
                <strong>
                  {blocked} {blocked === 1 ? "card is" : "cards are"} blocked
                </strong>
                <span>
                  Open the team workspace to resolve the dependency or the blocker report. Blocked
                  cards cannot move until then.
                </span>
              </Notice>
            ) : null}

            <MentorBoard
              tasks={tasks}
              teams={data.teams}
              teamFilter={teamFilter}
              onTeamFilterChange={setTeamFilter}
              emptyMessage="Nothing in this column for this team."
            />
          </div>
        );
      }}
    </AsyncView>
  );
}
