import { Link } from "react-router-dom";
import type { MonitorBooking, MonitorDashboardSummary } from "@techbridge/core";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardMeta,
  CardTitle,
  Icon,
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
import { egp, label, statusTone } from "../../lib/admin";
import { formatDateTime } from "../../lib/format";

/**
 * PAGE-MON-01 — the Personal Monitor's home. Balances, rating, and the sessions
 * that need something from them today.
 */
export function MonitorDashboardPage() {
  const api = useApi();
  const { state, reload } = useAsync(
    () => Promise.all([api.monitor.dashboard(), api.monitor.bookings({ limit: 10 })]),
    [],
  );

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={
        <div className="tb-stack tb-stack--lg">
          <SkeletonGrid />
          <SkeletonCard lines={4} />
        </div>
      }
    >
      {([summary, page]: [MonitorDashboardSummary, { items: MonitorBooking[] }]) => {
        const upcoming = page.items
          .filter((booking) => booking.status === "confirmed" || booking.status === "delivered")
          .sort((a, b) => a.scheduledStartAt.localeCompare(b.scheduledStartAt));
        const totalSessions = Object.values(summary.bookingsByStatus).reduce((sum, value) => sum + value, 0);

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Personal monitor"
              title="Your practice at a glance"
              description="What you have earned, how students rate you, and who you are seeing next."
              actions={
                <>
                  <ButtonLink variant="secondary" size="sm" href="/monitor/sessions">
                    All sessions
                  </ButtonLink>
                  <ButtonLink size="sm" href="/monitor/wallet">
                    Withdraw earnings
                  </ButtonLink>
                </>
              }
            />

            {!summary.payoutMethodConfigured ? (
              <Notice tone="warning" live="status" icon={<Icon name="bell" size={16} />}>
                <strong>Add a payout method</strong>
                <span>
                  You cannot withdraw until an InstaPay, bank or wallet account is on file.{" "}
                  <Link to="/monitor/wallet">Set it up in the wallet</Link>.
                </span>
              </Notice>
            ) : null}

            <div className="tb-grid tb-grid--4">
              <StatCard
                label="Available balance"
                value={egp(summary.walletAvailableBalance)}
                delta={`${summary.pendingWithdrawalsCount} withdrawal(s) pending`}
                direction="flat"
                footnote="Ready to withdraw"
                tone="lilac"
                icon={<Icon name="chart" size={16} />}
              />
              <StatCard
                label="Held in escrow"
                value={egp(summary.walletEscrowPendingBalance)}
                delta="Releases after the refund window"
                direction="flat"
                footnote="Earned, not yet withdrawable"
                tone="blue"
                icon={<Icon name="calendar" size={16} />}
              />
              <StatCard
                label="Average rating"
                value={summary.averageRating === null ? "—" : summary.averageRating.toFixed(1)}
                delta={`${summary.reviewCount} reviews`}
                direction="flat"
                footnote="Approved reviews only"
                tone="yellow"
                icon={<Icon name="sparkles" size={16} />}
              />
              <StatCard
                label="Sessions delivered"
                value={String(summary.bookingsByStatus["completed"] ?? 0)}
                delta={`${summary.activeListingsCount} active listing(s)`}
                direction="up"
                footnote="All time"
                tone="pink"
                icon={<Icon name="check" size={16} />}
              />
            </div>

            <div className="tb-grid tb-grid--3">
              <Card tone="white">
                <CardTitle>Sessions by state</CardTitle>
                <CardMeta>{totalSessions} bookings in total.</CardMeta>
                <div className="tb-stack tb-stack--sm">
                  {Object.entries(summary.bookingsByStatus).length === 0 ? (
                    <p className="tb-muted tb-text-sm">No bookings yet.</p>
                  ) : (
                    Object.entries(summary.bookingsByStatus).map(([status, value]) => (
                      <Progress
                        key={status}
                        label={`${label(status)} · ${value}`}
                        value={Math.round((value / Math.max(totalSessions, 1)) * 100)}
                      />
                    ))
                  )}
                </div>
              </Card>

              <Card tone="white" className="monitor-next">
                <CardTitle>Next sessions</CardTitle>
                <CardMeta>The two soonest bookings on your calendar.</CardMeta>
                {upcoming.length === 0 ? (
                  <p className="tb-muted tb-text-sm">
                    Nothing scheduled. Students book from your listing.
                  </p>
                ) : (
                  <ul className="dash-list">
                    {upcoming.slice(0, 2).map((booking) => (
                      <li key={booking.id} className="dash-list__row">
                        <div>
                          <strong>{formatDateTime(booking.scheduledStartAt)}</strong>
                          <span className="tb-muted tb-text-sm"> · {booking.id}</span>
                        </div>
                        <Badge tone={statusTone(booking.status)} dot>
                          {label(booking.status)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="tb-row tb-mt-2">
                  <Button variant="secondary" size="sm" onClick={reload}>
                    Refresh
                  </Button>
                </div>
              </Card>

              <Card tone="cream">
                <CardTitle>Your listing</CardTitle>
                <CardMeta>
                  Price, duration and availability all come from one listing. Students see it in the
                  marketplace.
                </CardMeta>
                <div className="tb-row tb-mt-2">
                  <ButtonLink size="sm" href="/monitor/listing">
                    Edit the listing
                  </ButtonLink>
                </div>
              </Card>
            </div>

            <TableShell
              title="Recent bookings"
              actions={<span className="tb-muted tb-text-sm">{page.items.length} loaded</span>}
            >
              <thead>
                <tr>
                  <Th>Booking</Th>
                  <Th>When</Th>
                  <Th>Price</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {page.items.length === 0 ? (
                  <tr>
                    <Td colSpan={4}>
                      <span className="tb-muted">No bookings yet. They appear here once a student pays.</span>
                    </Td>
                  </tr>
                ) : (
                  page.items.map((booking) => (
                    <tr key={booking.id}>
                      <Td strong>
                        <span className="tb-ltr">{booking.id}</span>
                      </Td>
                      <Td>{formatDateTime(booking.scheduledStartAt)}</Td>
                      <Td>{egp(booking.priceSnapshotAmount)}</Td>
                      <Td>
                        <Badge tone={statusTone(booking.status)} dot>
                          {label(booking.status)}
                        </Badge>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </TableShell>
          </div>
        );
      }}
    </AsyncView>
  );
}
