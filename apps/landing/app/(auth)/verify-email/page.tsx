import type { Metadata } from "next";
import { Badge, Icon } from "@techbridge/ui";

import { ResendVerification } from "../../../components/auth/ResendVerification";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Confirm your email address to activate your TechBridge account.",
  robots: { index: false, follow: false },
};

type VerificationState = "pending" | "expired" | "invalid";

const copy: Record<VerificationState, { badge: string; tone: "success" | "warning" | "danger"; title: string; text: string }> = {
  pending: {
    badge: "One more step",
    tone: "success",
    title: "Check your email",
    text: "We sent you a verification link. Open it on this device to finish setting up your account.",
  },
  expired: {
    badge: "Link expired",
    tone: "warning",
    title: "That link has expired",
    text: "Verification links are short lived. Request a new one below and it will arrive in a moment.",
  },
  invalid: {
    badge: "Link not recognised",
    tone: "danger",
    title: "That link did not work",
    text: "The link is incomplete or was already used. Request a fresh one below.",
  },
};

function parseState(value: string | undefined): VerificationState {
  if (value === "expired" || value === "invalid") return value;
  return "pending";
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;
  const current = copy[parseState(state)];

  return (
    <div className="auth-card">
      <Badge tone={current.tone} dot>
        {current.badge}
      </Badge>
      <h1 className="auth-card__title">{current.title}</h1>
      <p className="auth-card__subtitle">{current.text}</p>

      <div className="notice notice--info">
        <Icon name="mail" size={16} />
        <span>
          Nothing in your inbox after a minute? Check spam, then resend below.
        </span>
      </div>

      <ResendVerification />

      <p className="auth-switch">
        Already verified? <a href="/login">Sign in</a>
      </p>
    </div>
  );
}
