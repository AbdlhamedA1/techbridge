import { useState } from "react";
import { Link } from "react-router-dom";
import type { AdminOverview, PendingPayout } from "@techbridge/core";
import {
  Button,
  Card,
  CardMeta,
  CardTitle,
  Dialog,
  DonutChart,
  Icon,
  Input,
  Notice,
  PageHeader,
  Progress,
  StatCard,
  TableShell,
  Td,
  Th,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard, SkeletonGrid } from "../../components/AsyncView";
import { useAsync } from "../../hooks/useAsync";
import { useApi } from "../../session/ApiProvider";
import { count, egp, label } from "../../lib/admin";

const DONUT_TONES = ["lilac", "blue", "yellow", "pink", "ink"] as const;

/**
 * PAGE-ADM-01 — the operations overview (FR-039). One aggregation call feeds the
 * counters, the money panel and the program split; the payouts queue is the one
 * list an admin acts on from here.
 */
export function AdminOverviewPage() {
  const api = useApi();
  const { state, reload } = useAsync(
    () => Promise.all([api.admin.overview(), api.admin.pendingPayouts()]),
    [],
  );
  const [settling, setSettling] = useState<PendingPayout | null>(null);
  const [transferRef, setTransferRef] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  async function settle(): Promise<void> {
    if (!settling) return;
    await api.admin.settlePayout(settling.id, transferRef.trim());
    setNotice(`${settling.id} marked settled against ${transferRef.trim()}.`);
    setSettling(null);
    setTransferRef("");
    reload();
  }

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={
        <div className="tb-stack tb-stack--lg">
          <SkeletonGrid />
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      }
    >
      {([overview, payouts]: [AdminOverview, PendingPayout[]]) => {
        const users = Object.values(overview.usersByRole).reduce((sum, value) => sum + value, 0);
        const roleTotal = Math.max(users, 1);

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Admin console"
              title="Operations overview"
              description="What needs a decision today, and what the platform is holding."
              actions={
                <>
                  <Button variant="secondary" size="sm" onClick={reload}>
                    Refresh
                  </Button>
                  <Link to="/admin/staff">
                    <Button size="sm">
                      Staff approvals
                      {overview.pendingStaffApprovalsCount > 0
                        ? ` · ${overview.pendingStaffApprovalsCount}`
                        : ""}
                    </Button>
                  </Link>
                </>
              }
            />

            {notice ? (
              <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
                {notice}
              </Notice>
            ) : null}

            <div className="tb-grid tb-grid--4">
              <StatCard
                label="People on the platform"
                value={count(users)}
                delta={`${overview.usersByStatus["active"] ?? 0} active`}
                direction="flat"
                footnote="All roles, all statuses"
                tone="lilac"
                icon={<Icon name="users" size={16} />}
              />
              <StatCard
                label="Awaiting approval"
                value={String(overview.pendingStaffApprovalsCount)}
                delta={`${overview.programsByStatus["pending_approval"] ?? 0} programs in review`}
                direction={overview.pendingStaffApprovalsCount > 0 ? "down" : "flat"}
                footnote="Staff accounts and programs"
                tone="yellow"
                icon={<Icon name="check" size={16} />}
              />
              <StatCard
                label="Enrolled seats"
                value={count(overview.totalEnrolledSeats)}
                delta={`${overview.programsByStatus["approved"] ?? 0} live programs`}
                direction="up"
                footnote="Across every cohort"
                tone="blue"
                icon={<Icon name="book" size={16} />}
              />
              <StatCard
                label="Platform revenue"
                value={egp(overview.commerce.platformFeeRevenueEgp)}
                delta={`${egp(overview.commerce.paidGrossVolumeEgp)} processed`}
                direction="up"
                footnote="Commission on paid enrolments"
                tone="pink"
                icon={<Icon name="chart" size={16} />}
              />
            </div>

            <div className="tb-grid tb-grid--3">
              <Card tone="white" className="admin-money">
                <CardTitle>Money</CardTitle>
                <CardMeta>Ledger totals, not projections.</CardMeta>
                <ul className="dash-list">
                  <li className="dash-list__row">
                    <span className="tb-muted">Paid transactions</span>
                    <strong>{count(overview.commerce.paidTransactionsCount)}</strong>
                  </li>
                  <li className="dash-list__row">
                    <span className="tb-muted">Held in escrow</span>
                    <strong>{egp(overview.commerce.heldEscrowEgp)}</strong>
                  </li>
                  <li className="dash-list__row">
                    <span className="tb-muted">Refunded</span>
                    <strong>
                      {egp(overview.commerce.refundedVolumeEgp)}
                      <span className="tb-muted"> · {overview.commerce.refundedTransactionsCount}</span>
                    </strong>
                  </li>
                  <li className="dash-list__row">
                    <span className="tb-muted">Withdrawals waiting</span>
                    <strong>
                      {egp(overview.commerce.pendingWithdrawalsAmountEgp)}
                      <span className="tb-muted"> · {overview.commerce.pendingWithdrawalsCount}</span>
                    </strong>
                  </li>
                </ul>
              </Card>

              <Card tone="white">
                <CardTitle>Programs by status</CardTitle>
                <CardMeta>Every program the mentors own.</CardMeta>
                <DonutChart
                  segments={Object.entries(overview.programsByStatus).map(([status, value], index) => ({
                    label: label(status),
                    value,
                    tone: DONUT_TONES[index % DONUT_TONES.length] ?? "lilac",
                  }))}
                  centerValue={String(
                    Object.values(overview.programsByStatus).reduce((sum, value) => sum + value, 0),
                  )}
                  centerLabel="programs"
                />
              </Card>

              <Card tone="white">
                <CardTitle>People by role</CardTitle>
                <CardMeta>Who is on the platform right now.</CardMeta>
                <div className="tb-stack tb-stack--sm">
                  {Object.entries(overview.usersByRole).map(([role, value]) => (
                    <div key={role}>
                      <div className="tb-row tb-row--between tb-text-sm">
                        <span>{label(role)}</span>
                        <span className="tb-muted">{value}</span>
                      </div>
                      <Progress
                        label={`${label(role)}: ${value} of ${roleTotal}`}
                        value={Math.round((value / roleTotal) * 100)}
                      />
                    </div>
                  ))}
                </div>
                <div className="tb-row tb-mt-2">
                  <Link to="/admin/users" className="tb-text-sm">
                    Open the user directory
                  </Link>
                </div>
              </Card>
            </div>

            <TableShell
              title="Payouts waiting to settle"
              actions={<span className="tb-muted tb-text-sm">{payouts.length} in the queue</span>}
              footer={
                <span className="tb-text-sm tb-muted">
                  Settling records the transfer reference the admin used; the monitor sees it in their
                  wallet.
                </span>
              }
            >
              <thead>
                <tr>
                  <Th>Request</Th>
                  <Th>Monitor</Th>
                  <Th>Method</Th>
                  <Th>Amount</Th>
                  <Th>Requested</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {payouts.length === 0 ? (
                  <tr>
                    <Td colSpan={6}>
                      <span className="tb-muted">Nothing to settle. New requests appear here.</span>
                    </Td>
                  </tr>
                ) : (
                  payouts.map((payout) => (
                    <tr key={payout.id}>
                      <Td strong>
                        <span className="tb-ltr">{payout.id}</span>
                      </Td>
                      <Td>{payout.payoutHolderSnapshot}</Td>
                      <Td>
                        {label(payout.payoutMethodSnapshot)}
                        <span className="tb-muted tb-text-sm"> · {payout.payoutAccountSnapshot}</span>
                      </Td>
                      <Td strong>{egp(payout.amount)}</Td>
                      <Td>{new Date(payout.createdAt).toLocaleDateString()}</Td>
                      <Td>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSettling(payout);
                            setTransferRef("");
                          }}
                        >
                          Settle
                        </Button>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </TableShell>

            <Dialog
              open={settling !== null}
              title={`Settle ${settling?.id ?? ""}`}
              description={`Record the transfer you made to ${settling?.payoutHolderSnapshot ?? ""}.`}
              onClose={() => setSettling(null)}
              footer={
                <>
                  <Button variant="secondary" size="sm" onClick={() => setSettling(null)}>
                    Cancel
                  </Button>
                  <Button size="sm" disabled={transferRef.trim().length < 4} onClick={() => void settle()}>
                    Mark settled
                  </Button>
                </>
              }
            >
              <Input
                id="payout-ref"
                label="Transfer reference"
                hint="At least 4 characters, exactly as it appears on the transfer."
                value={transferRef}
                onChange={(event) => setTransferRef(event.target.value)}
              />
            </Dialog>
          </div>
        );
      }}
    </AsyncView>
  );
}
