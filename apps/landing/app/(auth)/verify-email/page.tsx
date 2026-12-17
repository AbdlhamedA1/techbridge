import type { Metadata } from "next";
import { Suspense } from "react";

import { VerifyEmailState } from "../../../components/auth/VerifyEmailState";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Confirm your email address to activate your TechBridge account.",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  // The state comes from the link the student clicked; reading it on the client
  // keeps the page exportable as a static file for GitHub Pages.
  return (
    <Suspense fallback={null}>
      <VerifyEmailState />
    </Suspense>
  );
}
