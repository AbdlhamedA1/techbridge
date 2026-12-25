import { useState } from "react";
import { PAYOUT_METHODS, type MonitorWallet, type PayoutMethod, type PayoutRequest } from "@techbridge/core";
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
  StatCard,
  TableShell,
  Td,
  Th,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard } from "../../components/AsyncView";
import { useAsync } from "../../hooks/useAsync";
import { useApi } from "../../session/ApiProvider";
import { egp, label, statusTone } from "../../lib/admin";
import { formatDate } from "../../lib/format";

/**
 * PAGE-MON-04 — the wallet: what is available, what is still held, the payout
 * method withdrawals go to, and the withdrawal history.
 */
export function MonitorWalletPage() {
  const api = useApi();
  const { state, reload } = useAsync(
    () => Promise.all([api.monitor.wallet({ limit: 10 }), api.monitor.withdrawals({ limit: 10 })]),
    [],
  );
  const [amount, setAmount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);
  const [method, setMethod] = useState<PayoutMethod>("instapay");
  const [account, setAccount] = useState("");
  const [holder, setHolder] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function withdraw(): Promise<void> {
    setError(null);
    try {
      await api.monitor.requestWithdrawal(Number(amount));
      setNotice(`Withdrawal of ${egp(Number(amount))} requested. An admin settles it by hand.`);
      setWithdrawing(false);
      setAmount("");
      reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The withdrawal could not be requested.");
    }
  }

  async function saveMethod(wallet: MonitorWallet): Promise<void> {
    setError(null);
    try {
      await api.monitor.updatePayoutMethod({
        payoutMethod: method,
        payoutAccountIdentifier: account || wallet.payoutAccountIdentifier || "",
        payoutAccountHolderName: holder || wallet.payoutAccountHolderName || "",
      });
      setNotice("Payout method saved.");
      reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The payout method could not be saved.");
    }
  }

  return (
    <AsyncView state={state} onRetry={reload} skeleton={<SkeletonCard lines={8} />}>
      {([wallet, withdrawals]: [MonitorWallet, { items: PayoutRequest[] }]) => {
        const canWithdraw =
          Number(amount) >= 50 && Number(amount) <= wallet.walletAvailableBalance;

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Personal monitor"
              title="Wallet"
              description="What you have earned, what is still held, and where the money goes."
              actions={
                <Button
                  size="sm"
                  disabled={wallet.walletAvailableBalance < 50}
                  onClick={() => {
                    setAmount(String(wallet.walletAvailableBalance));
                    setWithdrawing(true);
                  }}
                >
                  Withdraw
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

            <div className="tb-grid tb-grid--3">
              <StatCard
                label="Available"
                value={egp(wallet.walletAvailableBalance)}
                delta="Withdrawable now"
                direction="flat"
                footnote="Minimum withdrawal 50 EGP"
                tone="lilac"
                icon={<Icon name="chart" size={16} />}
              />
              <StatCard
                label="In escrow"
                value={egp(wallet.walletEscrowPendingBalance)}
                delta="Releases after the refund window"
                direction="flat"
                footnote="Earned, not yet withdrawable"
                tone="blue"
                icon={<Icon name="calendar" size={16} />}
              />
              <StatCard
                label="Payout method"
                value={wallet.payoutMethod ? label(wallet.payoutMethod) : "Not set"}
                delta={wallet.payoutAccountIdentifier ?? "Add an account"}
                direction="flat"
                footnote="Withdrawals settle here"
                tone="yellow"
                icon={<Icon name="sliders" size={16} />}
              />
            </div>

            <div className="tb-grid tb-grid--2">
              <Card tone="white">
                <CardTitle>Where the money goes</CardTitle>
                <CardMeta>InstaPay, a bank transfer, or a mobile wallet.</CardMeta>
                <div className="tb-stack">
                  <label className="dash-field">
                    <span className="tb-text-sm tb-muted">Method</span>
                    <select
                      className="tb-input dash-select"
                      value={method}
                      onChange={(event) => setMethod(event.target.value as PayoutMethod)}
                    >
                      {PAYOUT_METHODS.map((value) => (
                        <option key={value} value={value}>
                          {label(value)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Input
                    id="payout-account"
                    label="Account identifier"
                    hint="InstaPay address, IBAN, or wallet number."
                    value={account || wallet.payoutAccountIdentifier || ""}
                    onChange={(event) => setAccount(event.target.value)}
                  />
                  <Input
                    id="payout-holder"
                    label="Account holder"
                    value={holder || wallet.payoutAccountHolderName || ""}
                    onChange={(event) => setHolder(event.target.value)}
                  />
                  <div className="tb-row">
                    <Button size="sm" variant="secondary" onClick={() => void saveMethod(wallet)}>
                      Save payout method
                    </Button>
                  </div>
                </div>
              </Card>

              <Card tone="white">
                <CardTitle>Ledger</CardTitle>
                <CardMeta>The last ten movements, newest first.</CardMeta>
                <ul className="dash-list">
                  {wallet.transactions.length === 0 ? (
                    <li className="tb-muted tb-text-sm">No movement yet.</li>
                  ) : (
                    wallet.transactions.map((entry) => (
                      <li key={entry.id} className="dash-list__row">
                        <div>
                          <strong>{label(entry.ledgerType)}</strong>
                          <span className="tb-muted tb-text-sm"> · {formatDate(entry.createdAt)}</span>
                        </div>
                        <span className={entry.amount < 0 ? "tb-muted" : undefined}>
                          {egp(entry.amount)}
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </Card>
            </div>

            <TableShell
              title="Withdrawals"
              actions={<span className="tb-muted tb-text-sm">{withdrawals.items.length} requests</span>}
              footer={
                <span className="tb-text-sm tb-muted">
                  An admin settles each request by hand and records the transfer reference.
                </span>
              }
            >
              <thead>
                <tr>
                  <Th>Request</Th>
                  <Th>Amount</Th>
                  <Th>Method</Th>
                  <Th>Status</Th>
                  <Th>Requested</Th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.items.length === 0 ? (
                  <tr>
                    <Td colSpan={5}>
                      <span className="tb-muted">No withdrawal requested yet.</span>
                    </Td>
                  </tr>
                ) : (
                  withdrawals.items.map((request) => (
                    <tr key={request.id}>
                      <Td strong>
                        <span className="tb-ltr">{request.id}</span>
                      </Td>
                      <Td strong>{egp(request.amount)}</Td>
                      <Td>{label(request.payoutMethodSnapshot)}</Td>
                      <Td>
                        <Badge tone={statusTone(request.status)} dot>
                          {label(request.status)}
                        </Badge>
                      </Td>
                      <Td>{formatDate(request.createdAt)}</Td>
                    </tr>
                  ))
                )}
              </tbody>
            </TableShell>

            <Dialog
              open={withdrawing}
              title="Withdraw earnings"
              description={`Available: ${egp(wallet.walletAvailableBalance)}. The smallest withdrawal is 50 EGP.`}
              onClose={() => setWithdrawing(false)}
              footer={
                <>
                  <Button variant="secondary" size="sm" onClick={() => setWithdrawing(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" disabled={!canWithdraw} onClick={() => void withdraw()}>
                    Request withdrawal
                  </Button>
                </>
              }
            >
              <Input
                id="withdraw-amount"
                label="Amount (EGP)"
                type="number"
                min={50}
                max={wallet.walletAvailableBalance}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </Dialog>
          </div>
        );
      }}
    </AsyncView>
  );
}
