import { useState } from "react";
import { BACKLOG_STATUS_LABELS, type TeamWorkspace } from "@techbridge/core";
import {
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  Input,
  Notice,
} from "@techbridge/ui";

import { backlogStatusTone, memberMap, memberName } from "../../lib/team";
import { ClientBriefBody } from "./ClientBriefBody";

/** Product backlog and the simulated client brief (FR-012, FR-013). */
export function BacklogTab({ workspace }: { workspace: TeamWorkspace }) {
  const [query, setQuery] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const members = memberMap(workspace.members);

  const search = query.trim().toLowerCase();
  const matches = (text: string) => search.length === 0 || text.toLowerCase().includes(search);

  const carriedOver = workspace.retro.filter((item) => item.carriedOver);

  const epics = workspace.backlog
    .map((epic) => ({
      epic,
      stories: epic.stories
        .filter((story) => !hideDone || story.status !== "done")
        .filter(
          ({ title, tasks }) =>
            matches(epic.title) || matches(title) || tasks.some((task) => matches(task.title)),
        )
        .map((story) => ({
          story,
          tasks: hideDone ? story.tasks.filter((task) => task.status !== "done") : story.tasks,
        })),
    }))
    .filter(({ epic, stories }) => stories.length > 0 || (search.length > 0 && matches(epic.summary)));

  return (
    <div className="tb-stack">
      {carriedOver.length > 0 ? (
        <Notice tone="warning" icon={<Icon name="flag" size={16} />}>
          <strong>Carried over from the last retrospective</strong>
          <ul className="team-plain-list">
            {carriedOver.map((item) => (
              <li key={item.id}>
                {item.body} <span className="tb-muted">Owner: {memberName(members, item.ownerId)}</span>
              </li>
            ))}
          </ul>
        </Notice>
      ) : null}

      <div className="dash-columns">
        <div className="tb-stack">
          <div className="dash-filters">
            <div className="dash-chips" role="group" aria-label="Backlog filters">
              <button
                type="button"
                className="dash-chip"
                aria-pressed={hideDone}
                onClick={() => setHideDone((current) => !current)}
              >
                Hide done
              </button>
            </div>
            <div className="dash-filters__search">
              <Input
                id="backlog-search"
                type="search"
                label="Search the backlog"
                placeholder="Epic, story or task"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          {workspace.backlog.length === 0 ? (
            <Card>
              <CardTitle>No epics yet</CardTitle>
              <CardMeta>
                Create your first epic from the client brief. Epics hold stories, and stories hold
                the tasks that land on the board.
              </CardMeta>
            </Card>
          ) : epics.length === 0 ? (
            <Card>
              <CardTitle>Nothing matches that search</CardTitle>
              <CardMeta>Clear the search to see the whole backlog again.</CardMeta>
              <div className="tb-row tb-mt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setHideDone(false);
                  }}
                >
                  Clear filters
                </Button>
              </div>
            </Card>
          ) : (
            <div className="tb-stack tb-stack--sm">
              {epics.map(({ epic, stories }) => (
                <details className="team-epic" key={epic.id} open>
                  <summary className="team-epic__summary">
                    <span className="tb-mono tb-ltr">{epic.id}</span>
                    <span className="team-epic__title">{epic.title}</span>
                    <Badge outline>
                      {stories.length} {stories.length === 1 ? "story" : "stories"}
                    </Badge>
                  </summary>
                  <p className="team-epic__text">{epic.summary}</p>

                  <ul className="team-stories">
                    {stories.map(({ story, tasks }) => (
                      <li className="team-story" key={story.id}>
                        <div className="team-story__head">
                          <span className="tb-mono tb-ltr">{story.id}</span>
                          <span className="team-story__title">{story.title}</span>
                          <Badge tone={backlogStatusTone[story.status]} dot>
                            {BACKLOG_STATUS_LABELS[story.status]}
                          </Badge>
                          <Badge outline>{story.points} pts</Badge>
                        </div>
                        <ul className="team-tasks">
                          {tasks.map((task) => (
                            <li key={task.id}>
                              <span className="tb-mono tb-ltr">{task.id}</span>
                              <span className="team-task__title">{task.title}</span>
                              <Badge tone={backlogStatusTone[task.status]}>
                                {BACKLOG_STATUS_LABELS[task.status]}
                              </Badge>
                              <span className="tb-muted tb-text-sm">
                                {memberName(members, task.assigneeId)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          )}
        </div>

        <Card tone="lilac">
          <ClientBriefBody brief={workspace.clientBrief} />
        </Card>
      </div>
    </div>
  );
}
