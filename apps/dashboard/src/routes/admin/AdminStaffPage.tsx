import { useState } from "react";
import type { PendingStaffEntry } from "@techbridge/core";
import {
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Dialog,
  Icon,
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
import { label, statusTone } from "../../lib/admin";

/**
 * PAGE-ADM-02 — staff approval (FR-040). A mentor or monitor cannot operate
 * until an admin has read their CV and approved the profile; rejection carries a
 * reason the applicant sees.
 */
export function AdminStaffPage() {
  const api = useApi();
  const { state, reload } = useAsync(() => api.admin.pendingStaff(), []);
  const [rejecting, setRejecting] = useState<PendingStaffEntry | null>(null);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function approve(entry: PendingStaffEntry): Promise<void> {
    setBusy(entry.profile.id);
    try {
      await api.admin.approveStaff(entry.profile.id);
      setNotice(`${entry.user?.firstName ?? "The applicant"} ${entry.user?.lastName ?? ""} approved.`);
      reload();
    } finally {
      setBusy(null);
    }
  }

  async function reject(): Promise<void> {
    if (!rejecting) return;
    await api.admin.rejectStaff(rejecting.profile.id, reason.trim());
    setNotice(`${rejecting.user?.firstName ?? "The applicant"} rejected.`);
    setRejecting(null);
    setReason("");
    reload();
  }

  async function openCv(profileId: string): Promise<void> {
    const link = await api.admin.staffCvLink(profileId);
    window.open(link.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={<SkeletonCard lines={6} />}
      isEmpty={(entries: PendingStaffEntry[]) => entries.length === 0}
      emptyTitle="No staff waiting"
      emptyBody="Every mentor and monitor application has been reviewed. New ones appear here the moment they register."
    >
      {(entries) => (
        <div className="tb-stack tb-stack--lg">
          <PageHeader
            eyebrow="Admin console"
            title="Staff approvals"
            description="Read the CV, then approve or reject. Approval unlocks the mentor or monitor workspace."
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
            actions={<span className="tb-muted tb-text-sm">{entries.length} applications</span>}
          >
            <thead>
              <tr>
                <Th>Applicant</Th>
                <Th>Role</Th>
                <Th>CV</Th>
                <Th>Scan</Th>
                <Th>Applied</Th>
                <Th>Decision</Th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.profile.id}>
                  <Td strong>
                    {entry.user ? `${entry.user.firstName} ${entry.user.lastName}` : "Unknown account"}
                    <span className="tb-muted tb-text-sm"> · {entry.user?.email ?? "—"}</span>
                  </Td>
                  <Td>
                    <Badge tone={entry.profile.roleType === "mentor" ? "lilac" : "blue"}>
                      {label(entry.profile.roleType)}
                    </Badge>
                  </Td>
                  <Td>
                    <Button size="sm" variant="secondary" onClick={() => void openCv(entry.profile.id)}>
                      Open CV
                    </Button>
                    <span className="tb-muted tb-text-sm tb-ltr"> {entry.profile.cvOriginalFilename}</span>
                  </Td>
                  <Td>
                    <Badge tone={statusTone(entry.profile.cvScanStatus ?? "clean")} dot>
                      {label(entry.profile.cvScanStatus ?? "clean")}
                    </Badge>
                  </Td>
                  <Td>
                    {entry.profile.createdAt
                      ? new Date(entry.profile.createdAt).toLocaleDateString()
                      : "—"}
                  </Td>
                  <Td>
                    <div className="tb-row tb-row--start">
                      <Button
                        size="sm"
                        disabled={busy === entry.profile.id}
                        onClick={() => void approve(entry)}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setRejecting(entry);
                          setReason("");
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>

          <Card tone="cream">
            <CardTitle>What the applicant sees</CardTitle>
            <CardMeta>
              Approval moves the account to active and lets them into their workspace. Rejection keeps the
              account on hold and shows the reason you write, so keep it factual.
            </CardMeta>
          </Card>

          <Dialog
            open={rejecting !== null}
            title="Reject this application"
            description="The reason is shown to the applicant and stored in the audit log."
            onClose={() => setRejecting(null)}
            footer={
              <>
                <Button variant="secondary" size="sm" onClick={() => setRejecting(null)}>
                  Cancel
                </Button>
                <Button size="sm" disabled={reason.trim().length < 5} onClick={() => void reject()}>
                  Reject application
                </Button>
              </>
            }
          >
            <Textarea
              id="reject-reason"
              label="Reason"
              hint="At least 5 characters."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Dialog>
        </div>
      )}
    </AsyncView>
  );
}
