import { Badge, ButtonLink, Card, CardMeta, CardTitle, Icon, PageHeader, Progress, TableShell, Td, Th } from "@techbridge/ui";
import type { MeetingKind, TaskStatus } from "@techbridge/core";

import { AsyncView, SkeletonCard, SkeletonGrid } from "../components/AsyncView";
import { studentApi } from "../api";
import { useAsync } from "../hooks/useAsync";
import { formatDateTime, relativeDays } from "../lib/format";

const taskTone: Record<TaskStatus, { label: string; tone: "neutral" | "info" | "warning" | "success" }> = {
  todo: { label: "To do", tone: "neutral" },
  in_progress: { label: "In progress", tone: "info" },
  review: { label: "In review", tone: "warning" },
  done: { label: "Done", tone: "success" },
};

const meetingLabel: Record<MeetingKind, string> = {
  standup: "Standup",
  review: "Sprint review",
  retro: "Retro",
  mentor: "Mentor",
  client: "Client",
};

export function DashboardPage() {
  const { state, reload } = useAsync(() => studentApi.overview(), []);

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={
        <div className="tb-stack tb-stack--lg">
          <SkeletonCard lines={2} />
          <SkeletonGrid />
          <SkeletonCard lines={4} />
        </div>
      }
    >
      {(data) => {
        const open = data.tasks.filter((task) => task.status !== "done");
        const nextMeeting = data.meetings[0];
        const progress = Math.round((data.sprint.dayOfSprint / data.sprint.sprintLengthDays) * 100);

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Student workspace"
              title={`Welcome back, ${data.profile.firstName}`}
              description={`${data.sprint.name} · ${data.sprint.teamName} · day ${data.sprint.dayOfSprint} of ${data.sprint.sprintLengthDays}`}
              actions={
                <>
                  <ButtonLink variant="secondary" size="sm" href="/student/programs">
                    Browse programs
                  </ButtonLink>
                  <ButtonLink size="sm" href="/student/settings">
                    Profile settings
                  </ButtonLink>
                </>
              }
            />

            <div className="tb-grid tb-grid--4">
              <Card tone="lilac">
                <p className="tb-eyebrow tb-eyebrow--inherit">Sprint progress</p>
                <p className="tb-card__value">
                  Day {data.sprint.dayOfSprint} of {data.sprint.sprintLengthDays}
                </p>
                <Progress
                  value={data.sprint.dayOfSprint}
                  max={data.sprint.sprintLengthDays}
                  label={`${progress}% of the sprint complete`}
                />
              </Card>
              <Card tone="pink">
                <p className="tb-eyebrow tb-eyebrow--inherit">Open tasks</p>
                <p className="tb-card__value">{open.length}</p>
                <CardMeta>
                  {open.filter((task) => task.status === "review").length} waiting on review
                </CardMeta>
              </Card>
              <Card tone="blue">
                <p className="tb-eyebrow tb-eyebrow--inherit">Next session</p>
                <p className="tb-card__value">
                  {nextMeeting ? meetingLabel[nextMeeting.kind] : "None"}
                </p>
                <CardMeta>
                  {nextMeeting ? formatDateTime(nextMeeting.startsAt) : "Nothing scheduled"}
                </CardMeta>
              </Card>
              <Card tone="yellow">
                <p className="tb-eyebrow tb-eyebrow--inherit">Mentor notes</p>
                <p className="tb-card__value">{data.mentorNotes.length}</p>
                <CardMeta>Latest {data.mentorNotes[0] ? relativeDays(data.mentorNotes[0].createdAt) : "—"}</CardMeta>
              </Card>
            </div>

            <div className="dash-columns">
              <div className="tb-stack tb-stack--lg">
                {data.tasks.length > 0 ? (
                <TableShell
                  title="My sprint tasks"
                  actions={<Badge outline>{data.tasks.length} in sprint</Badge>}
                  footer={`Sprint goal: ${data.sprint.goal}`}
                >
                  <thead>
                    <tr>
                      <Th>Task</Th>
                      <Th>Status</Th>
                      <Th>Due</Th>
                      <Th>Points</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tasks.map((task) => (
                      <tr key={task.id}>
                        <Td strong>
                          <span className="tb-mono tb-ltr">{task.id}</span> · {task.title}
                        </Td>
                        <Td>
                          <Badge tone={taskTone[task.status].tone} dot>
                            {taskTone[task.status].label}
                          </Badge>
                        </Td>
                        <Td>{relativeDays(task.dueAt)}</Td>
                        <Td>{task.points}</Td>
                      </tr>
                    ))}
                  </tbody>
                </TableShell>
                ) : (
                  <Card>
                    <CardTitle>No tasks in this sprint yet</CardTitle>
                    <CardMeta>
                      Your mentor publishes the sprint backlog before day one. Once it lands, tasks
                      appear here with their due dates.
                    </CardMeta>
                  </Card>
                )}

                <Card>
                  <div className="tb-row tb-row--between">
                    <CardTitle>AI summary</CardTitle>
                    <Badge tone="lilac" dot>
                      Grounded answer
                    </Badge>
                  </div>
                  <p className="tb-text-sm">{data.aiSummary.body}</p>
                  <div className="tb-row">
                    {data.aiSummary.sources.map((source) => (
                      <Badge key={source} outline>
                        {source}
                      </Badge>
                    ))}
                  </div>
                  <CardMeta>
                    Generated {formatDateTime(data.aiSummary.generatedAt)} from your sprint data.
                  </CardMeta>
                </Card>
              </div>

              <div className="tb-stack">
                <Card>
                  <CardTitle>Upcoming sessions</CardTitle>
                  {data.meetings.length === 0 ? (
                    <CardMeta>No sessions scheduled yet. They appear here once your mentor books them.</CardMeta>
                  ) : null}
                  <div className="dash-list">
                    {data.meetings.map((meeting) => (
                      <div className="dash-list__row" key={meeting.id}>
                        <div>
                          <p className="dash-list__title">{meeting.title}</p>
                          <p className="dash-list__meta">
                            {formatDateTime(meeting.startsAt)} · {meeting.durationMinutes} min
                          </p>
                        </div>
                        <Badge tone="info">{meetingLabel[meeting.kind]}</Badge>
                      </div>
                    ))}
                  </div>
                  <CardMeta>Join links open Google Meet, per the meeting card spec.</CardMeta>
                </Card>

                <Card tone="cream">
                  <CardTitle>Mentor notes</CardTitle>
                  {data.mentorNotes.length === 0 ? (
                    <CardMeta>No notes yet. Your mentor leaves feedback here after each review.</CardMeta>
                  ) : null}
                  <div className="dash-list">
                    {data.mentorNotes.map((note) => (
                      <div className="dash-list__row dash-list__row--stack" key={note.id}>
                        <p className="dash-list__title">{note.body}</p>
                        <p className="dash-list__meta">
                          {note.author} · {relativeDays(note.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card>
                  <div className="tb-row tb-row--between">
                    <CardTitle>GitHub</CardTitle>
                    <Icon name="github" size={18} />
                  </div>
                  <CardMeta>
                    {data.profile.githubLogin
                      ? `Connected as ${data.profile.githubLogin}`
                      : "No repository connected yet."}
                  </CardMeta>
                  <ButtonLink variant="secondary" size="sm" href="/student/settings">
                    Manage connection
                  </ButtonLink>
                </Card>
              </div>
            </div>
          </div>
        );
      }}
    </AsyncView>
  );
}
