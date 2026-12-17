"use client";

import { useState, type FormEvent } from "react";
import { Button, Icon, Input } from "@techbridge/ui";

import { authApi, ServiceNotConnectedError } from "../../lib/api/auth";
import { hasErrors, validateLogin, type FieldErrors } from "@techbridge/core";
import { href } from "../../lib/paths";

export type LoginNotice = "verified" | "expired" | "pending" | "unverified";

const notices: Record<LoginNotice, { tone: "info" | "success" | "warning" | "danger"; text: string }> = {
  verified: { tone: "success", text: "Your email is verified. Sign in to continue." },
  expired: {
    tone: "danger",
    text: "That verification link has expired. Sign in and we will send a new one.",
  },
  pending: {
    tone: "warning",
    text: "Your application is still with an admin. You will get an email once it is approved.",
  },
  unverified: {
    tone: "warning",
    text: "Verify your email first. Check your inbox for the link we sent.",
  },
};

export function LoginForm({ notice }: { notice?: LoginNotice | undefined }) {
  const [fields, setFields] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<typeof fields>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServiceNotice(null);

    const nextErrors = validateLogin(fields);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      await authApi.login({ identifier: fields.identifier.trim(), password: fields.password });
    } catch (error) {
      setServiceNotice(
        error instanceof ServiceNotConnectedError
          ? "The account service is not connected yet. Sign-in will work as soon as the backend is wired."
          : "We could not sign you in. Check your details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const activeNotice = notice ? notices[notice] : null;

  return (
    <form className="auth-card" onSubmit={handleSubmit} noValidate>
      <div>
        <h1 className="auth-card__title">Sign in</h1>
        <p className="auth-card__subtitle">Use your email or username.</p>
      </div>

      {activeNotice ? (
        <div className={`notice notice--${activeNotice.tone}`} role="status">
          <Icon name="bell" size={16} />
          <span>{activeNotice.text}</span>
        </div>
      ) : null}

      <div className="form-stack">
        <Input
          id="identifier"
          label="Email or username"
          autoComplete="username"
          className="tb-ltr"
          value={fields.identifier}
          error={errors.identifier}
          onChange={(event) => {
            setFields((current) => ({ ...current, identifier: event.target.value }));
            setErrors((current) => ({ ...current, identifier: undefined }));
          }}
        />

        <div className="tb-stack tb-stack--sm">
          <Input
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={fields.password}
            error={errors.password}
            onChange={(event) => {
              setFields((current) => ({ ...current, password: event.target.value }));
              setErrors((current) => ({ ...current, password: undefined }));
            }}
          />
          <label className="role-hint" style={{ display: "flex", gap: "var(--tb-space-2)" }}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show password
          </label>
        </div>

        {serviceNotice ? (
          <div className="notice notice--info" role="status">
            <Icon name="bell" size={16} />
            <span>{serviceNotice}</span>
          </div>
        ) : null}

        <Button type="submit" size="lg" block disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </Button>

        <p className="auth-switch">
          New to TechBridge? <a href={href("/register")}>Create an account</a>
        </p>
      </div>
    </form>
  );
}
