import type { WorkItemPriority } from "@techbridge/core";
import type { BadgeTone } from "@techbridge/ui";

/** Priority reads the same on the team board and on the mentor board. */
export const priorityTone: Record<WorkItemPriority, BadgeTone> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  urgent: "danger",
};
