import { useState } from "react";
import {
  type MentorDashboard,
  type MentorStudent,
  type StudentEvaluationResult,
} from "@techbridge/core";
import {
  Button,
  ButtonLink,
  Icon,
  Notice,
  PageHeader,
  StatCard,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard, SkeletonGrid } from "../components/AsyncView";
import { ActivityFeedCard } from "../components/mentor/ActivityFeedCard";
import { EvaluationDrawer } from "../components/mentor/EvaluationDrawer";
import { MentorBoard } from "../components/mentor/MentorBoard";
import { ReviewQueueCard } from "../components/mentor/ReviewQueueCard";
import { StudentsCard } from "../components/mentor/StudentsCard";
import { TaskStatusCard } from "../components/mentor/TaskStatusCard";
import { TeamsCard } from "../components/mentor/TeamsCard";
import { VelocityCard } from "../components/mentor/VelocityCard";
import { mentorApi } from "../api";
import { useAsync } from "../hooks/useAsync";

const statIcons = ["users", "check", "code", "sparkles"] as const;

/**
 * The mentor's home screen (PAGE-MNT-01): counters, the sprint chart, the
 * students waiting on an evaluation, the activity feed, every team, and the
 * board they supervise underneath.
 */
export function MentorDashboardPage() {
  const { state, reload } = useAsync(() => mentorApi.dashboard(), []);
  const [teamFilter, setTeamFilter] = useState("all");
  const [evaluating, setEvaluating] = useState<MentorStudent | null>(null);
  const [signedOff, setSignedOff] = useState<Record<string, StudentEvaluationResult>>({});
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={
        <div className="tb-stack tb-stack--lg">
          <SkeletonCard lines={2} />
          <SkeletonGrid />
          <SkeletonCard lines={5} />
          <SkeletonCard lines={4} />
        </div>
      }
      isEmpty={(data: MentorDashboard) => data.teams.length === 0}
      emptyTitle="No teams yet"
      emptyBody="Your dashboard fills in as soon as a program you run has teams in a sprint. Program and team setup is the next piece of the mentor workspace."
      emptyAction={
        <Button variant="secondary" size="sm" disabled>
          Create a program
        </Button>
      }
    >
      {(data) => {
        const students = data.students.map((student) =>
          signedOff[student.id]
            ? { ...student, evaluation: "signed_off" as const, score: signedOff[student.id]?.score }
            : student,
        );
        const toEvaluate = students.filter((student) => student.evaluation !== "signed_off").length;
        const stats = data.stats.map((stat) =>
          stat.id === "evaluation"
            ? {
                ...stat,
                value: String(toEvaluate),
                delta: `${students.length - toEvaluate} signed off`,
              }
            : stat,
        );

        const tasks = teamFilter === "all" ? data.tasks : data.tasks.filter((task) => task.teamId === teamFilter);

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Mentor workspace"
              title={`Good morning, ${data.mentor.firstName}`}
              description={`${data.teams.length} teams and ${data.students.length} students across three tracks. Sprint 04 closes in 8 days, and ${toEvaluate} evaluations are still open.`}
              actions={
                <>
                  <ButtonLink variant="secondary" size="sm" href="/mentor/tasks">
                    Tasks board
                  </ButtonLink>
                  <ButtonLink size="sm" href="/student/workspace/team-aurora">
                    Open a team
                  </ButtonLink>
                </>
              }
            />

            {notice ? (
              <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
                <strong>Evaluation signed off</strong>
                <span>{notice}</span>
              </Notice>
            ) : null}

            <div className="tb-grid tb-grid--4">
              {stats.map((stat, index) => (
                <StatCard
                  key={stat.id}
                  label={stat.label}
                  value={stat.value}
                  delta={stat.delta}
                  direction={stat.direction}
                  footnote={stat.footnote}
                  tone={stat.tone}
                  icon={<Icon name={statIcons[index] ?? "grid"} size={16} />}
                />
              ))}
            </div>

            <div className="mentor-split">
              <VelocityCard velocity={data.velocity} />
              <ReviewQueueCard items={data.reviewQueue} />
            </div>

            <div className="mentor-trio">
              <StudentsCard students={students} onEvaluate={setEvaluating} />
              <TaskStatusCard counts={data.statusBreakdown} />
              <ActivityFeedCard items={data.activity} />
            </div>

            <div className="tb-stack">
              <div className="tb-row tb-row--between">
                <h2 className="mentor-section-title">Teams you supervise</h2>
                <span className="mentor-section-meta">Sprint 04 · all tracks</span>
              </div>
              <TeamsCard teams={data.teams} />
            </div>

            <MentorBoard
              tasks={tasks}
              teams={data.teams}
              teamFilter={teamFilter}
              onTeamFilterChange={setTeamFilter}
              actions={
                <ButtonLink variant="secondary" size="sm" href="/mentor/tasks">
                  Full tasks board
                </ButtonLink>
              }
            />

            <EvaluationDrawer
              key={evaluating?.id ?? "closed"}
              student={evaluating}
              onClose={() => setEvaluating(null)}
              onSave={(input) => mentorApi.evaluateStudent(input)}
              onSignedOff={(student, result) => {
                setSignedOff((current) => ({ ...current, [student.id]: result }));
                setNotice(
                  `${student.name} is scored ${result.score.toFixed(1)} out of ${result.scoreOutOf} for ${student.teamName}.`,
                );
              }}
            />
          </div>
        );
      }}
    </AsyncView>
  );
}
