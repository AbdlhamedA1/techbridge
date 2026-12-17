import { useMemo, useState } from "react";import { useSearchParams } from "react-router-dom";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardMeta,
  CardTitle,
  Dialog,
  Icon,
  Input,
  Notice,
  PageHeader,
  TableShell,
  Tabs,
  Td,
  Th,
} from "@techbridge/ui";
import {
  LEVEL_LABELS,
  TRACK_LABELS,
  type ApplicationStatus,
  type TrackSlug,
} from "@techbridge/core";

import { programsApi } from "../api";
import { AsyncView, SkeletonCard, SkeletonGrid } from "../components/AsyncView";
import { useAsync } from "../hooks/useAsync";
import { formatDate } from "../lib/format";

const trackFilters: ReadonlyArray<{ value: TrackSlug | "all"; label: string }> = [
  { value: "all", label: "All tracks" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "cyber-security", label: "Cyber Security" },
];

const statusMeta: Record<
  ApplicationStatus,
  { label: string; tone: "info" | "warning" | "success" | "danger" }
> = {
  submitted: { label: "Submitted", tone: "info" },
  under_review: { label: "Under review", tone: "warning" },
  accepted: { label: "Accepted", tone: "success" },
  rejected: { label: "Not accepted", tone: "danger" },
};

type Tab = "browse" | "applications";

export function ProgramsPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>("browse");
  const [track, setTrack] = useState<TrackSlug | "all">("all");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  const programs = useAsync(() => programsApi.list({ track, query }), [track, query]);
  const applications = useAsync(() => programsApi.myApplications(), [appliedNotice]);

  const appliedIds = useMemo(() => {
    const data = applications.state.status === "success" ? applications.state.data : [];
    return new Set(data.map((item) => item.programId));
  }, [applications.state]);

  const [pending, setPending] = useState<{ id: string; title: string } | null>(null);
  const [applying, setApplying] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  function openApply(program: { id: string; title: string }) {
    setPending(program);
    setDialogError(null);
  }

  function closeDialog() {
    setPending(null);
  }

  async function confirmApply() {
    if (!pending) return;
    setApplying(true);
    setDialogError(null);
    try {
      await programsApi.apply(pending.id);
      setAppliedNotice("Application sent for " + pending.title + ".");
      closeDialog();
      setTab("applications");
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : "Could not send the application.");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="tb-stack tb-stack--lg">
      <PageHeader
        eyebrow="Student workspace"
        title="Programs"
        description="Browse the cohorts that are open, apply to one, and follow the status of what you already sent."
        actions={
          <Badge tone="lilac" dot>
            {applications.state.status === "success" ? applications.state.data.length : 0} applications
          </Badge>
        }
      />

      {appliedNotice ? (
        <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
          {appliedNotice}
        </Notice>
      ) : null}

      <Tabs
        label="Programs views"
        items={[
          { value: "browse", label: "Browse programs" },
          { value: "applications", label: "My applications" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "browse" ? (
        <div className="tb-stack">
          <div className="dash-filters">
            <div className="dash-chips" role="group" aria-label="Filter by track">
              {trackFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className="dash-chip"
                  aria-pressed={track === filter.value}
                  onClick={() => setTrack(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <div className="dash-filters__search">
              <Input
                id="program-search"
                type="search"
                label="Search"
                placeholder="Search by title or topic"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          <AsyncView
            state={programs.state}
            onRetry={programs.reload}
            skeleton={<SkeletonGrid count={3} />}
            isEmpty={(data) => data.length === 0}
            emptyTitle="No programs match those filters"
            emptyBody="Try another track, or clear the search to see every open cohort."
            emptyAction={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setTrack("all");
                  setQuery("");
                }}
              >
                Clear filters
              </Button>
            }
          >
            {(data) => (
              <div className="tb-grid tb-grid--3">
                {data.map((program) => {
                  const already = appliedIds.has(program.id);
                  return (
                    <Card key={program.id} className="dash-program">
                      <div className="tb-row tb-row--between">
                        <Badge tone="lilac">{TRACK_LABELS[program.track]}</Badge>
                        <Badge outline>{LEVEL_LABELS[program.level]}</Badge>
                      </div>
                      <CardTitle>{program.title}</CardTitle>
                      <CardMeta>{program.summary}</CardMeta>
                      <dl className="dash-facts">
                        <div>
                          <dt>Starts</dt>
                          <dd>{formatDate(program.startsAt)}</dd>
                        </div>
                        <div>
                          <dt>Length</dt>
                          <dd>{program.durationWeeks} weeks</dd>
                        </div>
                        <div>
                          <dt>Seats</dt>
                          <dd>{program.seatsLeft > 0 ? program.seatsLeft + " left" : "Full"}</dd>
                        </div>
                      </dl>
                      <div className="tb-row tb-mt-auto">
                        {already ? (
                          <ButtonLink
                            variant="secondary"
                            size="sm"
                            href={"/student/programs/" + program.id + "/roadmap"}
                          >
                            Open roadmap
                          </ButtonLink>
                        ) : null}
                        {already ? (
                          <Badge tone="success" dot>
                            Applied
                          </Badge>
                        ) : program.open && program.seatsLeft > 0 ? (
                          <Button
                            size="sm"
                            onClick={() => openApply({ id: program.id, title: program.title })}
                          >
                            Apply
                          </Button>
                        ) : (
                          <Badge tone="neutral">Applications closed</Badge>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </AsyncView>
        </div>
      ) : (
        <AsyncView
          state={applications.state}
          onRetry={applications.reload}
          skeleton={<SkeletonCard lines={4} />}
          isEmpty={(data) => data.length === 0}
          emptyTitle="No applications yet"
          emptyBody="Pick a program from the browse tab and your application will show up here."
          emptyAction={
            <Button variant="secondary" size="sm" onClick={() => setTab("browse")}>
              Browse programs
            </Button>
          }
        >
          {(data) => (
            <TableShell title="My applications" footer={data.length + " total"}>
              <thead>
                <tr>
                  <Th>Program</Th>
                  <Th>Track</Th>
                  <Th>Status</Th>
                  <Th>Submitted</Th>
                </tr>
              </thead>
              <tbody>
                {data.map((application) => (
                  <tr key={application.id}>
                    <Td strong>{application.programTitle}</Td>
                    <Td>{TRACK_LABELS[application.track]}</Td>
                    <Td>
                      <Badge tone={statusMeta[application.status].tone} dot>
                        {statusMeta[application.status].label}
                      </Badge>
                    </Td>
                    <Td>{formatDate(application.submittedAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          )}
        </AsyncView>
      )}

      <Dialog
        open={pending !== null}
        title={pending ? `Apply to ${pending.title}` : "Apply"}
        description="Your profile and track go with the application. An admin reviews it and you get an email either way."
        onClose={closeDialog}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={applying}>
              Cancel
            </Button>
            <Button onClick={confirmApply} disabled={applying}>
              {applying ? "Sending..." : "Send application"}
            </Button>
          </>
        }
      >
        {dialogError ? (
          <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
            {dialogError}
          </Notice>
        ) : null}
      </Dialog>
    </div>
  );
}
