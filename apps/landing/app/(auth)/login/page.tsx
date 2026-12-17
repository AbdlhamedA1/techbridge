import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginNoticeFromQuery } from "../../../components/auth/LoginNoticeFromQuery";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your TechBridge workspace.",
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  // The notice arrives in the query string; reading it on the client keeps the
  // page exportable as a static file for GitHub Pages.
  return (
    <Suspense fallback={null}>
      <LoginNoticeFromQuery />
    </Suspense>
  );
}
