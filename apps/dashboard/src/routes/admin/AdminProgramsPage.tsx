import { useState } from "react";
import type { PendingProgram } from "@techbridge/core";
import {
  Button,
  Card,
  CardMeta,
  CardTitle,
  Dialog,
  Icon,
  Input,
  Notice,
  PageHeader,
  TableShell,
  Td,
  Textarea,
  Th,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard } from "../../components/AsyncView";
import { useAsync } from "../../hooks/useAsync";
import { useApi } from "../../session/ApiProvider";
import { egp } from "../../lib/admin";

type DecisionKind = "approve" | "reject" | "price";

/**
 * PAGE-ADM-03 — program moderation. A mentor's program goes live only after an
 * admin approves it, and an admin can correct its price with a recorded reason.
 */
export function AdminProgramsPage() {
  const api = useApi();
  const { state, reload } = useAsync(() => api.admin.pendingPrograms(), []);
  const [target, setTarget] = useState<PendingProgram | null>(null);
  const [kind, setKind] = useState<DecisionKind>("approve");
  const [reason, setReason] = useState("");
  const [price, setPrice] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  function open(program: PendingProgram, next: DecisionKind): void {
    setTarget(program);
    setKind(next);
    setReason("");
    setPrice(program.priceAmount ? String(program.priceAmount) : "");
  }

  async function submit(): Promise<void> {
    if (!target) return;
    if (kind === "approve") {
      await api.admin.approveProgram(target.id);
      setNotice(`${target.title} approved and published.`);
    } else if (kind === "reject") {
      await api.admin.rejectProgram(target.id, reason.trim());
      setNotice(`${target.title} rejected.`);
    } else {
      await api.admin.updateProgramPricing(target.id, Number(price), reason.trim() || undefined);
      setNotice(`${target.title} price updated to ${egp(Number(price))}.`);
    }
    setTarget(null);
    reload();
  }

  const canSubmit =
    kind === "approve" ? true : kind === "reject" ? reason.trim().length >= 5 : Number(price) > 0;

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={<SkeletonCard lines={6} />}
      isEmpty={(programs: PendingProgram[]) => programs.length === 0}
      emptyTitle="No programs in review"
      emptyBody="Every submitted program has been decided. New submissions land here."
    >
      {(programs) => (
        <div className="tb-stack tb-stack--lg">
          <PageHeader
            eyebrow="Admin console"
            title="Program review"
            description="Approve a program to publish it, reject it with a reason, or correct its price before it goes live."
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

          <TableShell
            title="Waiting for a decision"
            actions={<span className="tb-muted tb-text-sm">{programs.length} programs</span>}
          >
            <thead>
              <tr>
                <Th>Program</Th>
                <Th>Mentor</Th>
                <Th>Price</Th>
                <Th>Submitted</Th>
                <Th>Decision</Th>
              </tr>
            </thead>
            <tbody>
              {programs.map((program) => (
                <tr key={program.id}>
                  <Td strong>{program.title}</Td>
                  <Td>
                    <span className="tb-ltr tb-text-sm">{program.mentorUserId}</span>
                  </Td>
                  <Td>{program.priceAmount ? egp(program.priceAmount) : "Not set"}</Td>
                  <Td>
                    {program.submittedAt ? new Date(program.submittedAt).toLocaleDateString() : "—"}
                  </Td>
                  <Td>
                    <div className="tb-row tb-row--start">
                      <Button size="sm" onClick={() => open(program, "approve")}>
                        Approve
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => open(program, "price")}>
                        Price
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => open(program, "reject")}>
                        Reject
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>

          <Card tone="cream">
            <CardTitle>Approval is not publishing</CardTitle>
            <CardMeta>
              A program still needs a cohort start date and at least one seat before students can apply.
              This screen decides whether it may be listed at all.
            </CardMeta>
          </Card>

          <Dialog
            open={target !== null}
            title={
              kind === "approve"
                ? `Approve ${target?.title ?? ""}`
                : kind === "reject"
                  ? `Reject ${target?.title ?? ""}`
                  : `Change the price of ${target?.title ?? ""}`
            }
            description={
              kind === "approve"
                ? "Approving publishes the program to the catalogue."
                : kind === "reject"
                  ? "The mentor sees this reason and can resubmit."
                  : "The new price applies to future enrolments; the reason is recorded."
            }
            onClose={() => setTarget(null)}
            footer={
              <>
                <Button variant="secondary" size="sm" onClick={() => setTarget(null)}>
                  Cancel
                </Button>
                <Button size="sm" disabled={!canSubmit} onClick={() => void submit()}>
                  {kind === "approve" ? "Approve" : kind === "reject" ? "Reject" : "Save price"}
                </Button>
              </>
            }
          >
            {kind === "price" ? (
              <Input
                id="program-price"
                label="Price (EGP)"
                type="number"
                min={0}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            ) : null}
            {kind !== "approve" ? (
              <Textarea
                id="program-reason"
                label="Reason"
                hint="At least 5 characters."
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            ) : null}
          </Dialog>
        </div>
      )}
    </AsyncView>
  );
}
