import { useState } from "react";
import type { MonitorBooking } from "@techbridge/core";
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
  Th,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard } from "../../components/AsyncView";
import { useAsync } from "../../hooks/useAsync";
import { useApi } from "../../session/ApiProvider";
import { egp, label, statusTone } from "../../lib/admin";
import { formatDateTime } from "../../lib/format";

type Filter = "upcoming" | "delivered" | "history";

/**
 * PAGE-MON-03 — the session list and the three actions a monitor takes on a
 * booking: add the meeting link, mark it delivered, confirm it is complete.
 */
export function MonitorSessionsPage() {
  const api = useApi();
  const { state, reload } = useAsync(() => api.monitor.bookings({ limit: 25 }), []);
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [meetFor, setMeetFor] = useState<MonitorBooking | null>(null);
  const [meetUrl, setMeetUrl] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(action: () => Promise<MonitorBooking>, message: string): Promise<void> {
    setError(null);
    try {
      await action();
      setNotice(message);
      reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That action did not go through.");
    }
  }

  return (
    <AsyncView state={state} onRetry={reload} skeleton={<SkeletonCard lines={7} />}>
      {(page: { items: MonitorBooking[] }) => {
        const upcoming = page.items.filter(
          (booking) => booking.status === "confirmed" || booking.status === "pending_payment",
        );
        const delivered = page.items.filter((booking) => booking.status === "delivered");
        const history = page.items.filter((booking) =>
          ["completed", "cancelled", "refunded", "disputed"].includes(booking.status),
        );
        const visible = filter === "upcoming" ? upcoming : filter === "delivered" ? delivered : history;

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Personal monitor"
              title="Sessions"
              description="Every booking, and what it is waiting on."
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
            {error ? (
              <Notice tone="danger" live="alert" icon={<Icon name="bell" size={16} />}>
                {error}
              </Notice>
            ) : null}

            <Tabs<Filter>
              label="Session state"
              value={filter}
              onChange={setFilter}
              items={[
                { value: "upcoming", label: "Upcoming", count: upcoming.length },
                { value: "delivered", label: "Awaiting confirmation", count: delivered.length },
                { value: "history", label: "History", count: history.length },
              ]}
            />

            <TableShell
              title="Bookings"
              actions={<span className="tb-muted tb-text-sm">{visible.length} shown</span>}
              footer={
                <span className="tb-text-sm tb-muted">
                  Confirming completion releases the escrow to your wallet.
                </span>
              }
            >
              <thead>
                <tr>
                  <Th>Booking</Th>
                  <Th>When</Th>
                  <Th>Price</Th>
                  <Th>Meeting link</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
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
                  visible.map((booking) => (
                    <tr key={booking.id}>
                      <Td strong>
                        <span className="tb-ltr">{booking.id}</span>
                      </Td>
                      <Td>{formatDateTime(booking.scheduledStartAt)}</Td>
                      <Td>{egp(booking.priceSnapshotAmount)}</Td>
                      <Td>
                        {booking.meetingUrl ? (
                          <a href={booking.meetingUrl} target="_blank" rel="noreferrer" className="tb-ltr">
                            Join
                          </a>
                        ) : (
                          <span className="tb-muted">Not set</span>
                        )}
                      </Td>
                      <Td>
                        <Badge tone={statusTone(booking.status)} dot>
                          {label(booking.status)}
                        </Badge>
                      </Td>
                      <Td>
                        <div className="tb-row tb-row--start">
                          {booking.status === "confirmed" ? (
                            <>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setMeetFor(booking);
                                  setMeetUrl(booking.meetingUrl);
                                }}
                              >
                                Meeting link
                              </Button>
                              <Button
                                size="sm"
                                onClick={() =>
                                  void act(
                                    () => api.monitor.deliverBooking(booking.id),
                                    `${booking.id} marked delivered.`,
                                  )
                                }
                              >
                                Mark delivered
                              </Button>
                            </>
                          ) : null}
                          {booking.status === "delivered" ? (
                            <Button
                              size="sm"
                              onClick={() =>
                                void act(
                                  () => api.monitor.confirmComplete(booking.id),
                                  `${booking.id} completed; the earnings moved to your wallet.`,
                                )
                              }
                            >
                              Confirm complete
                            </Button>
                          ) : null}
                          {booking.status === "pending_payment" || booking.status === "confirmed" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                void act(
                                  () => api.monitor.cancelBooking(booking.id, "Cancelled by the monitor"),
                                  `${booking.id} cancelled.`,
                                )
                              }
                            >
                              Cancel
                            </Button>
                          ) : null}
                        </div>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </TableShell>

            <Card tone="cream">
              <CardTitle>How a booking ends</CardTitle>
              <CardMeta>
                Delivered means the session happened. Confirming completion releases the money the
                platform held for the refund window; cancelling a paid booking starts a refund.
              </CardMeta>
            </Card>

            <Dialog
              open={meetFor !== null}
              title={`Meeting link for ${meetFor?.id ?? ""}`}
              description="Students see this link on their booking and in the reminder."
              onClose={() => setMeetFor(null)}
              footer={
                <>
                  <Button variant="secondary" size="sm" onClick={() => setMeetFor(null)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    disabled={!meetUrl.startsWith("https://")}
                    onClick={() => {
                      if (!meetFor) return;
                      const id = meetFor.id;
                      setMeetFor(null);
                      void act(() => api.monitor.updateMeetUrl(id, meetUrl.trim()), `Link saved for ${id}.`);
                    }}
                  >
                    Save link
                  </Button>
                </>
              }
            >
              <Input
                id="meeting-url"
                label="Meeting URL"
                hint="Must start with https://"
                value={meetUrl}
                onChange={(event) => setMeetUrl(event.target.value)}
              />
            </Dialog>
          </div>
        );
      }}
    </AsyncView>
  );
}
