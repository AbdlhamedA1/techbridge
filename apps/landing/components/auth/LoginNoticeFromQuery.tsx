"use client";

import { useSearchParams } from "next/navigation";

import { LoginForm, type LoginNotice } from "./LoginForm";

const allowed: readonly LoginNotice[] = ["verified", "expired", "pending", "unverified"];

/** Reads the notice from the query string on the client, so the page stays static. */
export function LoginNoticeFromQuery() {
  const params = useSearchParams();
  const value = params.get("notice") ?? undefined;
  const notice = allowed.find((item) => item === value);
  return <LoginForm notice={notice} />;
}
