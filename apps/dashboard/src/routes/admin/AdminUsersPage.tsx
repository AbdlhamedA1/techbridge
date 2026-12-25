import { useState } from "react";
import {
  ACCOUNT_STATUSES,
  USER_ROLES,
  type AccountStatus,
  type AuditLogEntry,
  type SessionUser,
  type UserDirectoryPage,
  type UserRole,
} from "@techbridge/core";
import {
  Avatar,
  Badge,
  Button,
  Card,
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
 * PAGE-ADM-05 — the user directory and the audit trail. Suspending an account
 * needs a reason, and every admin action lands in the log below it.
 */
export function AdminUsersPage() {
  const api = useApi();
  const [role, setRole] = useState<UserRole | "">("");
  const [status, setStatus] = useState<AccountStatus | "">("");
  const [reason, setReason] = useState("");
  const [target, setTarget] = useState<SessionUser | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { state, reload } = useAsync(
    () =>
      Promise.all([
        api.admin.users({ role: role || undefined, accountStatus: status || undefined, limit: 20 }),
        api.admin.auditLogs({ limit: 8 }),
      ]),
    [role, status],
  );

  async function decide(): Promise<void> {
    if (!target) return;
    if (target.accountStatus === "suspended") {
      await api.admin.reactivateUser(target.id, reason.trim() || undefined);
      setNotice(`${target.firstName} reactivated.`);
    } else {
      await api.admin.suspendUser(target.id, reason.trim());
      setNotice(`${target.firstName} suspended.`);
    }
    setTarget(null);
    setReason("");
    reload();
  }

  return (
    <AsyncView state={state} onRetry={reload} skeleton={<SkeletonCard lines={7} />}>
      {([directory, audit]: [UserDirectoryPage, { items: AuditLogEntry[]; nextCursor?: string | null }]) => (
        <div className="tb-stack tb-stack--lg">
          <PageHeader
            eyebrow="Admin console"
            title="Users & audit"
            description="Everyone on the platform, and the record of what admins have done."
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

          <Card tone="cream">
            <div className="dash-filters">
              <label className="dash-field">
                <span className="tb-text-sm tb-muted">Role</span>
                <select
                  className="tb-input dash-select"
                  value={role}
                  onChange={(event) => setRole(event.target.value as UserRole | "")}
                >
                  <option value="">Every role</option>
                  {USER_ROLES.map((value) => (
                    <option key={value} value={value}>
                      {label(value)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="dash-field">
                <span className="tb-text-sm tb-muted">Status</span>
                <select
                  className="tb-input dash-select"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as AccountStatus | "")}
                >
                  <option value="">Every status</option>
                  {ACCOUNT_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {label(value)}
                    </option>
                  ))}
                </select>
              </label>
              <span className="tb-text-sm tb-muted">
                {directory.items.length} shown{directory.hasMore ? " · more pages exist" : ""}
              </span>
            </div>
          </Card>

          <TableShell title="People">
            <thead>
              <tr>
                <Th>Person</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Verified</Th>
                <Th>Action</Th>
              </tr>
            </thead>
            <tbody>
              {directory.items.length === 0 ? (
                <tr>
                  <Td colSpan={5}>
                    <span className="tb-muted">No account matches these filters.</span>
                  </Td>
                </tr>
              ) : (
                directory.items.map((person) => (
                  <tr key={person.id}>
                    <Td strong>
                      <span className="dash-person">
                        <Avatar name={`${person.firstName} ${person.lastName}`} size="sm" />
                        <span>
                          {person.firstName} {person.lastName}
                          <span className="tb-muted tb-text-sm"> · {person.email}</span>
                        </span>
                      </span>
                    </Td>
                    <Td>
                      <Badge tone={person.role === "admin" ? "ink" : "neutral"}>{label(person.role)}</Badge>
                    </Td>
                    <Td>
                      <Badge tone={statusTone(person.accountStatus)} dot>
                        {label(person.accountStatus)}
                      </Badge>
                    </Td>
                    <Td>{person.emailVerified ? "Yes" : "No"}</Td>
                    <Td>
                      <Button
                        size="sm"
                        variant={person.accountStatus === "suspended" ? "primary" : "secondary"}
                        onClick={() => {
                          setTarget(person);
                          setReason("");
                        }}
                      >
                        {person.accountStatus === "suspended" ? "Reactivate" : "Suspend"}
                      </Button>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </TableShell>

          <TableShell
            title="Recent admin actions"
            footer={
              <span className="tb-text-sm tb-muted">
                Append-only. Every entry carries the actor and the target.
              </span>
            }
          >
            <thead>
              <tr>
                <Th>Action</Th>
                <Th>Target</Th>
                <Th>Actor</Th>
                <Th>When</Th>
              </tr>
            </thead>
            <tbody>
              {audit.items.length === 0 ? (
                <tr>
                  <Td colSpan={4}>
                    <span className="tb-muted">No admin action recorded yet.</span>
                  </Td>
                </tr>
              ) : (
                audit.items.map((entry) => (
                  <tr key={entry.id}>
                    <Td strong>
                      <span className="tb-ltr">{entry.actionType}</span>
                    </Td>
                    <Td>
                      {entry.targetEntity}
                      <span className="tb-muted tb-text-sm tb-ltr"> · {entry.targetId}</span>
                    </Td>
                    <Td>
                      <span className="tb-ltr tb-text-sm">{entry.actorRole ?? "system"}</span>
                    </Td>
                    <Td>{new Date(entry.createdAt).toLocaleString()}</Td>
                  </tr>
                ))
              )}
            </tbody>
          </TableShell>

          <Dialog
            open={target !== null}
            title={
              target?.accountStatus === "suspended"
                ? `Reactivate ${target.firstName}`
                : `Suspend ${target?.firstName ?? ""}`
            }
            description={
              target?.accountStatus === "suspended"
                ? "The account can sign in again immediately."
                : "Suspending blocks sign-in. The reason is stored in the audit log."
            }
            onClose={() => setTarget(null)}
            footer={
              <>
                <Button variant="secondary" size="sm" onClick={() => setTarget(null)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={target?.accountStatus !== "suspended" && reason.trim().length < 5}
                  onClick={() => void decide()}
                >
                  {target?.accountStatus === "suspended" ? "Reactivate" : "Suspend account"}
                </Button>
              </>
            }
          >
            <Textarea
              id="user-reason"
              label="Reason"
              hint={
                target?.accountStatus === "suspended"
                  ? "Optional when reactivating."
                  : "At least 5 characters."
              }
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Dialog>
        </div>
      )}
    </AsyncView>
  );
}
