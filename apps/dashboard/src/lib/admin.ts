import type { BadgeTone } from "@techbridge/ui";

const currency = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });

export function egp(value: number): string {
  return currency.format(value);
}

export function count(value: number): string {
  return value >= 10_000 ? compact.format(value) : String(value);
}

/** Human label for a snake_case status that came from the backend. */
export function label(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const TONES: Record<string, BadgeTone> = {
  active: "success",
  approved: "success",
  confirmed: "success",
  completed: "success",
  settled: "success",
  clean: "success",
  pending: "warning",
  pending_approval: "warning",
  pending_payment: "warning",
  pending_admin: "warning",
  pending_verification: "warning",
  pending_external_scan: "warning",
  under_review: "info",
  delivered: "info",
  in_progress: "info",
  open: "danger",
  flagged: "danger",
  rejected: "danger",
  suspended: "danger",
  disputed: "danger",
  cancelled: "neutral",
  refunded: "neutral",
};

export function statusTone(status: string): BadgeTone {
  return TONES[status] ?? "neutral";
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "14:00" UTC → "14:00" in the viewer's zone, so the demo reads naturally. */
export function utcTime(value: string): string {
  const [hours, minutes] = value.split(":");
  const date = new Date();
  date.setUTCHours(Number(hours ?? 0), Number(minutes ?? 0), 0, 0);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
