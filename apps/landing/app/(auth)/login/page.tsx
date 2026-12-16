import type { Metadata } from "next";

import { LoginForm, type LoginNotice } from "../../../components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your TechBridge workspace.",
  robots: { index: false, follow: true },
};

const allowedNotices: readonly LoginNotice[] = ["verified", "expired", "pending", "unverified"];

function parseNotice(value: string | undefined): LoginNotice | undefined {
  return allowedNotices.find((notice) => notice === value);
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return <LoginForm notice={parseNotice(notice)} />;
}
