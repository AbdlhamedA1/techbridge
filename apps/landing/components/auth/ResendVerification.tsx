"use client";

import { useState } from "react";
import { Button, Icon, Input } from "@techbridge/ui";

import { authApi, ServiceNotConnectedError } from "../../lib/api/auth";
import { isEmail } from "../../lib/validation";

/** Resend the verification email for an address the visitor already owns. */
export function ResendVerification() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setMessage(null);
    if (!isEmail(email)) {
      setError("Enter the address you registered with.");
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await authApi.resendVerification(email.trim());
      setMessage("Sent. Check your inbox for a fresh link.");
    } catch (cause) {
      setMessage(
        cause instanceof ServiceNotConnectedError
          ? "Email delivery is not connected yet, so we could not send it. Nothing is lost."
          : "We could not send that email. Try again in a minute.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-stack">
      <Input
        id="resend-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        className="tb-ltr"
        value={email}
        {...(error ? { error } : {})}
        onChange={(event) => {
          setEmail(event.target.value);
          setError(undefined);
        }}
      />
      <Button type="button" variant="secondary" onClick={submit} disabled={busy}>
        {busy ? "Sending..." : "Resend verification email"}
      </Button>
      {message ? (
        <div className="notice notice--info" role="status">
          <Icon name="bell" size={16} />
          <span>{message}</span>
        </div>
      ) : null}
    </div>
  );
}
