import { useState } from "react";
import type { DisputeResolutionOutcome, DisputeSummary } from "@techbridge/core";
import {
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Dialog,
  Icon,
  Input,
  Notice,
  PageHeader,
  Tabs,
  TableShell,
  Td,
  Textarea,
  Th,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard } from "../../components/AsyncView";
import { useAsync } from "../../hooks/useAsync";
import { useApi } from "../../session/ApiProvider";
import { label, statusTone } from "../../lib/admin";

type Filter = "open" | "under_review" | "resolved" | "all";

const OUTCOMES: { value: DisputeResolutionOutcome; label: string; hint: string }[] = [
  { value: "refund_student", label: "Refund the student", hint: "The student gets the money back." },
  { value: "release_to_monitor", label: "Release to the monitor", hint: "The session counted; the monitor is paid." },
  { value: "partial_split", label: "Split it", hint: "Refund a percentage and release the rest." },
];

/**
 * PAGE-ADM-04 — trust and safety. Disputes are resolved with a recorded outcome
 * and note; the ledger follows the decision.
 */
export function AdminTrustPage() {
  const api = useApi();
  const { state, reload } = useAsync(() => api.admin.disputes(), []);
  const [filter, setFilter] = useState<Filter>("open");
  const [target, setTarget] = useState<DisputeSummary | null>(null);
  const [outcome, setOutcome] = useState<DisputeResolutionOutcome>("refund_student");
  const [percent, setPercent] = useState("50");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  async function resolve(): Promise<void> {
    if (!target) return;
    await api.admin.resolveDispute(target.id, {
      resolutionOutcome: outcome,
      resolutionNotes: notes.trim(),
      ...(outcome === "partial_split" ? { studentRefundPercent: Number(percent) } : {}),
    });
    setNotice(`${target.id} resolved: ${label(outcome)}.`);
    setTarget(null);
    setNotes("");
    reload();
  }

  const canResolve = notes.trim().length >= 5 && (outcome !== "partial_split" || Number(percent) > 0);

  return (
    <AsyncView state={state} onRetry={reload} skeleton={<SkeletonCard lines={6} />}>
      {(disputes: DisputeSummary[]) => {
        const counts = {
          open: disputes.filter((item) => item.status === "open").length,
          under_review: disputes.filter((item) => item.status === "under_review").length,
          resolved: disputes.filter((item) => item.status === "resolved").length,
        };
        const visible = filter === "all" ? disputes : disputes.filter((item) => item.status === filter);

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Admin console"
              title="Trust & safety"
              description="Booking disputes, with the money outcome recorded against the booking."
              actions={
                <Button variant="secondary" size="sm" onClick={reload}>
                  Refresh
                </Button>
              }
            />

            {notice ? (
              <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
                {notice}
              </Notice>
            ) : null}

            <Tabs<Filter>
              label="Dispute status"
              value={filter}
              onChange={setFilter}
              items={[
                { value: "open", label: "Open", count: counts.open },
                { value: "under_review", label: "Under review", count: counts.under_review },
                { value: "resolved", label: "Resolved", count: counts.resolved },
                { value: "all", label: "All", count: disputes.length },
              ]}
            />

            <TableShell
              title="Disputes"
              actions={<span className="tb-muted tb-text-sm">{visible.length} shown</span>}
            >
              <thead>
                <tr>
                  <Th>Dispute</Th>
                  <Th>Category</Th>
                  <Th>What happened</Th>
                  <Th>Status</Th>
                  <Th>Opened</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <Td colSpan={6}>
                      <span className="tb-muted">Nothing in this state.</span>
                    </Td>
                  </tr>
                ) : (
                  visible.map((dispute) => (
                    <tr key={dispute.id}>
                      <Td strong>
                        <span className="tb-ltr">{dispute.id}</span>
                        <span className="tb-muted tb-text-sm"> · booking {dispute.bookingId}</span>
                      </Td>
                      <Td>{label(dispute.reasonCategory)}</Td>
                      <Td>{dispute.description}</Td>
                      <Td>
                        <Badge tone={statusTone(dispute.status)} dot>
                          {label(dispute.status)}
                        </Badge>
                      </Td>
                      <Td>{new Date(dispute.createdAt).toLocaleDateString()}</Td>
                      <Td>
                        {dispute.status === "resolved" ? (
                          <span className="tb-muted tb-text-sm">
                            {dispute.resolutionOutcome ? label(dispute.resolutionOutcome) : "Closed"}
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setTarget(dispute);
                              setOutcome("refund_student");
                              setPercent("50");
                              setNotes("");
                            }}
                          >
                            Resolve
                          </Button>
                        )}
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </TableShell>

            <Card tone="yellow">
              <CardTitle>Review moderation is waiting on the backend</CardTitle>
              <CardMeta>
                Moderating a review needs a review id, and the API only exposes reviews per target user
                (<span className="tb-ltr">GET /reviews/targets/:targetUserId</span>). There is no admin
                review queue endpoint yet, so this screen cannot list reviews to moderate. The call is
                already wired (<span className="tb-ltr">PATCH /admin/reviews/:reviewId/moderate</span>);
                it needs the list route to be usable.
              </CardMeta>
            </Card>

            <Dialog
              open={target !== null}
              title={`Resolve ${target?.id ?? ""}`}
              description="The outcome moves money in the ledger and is written to the audit log."
              onClose={() => setTarget(null)}
              footer={
                <>
                  <Button variant="secondary" size="sm" onClick={() => setTarget(null)}>
                    Cancel
                  </Button>
                  <Button size="sm" disabled={!canResolve} onClick={() => void resolve()}>
                    Record decision
                  </Button>
                </>
              }
            >
              <fieldset className="tb-stack">
                <legend className="tb-text-sm tb-muted">Outcome</legend>
                {OUTCOMES.map((option) => (
                  <label key={option.value} className="dash-choice">
                    <input
                      type="radio"
                      name="dispute-outcome"
                      value={option.value}
                      checked={outcome === option.value}
                      onChange={() => setOutcome(option.value)}
                    />
                    <span>
                      <strong>{option.label}</strong>
                      <span className="tb-text-sm tb-muted"> — {option.hint}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
              {outcome === "partial_split" ? (
                <Input
                  id="dispute-percent"
                  label="Student refund (%)"
                  type="number"
                  min={1}
                  max={99}
                  value={percent}
                  onChange={(event) => setPercent(event.target.value)}
                />
              ) : null}
              <Textarea
                id="dispute-notes"
                label="Resolution notes"
                hint="At least 5 characters; both sides see this."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </Dialog>
          </div>
        );
      }}
    </AsyncView>
  );
}
