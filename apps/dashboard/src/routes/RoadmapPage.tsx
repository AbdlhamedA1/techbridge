import { useParams } from "react-router-dom";
import {
  Badge,
  ButtonLink,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  PageHeader,
} from "@techbridge/ui";
import { TRACK_LABELS, type RoadmapStepKind, type RoadmapStepStatus } from "@techbridge/core";

import { roadmapApi } from "../api";
import { AsyncView, SkeletonCard } from "../components/AsyncView";
import { useAsync } from "../hooks/useAsync";
import { formatDateTime, relativeDays } from "../lib/format";

const kindLabel: Record<RoadmapStepKind, string> = {
  lesson: "Lesson",
  live: "Live session",
  task: "Task",
  review: "Review",
};

const statusMeta: Record<RoadmapStepStatus, { label: string; tone: "success" | "info" | "neutral" }> = {
  done: { label: "Done", tone: "success" },
  current: { label: "In progress", tone: "info" },
  upcoming: { label: "Upcoming", tone: "neutral" },
};

export function RoadmapPage() {
  const { programId = "P-FE-01" } = useParams();
  const { state, reload } = useAsync(() => roadmapApi.get(programId), [programId]);

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={
        <div className="tb-stack">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={5} />
        </div>
      }
      isEmpty={(data) => data.steps.length === 0}
      emptyTitle="This roadmap is not published yet"
      emptyBody="Your mentor publishes the roadmap before the cohort starts. You will get an email when it lands."
      emptyAction={
        <ButtonLink variant="secondary" size="sm" href="/student/programs">
          Back to programs
        </ButtonLink>
      }
    >
      {(data) => {
        const currentStep = data.steps.find((step) => step.status === "current");
        const next = currentStep;

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Learning roadmap"
              title={data.programTitle}
              description={`${TRACK_LABELS[data.track]} · ${data.progressPercent}% of the roadmap complete`}
              actions={
                <>
                  <Badge tone="lilac" dot>
                    {data.steps.filter((step) => step.status === "done").length} of {data.steps.length} steps done
                  </Badge>
                  <ButtonLink variant="secondary" size="sm" href="/student/programs">
                    All programs
                  </ButtonLink>
                </>
              }
            />

            <div className="dash-columns">
              <Card>
                <div className="tb-row tb-row--between">
                  <CardTitle>Steps</CardTitle>
                  <span className="tb-muted tb-text-sm">{data.progressPercent}%</span>
                </div>
                <div className="dash-progress" role="img" aria-label={`${data.progressPercent}% complete`}>
                  <span style={{ width: `${data.progressPercent}%` }} />
                </div>

                <ol className="dash-stepper">
                  {data.steps.map((step) => (
                    <li
                      key={step.id}
                      className={"dash-step dash-step--" + step.status}
                      aria-current={step.id === currentStep?.id ? "step" : undefined}
                    >
                      <span className="dash-step__marker" aria-hidden="true">
                        {step.status === "done" ? <Icon name="check" size={12} /> : null}
                      </span>
                      <div className="dash-step__body">
                        <div className="tb-row tb-row--between">
                          <p className="dash-step__title">{step.title}</p>
                          <Badge tone={statusMeta[step.status].tone} dot>
                            {statusMeta[step.status].label}
                          </Badge>
                        </div>
                        <p className="dash-step__text">{step.description}</p>
                        <div className="tb-row">
                          <Badge outline>{kindLabel[step.kind]}</Badge>
                          <span className="dash-list__meta">{step.durationMinutes} min</span>
                          {step.dueAt ? (
                            <span className="dash-list__meta">· due {relativeDays(step.dueAt)}</span>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>

              <div className="tb-stack">
                <Card tone="cream">
                  <CardTitle>Next up</CardTitle>
                  <CardMeta>
                    {next ? next.title : "Nothing in progress. Pick the next step when your cohort restarts."}
                  </CardMeta>
                  {next?.dueAt ? <Badge tone="warning">Due {relativeDays(next.dueAt)}</Badge> : null}
                </Card>

                {data.nextSession ? (
                  <Card tone="blue">
                    <CardTitle>{data.nextSession.title}</CardTitle>
                    <CardMeta>
                      {formatDateTime(data.nextSession.startsAt)} · {data.nextSession.durationMinutes} min
                    </CardMeta>
                    <CardMeta>Join links open Google Meet.</CardMeta>
                  </Card>
                ) : null}

                <Card>
                  <CardTitle>How this works</CardTitle>
                  <CardMeta>
                    Lessons unlock in order. A task stays open until your mentor reviews the pull
                    request, and live sessions are recorded so you can catch up.
                  </CardMeta>
                </Card>
              </div>
            </div>
          </div>
        );
      }}
    </AsyncView>
  );
}
